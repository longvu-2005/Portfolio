import { NextFunction, Request, Response } from 'express';
import { getPool, sql } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { GuestbookEntry } from '../types/models';

export async function getApprovedGuestbook(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<GuestbookEntry>(
        `SELECT Id, AuthorName, Message, IsApproved, CreatedAt
         FROM dbo.GuestbookEntries
         WHERE IsApproved = 1
         ORDER BY CreatedAt DESC, Id DESC`
      );
    res.json(result.recordset);
  } catch (error) {
    next(error);
  }
}

export async function createGuestbookEntry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { authorName, message } = req.body as {
      authorName?: string;
      message?: string;
    };

    const cleanName = authorName?.trim() || '';
    const cleanMsg = message?.trim() || '';

    if (!cleanName || cleanName.length > 100) {
      throw new AppError('Vui lòng nhập tên (tối đa 100 ký tự).', 400);
    }

    if (!cleanMsg || cleanMsg.length > 500) {
      throw new AppError('Vui lòng nhập lời nhắn (tối đa 500 ký tự).', 400);
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('AuthorName', sql.NVarChar(100), cleanName)
      .input('Message', sql.NVarChar(500), cleanMsg)
      .query<GuestbookEntry>(
        `INSERT INTO dbo.GuestbookEntries (AuthorName, Message, IsApproved)
         OUTPUT INSERTED.*
         VALUES (@AuthorName, @Message, 0)`
      );

    res.status(201).json(result.recordset[0]);
  } catch (error) {
    next(error);
  }
}

export async function getAllGuestbookAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<GuestbookEntry>(
        `SELECT Id, AuthorName, Message, IsApproved, CreatedAt
         FROM dbo.GuestbookEntries
         ORDER BY CreatedAt DESC, Id DESC`
      );
    res.json(result.recordset);
  } catch (error) {
    next(error);
  }
}

export async function toggleApproveGuestbook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID không hợp lệ.', 400);
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<GuestbookEntry>(
        `UPDATE dbo.GuestbookEntries
         SET IsApproved = CASE WHEN IsApproved = 1 THEN 0 ELSE 1 END
         OUTPUT INSERTED.*
         WHERE Id = @Id`
      );

    if (!result.recordset[0]) {
      throw new AppError('Không tìm thấy lời nhắn.', 404);
    }

    res.json(result.recordset[0]);
  } catch (error) {
    next(error);
  }
}

export async function deleteGuestbookEntry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID không hợp lệ.', 400);
    }

    const pool = await getPool();
    await pool
      .request()
      .input('Id', sql.Int, id)
      .query('DELETE FROM dbo.GuestbookEntries WHERE Id = @Id');

    res.json({ message: 'Đã xóa lời nhắn.', id });
  } catch (error) {
    next(error);
  }
}
