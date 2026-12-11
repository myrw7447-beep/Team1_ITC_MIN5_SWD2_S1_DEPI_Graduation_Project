const mongoose = require('mongoose');
const toJSON = require('../utils/toJSON');

// Register global toJSON plugin before models are compiled
mongoose.plugin(toJSON);

/**
 * Connect to MongoDB using the provided URI or MONGO_URI environment variable.
 * @param {string} [uri]
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not defined');
  }
  return mongoose.connect(uri);
};

/**
 * Gracefully close the active Mongoose connection.
 * @returns {Promise<void>}
 */
const disconnectDB = async () => {
  await mongoose.disconnect();
};

module.exports = { connectDB, disconnectDB };
