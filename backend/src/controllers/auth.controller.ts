import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getPool, sql } from '../config/db';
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

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Username', sql.NVarChar(50), username.trim())
      .query<User>(
        'SELECT Id, Username, PasswordHash, FullName, CreatedAt FROM dbo.Users WHERE Username = @Username'
      );

    const user = result.recordset[0];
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
    const pool = await getPool();
    const result = await pool
      .request()
      .query<Omit<User, 'PasswordHash'>>(
        'SELECT Id, Username, FullName, CreatedAt FROM dbo.Users ORDER BY Id ASC'
      );
    res.json(result.recordset);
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

    const pool = await getPool();
    const existing = await pool
      .request()
      .input('Username', sql.NVarChar(50), cleanUsername)
      .query<{ Id: number }>('SELECT Id FROM dbo.Users WHERE Username = @Username');

    if (existing.recordset.length > 0) {
      throw new AppError('Tên đăng nhập đã tồn tại.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await pool
      .request()
      .input('Username', sql.NVarChar(50), cleanUsername)
      .input('PasswordHash', sql.NVarChar(255), passwordHash)
      .input('FullName', sql.NVarChar(100), cleanFullName)
      .query<Omit<User, 'PasswordHash'>>(
        `INSERT INTO dbo.Users (Username, PasswordHash, FullName)
         OUTPUT INSERTED.Id, INSERTED.Username, INSERTED.FullName, INSERTED.CreatedAt
         VALUES (@Username, @PasswordHash, @FullName)`
      );

    res.status(201).json(inserted.recordset[0]);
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

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, req.user.userId)
      .query<User>('SELECT Id, PasswordHash FROM dbo.Users WHERE Id = @Id');

    const user = result.recordset[0];
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản.', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.PasswordHash);
    if (!isMatch) {
      throw new AppError('Mật khẩu hiện tại không chính xác.', 400);
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await pool
      .request()
      .input('Id', sql.Int, req.user.userId)
      .input('PasswordHash', sql.NVarChar(255), nextHash)
      .query('UPDATE dbo.Users SET PasswordHash = @PasswordHash WHERE Id = @Id');

    res.json({ message: 'Đổi mật khẩu thành công.' });
  } catch (error) {
    next(error);
  }
}
