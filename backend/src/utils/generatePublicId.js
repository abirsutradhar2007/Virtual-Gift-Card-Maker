import { randomBytes } from 'node:crypto';

export default function generatePublicId() {
  return randomBytes(18).toString('base64url');
}
