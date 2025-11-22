const express = require('express');
const {
  createBook,
  updateBook,
  deleteBook,
  listBooks,
  getBookById,
} = require('../controllers/book.controller');

const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/auth.middleware');
const {
  createBookValidation,
  bookIdValidation,
  listBooksValidation,
} = require('../validators/book.validator');

const router = express.Router();

const validate = require('../middleware/validation.middleware');

router.route('/')
  .get(listBooksValidation, validate, listBooks);

router.route('/:id')
  .get(bookIdValidation, validate, getBookById);

router.route('/')
  .post(authenticate, authorize('Admin'), createBookValidation, validate, createBook);

router.route('/:id')
  .put(authenticate, authorize('Admin'), bookIdValidation, validate, updateBook)
  .delete(authenticate, authorize('Admin'), bookIdValidation, validate, deleteBook);

module.exports = router;


