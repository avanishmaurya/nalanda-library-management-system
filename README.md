Nalanda Library Management System
A full-featured Library Management System built with Node.js, Express, MongoDB, and GraphQL. Supports user roles (Admin/Member), book management, borrowing system, and analytical reports using MongoDB aggregations.

RESTful API + GraphQL API
JWT Authentication with Role-Based Access Control (RBAC)
Input Validation, Error Handling, and API Documentation
Atomic Transactions for borrow/return operations

Tech Stack
Backend: Node.js, Express.js
Database: MongoDB (Mongoose ODM)
Authentication: JWT, bcryptjs
APIs: REST + GraphQL (Apollo Server)
Validation: express-validator

Installation
Prerequisites
Node.js (v18+)
MongoDB 
npm


Steps

Clone the repository
git clone <github-repo-url>
cd nalanda-library-system

Install dependencies
npm install

Set up environment variables
Create a .env file in the root directory:
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/nalanda_library
JWT_SECRET=your_strong_jwt_secret_here
JWT_EXPIRE=7d

Start the server
npm run dev    # Development mode (with nodemon)
Verify it’s running
REST Base URL: http://localhost:5000/api
GraphQL Endpoint: http://localhost:5000/graphql



Authentication

Register (Public):
POST /api/auth/register
{ "name": "Avanish", "email": "a@example.com", "password": "123456" }

Login (Public):
POST /api/auth/login
{ "email": "a@example.com", "password": "123456" }


API Endpoints

REST API
Register
POST /api/auth/register
Public
Login
POST /api/auth/login
Public
List Books
GET /api/books
Public
Add Book
POST /api/books
Admin
Borrow Book
POST /api/borrow/:bookId
Member
Return Book
POST /api/borrow/:bookId/return
Member
Borrow History
GET /api/borrow/history
Member
Reports
GET /api/reports/*
Public

GraphQL API
All operations available via http://localhost:5000/graphql


For questions or feedback, contact:
Avanish Kumar Maurya
Email: avanish8382066@gmail.com
Phone: +91-8382066378


