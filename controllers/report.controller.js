const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');

// @desc    Get most borrowed books
// @route   GET /api/reports/most-borrowed-books
// @access  Public
const getMostBorrowedBooks = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const pipeline = [
      { $match: { status: 'returned' } },
      {
        $group: {
          _id: '$bookId',
          borrowCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'books', 
          localField: '_id',
          foreignField: '_id',
          as: 'book',
        },
      },
      { $unwind: '$book' },
      { $sort: { borrowCount: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          bookId: '$_id',
          title: '$book.title',
          author: '$book.author',
          isbn: '$book.isbn',
          borrowCount: 1,
        },
      },
    ];

    const result = await BorrowRecord.aggregate(pipeline);
    res.json({ success: true,  result });
  } catch (err) {
    next(err);
  }
};

// @desc    Get most active members
// @route   GET /api/reports/active-members
// @access  Public
const getActiveMembers = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const pipeline = [
      { $match: { status: 'returned' } }, 
      {
        $group: {
          _id: '$userId',
          borrowCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $sort: { borrowCount: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          email: '$user.email',
          borrowCount: 1,
        },
      },
    ];

    const result = await BorrowRecord.aggregate(pipeline);
    res.json({ success: true,  result });
  } catch (err) {
    next(err);
  }
};

// @desc    Get book availability summary
// @route   GET /api/reports/availability
// @access  Public
const getBookAvailability = async (req, res, next) => {
  try {
    const totalBooks = await Book.countDocuments();
    const totalCopiesResult = await Book.aggregate([
      { $group: { _id: null, totalCopies: { $sum: '$totalCopies' } } },
    ]);
    const totalCopies = totalCopiesResult[0]?.totalCopies || 0;

    const borrowedResult = await BorrowRecord.aggregate([
      { $match: { status: 'borrowed' } },
      { $count: 'borrowedCopies' },
    ]);
    const borrowedCopies = borrowedResult[0]?.borrowedCopies || 0;

    const availableCopies = totalCopies - borrowedCopies;

    res.json({
      success: true,
      summary: {
        totalBooks,
        totalCopies,
        borrowedCopies,
        availableCopies,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMostBorrowedBooks,
  getActiveMembers,
  getBookAvailability,
};



