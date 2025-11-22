const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [100, 'Author name too long'],
    },
    isbn: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
      match: [/^[\d\-Xx]+$/, 'Invalid ISBN format'],
    },
    publicationDate: {
      type: Date,
      required: [true, 'Publication date is required'],
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
      enum: {
        values: [
          'Fiction', 'Non-Fiction', 'Science', 'History', 'Biography',
          'Fantasy', 'Mystery', 'Romance', 'Self-Help', 'Technology',
          'Philosophy', 'Poetry', 'Drama', 'Children', 'Other'
        ],
        message: 'Invalid genre',
      },
    },
    totalCopies: {
      type: Number,
      required: [true, 'Total copies must be specified'],
      min: [0, 'Copies cannot be negative'],
      default: 1,
    },
    availableCopies: {
      type: Number,
      required: [true, 'Available copies must be specified'],
      min: [0, 'Available copies cannot be negative'],
      default: function () {
        return this.totalCopies;
      },
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({ title: 1, author: 1, genre: 1 });

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;

