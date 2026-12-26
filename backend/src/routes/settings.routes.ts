import { Router } from 'express';
import { uploadCvPdf, uploadMusicMp3 } from '../config/multer';
import {
  getCvInfo,
  getTheme,
  getThemeMessages,
  getThemeMusic,
  updateTheme,
  updateThemeMessages,
  updateThemeMusic,
  uploadCv,
  uploadThemeMusicFile,
} from '../controllers/settings.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/theme', getTheme);
router.put('/theme', requireAuth, updateTheme);
router.get('/theme-music', getThemeMusic);
router.put('/theme-music', requireAuth, updateThemeMusic);
router.post(
  '/theme-music/upload',
  requireAuth,
  uploadMusicMp3.single('music'),
  uploadThemeMusicFile
);
router.get('/theme-messages', getThemeMessages);
router.put('/theme-messages', requireAuth, updateThemeMessages);
router.get('/cv', getCvInfo);
router.post('/cv', requireAuth, uploadCvPdf.single('cv'), uploadCv);

export default router;
