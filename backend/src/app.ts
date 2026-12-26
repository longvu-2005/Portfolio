import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import guestbookRoutes from './routes/guestbook.routes';
import musicRoutes from './routes/music.routes';
import projectRoutes from './routes/project.routes';
import settingsRoutes from './routes/settings.routes';
import timelineRoutes from './routes/timeline.routes';

const app = express();

const normalizeOrigin = (url?: string) => url?.trim().replace(/\/+$/, '');

const allowedOrigins = Array.from(
  new Set(
    [
      ...env.corsOrigins,
      'http://localhost:5174',
      'http://localhost:5173',
      'https://portfolio-long-vu-proo.vercel.app',
      process.env.FRONTEND_URL,
      process.env.CLIENT_URL,
      process.env.CORS_ORIGIN,
    ]
      .map(normalizeOrigin)
      .filter(Boolean) as string[]
  )
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin)!)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).send('OK');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/guestbook', guestbookRoutes);
app.use('/api/music', musicRoutes);

// Centralized Error Handler
app.use(errorHandler);

export default app;