import ApiError from '../utils/ApiError.js';
import { verifyViewerToken } from '../services/viewerToken.service.js';

export default function verifyViewer(req, res, next) {
  const authorization = req.get('authorization');
  const tokenMatch = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch) {
    return next(new ApiError(401, 'UNAUTHENTICATED', 'A viewer token is required.'));
  }

  try {
    req.viewer = verifyViewerToken(tokenMatch[1]);
    return next();
  } catch (error) {
    return next(error);
  }
}
