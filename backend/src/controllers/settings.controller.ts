import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import {
  deleteFileFromStorage,
  uploadBufferToStorage,
} from '../utils/supabaseStorage';

export type SiteTheme =
  | 'violet'
  | 'crimson'
  | 'emerald'
  | 'amber'
  | 'ocean'
  | 'newyear'
  | 'tet';

export interface ThemeMessageConfig {
  enabled: boolean;
  title: string;
  icons: string;
  message: string;
  signature: string;
}

export type ThemeMessagesMap = Record<SiteTheme, ThemeMessageConfig>;

export interface ThemeMusicConfig {
  enabled: boolean;
  url: string;
  title: string;
}

export type ThemeMusicMap = Record<SiteTheme, ThemeMusicConfig>;

const VALID_THEMES = new Set<SiteTheme>([
  'violet',
  'crimson',
  'emerald',
  'amber',
  'ocean',
  'newyear',
  'tet',
]);

export const DEFAULT_THEME_MESSAGES: ThemeMessagesMap = {
  tet: {
    enabled: true,
    title: 'Lộc Đầu Năm Mới',
    icons: '🧧🌸🌼',
    message:
      'Chúc bạn năm mới Sức Khỏe Dồi Dào, Thân Tâm An Lạc, Mọi Sự Hanh Thông!',
    signature: '— Long Vũ • FPT University —',
  },
  newyear: {
    enabled: true,
    title: 'Happy New Year',
    icons: '✨🥂🎉',
    message:
      'Chúc bạn một năm mới rực rỡ, nhiều sức khỏe và thành công vượt bậc!',
    signature: '— Long Vũ • FPT University —',
  },
  violet: {
    enabled: false,
    title: 'Chào bạn ghé thăm',
    icons: '🌌✨',
    message: 'Chúc bạn một ngày làm việc đầy cảm hứng và sáng tạo!',
    signature: '— Long Vũ • FPT University —',
  },
  crimson: {
    enabled: false,
    title: 'Obsidian Crimson',
    icons: '🌹✨',
    message: 'Cảm ơn bạn đã ghé thăm không gian lưu giữ khoảnh khắc của mình!',
    signature: '— Long Vũ • FPT University —',
  },
  emerald: {
    enabled: false,
    title: 'Obsidian Emerald',
    icons: '🌿✨',
    message: 'Chúc bạn luôn giữ được sự bình yên và năng lượng tích cực!',
    signature: '— Long Vũ • FPT University —',
  },
  amber: {
    enabled: false,
    title: 'Warm Obsidian',
    icons: '🔥✨',
    message: 'Chúc bạn một ngày ấm áp và tràn đầy động lực!',
    signature: '— Long Vũ • FPT University —',
  },
  ocean: {
    enabled: false,
    title: 'Midnight Sapphire',
    icons: '🌊✨',
    message: 'Chúc bạn luôn vững tay lái trên mọi hành trình phía trước!',
    signature: '— Long Vũ • FPT University —',
  },
};

export const DEFAULT_THEME_MUSIC: ThemeMusicMap = {
  violet: { enabled: false, url: '', title: '' },
  crimson: { enabled: false, url: '', title: '' },
  emerald: { enabled: false, url: '', title: '' },
  amber: { enabled: false, url: '', title: '' },
  ocean: { enabled: false, url: '', title: '' },
  newyear: { enabled: false, url: '', title: '' },
  tet: { enabled: false, url: '', title: '' },
};

async function upsertSetting(key: string, value: string): Promise<void> {
  await query(
    `INSERT INTO site_settings (setting_key, setting_value)
     VALUES ($1, $2)
     ON CONFLICT (setting_key)
     DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()`,
    [key, value]
  );
}

async function getSettingValue(key: string): Promise<string | null> {
  const result = await query<{ setting_value: string }>(
    'SELECT setting_value FROM site_settings WHERE setting_key = $1',
    [key]
  );
  return result.rows[0]?.setting_value ?? null;
}

function mergeThemeMessages(raw: unknown): ThemeMessagesMap {
  const result: ThemeMessagesMap = { ...DEFAULT_THEME_MESSAGES };
  if (!raw || typeof raw !== 'object') return result;

  const input = raw as Partial<Record<SiteTheme, Partial<ThemeMessageConfig>>>;
  for (const key of VALID_THEMES) {
    const item = input[key];
    if (item && typeof item === 'object') {
      result[key] = {
        enabled:
          typeof item.enabled === 'boolean'
            ? item.enabled
            : DEFAULT_THEME_MESSAGES[key].enabled,
        title:
          typeof item.title === 'string' && item.title.trim()
            ? item.title.trim()
            : DEFAULT_THEME_MESSAGES[key].title,
        icons:
          typeof item.icons === 'string'
            ? item.icons.trim()
            : DEFAULT_THEME_MESSAGES[key].icons,
        message:
          typeof item.message === 'string' && item.message.trim()
            ? item.message.trim()
            : DEFAULT_THEME_MESSAGES[key].message,
        signature:
          typeof item.signature === 'string'
            ? item.signature.trim()
            : DEFAULT_THEME_MESSAGES[key].signature,
      };
    }
  }
  return result;
}

