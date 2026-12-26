import { Router } from 'express';
import {
  createTimelineItem,
  deleteTimelineItem,
  getTimeline,
  updateTimelineItem,
} from '../controllers/timeline.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getTimeline);
router.post('/', requireAuth, createTimelineItem);
router.put('/:id', requireAuth, updateTimelineItem);
router.delete('/:id', requireAuth, deleteTimelineItem);

export default router;
