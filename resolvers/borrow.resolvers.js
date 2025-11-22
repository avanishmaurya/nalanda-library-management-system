const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');
const ApiError = require('../utils/ApiError');

// Helper: ensure authenticated member
const ensureMember = (user) => {
  if (!user || user.role !== 'Member') {
    throw new ApiError(403, 'Member access required');
  }
};

const Query = {
  borrowHistory: async (_, __, { user }) => {
    ensureMember(user);
    return await BorrowRecord.find({ userId: user.id })
      .populate('bookId', 'title author isbn')
      .sort({ borrowDate: -1 });
  },
};

const Mutation = {
  borrowBook: async (_, { bookId }, { user }) => {
    ensureMember(user);

    const session = await Book.startSession();
    session.startTransaction();

    try {
      const book = await Book.findById(bookId).session(session);
      if (!book) throw new ApiError(404, 'Book not found');
      if (book.availableCopies <= 0) throw new ApiError(400, 'Book unavailable');

      const existingBorrow = await BorrowRecord.findOne({
        userId: user.id,
        bookId,
        status: 'borrowed',
      }).session(session);

      if (existingBorrow) throw new ApiError(400, 'You have already borrowed this book');

      await BorrowRecord.create([{ userId: user.id, bookId }], { session });

      book.availableCopies -= 1;
      await book.save({ session });

      await session.commitTransaction();
      session.endSession();

      return true;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  },

  returnBook: async (_, { bookId }, { user }) => {
    ensureMember(user);

    const session = await Book.startSession();
    session.startTransaction();

    try {
      const borrowRecord = await BorrowRecord.findOne({
        userId: user.id,
        bookId,
        status: 'borrowed',
      }).session(session);

      if (!borrowRecord) throw new ApiError(400, 'Book not borrowed or already returned');

      const book = await Book.findById(bookId).session(session);
      if (!book) throw new ApiError(404, 'Book not found');

      borrowRecord.returnDate = new Date();
      borrowRecord.status = 'returned';
      await borrowRecord.save({ session });

      book.availableCopies += 1;
      await book.save({ session });

      await session.commitTransaction();
      session.endSession();

      return true;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  },
};

module.exports = { Query, Mutation };


