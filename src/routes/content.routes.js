const express = require('express');
const asyncHandler = require('../utils/async-handler');
const contentController = require('../controllers/content.controller');

const router = express.Router();

router.get('/live/:teacherSlug', asyncHandler(contentController.liveByTeacher));

module.exports = router;
