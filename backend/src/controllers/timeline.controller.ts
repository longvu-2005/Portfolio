import { NextFunction, Request, Response } from 'express';
import { getPool, sql } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { TimelineItem } from '../types/models';

export async function getTimeline(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query<TimelineItem>(
        `SELECT Id, Period, Title, Organization, Description, Skills, ItemType, DisplayOrder, CreatedAt
         FROM dbo.TimelineItems
         ORDER BY DisplayOrder ASC, Id DESC`
      );
    res.json(result.recordset);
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

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Period', sql.NVarChar(100), period.trim())
      .input('Title', sql.NVarChar(200), title.trim())
      .input('Organization', sql.NVarChar(200), organization.trim())
      .input('Description', sql.NVarChar(sql.MAX), description?.trim() || null)
      .input('Skills', sql.NVarChar(500), skills?.trim() || null)
      .input('ItemType', sql.NVarChar(50), itemType?.trim() || 'education')
      .input('DisplayOrder', sql.Int, Number(displayOrder) || 0)
      .query<TimelineItem>(
        `INSERT INTO dbo.TimelineItems
          (Period, Title, Organization, Description, Skills, ItemType, DisplayOrder)
         OUTPUT INSERTED.*
         VALUES (@Period, @Title, @Organization, @Description, @Skills, @ItemType, @DisplayOrder)`
      );

    res.status(201).json(result.recordset[0]);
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

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, id)
      .input('Period', sql.NVarChar(100), period.trim())
      .input('Title', sql.NVarChar(200), title.trim())
      .input('Organization', sql.NVarChar(200), organization.trim())
      .input('Description', sql.NVarChar(sql.MAX), description?.trim() || null)
      .input('Skills', sql.NVarChar(500), skills?.trim() || null)
      .input('ItemType', sql.NVarChar(50), itemType?.trim() || 'education')
      .input('DisplayOrder', sql.Int, Number(displayOrder) || 0)
      .query<TimelineItem>(
        `UPDATE dbo.TimelineItems
         SET Period = @Period,
             Title = @Title,
             Organization = @Organization,
             Description = @Description,
             Skills = @Skills,
             ItemType = @ItemType,
             DisplayOrder = @DisplayOrder
         OUTPUT INSERTED.*
         WHERE Id = @Id`
      );

    if (!result.recordset[0]) {
      throw new AppError('Không tìm thấy mốc thời gian.', 404);
    }

    res.json(result.recordset[0]);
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

    const pool = await getPool();
    await pool
      .request()
      .input('Id', sql.Int, id)
      .query('DELETE FROM dbo.TimelineItems WHERE Id = @Id');

    res.json({ message: 'Đã xóa mốc Timeline.', id });
  } catch (error) {
    next(error);
  }
}
