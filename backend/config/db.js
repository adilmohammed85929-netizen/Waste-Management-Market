const mongoose = require('mongoose');

let memoryServer = null;
let connectionMode = 'external';

async function connectDB() {
  const configuredUri = process.env.MONGODB_URI;

  if (configuredUri && process.env.FORCE_IN_MEMORY_DB !== 'true') {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 3000,
      });
      connectionMode = 'external';
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      return { mode: connectionMode };
    } catch (err) {
      console.warn(
        `Could not reach configured MONGODB_URI (${err.message}). Falling back to embedded MongoDB server...`
      );
    }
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
