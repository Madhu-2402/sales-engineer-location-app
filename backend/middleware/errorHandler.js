const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function sendError(res, statusCode, code, message, requestId, details) {
  res.status(statusCode).json({
    error: {
      code,
      message,
      requestId,
      ...(details && details.length ? { details } : {}),
    },
  });
}

function errorHandler(err, req, res, next) {
  const requestId = req.requestId || 'unknown';

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', { requestId, code: err.code });
    }
    return sendError(res, err.statusCode, err.code, err.message, requestId, err.details);
  }

  logger.error('Unhandled error', { requestId, name: err.name });
  return sendError(
    res,
    500,
    'INTERNAL_ERROR',
    'An unexpected error occurred',
    requestId,
    undefined
  );
}

module.exports = errorHandler;
