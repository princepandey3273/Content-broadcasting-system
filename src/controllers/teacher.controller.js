const { validationResult } = require('express-validator');
const Content = require('../models/content.model');
const HttpError = require('../utils/http-error');
const { convertToUtcSqlFormat } = require('../utils/date');

async function dashboard(req, res) {
  const contents = await Content.listByTeacher(req.user.id);
  res.render('teacher/contents', {
    title: 'Teacher Contents',
    contents,
    error: null
  });
}

function uploadForm(req, res) {
  res.render('teacher/upload', {
    title: 'Upload Content',
    error: null,
    form: {}
  });
}

async function uploadContent(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('teacher/upload', {
      title: 'Upload Content',
      error: errors.array()[0].msg,
      form: req.body
    });
  }

  if (!req.file) throw new HttpError(400, 'File is required');

  const startTime = convertToUtcSqlFormat(req.body.start_time);
  const endTime = convertToUtcSqlFormat(req.body.end_time);
  if (req.body.start_time && !startTime) throw new HttpError(422, 'Start time is invalid');
  if (req.body.end_time && !endTime) throw new HttpError(422, 'End time is invalid');
  if (startTime && endTime && new Date(`${startTime}Z`) >= new Date(`${endTime}Z`)) {
    throw new HttpError(422, 'End time must be after start time');
  }

  const subject = req.body.subject.trim().toLowerCase();
  const contentId = await Content.createContent({
    title: req.body.title.trim(),
    description: req.body.description?.trim(),
    subject,
    filePath: `uploads/${req.file.filename}`,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    uploadedBy: req.user.id,
    startTime,
    endTime
  });

  await Content.createSchedule(contentId, subject, req.body.duration_minutes || 5);
  return res.redirect('/teacher/contents');
}

module.exports = { dashboard, uploadForm, uploadContent };
