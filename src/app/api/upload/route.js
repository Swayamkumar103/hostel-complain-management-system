import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request) {
  try {
    const tokenUser = await getCurrentUser();
    if (!tokenUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const formData = await request.formData();
    const files = formData.getAll('files');
    if (!files.length) return NextResponse.json({ error: 'Please select at least one photo' }, { status: 400 });

    const uploadDirectory = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDirectory, { recursive: true });

    const urls = [];
    for (const file of files.slice(0, 5)) {
      if (!(file instanceof File)) continue;
      if (!file.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: 'Each photo must be smaller than 5 MB' }, { status: 400 });
      }

      const extension = path.extname(file.name).toLowerCase() || '.jpg';
      const fileName = `${randomUUID()}${extension}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDirectory, fileName), buffer);
      urls.push(`/uploads/${fileName}`);
    }

    return NextResponse.json({ urls }, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Photo upload failed' }, { status: 500 });
  }
}
