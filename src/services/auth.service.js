const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const HttpError = require('../utils/http-error');

async function login(email, password) {
  const user = await User.findByEmail(email);
  if (!user) throw new HttpError(401, 'Invalid email or password');

  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) throw new HttpError(401, 'Invalid email or password');

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET || 'development-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}

module.exports = { login };
