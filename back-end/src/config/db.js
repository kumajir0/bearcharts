const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');

let localServer = null;

// MONGODB_URI=memory starts a MongoDB on this machine with no Docker needed.
// Data is kept in back-end/.data/db between runs. For development only.
async function startLocalMongo() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '..', '..', '.data', 'db');
  fs.mkdirSync(dbPath, { recursive: true });
  localServer = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger' } });
  return localServer.getUri('bearcharts');
}

async function connectDb(uri) {
  const target = uri === 'memory' ? await startLocalMongo() : uri;
  await mongoose.connect(target);
  console.log(uri === 'memory' ? 'MongoDB: local development database (back-end/.data)' : 'MongoDB: connected');
}

async function disconnectDb() {
  await mongoose.disconnect();
  if (localServer) await localServer.stop();
}

module.exports = { connectDb, disconnectDb };
