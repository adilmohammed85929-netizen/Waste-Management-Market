const mongoose = require('mongoose');

let memoryServer = null;
let connectionMode = 'unconfigured';

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return { mode: connectionMode };
  }

  const configuredUri = process.env.MONGODB_URI;

  if (configuredUri && process.env.FORCE_IN_MEMORY_DB !== 'true') {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 5000,
      });
      connectionMode = 'external';
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      return { mode: connectionMode };
    } catch (err) {
      if (process.env.VERCEL) {
        connectionMode = 'error';
        throw new Error(
          `Failed to connect to MONGODB_URI on Vercel: ${err.message}`
        );
      }
      console.warn(
        `Could not reach configured MONGODB_URI (${err.message}). Falling back to embedded MongoDB server...`
      );
    }
  }

  if (process.env.VERCEL) {
    connectionMode = 'unconfigured';
    const err = new Error(
      'Database not configured: please set MONGODB_URI (MongoDB Atlas connection string) in Vercel Project Environment Variables.'
    );
    err.statusCode = 503;
    throw err;
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'ecocycle',
    },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  connectionMode = 'embedded-memory';
  console.log(`Embedded MongoDB server started and connected (${memUri})`);
  return { mode: connectionMode };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function getConnectionMode() {
  return connectionMode;
}

module.exports = {
  connectDB,
  disconnectDB,
  getConnectionMode,
};
