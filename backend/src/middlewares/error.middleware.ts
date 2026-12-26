import { NextFunction, Request, Response } from 'express';
import multer from 'multer';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ message: 'Dung lượng ảnh tối đa là 10MB.' });
      return;
    }
    res.status(400).json({ message: `Lỗi upload file: ${err.message}` });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if (err instanceof Error) {
    console.error('[Error]', err);
    res.status(400).json({ message: err.message });
    return;
  }

  console.error('[Unknown Error]', err);
  res.status(500).json({ message: 'Đã xảy ra lỗi hệ thống.' });
}
