const { gql } = require('graphql-tag');

const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    publicationDate: String!
    genre: String!
    totalCopies: Int!
    availableCopies: Int!
    createdAt: String!
    updatedAt: String!
  }

  type BorrowRecord {
    id: ID!
    userId: ID!
    bookId: ID!
    borrowDate: String!
    returnDate: String
    status: String!
    book: Book
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type BookReportItem {
    bookId: ID!
    title: String!
    author: String!
    isbn: String!
    borrowCount: Int!
  }

  type MemberReportItem {
    userId: ID!
    name: String!
    email: String!
    borrowCount: Int!
  }

  type AvailabilitySummary {
    totalBooks: Int!
    totalCopies: Int!
    borrowedCopies: Int!
    availableCopies: Int!
  }

  type Query {
    # Public
    books(page: Int, limit: Int, genre: String, author: String): [Book!]!
    book(id: ID!): Book

    # Authenticated
    borrowHistory: [BorrowRecord!]!

    # Reports (public)
    mostBorrowedBooks(limit: Int = 10): [BookReportItem!]!
    activeMembers(limit: Int = 10): [MemberReportItem!]!
    bookAvailability: AvailabilitySummary!
  }

  type Mutation {
    # Auth
    register(name: String!, email: String!, password: String!, role: String): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    # Admin only
    createBook(
      title: String!,
      author: String!,
      isbn: String!,
      publicationDate: String!,
      genre: String!,
      totalCopies: Int!
    ): Book!

    updateBook(
      id: ID!,
      title: String,
      author: String,
      isbn: String,
      publicationDate: String,
      genre: String,
      totalCopies: Int
    ): Book!

    deleteBook(id: ID!): Boolean!

    # Member only
    borrowBook(bookId: ID!): Boolean!
    returnBook(bookId: ID!): Boolean!
  }
`;

module.exports = typeDefs;


