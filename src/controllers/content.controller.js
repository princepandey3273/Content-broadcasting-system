const Content = require('../models/content.model');
const { pickActiveContent, publicContentResponse } = require('../services/scheduler.service');

async function liveByTeacher(req, res) {
  const teacherSlug = req.params.teacherSlug;
  const teacherId = Number(String(teacherSlug).replace('teacher-', ''));

  if (!Number.isInteger(teacherId) || teacherId <= 0) {
    return res.json({ message: 'No content available', data: null });
  }

  const candidates = await Content.liveCandidates(teacherId, req.query.subject);
  const active = pickActiveContent(candidates);
  return res.json(publicContentResponse(active, req));
}

module.exports = { liveByTeacher };
