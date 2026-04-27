const path = require('path');
const multer = require('multer');
const HttpError = require('../utils/http-error');

const uploadDir = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');
const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/gif']);
const maxSize = Number(process.env.MAX_UPLOAD_MB || 10) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: maxSize },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new HttpError(400, 'Only JPG, PNG, and GIF files are allowed'));
    }
    return cb(null, true);
  }
});

module.exports = upload;
