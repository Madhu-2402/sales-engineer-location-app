const AuthService = require('../services/AuthService');
const AppError = require('../utils/AppError');

const authService = new AuthService();

class AuthController {
  async register(req, res) {
    const { username, email, password } = req.body;
    const user = await authService.register(username, email, password);
    res.status(201).json({
      message: 'User registered successfully',
      user: user.toPublicJSON(),
    });
  }

  async login(req, res) {
    const { username, password } = req.body;
    const { user, token } = await authService.login(username, password);
    res.json({
      message: 'Login successful',
      token,
      user: user.toPublicJSON(),
    });
  }

  async verify(req, res) {
    const authHeader = req.validatedHeaders.authorization;
    const parts = authHeader.split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
      throw AppError.unauthorized('Invalid Authorization header');
    }
    const decoded = authService.verifyToken(parts[1]);
    res.json({ valid: true, user: decoded });
  }
}

module.exports = AuthController;
