import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isS3Configured, uploadMediaToS3 } from '@/lib/aws/s3Snapshot';

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json(
          { status: 'error', message: 'No file uploaded' },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileMime = file.type || 'image/webp';

      // 1. Direct AWS S3 Upload if configured
      if (isS3Configured()) {
        try {
          const s3Result = await uploadMediaToS3(buffer, file.name, fileMime);
          return NextResponse.json({
            status: 'success',
            url: s3Result.url,
            key: s3Result.key,
            filename: file.name,
            storage: 's3',
          });
        } catch (s3Err: any) {
          console.warn('[Upload] S3 upload failed, falling back to local disk:', s3Err?.message);
        }
      }

      // 2. Fallback: Save to public/uploads on local disk
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const cleanName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = path.join(uploadDir, cleanName);

      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/uploads/${cleanName}`;
      return NextResponse.json({
        status: 'success',
        url: publicUrl,
        filename: file.name,
        storage: 'local',
      });
    }

    // Fallback JSON payload with base64 data
    const body = await request.json();
    if (body.dataUrl) {
      return NextResponse.json({
        status: 'success',
        url: body.dataUrl,
      });
    }

    return NextResponse.json(
      { status: 'error', message: 'Invalid payload' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in /api/upload:', error);
    return NextResponse.json(
      { status: 'error', message: 'Upload processing failed' },
      { status: 500 }
    );
  }
}
