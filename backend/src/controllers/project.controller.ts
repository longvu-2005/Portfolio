import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { getPool, sql } from '../config/db';
import { UPLOADS_DIR } from '../config/multer';
import { AppError } from '../middlewares/error.middleware';
import { Project } from '../types/models';
import { optimizeUploadedMedia } from '../utils/imageOptimizer';

const PROJECT_SELECT_SQL = `
  SELECT
    p.Id,
    p.Title,
    p.Description,
    p.ImageUrl,
    p.MediaType,
    p.ProjectLink,
    p.CategoryId,
    c.Name AS CategoryName,
    c.Slug AS CategorySlug,
    p.EventYear,
    p.EventDate,
    p.Location,
    p.IsShowreel,
    p.IsFeatured,
    p.LikeCount,
    p.CreatedAt,
    p.UpdatedAt
  FROM dbo.Projects p
  INNER JOIN dbo.Categories c ON p.CategoryId = c.Id
`;

function removeLocalUpload(imageUrl?: string | null): void {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) console.warn('[Cleanup] Không thể xóa file cũ:', fullPath, err);
    });
  }
}

function getUploadedFile(req: Request): Express.Multer.File | undefined {
  if (req.file) return req.file;
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  return files?.media?.[0] || files?.image?.[0];
}

function resolveMediaType(
  file: Express.Multer.File | undefined,
  bodyMediaType?: string,
  url?: string
): 'image' | 'video' {
  if (file) {
    return file.mimetype.startsWith('video/') ? 'video' : 'image';
  }
  if (bodyMediaType === 'video') return 'video';
  if (url && /\.(mp4|webm)(\?.*)?$/i.test(url)) return 'video';
  return 'image';
}

function parseBooleanFlag(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1';
  }
  return false;
}

function parseDateAndYear(
  eventDate?: string,
  eventYear?: string
): { parsedDate: Date | null; parsedYear: number | null } {
  let parsedDate: Date | null = null;
  let parsedYear: number | null =
    eventYear && !Number.isNaN(Number(eventYear)) ? Number(eventYear) : null;

  if (eventDate && eventDate.trim()) {
    const d = new Date(eventDate.trim());
    if (!Number.isNaN(d.getTime())) {
      parsedDate = d;
      if (!parsedYear) {
        parsedYear = d.getUTCFullYear();
      }
    }
  }

  return { parsedDate, parsedYear };
}

