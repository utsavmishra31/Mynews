import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { deleteArticleSnapshot } from '@/lib/aws/s3Snapshot';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const article = await dbAdapter.getArticleBySlug(slug);

    if (!article) {
      return NextResponse.json(
        { status: 'error', message: 'Article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'success',
      article,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in GET /api/articles/[slug]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const deleted = await dbAdapter.deleteArticle(slug);

    // Option B S3 Snapshot Cleanup
    try {
      await deleteArticleSnapshot(slug);
    } catch {}

    return NextResponse.json({
      status: 'success',
      message: deleted ? 'Article deleted successfully' : 'Article not found or already deleted',
      slug,
      isDatabaseActive: dbAdapter.isUsingDatabase(),
    });
  } catch (error) {
    console.error('Error in DELETE /api/articles/[slug]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to delete article' },
      { status: 500 }
    );
  }
}
