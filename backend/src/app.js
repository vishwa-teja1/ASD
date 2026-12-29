import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import preferencesRoutes from './routes/preferences.js';
import routinesRoutes from './routes/routines.js';
import tasksRoutes from './routes/tasks.js';
import screeningRoutes from './routes/screening.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'backend' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/preferences', preferencesRoutes);
  app.use('/api/routines', routinesRoutes);
  app.use('/api/tasks', tasksRoutes);
  app.use('/api/screening', screeningRoutes);

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: status === 500 ? 'Internal server error' : err.message,
    });
  });

  return app;
}
