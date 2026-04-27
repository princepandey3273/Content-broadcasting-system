const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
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

function addTeacherForm(req, res) {
  res.render('principal/add-teacher', {
    title: 'Add Teacher',
    error: null,
    form: {}
  });
}

async function addTeacher(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('principal/add-teacher', {
      title: 'Add Teacher',
      error: errors.array()[0].msg,
      form: req.body
    });
  }

  try {
    const { name, email, password } = req.body;
    const existing = await User.findByEmail(email);
    if (existing) {
      return res.render('principal/add-teacher', {
        title: 'Add Teacher',
        error: 'Email is already in use',
        form: req.body
      });
    }

    const hash = await bcrypt.hash(password, 10);
    await User.createTeacher(name, email, hash);
    res.redirect('/principal/contents');
  } catch (error) {
    res.render('principal/add-teacher', {
      title: 'Add Teacher',
      error: error.message,
      form: req.body
    });
  }
}

module.exports = { listContents, approve, reject, addTeacherForm, addTeacher };
