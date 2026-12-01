const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let embeddedServer = null;

/**
 * Connect to MongoDB using Mongoose.
 * Uses MONGO_URI from environment variables. Optionally supports an embedded
 * local MongoDB instance when USE_LOCAL_FALLBACK_DB=true is set.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_management';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    if (process.env.USE_LOCAL_FALLBACK_DB === 'true') {
      console.warn(`Primary MongoDB unavailable (${error.message}). Starting embedded MongoDB with disk persistence...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const dbPath = path.join(__dirname, '..', '.local-mongodb');
      fs.mkdirSync(dbPath, { recursive: true });

      embeddedServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'student_management',
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
      const fallbackUri = embeddedServer.getUri('student_management');
      const conn = await mongoose.connect(fallbackUri);
      console.log(`Embedded MongoDB Connected: ${fallbackUri}`);
      return conn;
    }

    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (embeddedServer) {
    await embeddedServer.stop();
    embeddedServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