export async function getProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { categoryId, categorySlug, year, search } = req.query as {
      categoryId?: string;
      categorySlug?: string;
      year?: string;
      search?: string;
    };

    const pool = await getPool();
    const request = pool.request();
    const conditions: string[] = [];

    if (categoryId && !Number.isNaN(Number(categoryId))) {
      conditions.push('p.CategoryId = @CategoryId');
      request.input('CategoryId', sql.Int, Number(categoryId));
    }

    if (categorySlug && categorySlug.trim() && categorySlug !== 'all') {
      conditions.push('c.Slug = @CategorySlug');
      request.input('CategorySlug', sql.NVarChar(100), categorySlug.trim());
    }

    if (year && !Number.isNaN(Number(year))) {
      conditions.push('p.EventYear = @EventYear');
      request.input('EventYear', sql.Int, Number(year));
    }

    if (search && search.trim()) {
      conditions.push('(p.Title LIKE @Search OR p.Description LIKE @Search)');
      request.input('Search', sql.NVarChar(250), `%${search.trim()}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await request.query<Project>(
      `${PROJECT_SELECT_SQL} ${whereClause}
       ORDER BY COALESCE(p.EventDate, CAST(p.CreatedAt AS DATE)) DESC, p.CreatedAt DESC, p.Id DESC`
    );

    res.json(result.recordset);
  } catch (error) {
    next(error);
  }
}

export async function getProjectById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID dự án không hợp lệ.', 400);
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<Project>(`${PROJECT_SELECT_SQL} WHERE p.Id = @Id`);

    const project = result.recordset[0];
    if (!project) {
      throw new AppError('Không tìm thấy dự án.', 404);
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
}

export async function createProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedFile = getUploadedFile(req);
  try {
    const {
      title,
      description,
      projectLink,
      categoryId,
      imageUrl: bodyImageUrl,
      mediaType: bodyMediaType,
      eventYear,
      eventDate,
      location,
      isShowreel,
      isFeatured,
    } = req.body as {
      title?: string;
      description?: string;
      projectLink?: string;
      categoryId?: string;
      imageUrl?: string;
      mediaType?: string;
      eventYear?: string;
      eventDate?: string;
      location?: string;
      isShowreel?: string | boolean;
      isFeatured?: string | boolean;
    };

    let savedUploadUrl: string | undefined;
    if (uploadedFile) {
      savedUploadUrl = await optimizeUploadedMedia(uploadedFile);
    }
    const resolvedImageUrl = savedUploadUrl || bodyImageUrl?.trim();

    if (!title || !title.trim()) {
      if (savedUploadUrl) removeLocalUpload(savedUploadUrl);
      throw new AppError('Tiêu đề không được để trống.', 400);
    }

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || Number.isNaN(parsedCategoryId)) {
      if (savedUploadUrl) removeLocalUpload(savedUploadUrl);
      throw new AppError('Vui lòng chọn danh mục hợp lệ.', 400);
    }

    if (!resolvedImageUrl) {
      throw new AppError('Vui lòng tải lên ảnh/video hoặc cung cấp URL.', 400);
    }

    const { parsedDate, parsedYear } = parseDateAndYear(eventDate, eventYear);
    const mediaType = resolveMediaType(uploadedFile, bodyMediaType, resolvedImageUrl);
    const showreelBit = parseBooleanFlag(isShowreel) ? 1 : 0;
    const featuredBit = parseBooleanFlag(isFeatured) ? 1 : 0;

    const pool = await getPool();
    const insertResult = await pool
      .request()
      .input('Title', sql.NVarChar(200), title.trim())
      .input('Description', sql.NVarChar(sql.MAX), description?.trim() || null)
      .input('ImageUrl', sql.NVarChar(500), resolvedImageUrl)
      .input('MediaType', sql.NVarChar(10), mediaType)
      .input('ProjectLink', sql.NVarChar(500), projectLink?.trim() || null)
      .input('CategoryId', sql.Int, parsedCategoryId)
      .input('EventYear', sql.Int, parsedYear)
      .input('EventDate', sql.Date, parsedDate)
      .input('Location', sql.NVarChar(200), location?.trim() || null)
      .input('IsShowreel', sql.Bit, showreelBit)
      .input('IsFeatured', sql.Bit, featuredBit)
      .query<{ Id: number }>(
        `INSERT INTO dbo.Projects
          (Title, Description, ImageUrl, MediaType, ProjectLink, CategoryId, EventYear, EventDate, Location, IsShowreel, IsFeatured)
         OUTPUT INSERTED.Id
         VALUES
          (@Title, @Description, @ImageUrl, @MediaType, @ProjectLink, @CategoryId, @EventYear, @EventDate, @Location, @IsShowreel, @IsFeatured)`
      );

    const newId = insertResult.recordset[0].Id;
    const created = await pool
      .request()
      .input('Id', sql.Int, newId)
      .query<Project>(`${PROJECT_SELECT_SQL} WHERE p.Id = @Id`);

    res.status(201).json(created.recordset[0]);
  } catch (error) {
    if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
    next(error);
  }
}

export async function bulkCreateImages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const files = (req.files as Express.Multer.File[] | undefined) || [];
  try {
    if (files.length === 0) {
      throw new AppError('Vui lòng chọn ít nhất 1 ảnh để tải lên.', 400);
    }

    const { title, categoryId, eventDate, eventYear, location, description, isFeatured } =
      req.body as {
        title?: string;
        categoryId?: string;
        eventDate?: string;
        eventYear?: string;
        location?: string;
        description?: string;
        isFeatured?: string | boolean;
      };

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || Number.isNaN(parsedCategoryId)) {
      throw new AppError('Vui lòng chọn danh mục hợp lệ.', 400);
    }

    const { parsedDate, parsedYear } = parseDateAndYear(eventDate, eventYear);
    const featuredBit = parseBooleanFlag(isFeatured) ? 1 : 0;
    const baseTitle = title?.trim() || '';
    const pool = await getPool();
    const createdProjects: Project[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fallbackName = path.basename(
        file.originalname,
        path.extname(file.originalname)
      );
      const itemTitle = baseTitle || fallbackName || 'Khoảnh khắc';

      const imageUrl = await optimizeUploadedMedia(file);

      const insertResult = await pool
        .request()
        .input('Title', sql.NVarChar(200), itemTitle.slice(0, 200))
        .input('Description', sql.NVarChar(sql.MAX), description?.trim() || null)
        .input('ImageUrl', sql.NVarChar(500), imageUrl)
        .input('MediaType', sql.NVarChar(10), 'image')
        .input('CategoryId', sql.Int, parsedCategoryId)
        .input('EventYear', sql.Int, parsedYear)
        .input('EventDate', sql.Date, parsedDate)
        .input('Location', sql.NVarChar(200), location?.trim() || null)
        .input('IsShowreel', sql.Bit, 0)
        .input('IsFeatured', sql.Bit, featuredBit)
        .query<{ Id: number }>(
          `INSERT INTO dbo.Projects
            (Title, Description, ImageUrl, MediaType, ProjectLink, CategoryId, EventYear, EventDate, Location, IsShowreel, IsFeatured)
           OUTPUT INSERTED.Id
           VALUES
            (@Title, @Description, @ImageUrl, @MediaType, NULL, @CategoryId, @EventYear, @EventDate, @Location, @IsShowreel, @IsFeatured)`
        );

      const created = await pool
        .request()
        .input('Id', sql.Int, insertResult.recordset[0].Id)
        .query<Project>(`${PROJECT_SELECT_SQL} WHERE p.Id = @Id`);

      if (created.recordset[0]) {
        createdProjects.push(created.recordset[0]);
      }
    }

    res.status(201).json({
      count: createdProjects.length,
      projects: createdProjects,
    });
  } catch (error) {
    files.forEach((f) => removeLocalUpload(`/uploads/${f.filename}`));
    next(error);
  }
}

export async function updateProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedFile = getUploadedFile(req);
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
      throw new AppError('ID dự án không hợp lệ.', 400);
    }

    const pool = await getPool();
    const existingResult = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<Project>(
        'SELECT Id, ImageUrl, MediaType FROM dbo.Projects WHERE Id = @Id'
      );

    const existing = existingResult.recordset[0];
    if (!existing) {
      if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
      throw new AppError('Không tìm thấy dự án để cập nhật.', 404);
    }

    const {
      title,
      description,
      projectLink,
      categoryId,
      imageUrl: bodyImageUrl,
      mediaType: bodyMediaType,
      eventYear,
      eventDate,
      location,
      isShowreel,
      isFeatured,
    } = req.body as {
      title?: string;
      description?: string;
      projectLink?: string;
      categoryId?: string;
      imageUrl?: string;
      mediaType?: string;
      eventYear?: string;
      eventDate?: string;
      location?: string;
      isShowreel?: string | boolean;
      isFeatured?: string | boolean;
    };

    if (!title || !title.trim()) {
      if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
      throw new AppError('Tiêu đề không được để trống.', 400);
    }

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || Number.isNaN(parsedCategoryId)) {
      if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
      throw new AppError('Vui lòng chọn danh mục hợp lệ.', 400);
    }

    const nextImageUrl = uploadedFile
      ? await optimizeUploadedMedia(uploadedFile)
      : bodyImageUrl?.trim() || existing.ImageUrl;
    const nextMediaType = uploadedFile
      ? resolveMediaType(uploadedFile)
      : bodyMediaType
        ? resolveMediaType(undefined, bodyMediaType, nextImageUrl)
        : nextImageUrl !== existing.ImageUrl
          ? resolveMediaType(undefined, undefined, nextImageUrl)
          : existing.MediaType;

    const { parsedDate, parsedYear } = parseDateAndYear(eventDate, eventYear);
    const showreelBit = parseBooleanFlag(isShowreel) ? 1 : 0;
    const featuredBit = parseBooleanFlag(isFeatured) ? 1 : 0;

    await pool
      .request()
      .input('Id', sql.Int, id)
      .input('Title', sql.NVarChar(200), title.trim())
      .input('Description', sql.NVarChar(sql.MAX), description?.trim() || null)
      .input('ImageUrl', sql.NVarChar(500), nextImageUrl)
      .input('MediaType', sql.NVarChar(10), nextMediaType)
      .input('ProjectLink', sql.NVarChar(500), projectLink?.trim() || null)
      .input('CategoryId', sql.Int, parsedCategoryId)
      .input('EventYear', sql.Int, parsedYear)
      .input('EventDate', sql.Date, parsedDate)
      .input('Location', sql.NVarChar(200), location?.trim() || null)
      .input('IsShowreel', sql.Bit, showreelBit)
      .input('IsFeatured', sql.Bit, featuredBit)
      .query(
        `UPDATE dbo.Projects
         SET Title = @Title,
             Description = @Description,
             ImageUrl = @ImageUrl,
             MediaType = @MediaType,
             ProjectLink = @ProjectLink,
             CategoryId = @CategoryId,
             EventYear = @EventYear,
             EventDate = @EventDate,
             Location = @Location,
             IsShowreel = @IsShowreel,
             IsFeatured = @IsFeatured,
             UpdatedAt = SYSUTCDATETIME()
         WHERE Id = @Id`
      );

    if (nextImageUrl !== existing.ImageUrl) {
      removeLocalUpload(existing.ImageUrl);
    }

    const updated = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<Project>(`${PROJECT_SELECT_SQL} WHERE p.Id = @Id`);

    res.json(updated.recordset[0]);
  } catch (error) {
    if (uploadedFile) removeLocalUpload(`/uploads/${uploadedFile.filename}`);
    next(error);
  }
}

export async function deleteProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID dự án không hợp lệ.', 400);
    }

    const pool = await getPool();
    const existingResult = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<{ Id: number; ImageUrl: string }>(
        'SELECT Id, ImageUrl FROM dbo.Projects WHERE Id = @Id'
      );

    const existing = existingResult.recordset[0];
    if (!existing) {
      throw new AppError('Không tìm thấy dự án để xóa.', 404);
    }

    await pool
      .request()
      .input('Id', sql.Int, id)
      .query('DELETE FROM dbo.Projects WHERE Id = @Id');

    removeLocalUpload(existing.ImageUrl);
    res.json({ message: 'Đã xóa dự án thành công.', id });
  } catch (error) {
    next(error);
  }
}

export async function likeProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID dự án không hợp lệ.', 400);
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Id', sql.Int, id)
      .query<{ Id: number; LikeCount: number }>(
        `UPDATE dbo.Projects
         SET LikeCount = LikeCount + 1
         OUTPUT INSERTED.Id, INSERTED.LikeCount
         WHERE Id = @Id`
      );

    const updated = result.recordset[0];
    if (!updated) {
      throw new AppError('Không tìm thấy khoảnh khắc.', 404);
    }

    res.json({ id: updated.Id, likeCount: updated.LikeCount });
  } catch (error) {
    next(error);
  }
}
