const path = require('path');
const fs = require('fs');
const Book = require('../models/Book');
const BookAccessLog = require('../models/BookAccessLog');

/**
 * GET /api/admin/books?semester=&field=&sort=
 */
async function getBooks(req, res, next) {
  try {
    const filter = {};
    if (req.query.semester) filter.semester = parseInt(req.query.semester, 10);
    if (req.query.field) filter.fieldTag = req.query.field;

    const sortMap = { title_asc: { title: 1 }, semester_asc: { semester: 1 }, accessCount_desc: { accessCount: -1 } };
    const sortObj = sortMap[req.query.sort] || { createdAt: -1 };

    const books = await Book.find(filter).sort(sortObj).populate('uploadedBy', 'name');
    return res.status(200).json({ success: true, data: { books } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/books (multipart)
 */
async function createBook(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'PDF file required', code: 'NO_FILE' });
    const { title, semester, fieldTag } = req.body;
    if (!title || !semester || !fieldTag) {
      return res.status(400).json({ success: false, message: 'title, semester, and fieldTag are required', code: 'VALIDATION_ERROR' });
    }

    const fileUrl = `/uploads/books/${req.file.filename}`;
    const book = await Book.create({
      title,
      fileUrl,
      semester: parseInt(semester, 10),
      fieldTag,
      uploadedBy: req.admin.sub,
    });

    return res.status(201).json({ success: true, data: { book } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/books/:id
 */
async function updateBook(req, res, next) {
  try {
    const { title, semester, fieldTag } = req.body;
    const updates = {};
    if (title) updates.title = title;
    if (semester) updates.semester = parseInt(semester, 10);
    if (fieldTag) updates.fieldTag = fieldTag;

    const book = await Book.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found', code: 'NOT_FOUND' });
    return res.status(200).json({ success: true, data: { book } });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/books/:id
 * Keeps BookAccessLog history (required for historical analytics).
 */
async function deleteBook(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found', code: 'NOT_FOUND' });

    // Remove file from disk
    try {
      const filePath = path.join(process.cwd(), book.fileUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch { /* non-fatal */ }

    await Book.findByIdAndDelete(req.params.id);
    // Note: BookAccessLog records are KEPT intentionally for historical analytics

    return res.status(200).json({ success: true, data: { message: 'Book deleted' } });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/books/:id/access-count?range=weekly|monthly
 */
async function getBookAccessCount(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found', code: 'NOT_FOUND' });

    const days = req.query.range === 'monthly' ? 30 : 7;
    const from = new Date();
    from.setDate(from.getDate() - days);

    const [totalAccess, inRange] = await Promise.all([
      BookAccessLog.countDocuments({ book: book._id }),
      BookAccessLog.aggregate([
        { $match: { book: book._id, accessedAt: { $gte: from } } },
        {
          $group: {
            _id: null,
            accessInRange: { $sum: 1 },
            uniqueStudents: { $addToSet: '$student' },
          },
        },
      ]),
    ]);

    const rangeData = inRange[0] || { accessInRange: 0, uniqueStudents: [] };

    return res.status(200).json({
      success: true,
      data: {
        totalAccess,
        accessInRange: rangeData.accessInRange,
        uniqueStudents: rangeData.uniqueStudents.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBooks, createBook, updateBook, deleteBook, getBookAccessCount };
