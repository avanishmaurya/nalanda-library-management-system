const { register, login } = require('./user.resolvers');
const bookResolvers = require('./book.resolvers');
const borrowResolvers = require('./borrow.resolvers');
const reportResolvers = require('./report.resolvers');

const resolvers = {
  Query: {
    ...bookResolvers.Query,
    ...borrowResolvers.Query,
    ...reportResolvers.Query,
  },
  Mutation: {
    register,
    login,
    ...bookResolvers.Mutation,
    ...borrowResolvers.Mutation,
  },
};

module.exports = resolvers;


