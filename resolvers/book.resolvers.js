const Book = require('../models/Book');
const ApiError = require('../utils/ApiError');

// Helper: ensure admin
const ensureAdmin = (user) => {
  if (!user || user.role !== 'Admin') {
    throw new ApiError(403, 'Admin access required');
  }
};

const Query = {
  books: async (_, { page = 1, limit = 10, genre, author }) => {
    const filter = {};
    if (genre) filter.genre = new RegExp(genre, 'i');
    if (author) filter.author = new RegExp(author, 'i');

    const skip = (page - 1) * limit;
    return await Book.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
  },

  book: async (_, { id }) => {
    const book = await Book.findById(id);
    if (!book) throw new ApiError(404, 'Book not found');
    return book;
  },
};

const Mutation = {
  createBook: async (_, args, { user }) => {
    ensureAdmin(user);
    return await Book.create(args);
  },

  updateBook: async (_, { id, ...updates }, { user }) => {
    ensureAdmin(user);
    const book = await Book.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!book) throw new ApiError(404, 'Book not found');
    
    // Sync availableCopies if totalCopies increased
    if (updates.totalCopies !== undefined && updates.totalCopies > book.totalCopies) {
      book.availableCopies = updates.totalCopies;
      await book.save();
    }
    
    return book;
  },

  deleteBook: async (_, { id }, { user }) => {
    ensureAdmin(user);
    const book = await Book.findByIdAndDelete(id);
    if (!book) throw new ApiError(404, 'Book not found');
    return true;
  },
};

module.exports = { Query, Mutation };


