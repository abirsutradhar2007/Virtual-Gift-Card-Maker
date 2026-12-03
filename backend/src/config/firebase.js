import { existsSync } from 'node:fs';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

let firebaseApp;

export function getFirebaseAuth() {
  if (!firebaseApp) {
    let credential;

    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      credential = cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON));
    } else if (
      process.env.FIREBASE_PROJECT_ID
      && process.env.FIREBASE_CLIENT_EMAIL
      && process.env.FIREBASE_PRIVATE_KEY
    ) {
      credential = cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
    } else {
      credential = applicationDefault();
    }

    firebaseApp = getApps()[0] ?? initializeApp({
      credential,
      ...(process.env.FIREBASE_PROJECT_ID
        ? { projectId: process.env.FIREBASE_PROJECT_ID }
        : {}),
    });
  }

  return getAuth(firebaseApp);
}

export function isFirebaseConfigured() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const credentials = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      return Boolean(credentials.project_id && credentials.client_email && credentials.private_key);
    } catch {
      return false;
    }
  }

  if (
    process.env.FIREBASE_PROJECT_ID
    && process.env.FIREBASE_CLIENT_EMAIL
    && process.env.FIREBASE_PRIVATE_KEY
  ) {
    return true;
  }

  return Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS
    && existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS),
  );
}
