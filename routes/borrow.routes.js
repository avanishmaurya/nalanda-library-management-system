const express = require('express');
const {
  borrowBook,
  returnBook,
  getBorrowHistory,
} = require('../controllers/borrow.controller');

const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/auth.middleware');
const { borrowIdValidation } = require('../validators/borrow.validator');

const router = express.Router();

const validate = require('../middleware/validation.middleware');

router
  .route('/:bookId')
  .post(
    authenticate,
    authorize('Member'),
    borrowIdValidation,
    validate,
    borrowBook
  );

router
  .route('/:bookId/return')
  .post(
    authenticate,
    authorize('Member'),
    borrowIdValidation,
    validate,
    returnBook
  );

router
  .route('/history')
  .get(authenticate, authorize('Member'), getBorrowHistory);

module.exports = router;


// To allow Admins to borrow too, change to, authorize('Admin', 'Member'). 