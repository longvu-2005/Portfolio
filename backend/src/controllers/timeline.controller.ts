import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { TimelineItem } from '../types/models';

const TIMELINE_SELECT_SQL = `
  SELECT
    id AS "Id",
    period AS "Period",
    title AS "Title",
    organization AS "Organization",
    description AS "Description",
    skills AS "Skills",
    item_type AS "ItemType",
    display_order AS "DisplayOrder",
    created_at AS "CreatedAt"
  FROM timeline_items
`;

export async function getTimeline(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await query<TimelineItem>(
      `${TIMELINE_SELECT_SQL} ORDER BY display_order ASC, id DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

export async function createTimelineItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { period, title, organization, description, skills, itemType, displayOrder } =
      req.body as {
        period?: string;
        title?: string;
        organization?: string;
        description?: string;
        skills?: string;
        itemType?: string;
        displayOrder?: number;
      };

    if (!period?.trim() || !title?.trim() || !organization?.trim()) {
      throw new AppError('Vui lòng nhập Thời gian, Tiêu đề và Tổ chức/Trường.', 400);
    }

    const result = await query<TimelineItem>(
      `INSERT INTO timeline_items
        (period, title, organization, description, skills, item_type, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING
         id AS "Id", period AS "Period", title AS "Title",
         organization AS "Organization", description AS "Description",
         skills AS "Skills", item_type AS "ItemType",
         display_order AS "DisplayOrder", created_at AS "CreatedAt"`,
      [
        period.trim(),
        title.trim(),
        organization.trim(),
        description?.trim() || null,
        skills?.trim() || null,
        itemType?.trim() || 'education',
        Number(displayOrder) || 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function updateTimelineItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID không hợp lệ.', 400);
    }

    const { period, title, organization, description, skills, itemType, displayOrder } =
      req.body as {
        period?: string;
        title?: string;
        organization?: string;
        description?: string;
        skills?: string;
        itemType?: string;
        displayOrder?: number;
      };

    if (!period?.trim() || !title?.trim() || !organization?.trim()) {
      throw new AppError('Vui lòng nhập Thời gian, Tiêu đề và Tổ chức/Trường.', 400);
    }

    const result = await query<TimelineItem>(
      `UPDATE timeline_items
       SET period = $1,
           title = $2,
           organization = $3,
           description = $4,
           skills = $5,
           item_type = $6,
           display_order = $7
       WHERE id = $8
       RETURNING
         id AS "Id", period AS "Period", title AS "Title",
         organization AS "Organization", description AS "Description",
         skills AS "Skills", item_type AS "ItemType",
         display_order AS "DisplayOrder", created_at AS "CreatedAt"`,
      [
        period.trim(),
        title.trim(),
        organization.trim(),
        description?.trim() || null,
        skills?.trim() || null,
        itemType?.trim() || 'education',
        Number(displayOrder) || 0,
        id,
      ]
    );

    if (!result.rows[0]) {
      throw new AppError('Không tìm thấy mốc thời gian.', 404);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

export async function deleteTimelineItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID không hợp lệ.', 400);
    }

    await query('DELETE FROM timeline_items WHERE id = $1', [id]);
    res.json({ message: 'Đã xóa mốc Timeline.', id });
  } catch (error) {
    next(error);
  }
}
