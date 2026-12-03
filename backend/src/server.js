import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { validateProductionConfig } from './config/production.js';
import dns from "dns"

dns.setServers(["8.8.8.8", "1.1.1.1"])


const port = Number(process.env.PORT) || 5000;

try {
  validateProductionConfig();
  await connectDB();
  app.listen(port, () => {
    console.log(`Everly API listening on port ${port}.`);
    console.log(`CORS origin: ${process.env.CORS_ORIGIN || process.env.FRONTEND_BASE_URL || 'localhost development fallback'}`);
    console.log(`Gift share base: ${process.env.FRONTEND_BASE_URL || process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
    console.log(`Cloudinary: ${process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_API_SECRET !== process.env.CLOUDINARY_API_KEY ? 'configured' : 'missing or invalid API secret'}`);
    console.log(`Viewer auth: ${Buffer.byteLength(process.env.VIEWER_JWT_SECRET ?? '', 'utf8') >= 32 ? 'configured' : 'missing or too short'}`);
  });
} catch (error) {
  const detail = process.env.NODE_ENV === 'production'
    ? error.name
    : error.message ?? error.name;
  console.error('Failed to start Everly API:', detail);
  process.exitCode = 1;
}
