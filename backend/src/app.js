import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { publicStats } from './controllers/stats.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { rejectOperators } from './middleware/sanitize.js';
import { adminRouter } from './routes/admin.js';
import { appointmentsRouter } from './routes/appointments.js';
import { doctorPanelRouter } from './routes/doctorPanel.js';
import { doctorsRouter } from './routes/doctors.js';
import { paymentsRouter, webhookRouter } from './routes/payments.js';
import { usersRouter } from './routes/users.js';
import { BACKEND_ROOT, env } from './utils/env.js';
import { respond } from './utils/respond.js';

export function createApp() {
  const app = express();

  // The websites run on other ports, so they must be allowed to embed images from this one
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.CORS_ORIGINS }));
  if (env.NODE_ENV === 'development') app.use(morgan('dev'));

  app.use('/static', express.static(path.join(BACKEND_ROOT, 'public'), { maxAge: '1d' }));
  app.use('/uploads', express.static(env.UPLOAD_DIR, { maxAge: '1h', index: false }));

  app.use('/api/payments/webhook', webhookRouter);
  app.use(express.json({ limit: '100kb' }));
  app.use(rejectOperators);

  app.get('/api/health', (_req, res) => respond(res, { status: 'up' }));
  app.get('/api/stats', publicStats);
  app.use('/api/users', usersRouter);
  app.use('/api/doctors', doctorsRouter);
  app.use('/api/appointments', appointmentsRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/doctor', doctorPanelRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
