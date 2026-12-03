import { existsSync } from 'node:fs';

function hasFirebaseCredentials() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const credentials = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      return Boolean(credentials.project_id && credentials.client_email && credentials.private_key);
    } catch {
      return false;
    }
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  }

  return Boolean(
    (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY)
    || process.env.GOOGLE_CLOUD_PROJECT
    || process.env.GCLOUD_PROJECT
  );
}

export function validateProductionConfig() {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const missing = [];

  if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!process.env.FRONTEND_BASE_URL) {
    missing.push('FRONTEND_BASE_URL');
  } else {
    try {
      const frontendUrl = new URL(process.env.FRONTEND_BASE_URL);
      if (!['http:', 'https:'].includes(frontendUrl.protocol)) {
        missing.push('FRONTEND_BASE_URL');
      }
    } catch {
      missing.push('FRONTEND_BASE_URL');
    }
  }
  if (!hasFirebaseCredentials()) missing.push('Firebase Admin credentials');
  if (!process.env.CLOUDINARY_CLOUD_NAME) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!process.env.CLOUDINARY_API_KEY) missing.push('CLOUDINARY_API_KEY');
  if (!process.env.CLOUDINARY_API_SECRET) missing.push('CLOUDINARY_API_SECRET');
  if (Buffer.byteLength(process.env.VIEWER_JWT_SECRET ?? '', 'utf8') < 32) {
    missing.push('VIEWER_JWT_SECRET (at least 32 bytes)');
  }

  if (missing.length > 0) {
    throw new Error(`Production configuration is missing or invalid: ${missing.join(', ')}.`);
  }
}
