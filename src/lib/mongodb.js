import mongoose from 'mongoose';
import '@/models/User';
import '@/models/Hostel';
import '@/models/Complaint';
import '@/models/ComplaintHistory';
import '@/models/Notification';

// Use a global variable to cache the connection across hot-reloads in development
let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not configured. Set it in .env.local for local development or in your deployment environment.'
    );
  }

  // If we already have a connection, return it
  if (cached.conn) {
    return cached.conn;
  }

  // If no connection is in progress, start one
  if (!cached.promise) {
    const options = {
      bufferCommands: false,
    };
    cached.promise = mongoose.connect(MONGODB_URI, options);
  }

  // Wait for the connection to complete
  cached.conn = await cached.promise;
  return cached.conn;
}
