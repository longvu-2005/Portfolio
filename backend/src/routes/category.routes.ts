import { Router } from 'express';
import { createCategory, getCategories } from '../controllers/category.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getCategories);
router.post('/', requireAuth, createCategory);

export default router;
