const express = require('express');
const {
  getMostBorrowedBooks,
  getActiveMembers,
  getBookAvailability,
} = require('../controllers/report.controller');

const router = express.Router();

router.get('/most-borrowed-books', getMostBorrowedBooks);
router.get('/active-members', getActiveMembers);
router.get('/availability', getBookAvailability);

module.exports = router;

