class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }

  static validation(details) {
    return new AppError(400, 'VALIDATION_FAILED', 'Invalid request', details);
  }

  static unauthorized(message = 'Authentication required') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static conflict(message = 'Resource conflict') {
    return new AppError(409, 'CONFLICT', message);
  }

  static tooManyRequests() {
    return new AppError(429, 'RATE_LIMITED', 'Too many requests');
  }

  static internal() {
    return new AppError(500, 'INTERNAL_ERROR', 'An unexpected error occurred');
  }
}

module.exports = AppError;
