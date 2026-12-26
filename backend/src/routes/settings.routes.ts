import { Router } from 'express';
import { uploadCvPdf } from '../config/multer';
import {
  getCvInfo,
  getTheme,
  getThemeMessages,
  updateTheme,
  updateThemeMessages,
  updateThemeMusic,
  uploadCv,
} from '../controllers/settings.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/theme', getTheme);
router.put('/theme', requireAuth, updateTheme);
router.put('/theme-music', requireAuth, updateThemeMusic);
router.get('/theme-messages', getThemeMessages);
router.put('/theme-messages', requireAuth, updateThemeMessages);
router.get('/cv', getCvInfo);
router.post('/cv', requireAuth, uploadCvPdf.single('cv'), uploadCv);

export default router;
