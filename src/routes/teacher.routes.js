const express = require('express');
const { body } = require('express-validator');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const asyncHandler = require('../utils/async-handler');
const teacherController = require('../controllers/teacher.controller');

const router = express.Router();

router.use(requireAuth, requireRole('teacher'));
router.get('/contents', asyncHandler(teacherController.dashboard));
router.get('/contents/new', teacherController.uploadForm);
router.post(
  '/contents',
  upload.single('file'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('duration_minutes').optional({ values: 'falsy' }).isInt({ min: 1, max: 1440 }).withMessage('Duration must be between 1 and 1440 minutes'),
  asyncHandler(teacherController.uploadContent)
);

module.exports = router;
