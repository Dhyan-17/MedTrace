const express = require('express');
const { requireAdminAuth } = require('../middleware/auth');
const { uploadBook: uploadBookMiddleware } = require('../middleware/upload');
const { getBooks, createBook, updateBook, deleteBook, getBookAccessCount } = require('../controllers/adminBooksController');

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', getBooks);
router.post('/', uploadBookMiddleware.single('file'), createBook);
router.put('/:id', updateBook);
router.delete('/:id', deleteBook);
router.get('/:id/access-count', getBookAccessCount);

module.exports = router;
