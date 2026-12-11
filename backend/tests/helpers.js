const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../config/database');
const app = require('../app');

let mongo;

exports.app = app;

exports.connect = async () => {
  mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri());
};

exports.disconnect = async () => {
  await disconnectDB();
  if (mongo) await mongo.stop();
};

exports.login = async (email, password = 'Passw0rd!') => {
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  return res.body.data && res.body.data.token;
};
