import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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

      // Sanitize filename and save to public/uploads
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const ext = path.extname(file.name) || '.jpg';
      const cleanName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = path.join(uploadDir, cleanName);

      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/uploads/${cleanName}`;
      return NextResponse.json({
        status: 'success',
        url: publicUrl,
        filename: file.name,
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
