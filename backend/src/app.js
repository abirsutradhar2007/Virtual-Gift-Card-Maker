import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import userRoutes from './routes/user.routes.js';
import giftRoutes from './routes/gift.routes.js';
import viewerRoutes from './routes/viewer.routes.js';
import errorHandler from './middleware/errorHandler.js';
import { isFirebaseConfigured } from './config/firebase.js';

const app = express();
const originConfiguration = process.env.CORS_ORIGIN || process.env.FRONTEND_BASE_URL || '';
const configuredOrigins = originConfiguration
  ?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
  .map((origin) => {
    if (origin === '*') {
      throw new Error('CORS_ORIGIN must contain explicit frontend origins, not a wildcard.');
    }

    const parsedOrigin = new URL(origin);
    if (
      !['http:', 'https:'].includes(parsedOrigin.protocol)
      || ![parsedOrigin.origin, `${parsedOrigin.origin}/`].includes(origin)
    ) {
      throw new Error('CORS_ORIGIN entries must be HTTP or HTTPS origins without a path.');
    }

    return parsedOrigin.origin;
  });

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (configuredOrigins.includes(origin)) return callback(null, true);

    if (
      process.env.NODE_ENV !== 'production'
      && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    ) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME
    && process.env.CLOUDINARY_API_KEY
    && process.env.CLOUDINARY_API_SECRET
    && process.env.CLOUDINARY_API_SECRET !== process.env.CLOUDINARY_API_KEY
  );
  const viewerConfigured = Buffer.byteLength(process.env.VIEWER_JWT_SECRET ?? '', 'utf8') >= 32;
  const firebaseConfigured = isFirebaseConfigured();
  const status = databaseConnected && firebaseConfigured && cloudinaryConfigured && viewerConfigured
    ? 'ok'
    : 'degraded';

  return res.status(status === 'ok' ? 200 : 503).json({
    status,
    services: {
      database: databaseConnected ? 'connected' : 'disconnected',
      firebase: firebaseConfigured ? 'configured' : 'not_configured',
      cloudinary: cloudinaryConfigured ? 'configured' : 'not_configured',
      viewerAuth: viewerConfigured ? 'configured' : 'not_configured',
    },
  });
});

app.use('/api/v1/users', userRoutes);
app.use('/api/v1/gifts', giftRoutes);
app.use('/api/v1/viewer', viewerRoutes);
app.use((req, res) => {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found.',
    },
  });
});
app.use(errorHandler);

export default app;
