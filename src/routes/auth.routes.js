const express = require('express');
const { body } = require('express-validator');
const asyncHandler = require('../utils/async-handler');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.get('/login', authController.showLogin);
router.post(
  '/login',
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  asyncHandler(authController.login)
);
router.post('/logout', authController.logout);

module.exports = router;
