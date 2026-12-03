import ApiError from '../utils/ApiError.js';

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
  }

  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({
      error: {
        code: 'BAD_REQUEST',
        message: 'The request could not be processed.',
      },
    });
  }

  if (process.env.NODE_ENV === 'production') {
    console.error('Unhandled API error:', error.name ?? 'Error');
  } else {
    console.error('Unhandled API error:', error);
  }
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.',
    },
  });
}
