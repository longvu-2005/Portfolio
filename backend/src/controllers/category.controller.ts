import { NextFunction, Request, Response } from 'express';
import { getPool, sql } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { Category } from '../types/models';

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<Category>('SELECT Id, Name, Slug FROM dbo.Categories ORDER BY Id ASC');
    res.json(result.recordset);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, slug } = req.body as { name?: string; slug?: string };
    if (!name || !name.trim()) {
      throw new AppError('Tên danh mục không được để trống.', 400);
    }

    const normalizedSlug = (slug?.trim() || name.trim())
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', sql.NVarChar(100), name.trim())
      .input('Slug', sql.NVarChar(100), normalizedSlug)
      .query<Category>(
        `INSERT INTO dbo.Categories (Name, Slug)
         OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Slug
         VALUES (@Name, @Slug)`
      );

    res.status(201).json(result.recordset[0]);
  } catch (error) {
    next(error);
  }
}
