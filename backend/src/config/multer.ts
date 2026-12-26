import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
export const CV_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/cv');
export const MUSIC_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/music');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

if (!fs.existsSync(CV_UPLOADS_DIR)) {
  fs.mkdirSync(CV_UPLOADS_DIR, { recursive: true });
}

if (!fs.existsSync(MUSIC_UPLOADS_DIR)) {
  fs.mkdirSync(MUSIC_UPLOADS_DIR, { recursive: true });
}

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  'video/mp4',
  'video/webm',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${baseName || 'media'}-${uniqueSuffix}${ext}`);
  },
});

const mediaFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Định dạng file không hợp lệ. Chỉ chấp nhận ảnh (JPG, PNG, WEBP, GIF) hoặc video (MP4, WEBM).'
      )
    );
  }
};

const imageOnlyFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (IMAGE_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP, GIF.'));
  }
};

export const uploadMedia = multer({
  storage,
  fileFilter: mediaFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
  },
});

export const uploadImages = multer({
  storage,
  fileFilter: imageOnlyFilter,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per image
  },
});

const cvStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, CV_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.pdf';
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    cb(null, `${baseName || 'cv'}-${Date.now()}${ext}`);
  },
});

export const uploadCvPdf = multer({
  storage: cvStorage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file định dạng PDF (.pdf).'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

const musicStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, MUSIC_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.mp3';
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    cb(null, `${baseName || 'track'}-${Date.now()}${ext}`);
  },
});

export const uploadMusicMp3 = multer({
  storage: musicStorage,
  fileFilter: (_req, file, cb) => {
    const isMp3Mime =
      file.mimetype === 'audio/mpeg' || file.mimetype === 'audio/mp3';
    const isMp3Ext = path.extname(file.originalname).toLowerCase() === '.mp3';
    if (isMp3Mime || isMp3Ext) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file nhạc định dạng .mp3.'));
    }
  },
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
});
