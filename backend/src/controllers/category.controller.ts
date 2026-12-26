import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { Category } from '../types/models';

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await query<Category>(
      'SELECT id AS "Id", name AS "Name", slug AS "Slug" FROM categories ORDER BY id ASC'
    );
    res.json(result.rows);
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

    const result = await query<Category>(
      `INSERT INTO categories (name, slug)
       VALUES ($1, $2)
       RETURNING id AS "Id", name AS "Name", slug AS "Slug"`,
      [name.trim(), normalizedSlug]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}
