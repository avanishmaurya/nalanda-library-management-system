const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');
const User = require('../models/User');

const Query = {
  mostBorrowedBooks: async (_, { limit = 10 }) => {
    const pipeline = [
      { $match: { status: 'returned' } },
      { $group: { _id: '$bookId', borrowCount: { $sum: 1 } } },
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
    return await BorrowRecord.aggregate(pipeline);
  },

  activeMembers: async (_, { limit = 10 }) => {
    const pipeline = [
      { $match: { status: 'returned' } },
      { $group: { _id: '$userId', borrowCount: { $sum: 1 } } },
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
    return await BorrowRecord.aggregate(pipeline);
  },

  bookAvailability: async () => {
    const totalBooks = await Book.countDocuments();
    
    const totalCopiesRes = await Book.aggregate([
      { $group: { _id: null, totalCopies: { $sum: '$totalCopies' } } }
    ]);
    const totalCopies = totalCopiesRes[0]?.totalCopies || 0;

    const borrowedRes = await BorrowRecord.aggregate([
      { $match: { status: 'borrowed' } },
      { $count: 'count' }
    ]);
    const borrowedCopies = borrowedRes[0]?.count || 0;

    return {
      totalBooks,
      totalCopies,
      borrowedCopies,
      availableCopies: totalCopies - borrowedCopies,
    };
  },
};

module.exports = { Query };


