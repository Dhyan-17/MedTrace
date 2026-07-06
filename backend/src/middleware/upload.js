const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const BOOKS_DIR = path.join(process.cwd(), 'uploads', 'books');
const DOCS_DIR = path.join(process.cwd(), 'uploads', 'documents');
[BOOKS_DIR, DOCS_DIR].forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

// Structured filename: <entityId>-<timestamp>-<originalname>
const makeStorage = (dest) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const entityId = req.params.id || req.user?.sub || 'unknown';
      const timestamp = Date.now();
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${entityId}-${timestamp}-${safe}`);
    },
  });

// PDF only for books
const bookFilter = (_req, file, cb) => {
  if (file.mimetype === 'application/pdf') return cb(null, true);
  cb(new Error('Only PDF files are allowed for books'), false);
};

// PDF or images for documents
const documentFilter = (_req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only PDF or image files are allowed for documents'), false);
};

const uploadBook = multer({
  storage: makeStorage(BOOKS_DIR),
  fileFilter: bookFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

const uploadDocument = multer({
  storage: makeStorage(DOCS_DIR),
  fileFilter: documentFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

module.exports = { uploadBook, uploadDocument };
