import { Router } from 'express';
import { uploadMusicMp3 } from '../config/multer';
import {
  deleteMusicTrack,
  getMusicTracks,
  uploadMusicTrack,
} from '../controllers/music.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getMusicTracks);
router.post('/upload', requireAuth, uploadMusicMp3.single('music'), uploadMusicTrack);
router.delete('/:id', requireAuth, deleteMusicTrack);

export default router;
