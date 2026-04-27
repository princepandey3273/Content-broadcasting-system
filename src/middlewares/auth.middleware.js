const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/http-error');

function readToken(req) {
  const header = req.get('authorization');
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.token;
}

async function attachUserFromCookie(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) {
      res.locals.user = null;
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
    const [rows] = await pool.execute('SELECT id, name, email, role FROM users WHERE id = ?', [payload.sub]);
    
    if (rows.length > 0) {
      req.user = rows[0];
      res.locals.user = req.user;
    } else {
      res.locals.user = null;
    }
    return next();
  } catch (error) {
    res.locals.user = null;
    return next();
  }
}

function requireAuth(req, res, next) {
  if (req.user) return next();
  if (req.accepts(['html', 'json']) === 'html') return res.redirect('/auth/login');
  return next(new HttpError(401, 'Authentication required'));
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, 'Authentication required'));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, 'Forbidden'));
    return next();
  };
}

module.exports = { attachUserFromCookie, requireAuth, requireRole };
