import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { UPLOADS_DIR } from '../config/multer';

/**
 * Optimizes uploaded images (EXIF auto-rotate, max width 1280px, WebP quality 80)
 * and removes the original uncompressed file. Videos are returned as-is.
 */
export async function optimizeUploadedMedia(
  file: Express.Multer.File
): Promise<string> {
  if (file.mimetype.startsWith('video/')) {
    return `/uploads/${file.filename}`;
  }

  const ext = path.extname(file.filename);
  const baseName = path.basename(file.filename, ext);
  const outputFilename =
    ext.toLowerCase() === '.webp' ? `${baseName}-opt.webp` : `${baseName}.webp`;
  const outputPath = path.join(UPLOADS_DIR, outputFilename);

  await sharp(file.path)
    .rotate()
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(outputPath);

  if (file.path !== outputPath && fs.existsSync(file.path)) {
    await fs.promises.unlink(file.path).catch((err) => {
      console.warn('[ImageOptimizer] Không thể xóa file gốc:', file.path, err);
    });
  }

  return `/uploads/${outputFilename}`;
}
