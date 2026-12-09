import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  await mongoose.connect(env.mongoUri);

  console.log('MongoDB Atlas connected successfully!');
  console.log('Database:', mongoose.connection.name);
}