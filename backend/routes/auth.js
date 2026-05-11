const express = require('express');
const rateLimit = require('express-rate-limit');
const AuthController = require('../controllers/AuthController');
const asyncHandler = require('../middleware/asyncHandler');
const validateRequest = require('../middleware/validateRequest');
const {
  registerBodySchema,
  loginBodySchema,
  verifyHeadersSchema,
} = require('../validators/authValidators');

const router = express.Router();
const authController = new AuthController();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests',
        requestId: req.requestId,
      },
    });
  },
});

const strictAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests',
        requestId: req.requestId,
      },
    });
  },
});

router.post(
  '/register',
  authLimiter,
  validateRequest({ body: registerBodySchema }),
  asyncHandler(authController.register.bind(authController))
);

router.post(
  '/login',
  strictAuthLimiter,
  validateRequest({ body: loginBodySchema }),
  asyncHandler(authController.login.bind(authController))
);

router.get(
  '/verify',
  authLimiter,
  validateRequest({ headers: verifyHeadersSchema }),
  asyncHandler(authController.verify.bind(authController))
);

module.exports = router;
