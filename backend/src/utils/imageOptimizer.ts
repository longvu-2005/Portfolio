import path from 'path';
import sharp from 'sharp';
import { uploadBufferToStorage } from './supabaseStorage';

function buildSafeBaseName(originalName: string, fallback = 'media'): string {
  const ext = path.extname(originalName);
  const cleaned = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40);
  return cleaned || fallback;
}

/**
 * Optimizes uploaded images in memory (EXIF auto-rotate, max width 1280px, WebP quality 80)
 * and uploads them to Supabase Storage. Videos are uploaded as-is without sharp compression.
 */
export async function optimizeUploadedMedia(
  file: Express.Multer.File
): Promise<string> {
  const baseName = buildSafeBaseName(file.originalname, 'media');
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

  if (file.mimetype.startsWith('video/')) {
    const ext = path.extname(file.originalname).toLowerCase() || '.mp4';
    const filename = `${baseName}-${uniqueSuffix}${ext}`;
    return uploadBufferToStorage(
      file.buffer,
      'videos',
      filename,
      file.mimetype
    );
  }

  const optimizedBuffer = await sharp(file.buffer)
    .rotate()
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  const filename = `${baseName}-${uniqueSuffix}.webp`;
  return uploadBufferToStorage(optimizedBuffer, 'images', filename, 'image/webp');
}
