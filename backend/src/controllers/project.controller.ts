import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { query } from '../config/db';
import { AppError } from '../middlewares/error.middleware';
import { Project } from '../types/models';
import { optimizeUploadedMedia } from '../utils/imageOptimizer';
import { deleteFileFromStorage } from '../utils/supabaseStorage';

const PROJECT_SELECT_SQL = `
  SELECT
    p.id AS "Id",
    p.title AS "Title",
    p.description AS "Description",
    p.image_url AS "ImageUrl",
    p.media_type AS "MediaType",
    p.project_link AS "ProjectLink",
    p.category_id AS "CategoryId",
    c.name AS "CategoryName",
    c.slug AS "CategorySlug",
    p.event_year AS "EventYear",
    p.event_date AS "EventDate",
    p.location AS "Location",
    p.is_showreel AS "IsShowreel",
    p.is_featured AS "IsFeatured",
    p.like_count AS "LikeCount",
    p.created_at AS "CreatedAt",
    p.updated_at AS "UpdatedAt"
  FROM projects p
  INNER JOIN categories c ON p.category_id = c.id
`;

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
): { parsedDate: string | null; parsedYear: number | null } {
  let parsedDate: string | null = null;
  let parsedYear: number | null =
    eventYear && !Number.isNaN(Number(eventYear)) ? Number(eventYear) : null;

  if (eventDate && eventDate.trim()) {
    const d = new Date(eventDate.trim());
    if (!Number.isNaN(d.getTime())) {
      parsedDate = d.toISOString().slice(0, 10);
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

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (categoryId && !Number.isNaN(Number(categoryId))) {
      params.push(Number(categoryId));
      conditions.push(`p.category_id = $${params.length}`);
    }

    if (categorySlug && categorySlug.trim() && categorySlug !== 'all') {
      params.push(categorySlug.trim());
      conditions.push(`c.slug = $${params.length}`);
    }

    if (year && !Number.isNaN(Number(year))) {
      params.push(Number(year));
      conditions.push(`p.event_year = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(p.title ILIKE $${params.length} OR p.description ILIKE $${params.length})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query<Project>(
      `${PROJECT_SELECT_SQL} ${whereClause}
       ORDER BY COALESCE(p.event_date, p.created_at::date) DESC, p.created_at DESC, p.id DESC`,
      params
    );

    res.json(result.rows);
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

    const result = await query<Project>(
      `${PROJECT_SELECT_SQL} WHERE p.id = $1`,
      [id]
    );

    const project = result.rows[0];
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
  let savedUploadUrl: string | undefined;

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

    if (!title || !title.trim()) {
      throw new AppError('Tiêu đề không được để trống.', 400);
    }

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || Number.isNaN(parsedCategoryId)) {
      throw new AppError('Vui lòng chọn danh mục hợp lệ.', 400);
    }

    if (uploadedFile) {
      savedUploadUrl = await optimizeUploadedMedia(uploadedFile);
    }

    const resolvedImageUrl = savedUploadUrl || bodyImageUrl?.trim();
    if (!resolvedImageUrl) {
      throw new AppError('Vui lòng tải lên ảnh/video hoặc cung cấp URL.', 400);
    }

    const { parsedDate, parsedYear } = parseDateAndYear(eventDate, eventYear);
    const mediaType = resolveMediaType(uploadedFile, bodyMediaType, resolvedImageUrl);
    const showreelBool = parseBooleanFlag(isShowreel);
    const featuredBool = parseBooleanFlag(isFeatured);

    const insertResult = await query<{ id: number }>(
      `INSERT INTO projects
        (title, description, image_url, media_type, project_link, category_id, event_year, event_date, location, is_showreel, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        title.trim(),
        description?.trim() || null,
        resolvedImageUrl,
        mediaType,
        projectLink?.trim() || null,
        parsedCategoryId,
        parsedYear,
        parsedDate,
        location?.trim() || null,
        showreelBool,
        featuredBool,
      ]
    );

    const newId = insertResult.rows[0].id;
    const created = await query<Project>(
      `${PROJECT_SELECT_SQL} WHERE p.id = $1`,
      [newId]
    );

    res.status(201).json(created.rows[0]);
  } catch (error) {
    if (savedUploadUrl) {
      await deleteFileFromStorage(savedUploadUrl);
    }
    next(error);
  }
}

export async function bulkCreateImages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const files = (req.files as Express.Multer.File[] | undefined) || [];
  const uploadedUrls: string[] = [];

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
    const featuredBool = parseBooleanFlag(isFeatured);
    const baseTitle = title?.trim() || '';
    const createdProjects: Project[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fallbackName = path.basename(
        file.originalname,
        path.extname(file.originalname)
      );
      const itemTitle = baseTitle || fallbackName || 'Khoảnh khắc';

      const imageUrl = await optimizeUploadedMedia(file);
      uploadedUrls.push(imageUrl);

      const insertResult = await query<{ id: number }>(
        `INSERT INTO projects
          (title, description, image_url, media_type, project_link, category_id, event_year, event_date, location, is_showreel, is_featured)
         VALUES ($1, $2, $3, 'image', NULL, $4, $5, $6, $7, FALSE, $8)
         RETURNING id`,
        [
          itemTitle.slice(0, 200),
          description?.trim() || null,
          imageUrl,
          parsedCategoryId,
          parsedYear,
          parsedDate,
          location?.trim() || null,
          featuredBool,
        ]
      );

      const created = await query<Project>(
        `${PROJECT_SELECT_SQL} WHERE p.id = $1`,
        [insertResult.rows[0].id]
      );

      if (created.rows[0]) {
        createdProjects.push(created.rows[0]);
      }
    }

    res.status(201).json({
      count: createdProjects.length,
      projects: createdProjects,
    });
  } catch (error) {
    await Promise.all(uploadedUrls.map((url) => deleteFileFromStorage(url)));
    next(error);
  }
}

