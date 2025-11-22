const { body, param, query } = require('express-validator');

// Validation for creating/updating a book
const createBookValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('isbn')
    .trim()
    .notEmpty()
    .withMessage('ISBN is required')
    .matches(/^[\d\-Xx]+$/)
    .withMessage('Invalid ISBN format'),
  body('publicationDate')
    .isISO8601()
    .withMessage('Publication date must be a valid ISO date'),
  body('genre')
    .isIn([
      'Fiction', 'Non-Fiction', 'Science', 'History', 'Biography',
      'Fantasy', 'Mystery', 'Romance', 'Self-Help', 'Technology',
      'Philosophy', 'Poetry', 'Drama', 'Children', 'Other'
    ])
    .withMessage('Invalid genre'),
  body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be at least 1'),
];

// Validation for book ID in URL
const bookIdValidation = [
  param('id').isMongoId().withMessage('Invalid book ID'),
];

// Validation for query filters
const listBooksValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('genre').optional().isString().trim(),
  query('author').optional().isString().trim(),
];

module.exports = {
  createBookValidation,
  bookIdValidation,
  listBooksValidation,
};


