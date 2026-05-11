const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const userRepo = require('../repositories/UserRepository');
const AppError = require('../utils/AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '1h';

class AuthService {
  async register(username, email, password) {
    const existing =
      (await userRepo.findByUsername(username)) || (await userRepo.findByEmail(email));
    if (existing) {
      throw AppError.conflict('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const user = new User(id, username, email, hashedPassword);
    await userRepo.save(user);
    return user;
  }

  async login(username, password) {
    const user = await userRepo.findByUsername(username);
    if (!user || !user.password) {
      throw AppError.unauthorized('Invalid username or password');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw AppError.unauthorized('Invalid username or password');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );
    return { user, token };
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      throw AppError.unauthorized('Invalid or expired token');
    }
  }
}

module.exports = AuthService;
