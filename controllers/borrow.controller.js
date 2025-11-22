const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');
const ApiError = require('../utils/ApiError');

// @desc    Borrow a book
// @route   POST /api/borrow/:bookId
// @access  Member only
const borrowBook = async (req, res, next) => {
  const { bookId } = req.params;
  const userId = req.user.id;

  const session = await Book.startSession();
  session.startTransaction();

  try {
    const book = await Book.findById(bookId).session(session);
    if (!book) {
      await session.abortTransaction();
      return next(new ApiError(404, 'Book not found'));
    }

    // Check availability
    if (book.availableCopies <= 0) {
      await session.abortTransaction();
      return next(new ApiError(400, 'This book is currently unavailable'));
    }

    // Check if user already borrowed this book and hasn't returned
    const existingBorrow = await BorrowRecord.findOne({
      userId,
      bookId,
      status: 'borrowed',
    }).session(session);

    if (existingBorrow) {
      await session.abortTransaction();
      return next(new ApiError(400, 'You have already borrowed this book'));
    }

    await BorrowRecord.create(
      [{ userId, bookId, borrowDate: new Date() }],
      { session }
    );

    book.availableCopies -= 1;
    await book.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
    });
  } catch (err) {
    console.log(err)
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// @desc    Return a borrowed book
// @route   POST /api/borrow/:bookId/return
// @access  Member only
const returnBook = async (req, res, next) => {
  const { bookId } = req.params;
  const userId = req.user.id;

  const session = await Book.startSession();
  session.startTransaction();

  try {
    const borrowRecord = await BorrowRecord.findOne({
      userId,
      bookId,
      status: 'borrowed',
    }).session(session);

    if (!borrowRecord) {
      await session.abortTransaction();
      return next(
        new ApiError(400, 'You have not borrowed this book or it is already returned')
      );
    }

    const book = await Book.findById(bookId).session(session);
    if (!book) {
      await session.abortTransaction();
      return next(new ApiError(404, 'Book not found'));
    }

    borrowRecord.returnDate = new Date();
    borrowRecord.status = 'returned';
    await borrowRecord.save({ session });

    // Increment available copies
    book.availableCopies += 1;
    await book.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: 'Book returned successfully',
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// @desc    Get user's borrowing history
// @route   GET /api/borrow/history
// @access  Member only
const getBorrowHistory = async (req, res, next) => {
  try {
    const history = await BorrowRecord.find({ userId: req.user.id })
      .populate('bookId', 'title author isbn')
      .sort({ borrowDate: -1 });

    res.json({
      success: true,
      data: history,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  borrowBook,
  returnBook,
  getBorrowHistory,
};


