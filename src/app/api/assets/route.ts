import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { getS3Client, isS3Configured } from '@/lib/aws/s3Snapshot';
import { ListObjectsV2Command } from '@aws-sdk/client-s3';

export interface AssetItem {
  id: string;
  url: string;
  type: 'feature' | 'inline' | 's3';
  storyTitle?: string;
  storySlug?: string;
  category?: string;
  uploadedAt: string; // ISO string
  filename?: string;
  caption?: string;
}

export async function GET(request: NextRequest) {
  try {
    const assets: AssetItem[] = [];
    const seenUrls = new Set<string>();

    // ── 1. Scan all articles (published + draft) for feature & inline images ──
    const articles = await dbAdapter.getArticles({});

    for (const article of articles) {
      // Feature image
      if (article.imageUrl && !seenUrls.has(article.imageUrl)) {
        seenUrls.add(article.imageUrl);
        assets.push({
          id: `feature-${article.slug}`,
          url: article.imageUrl,
          type: 'feature',
          storyTitle: article.title,
          storySlug: article.slug,
          category: article.category,
          uploadedAt: article.updatedAt || article.publishedAt,
          caption: article.imageCaption,
          filename: article.imageUrl.split('/').pop()?.split('?')[0],
        });
      }

      // Inline images
      if (Array.isArray(article.inlineImages)) {
        article.inlineImages.forEach((img, idx) => {
          if (img.imageUrl && !seenUrls.has(img.imageUrl)) {
            seenUrls.add(img.imageUrl);
            assets.push({
              id: `inline-${article.slug}-${idx}`,
              url: img.imageUrl,
              type: 'inline',
              storyTitle: article.title,
              storySlug: article.slug,
              category: article.category,
              uploadedAt: article.updatedAt || article.publishedAt,
              caption: img.caption,
              filename: img.imageUrl.split('/').pop()?.split('?')[0],
            });
          }
        });
      }
    }

    // ── 2. S3 uploaded images (images/ prefix) ──
    if (isS3Configured()) {
      try {
        const s3 = getS3Client();
        const bucket = process.env.AWS_S3_BUCKET_NAME;

        if (s3 && bucket) {
          const cloudFrontUrl = process.env.AWS_CLOUDFRONT_URL?.replace(/\/$/, '');

          let continuationToken: string | undefined;
          do {
            const listCommand = new ListObjectsV2Command({
              Bucket: bucket,
              Prefix: 'images/',
              MaxKeys: 200,
              ContinuationToken: continuationToken,
            });

            const listResult = await s3.send(listCommand);

            for (const obj of listResult.Contents || []) {
              if (!obj.Key || obj.Key === 'images/') continue;

              const url = cloudFrontUrl
                ? `${cloudFrontUrl}/${obj.Key}`
                : `https://${bucket}.s3.amazonaws.com/${obj.Key}`;

              if (!seenUrls.has(url)) {
                seenUrls.add(url);
                const filename = obj.Key.replace('images/', '');
                assets.push({
                  id: `s3-${obj.Key}`,
                  url,
                  type: 's3',
                  uploadedAt: obj.LastModified?.toISOString() || new Date().toISOString(),
                  filename,
                });
              }
            }

            continuationToken = listResult.NextContinuationToken;
          } while (continuationToken);
        }
      } catch (s3Err) {
        console.warn('[Asset Library] S3 listing failed (non-blocking):', s3Err);
      }
    }

    // Sort newest first
    assets.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    return NextResponse.json({
      status: 'success',
      count: assets.length,
      assets,
    });
  } catch (error) {
    console.error('Error in GET /api/assets:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch asset library' },
      { status: 500 }
    );
  }
}
