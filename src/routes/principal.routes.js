const express = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const principalController = require('../controllers/principal.controller');

const router = express.Router();

router.use(requireAuth, requireRole('principal'));
router.get('/contents', asyncHandler(principalController.listContents));
router.post('/contents/:id/approve', asyncHandler(principalController.approve));
router.post(
  '/contents/:id/reject',
  body('rejection_reason').trim().notEmpty().withMessage('Rejection reason is required'),
  asyncHandler(principalController.reject)
);

module.exports = router;
