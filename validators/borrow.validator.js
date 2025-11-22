const { param } = require('express-validator');

const borrowIdValidation = [
  param('bookId').isMongoId().withMessage('Invalid book ID'),
];

module.exports = {
  borrowIdValidation,
};


