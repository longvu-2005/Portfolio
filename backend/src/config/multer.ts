import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_MEDIA_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  'video/mp4',
  'video/webm',
]);

const memoryStorage = multer.memoryStorage();

const mediaFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (ALLOWED_MEDIA_MIME_TYPES.has(file.mimetype)) {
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
  storage: memoryStorage,
  fileFilter: mediaFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
  },
});

export const uploadImages = multer({
  storage: memoryStorage,
  fileFilter: imageOnlyFilter,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per image
  },
});

export const uploadCvPdf = multer({
  storage: memoryStorage,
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

export const uploadMusicMp3 = multer({
  storage: memoryStorage,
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