export async function updateProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedFile = getUploadedFile(req);
  let savedUploadUrl: string | undefined;

  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError('ID dự án không hợp lệ.', 400);
    }

    const existingResult = await query<{
      Id: number;
      ImageUrl: string;
      MediaType: 'image' | 'video';
    }>(
      'SELECT id AS "Id", image_url AS "ImageUrl", media_type AS "MediaType" FROM projects WHERE id = $1',
      [id]
    );

    const existing = existingResult.rows[0];
    if (!existing) {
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
      throw new AppError('Tiêu đề không được để trống.', 400);
    }

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || Number.isNaN(parsedCategoryId)) {
      throw new AppError('Vui lòng chọn danh mục hợp lệ.', 400);
    }

    if (uploadedFile) {
      savedUploadUrl = await optimizeUploadedMedia(uploadedFile);
    }

    const nextImageUrl = savedUploadUrl || bodyImageUrl?.trim() || existing.ImageUrl;
    const nextMediaType = uploadedFile
      ? resolveMediaType(uploadedFile)
      : bodyMediaType
        ? resolveMediaType(undefined, bodyMediaType, nextImageUrl)
        : nextImageUrl !== existing.ImageUrl
          ? resolveMediaType(undefined, undefined, nextImageUrl)
          : existing.MediaType;

    const { parsedDate, parsedYear } = parseDateAndYear(eventDate, eventYear);
    const showreelBool = parseBooleanFlag(isShowreel);
    const featuredBool = parseBooleanFlag(isFeatured);

    await query(
      `UPDATE projects
       SET title = $1,
           description = $2,
           image_url = $3,
           media_type = $4,
           project_link = $5,
           category_id = $6,
           event_year = $7,
           event_date = $8,
           location = $9,
           is_showreel = $10,
           is_featured = $11,
           updated_at = NOW()
       WHERE id = $12`,
      [
        title.trim(),
        description?.trim() || null,
        nextImageUrl,
        nextMediaType,
        projectLink?.trim() || null,
        parsedCategoryId,
        parsedYear,
        parsedDate,
        location?.trim() || null,
        showreelBool,
        featuredBool,
        id,
      ]
    );

    if (nextImageUrl !== existing.ImageUrl) {
      await deleteFileFromStorage(existing.ImageUrl);
    }

    const updated = await query<Project>(
      `${PROJECT_SELECT_SQL} WHERE p.id = $1`,
      [id]
    );

    res.json(updated.rows[0]);
  } catch (error) {
    if (savedUploadUrl) {
      await deleteFileFromStorage(savedUploadUrl);
    }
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

    const existingResult = await query<{ Id: number; ImageUrl: string }>(
      'SELECT id AS "Id", image_url AS "ImageUrl" FROM projects WHERE id = $1',
      [id]
    );

    const existing = existingResult.rows[0];
    if (!existing) {
      throw new AppError('Không tìm thấy dự án để xóa.', 404);
    }

    await query('DELETE FROM projects WHERE id = $1', [id]);
    await deleteFileFromStorage(existing.ImageUrl);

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

    const result = await query<{ id: number; likeCount: number }>(
      `UPDATE projects
       SET like_count = like_count + 1
       WHERE id = $1
       RETURNING id, like_count AS "likeCount"`,
      [id]
    );

    const updated = result.rows[0];
    if (!updated) {
      throw new AppError('Không tìm thấy khoảnh khắc.', 404);
    }

    res.json({ id: updated.id, likeCount: updated.likeCount });
  } catch (error) {
    next(error);
  }
}
