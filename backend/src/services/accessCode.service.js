import bcrypt from 'bcryptjs';
import generateAccessCode from '../utils/generateAccessCode.js';

export async function createAccessCode() {
  const code = generateAccessCode();
  const hash = await bcrypt.hash(code, 10);

  return { code, hash };
}

export function compareAccessCode(code, hash) {
  return bcrypt.compare(code, hash);
}
