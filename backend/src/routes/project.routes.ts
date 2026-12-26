import { Router } from 'express';
import { uploadImages, uploadMedia } from '../config/multer';
import {
  bulkCreateImages,
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  likeProject,
  updateProject,
} from '../controllers/project.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

const mediaUploadMiddleware = uploadMedia.fields([
  { name: 'media', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

router.get('/', getProjects);
router.post(
  '/bulk-images',
  requireAuth,
  uploadImages.array('images', 20),
  bulkCreateImages
);
router.post('/:id/like', likeProject);
router.get('/:id', getProjectById);
router.post('/', requireAuth, mediaUploadMiddleware, createProject);
router.put('/:id', requireAuth, mediaUploadMiddleware, updateProject);
router.delete('/:id', requireAuth, deleteProject);

export default router;