function mergeThemeMusic(raw: unknown): ThemeMusicMap {
  const result: ThemeMusicMap = { ...DEFAULT_THEME_MUSIC };
  if (!raw || typeof raw !== 'object') return result;

  const input = raw as Partial<Record<SiteTheme, Partial<ThemeMusicConfig>>>;
  for (const key of VALID_THEMES) {
    const item = input[key];
    if (item && typeof item === 'object') {
      const cleanUrl = typeof item.url === 'string' ? item.url.trim() : '';
      result[key] = {
        enabled:
          typeof item.enabled === 'boolean' ? item.enabled : Boolean(cleanUrl),
        url: cleanUrl,
        title: typeof item.title === 'string' ? item.title.trim() : '',
      };
    }
  }
  return result;
}

export async function getTheme(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [rawTheme, rawMusic] = await Promise.all([
      getSettingValue('activeTheme'),
      getSettingValue('themeMusic'),
    ]);

    const theme: SiteTheme = VALID_THEMES.has(rawTheme as SiteTheme)
      ? (rawTheme as SiteTheme)
      : 'violet';

    let parsedMusic: unknown = null;
    if (rawMusic) {
      try {
        parsedMusic = JSON.parse(rawMusic);
      } catch {
        parsedMusic = null;
      }
    }

    res.json({ theme, themeMusic: mergeThemeMusic(parsedMusic) });
  } catch (error) {
    next(error);
  }
}

export async function updateTheme(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { theme } = req.body as { theme?: string };

    if (!theme || !VALID_THEMES.has(theme as SiteTheme)) {
      throw new AppError(
        'Theme không hợp lệ. Chỉ chấp nhận: violet, crimson, emerald, amber, ocean, newyear, tet.',
        400
      );
    }

    await upsertSetting('activeTheme', theme);
    res.json({ theme });
  } catch (error) {
    next(error);
  }
}

export async function getThemeMusic(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawJson = await getSettingValue('themeMusic');
    if (!rawJson) {
      res.json({ themeMusic: {} });
      return;
    }

    let parsed: unknown = {};
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      parsed = {};
    }

    res.json({ themeMusic: parsed && typeof parsed === 'object' ? parsed : {} });
  } catch (error) {
    next(error);
  }
}

export async function updateThemeMusic(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { themeMusic } = req.body as { themeMusic?: unknown };
    if (!themeMusic || typeof themeMusic !== 'object') {
      throw new AppError('Dữ liệu nhạc nền không hợp lệ.', 400);
    }

    const merged = mergeThemeMusic(themeMusic);
    await upsertSetting('themeMusic', JSON.stringify(merged));
    res.json({ themeMusic: merged });
  } catch (error) {
    next(error);
  }
}

export async function uploadThemeMusicFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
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

    const url = await uploadBufferToStorage(
      req.file.buffer,
      'music',
      filename,
      req.file.mimetype || 'audio/mpeg'
    );

    const fileName = req.file.originalname || filename;
    res.json({ url, fileName });
  } catch (error) {
    next(error);
  }
}

export async function getThemeMessages(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawJson = await getSettingValue('themeMessages');
    let parsed: unknown = null;
    if (rawJson) {
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        parsed = null;
      }
    }

    res.json({ messages: mergeThemeMessages(parsed) });
  } catch (error) {
    next(error);
  }
}

export async function updateThemeMessages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { messages } = req.body as { messages?: unknown };
    if (!messages || typeof messages !== 'object') {
      throw new AppError('Dữ liệu lời chúc không hợp lệ.', 400);
    }

    const merged = mergeThemeMessages(messages);
    await upsertSetting('themeMessages', JSON.stringify(merged));
    res.json({ messages: merged });
  } catch (error) {
    next(error);
  }
}

export async function getCvInfo(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [url, fileName] = await Promise.all([
      getSettingValue('cvFileUrl'),
      getSettingValue('cvFileName'),
    ]);
    res.json({ url, fileName });
  } catch (error) {
    next(error);
  }
}

export async function uploadCv(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  let uploadedUrl: string | undefined;
  try {
    if (!req.file) {
      throw new AppError('Vui lòng chọn file CV định dạng PDF.', 400);
    }

    const previousUrl = await getSettingValue('cvFileUrl');
    const ext = path.extname(req.file.originalname).toLowerCase() || '.pdf';
    const baseName = path
      .basename(req.file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const filename = `${baseName || 'cv'}-${Date.now()}${ext}`;

    uploadedUrl = await uploadBufferToStorage(
      req.file.buffer,
      'cv',
      filename,
      'application/pdf'
    );

    const originalName = req.file.originalname || 'CV.pdf';

    await Promise.all([
      upsertSetting('cvFileUrl', uploadedUrl),
      upsertSetting('cvFileName', originalName),
    ]);

    if (previousUrl && previousUrl !== uploadedUrl) {
      await deleteFileFromStorage(previousUrl);
    }

    res.json({ url: uploadedUrl, fileName: originalName });
  } catch (error) {
    if (uploadedUrl) {
      await deleteFileFromStorage(uploadedUrl);
    }
    next(error);
  }
}
