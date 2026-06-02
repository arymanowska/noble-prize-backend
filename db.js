const { MongoClient } = require('mongodb');
require('dotenv').config();

let db;

async function connectDB() {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  db = client.db('Nobeles');
  console.log('MongoDB connected');
}

function getDB() {
  return db;
}

module.exports = { connectDB, getDB };