const { validationResult } = require('express-validator');
const Content = require('../models/content.model');
const User = require('../models/user.model');
const HttpError = require('../utils/http-error');

async function listContents(req, res) {
  const [contents, teachers] = await Promise.all([
    Content.listAll(req.query),
    User.listTeachers()
  ]);

  res.render('principal/contents', {
    title: 'Principal Review',
    contents,
    teachers,
    filters: req.query
  });
}

async function approve(req, res) {
  const updated = await Content.approve(req.params.id, req.user.id);
  if (!updated) throw new HttpError(404, 'Pending content not found');
  res.redirect('/principal/contents?status=pending');
}

async function reject(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new HttpError(422, errors.array()[0].msg);

  const updated = await Content.reject(req.params.id, req.user.id, req.body.rejection_reason.trim());
  if (!updated) throw new HttpError(404, 'Pending content not found');
  res.redirect('/principal/contents?status=pending');
}

module.exports = { listContents, approve, reject };
