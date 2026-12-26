import { Router } from 'express';
import {
  createGuestbookEntry,
  deleteGuestbookEntry,
  getAllGuestbookAdmin,
  getApprovedGuestbook,
  toggleApproveGuestbook,
} from '../controllers/guestbook.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getApprovedGuestbook);
router.post('/', createGuestbookEntry);
router.get('/admin', requireAuth, getAllGuestbookAdmin);
router.put('/:id/approve', requireAuth, toggleApproveGuestbook);
router.delete('/:id', requireAuth, deleteGuestbookEntry);

export default router;
