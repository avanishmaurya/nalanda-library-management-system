const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const connectDB = require("./config/db");
const errorHandler = require("./middleware/error.middleware");

const User = require("./models/User");
const jwt = require("jsonwebtoken");

// REST routes
const authRoutes = require("./routes/auth.routes");
const bookRoutes = require("./routes/book.routes");
const borrowRoutes = require("./routes/borrow.routes");
const reportRoutes = require("./routes/report.routes");

// Apollo Server v4
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@apollo/server/express4");

// GraphQL schema
const typeDefs = require("./typeDefs");
const resolvers = require("./resolvers");

const app = express();

// Connect DB
connectDB();

//Middleware
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// REST Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/borrow", borrowRoutes);
app.use("/api/reports", reportRoutes);

// Health Check
app.get("/", (req, res) => {
  res.json({ message: "Nalanda Library System is running!" });
});

// Apollo Server Setup
const startServer = async () => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();

  // Mount GraphQL
  app.use(
    "/graphql",
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const authHeader = req.headers.authorization;
        let user = null;

        if (authHeader && authHeader.startsWith("Bearer ")) {
          const token = authHeader.substring(7);
          try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            user = await User.findById(decoded.id).select("-password");
          } catch (err) {
            console.log("Invalid token:", err.message);
          }
        }

        return { user };
      },
    })
  );

  // Error Handler
  app.use(errorHandler);

  // Start Server
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📚 REST API: http://localhost:${PORT}/api`);
    console.log(`⚛️ GraphQL: http://localhost:${PORT}/graphql`);
  });
};

// Start
startServer().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});



