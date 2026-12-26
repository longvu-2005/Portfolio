import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import {
  deleteFileFromStorage,
  uploadBufferToStorage,
} from '../utils/supabaseStorage';
import { ThemeMusicConfig } from './settings.controller';

export interface MusicTrackRow {
  id: number;
  title: string;
  fileUrl: string;
  storagePath: string | null;
  createdAt: Date;
}

export async function getMusicTracks(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await query<MusicTrackRow>(
      `SELECT
         id,
         title,
         file_url AS "fileUrl",
         storage_path AS "storagePath",
         created_at AS "createdAt"
       FROM music_tracks
       ORDER BY created_at DESC, id DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

export async function uploadMusicTrack(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  let uploadedUrl: string | undefined;
  let storagePath: string | undefined;

  try {
    if (!req.file) {
      throw new AppError('Vui lòng chọn file nhạc định dạng .mp3.', 400);
    }

    const ext = path.extname(req.file.originalname).toLowerCase() || '.mp3';
    const baseName = path
      .basename(req.file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const filename = `${baseName || 'track'}-${Date.now()}${ext}`;
    storagePath = `music/${filename}`;

    uploadedUrl = await uploadBufferToStorage(
      req.file.buffer,
      'music',
      filename,
      req.file.mimetype || 'audio/mpeg'
    );

    const rawTitle = (req.body as { title?: string })?.title?.trim();
    const displayTitle =
      rawTitle ||
      path.basename(req.file.originalname, ext) ||
      filename;

    const inserted = await query<MusicTrackRow>(
      `INSERT INTO music_tracks (title, file_url, storage_path)
       VALUES ($1, $2, $3)
       RETURNING
         id,
         title,
         file_url AS "fileUrl",
         storage_path AS "storagePath",
         created_at AS "createdAt"`,
      [displayTitle.slice(0, 255), uploadedUrl, storagePath]
    );

    res.status(201).json(inserted.rows[0]);
  } catch (error) {
    if (storagePath) {
      await deleteFileFromStorage(storagePath);
    } else if (uploadedUrl) {
      await deleteFileFromStorage(uploadedUrl);
    }
    next(error);
  }
}

export async function deleteMusicTrack(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID bài hát không hợp lệ.', 400);
    }

    const found = await query<MusicTrackRow>(
      `SELECT
         id,
         title,
         file_url AS "fileUrl",
         storage_path AS "storagePath"
       FROM music_tracks
       WHERE id = $1`,
      [id]
    );

    const track = found.rows[0];
    if (!track) {
      throw new AppError('Không tìm thấy bài hát.', 404);
    }

    if (track.storagePath) {
      await deleteFileFromStorage(track.storagePath);
    } else if (track.fileUrl) {
      await deleteFileFromStorage(track.fileUrl);
    }

    await query('DELETE FROM music_tracks WHERE id = $1', [id]);

    // Reset any theme in site_settings.themeMusic that was using this track's URL
    const settingRes = await query<{ setting_value: string }>(
      `SELECT setting_value FROM site_settings WHERE setting_key = 'themeMusic'`
    );
    const rawMusic = settingRes.rows[0]?.setting_value;
    let updatedThemeMusic: Record<string, ThemeMusicConfig> | null = null;

    if (rawMusic) {
      try {
        const parsed = JSON.parse(rawMusic) as Record<string, ThemeMusicConfig>;
        let changed = false;
        for (const key of Object.keys(parsed)) {
          if (parsed[key]?.url === track.fileUrl) {
            parsed[key] = { enabled: false, url: '', title: '' };
            changed = true;
          }
        }
        if (changed) {
          await query(
            `UPDATE site_settings
             SET setting_value = $1, updated_at = NOW()
             WHERE setting_key = 'themeMusic'`,
            [JSON.stringify(parsed)]
          );
          updatedThemeMusic = parsed;
        }
      } catch {
        // Ignore malformed JSON
      }
    }

    res.json({ message: 'Đã xóa bài hát.', id, updatedThemeMusic });
  } catch (error) {
    next(error);
  }
}
