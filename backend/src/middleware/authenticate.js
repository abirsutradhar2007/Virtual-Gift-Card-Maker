import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { getFirebaseAuth } from '../config/firebase.js';

export default async function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  const tokenMatch = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch) {
    return next(new ApiError(401, 'UNAUTHENTICATED', 'A Firebase ID token is required.'));
  }

  let decodedToken;
  try {
    decodedToken = await getFirebaseAuth().verifyIdToken(tokenMatch[1]);
  } catch {
    return next(new ApiError(401, 'INVALID_TOKEN', 'The Firebase ID token is invalid or expired.'));
  }

  const firebaseUid = decodedToken.uid;
  const email = decodedToken.email;

  if (!firebaseUid || !email) {
    return next(new ApiError(401, 'INVALID_TOKEN', 'The Firebase ID token must include a user ID and email.'));
  }

  try {
    try {
      req.user = await User.findOneAndUpdate(
        { firebaseUid },
        {
          $set: { email },
          $setOnInsert: {
            firebaseUid,
            ...(decodedToken.name ? { displayName: decodedToken.name } : {}),
          },
        },
        {
          upsert: true,
          returnDocument: 'after',
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      req.user = await User.findOne({ firebaseUid });
      if (!req.user) {
        throw error;
      }
    }

    return next();
  } catch (error) {
    return next(error);
  }
}
