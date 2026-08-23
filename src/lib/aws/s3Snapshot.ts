import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { ArticleRecord, PuckPageRecord, CampaignRecord } from '@/lib/db/types';

// ==============================================================================
// AWS S3 / Cloudflare R2 Static JSON Snapshot Service (Option B Architecture)
// ==============================================================================
// Option B Header: Allows instant S3 file overwrite without needing CloudFront invalidations.
// Fast verification (~40ms), zero invalidation costs, zero republishing overhead.
// ==============================================================================

export const OPTION_B_CACHE_CONTROL = 'no-cache, must-revalidate';
export const ASSET_IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

let s3ClientInstance: S3Client | null = null;

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_S3_BUCKET_NAME &&
    (process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION)
  );
}

export function getS3Client(): S3Client | null {
  if (!isS3Configured()) {
    return null;
  }

  if (!s3ClientInstance) {
    const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
    const endpoint = process.env.AWS_S3_ENDPOINT; // Optional: For Cloudflare R2 / MinIO / LocalStack
    
    const clientConfig: any = { region };
    
    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      clientConfig.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      };
    }

    if (endpoint) {
      clientConfig.endpoint = endpoint;
      clientConfig.forcePathStyle = true;
    }

    s3ClientInstance = new S3Client(clientConfig);
  }

  return s3ClientInstance;
}

/**
 * Generic helper to upload JSON payload to S3 with Option B caching headers
 */
export async function uploadJsonSnapshot(key: string, payload: unknown): Promise<{ success: boolean; key: string; error?: string }> {
  const bucket = process.env.AWS_S3_BUCKET_NAME;
  const s3 = getS3Client();

  if (!s3 || !bucket) {
    // Graceful offline/local mode
    return { success: false, key, error: 'S3 not configured (running in local/mock mode)' };
  }

  try {
    const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: 'application/json; charset=utf-8',
      CacheControl: OPTION_B_CACHE_CONTROL,
      Metadata: {
        updatedAt: new Date().toISOString(),
        strategy: 'option-b-json-snapshot',
      },
    });

    await s3.send(command);
    return { success: true, key };
  } catch (error: any) {
    console.warn(`[S3 Snapshot] Failed to upload JSON to ${key}:`, error?.message || error);
    return { success: false, key, error: error?.message || 'Upload failed' };
  }
}

/**
 * Generic helper to fetch JSON snapshot directly from S3
 */
export async function fetchJsonSnapshot<T = unknown>(key: string): Promise<T | null> {
  const bucket = process.env.AWS_S3_BUCKET_NAME;
  const s3 = getS3Client();

  if (!s3 || !bucket) return null;

  try {
    const res = await s3.send(new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    }));

    if (!res.Body) return null;
    const bodyString = await res.Body.transformToString();
    return JSON.parse(bodyString) as T;
  } catch (error: any) {
    return null;
  }
}

/**
 * Save article JSON snapshot to /data/articles/[slug].json
 */
export async function saveArticleSnapshot(article: ArticleRecord): Promise<{ success: boolean; key: string }> {
  const key = `data/articles/${article.slug}.json`;
  const result = await uploadJsonSnapshot(key, article);
  return { success: result.success, key };
}

/**
 * Save home feed JSON snapshot to /data/home.json
 */
export async function saveHomeSnapshot(topArticles: ArticleRecord[]): Promise<{ success: boolean; key: string }> {
  const key = 'data/home.json';
  const payload = {
    updatedAt: new Date().toISOString(),
    count: topArticles.length,
    articles: topArticles,
  };
  const result = await uploadJsonSnapshot(key, payload);
  return { success: result.success, key };
}

/**
 * Save category section snapshot to /data/categories/[section].json
 */
export async function saveCategorySnapshot(category: string, articles: ArticleRecord[]): Promise<{ success: boolean; key: string }> {
  const sanitized = category.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  const key = `data/categories/${sanitized}.json`;
  const payload = {
    category,
    updatedAt: new Date().toISOString(),
    count: articles.length,
    articles,
  };
  const result = await uploadJsonSnapshot(key, payload);
  return { success: result.success, key };
}

/**
 * Save Puck page layout JSON snapshot to /data/pages/[slug].json
 */
export async function savePuckPageSnapshot(slug: string, pageRecord: PuckPageRecord): Promise<{ success: boolean; key: string }> {
  const key = `data/pages/${slug}.json`;
  const result = await uploadJsonSnapshot(key, pageRecord);
  return { success: result.success, key };
}

/**
 * Save active ad campaigns JSON snapshot to /data/campaigns.json
 */
export async function saveCampaignsSnapshot(campaigns: CampaignRecord[]): Promise<{ success: boolean; key: string }> {
  const key = 'data/campaigns.json';
  const payload = {
    updatedAt: new Date().toISOString(),
    count: campaigns.length,
    campaigns,
  };
  const result = await uploadJsonSnapshot(key, payload);
  return { success: result.success, key };
}

/**
 * Delete article snapshot from S3 when an article is deleted
 */
export async function deleteArticleSnapshot(slug: string): Promise<{ success: boolean }> {
  const bucket = process.env.AWS_S3_BUCKET_NAME;
  const s3 = getS3Client();

  if (!s3 || !bucket) return { success: false };

  try {
    await s3.send(new DeleteObjectCommand({
      Bucket: bucket,
      Key: `data/articles/${slug}.json`,
    }));
    return { success: true };
  } catch (error: any) {
    console.warn(`[S3 Snapshot] Failed to delete data/articles/${slug}.json:`, error?.message);
    return { success: false };
  }
}

/**
 * Upload static media/images to S3 with 1-year immutable caching header
 */
export async function uploadMediaToS3(
  buffer: Buffer,
  fileName: string,
  contentType: string = 'image/webp'
): Promise<{ success: boolean; url: string; key: string }> {
  const bucket = process.env.AWS_S3_BUCKET_NAME;
  const s3 = getS3Client();

  if (!s3 || !bucket) {
    throw new Error('S3 not configured for media upload');
  }

  const key = `images/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: ASSET_IMMUTABLE_CACHE_CONTROL,
  }));

  const cloudFrontUrl = process.env.AWS_CLOUDFRONT_URL?.replace(/\/$/, '');
  const url = cloudFrontUrl
    ? `${cloudFrontUrl}/${key}`
    : `https://${bucket}.s3.amazonaws.com/${key}`;

  return { success: true, url, key };
}
