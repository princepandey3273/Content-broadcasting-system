const authService = require('../services/auth.service');
const { validationResult } = require('express-validator');

function showLogin(req, res) {
  res.render('auth/login', { title: 'Login', error: null });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.accepts(['html', 'json']) === 'json') {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    return res.render('auth/login', { title: 'Login', error: errors.array()[0].msg });
  }

  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    res.cookie('token', result.token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    if (req.accepts(['html', 'json']) === 'json') return res.json(result);
    return res.redirect(result.user.role === 'principal' ? '/principal/contents' : '/teacher/contents');
  } catch (error) {
    if (req.accepts(['html', 'json']) === 'json') throw error;
    return res.render('auth/login', { title: 'Login', error: error.message });
  }
}

function logout(req, res) {
  res.clearCookie('token');
  res.redirect('/auth/login');
}

module.exports = { showLogin, login, logout };
