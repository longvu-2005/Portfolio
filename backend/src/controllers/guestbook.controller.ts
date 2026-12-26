import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { GuestbookEntry } from '../types/models';

const GUESTBOOK_SELECT_SQL = `
  SELECT
    id AS "Id",
    author_name AS "AuthorName",
    message AS "Message",
    is_approved AS "IsApproved",
    created_at AS "CreatedAt"
  FROM guestbook_entries
`;

export async function getApprovedGuestbook(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await query<GuestbookEntry>(
      `${GUESTBOOK_SELECT_SQL} WHERE is_approved = TRUE ORDER BY created_at DESC, id DESC`
    );
    res.json(result.rows);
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

    const result = await query<GuestbookEntry>(
      `INSERT INTO guestbook_entries (author_name, message, is_approved)
       VALUES ($1, $2, FALSE)
       RETURNING
         id AS "Id", author_name AS "AuthorName", message AS "Message",
         is_approved AS "IsApproved", created_at AS "CreatedAt"`,
      [cleanName, cleanMsg]
    );

    res.status(201).json(result.rows[0]);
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
    const result = await query<GuestbookEntry>(
      `${GUESTBOOK_SELECT_SQL} ORDER BY created_at DESC, id DESC`
    );
    res.json(result.rows);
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

    const result = await query<GuestbookEntry>(
      `UPDATE guestbook_entries
       SET is_approved = NOT is_approved
       WHERE id = $1
       RETURNING
         id AS "Id", author_name AS "AuthorName", message AS "Message",
         is_approved AS "IsApproved", created_at AS "CreatedAt"`,
      [id]
    );

    if (!result.rows[0]) {
      throw new AppError('Không tìm thấy lời nhắn.', 404);
    }

    res.json(result.rows[0]);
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

    await query('DELETE FROM guestbook_entries WHERE id = $1', [id]);
    res.json({ message: 'Đã xóa lời nhắn.', id });
  } catch (error) {
    next(error);
  }
}
