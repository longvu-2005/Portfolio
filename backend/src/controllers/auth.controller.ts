import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { User } from '../types/models';
import { signToken } from '../utils/jwt';

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      throw new AppError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.', 400);
    }

    const result = await query<User>(
      `SELECT id AS "Id", username AS "Username", password_hash AS "PasswordHash",
              full_name AS "FullName", created_at AS "CreatedAt"
       FROM users
       WHERE username = $1`,
      [username.trim()]
    );

    const user = result.rows[0];
    if (!user) {
      throw new AppError('Tên đăng nhập hoặc mật khẩu không chính xác.', 401);
    }

    const isValid = await bcrypt.compare(password, user.PasswordHash);
    if (!isValid) {
      throw new AppError('Tên đăng nhập hoặc mật khẩu không chính xác.', 401);
    }

    const token = signToken({
      userId: user.Id,
      username: user.Username,
      fullName: user.FullName,
    });

    res.json({
      token,
      user: {
        id: user.Id,
        username: user.Username,
        fullName: user.FullName,
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getMe(req: Request, res: Response): void {
  res.json({ user: req.user });
}

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await query<Omit<User, 'PasswordHash'>>(
      `SELECT id AS "Id", username AS "Username", full_name AS "FullName", created_at AS "CreatedAt"
       FROM users
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { username, password, fullName } = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
    };

    const cleanUsername = username?.trim() || '';
    const cleanFullName = fullName?.trim() || cleanUsername;

    if (cleanUsername.length < 3) {
      throw new AppError('Tên đăng nhập phải có ít nhất 3 ký tự.', 400);
    }

    if (!password || password.length < 6) {
      throw new AppError('Mật khẩu phải có ít nhất 6 ký tự.', 400);
    }

    const existing = await query<{ id: number }>(
      'SELECT id FROM users WHERE username = $1',
      [cleanUsername]
    );

    if (existing.rows.length > 0) {
      throw new AppError('Tên đăng nhập đã tồn tại.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await query<Omit<User, 'PasswordHash'>>(
      `INSERT INTO users (username, password_hash, full_name)
       VALUES ($1, $2, $3)
       RETURNING id AS "Id", username AS "Username", full_name AS "FullName", created_at AS "CreatedAt"`,
      [cleanUsername, passwordHash, cleanFullName]
    );

    res.status(201).json(inserted.rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Vui lòng đăng nhập.', 401);
    }

    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      throw new AppError('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.', 400);
    }

    if (newPassword.length < 6) {
      throw new AppError('Mật khẩu mới phải có ít nhất 6 ký tự.', 400);
    }

    const result = await query<{ Id: number; PasswordHash: string }>(
      'SELECT id AS "Id", password_hash AS "PasswordHash" FROM users WHERE id = $1',
      [req.user.userId]
    );

    const user = result.rows[0];
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản.', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.PasswordHash);
    if (!isMatch) {
      throw new AppError('Mật khẩu hiện tại không chính xác.', 400);
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      nextHash,
      req.user.userId,
    ]);

    res.json({ message: 'Đổi mật khẩu thành công.' });
  } catch (error) {
    next(error);
  }
}
