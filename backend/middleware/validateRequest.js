const AppError = require('../utils/AppError');

function formatZodIssues(error) {
  return error.issues.map((i) => ({
    path: i.path.join('.') || '(root)',
    message: i.message,
  }));
}

function validateRequest(partials) {
  return (req, res, next) => {
    try {
      if (partials.body) {
        req.body = partials.body.parse(req.body);
      }
      if (partials.query) {
        req.query = partials.query.parse(req.query);
      }
      if (partials.params) {
        req.params = partials.params.parse(req.params);
      }
      if (partials.headers) {
        const raw = req.headers;
        const subset = {};
        for (const key of Object.keys(partials.headers.shape)) {
          const v = raw[key.toLowerCase()] ?? raw[key];
          subset[key] = v;
        }
        const parsed = partials.headers.parse(subset);
        req.validatedHeaders = parsed;
      }
      next();
    } catch (e) {
      if (e.name === 'ZodError') {
        return next(AppError.validation(formatZodIssues(e)));
      }
      return next(e);
    }
  };
}

module.exports = validateRequest;
