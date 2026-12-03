import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';

const TOKEN_ISSUER = 'everly-api';
const TOKEN_AUDIENCE = 'everly-gift-viewer';
export const VIEWER_TOKEN_TTL_SECONDS = 15 * 60;

function getViewerTokenSecret() {
  const secret = process.env.VIEWER_JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new ApiError(
      503,
      'VIEWER_AUTH_UNAVAILABLE',
      'VIEWER_JWT_SECRET must contain at least 32 bytes.',
    );
  }

  return secret;
}

export function createViewerToken(giftId) {
  const viewerSessionId = randomBytes(24).toString('base64url');
  const token = jwt.sign(
    { giftId: giftId.toString() },
    getViewerTokenSecret(),
    {
      algorithm: 'HS256',
      audience: TOKEN_AUDIENCE,
      expiresIn: VIEWER_TOKEN_TTL_SECONDS,
      issuer: TOKEN_ISSUER,
      jwtid: viewerSessionId,
    },
  );

  return { token, expiresIn: VIEWER_TOKEN_TTL_SECONDS };
}

export function verifyViewerToken(token) {
  const secret = getViewerTokenSecret();
  let payload;

  try {
    payload = jwt.verify(token, secret, {
      algorithms: ['HS256'],
      audience: TOKEN_AUDIENCE,
      issuer: TOKEN_ISSUER,
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(401, 'INVALID_VIEWER_TOKEN', 'The viewer token is invalid or expired.');
    }

    throw error;
  }

  if (
    typeof payload === 'string'
    || typeof payload.giftId !== 'string'
    || typeof payload.jti !== 'string'
    || typeof payload.exp !== 'number'
  ) {
    throw new ApiError(401, 'INVALID_VIEWER_TOKEN', 'The viewer token is invalid or expired.');
  }

  return {
    giftId: payload.giftId,
    viewerSessionId: payload.jti,
  };
}
