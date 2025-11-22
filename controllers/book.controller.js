const Book = require('../models/Book');
const ApiError = require('../utils/ApiError');

// @desc    Add a new book
// @route   POST /api/books
// @access  Admin only
const createBook = async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Admin only
const updateBook = async (req, res, next) => {
  const { id } = req.params;

  try {
    const book = await Book.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!book) {
      return next(new ApiError(404, 'Book not found'));
    }

    // Sync availableCopies if totalCopies changed
    if (req.body.totalCopies !== undefined && req.body.totalCopies !== book.totalCopies) {
      book.availableCopies = Math.max(book.availableCopies, book.totalCopies);
      await book.save();
    }

    res.json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Admin only
const deleteBook = async (req, res, next) => {
  const { id } = req.params;

  try {
    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return next(new ApiError(404, 'Book not found'));
    }

    res.json({
      success: true,
      message: 'Book deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all books
// @route   GET /api/books
// @access  Public
const listBooks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.genre) filter.genre = new RegExp(req.query.genre, 'i');
    if (req.query.author) filter.author = new RegExp(req.query.author, 'i');

    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: books,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return next(new ApiError(404, 'Book not found'));
    }
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBook,
  updateBook,
  deleteBook,
  listBooks,
  getBookById,
};


