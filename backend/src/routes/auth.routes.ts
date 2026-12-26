import { Router } from 'express';
import {
  changePassword,
  createUser,
  getMe,
  listUsers,
  login,
} from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.get('/users', requireAuth, listUsers);
router.post('/users', requireAuth, createUser);
router.put('/change-password', requireAuth, changePassword);

export default router;
