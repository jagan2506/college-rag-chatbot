import mongoose from 'mongoose';
import { config } from './env.js';

export async function connectMongoDB() {
  const dbUrl = config.databaseUrl || process.env.MONGODB_URI;

  if (!dbUrl) {
    console.log('[DB] No DATABASE_URL specified. Running with local persistent storage.');
    return false;
  }

  try {
    console.log('[MongoDB] Connecting to MongoDB Atlas...');
    await mongoose.connect(dbUrl, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log('[MongoDB] 🍃 Connected to MongoDB Atlas successfully!');
    return true;
  } catch (err) {
    console.warn('[MongoDB] ⚠️ MongoDB connection failed, falling back to local storage:', err.message);
    return false;
  }
}
