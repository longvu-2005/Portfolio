import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { UPLOADS_DIR } from './config/multer';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import guestbookRoutes from './routes/guestbook.routes';
import projectRoutes from './routes/project.routes';
import settingsRoutes from './routes/settings.routes';
import timelineRoutes from './routes/timeline.routes';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/guestbook', guestbookRoutes);

// Centralized Error Handler
app.use(errorHandler);

export default app;
