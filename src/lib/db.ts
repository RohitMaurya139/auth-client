import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGO_URI || process.env.NEXT_PUBLIC_MONGO_URI || '';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGO_URI environment variable inside .env.local');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // Use the URI as provided (MongoDB Atlas handles database selection)
    let uri = MONGODB_URI;
    // Ensure database name is present
    if (!uri.includes('?') && !uri.match(/\/[^\/]+$/)) {
      uri = uri.endsWith('/') ? `${uri}cursorauth` : `${uri}/cursorauth`;
    }

    cached.promise = mongoose.connect(uri, opts).then((mongoose) => {
      console.log('✅ MongoDB connected successfully');
      return mongoose;
    }).catch((error) => {
      console.error('❌ MongoDB connection error:', error.message);
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e: any) {
    cached.promise = null;
    console.error('Database connection failed:', e?.message || e);
    throw new Error(`Database connection failed: ${e?.message || 'Unknown error'}`);
  }

  return cached.conn;
}

export default connectDB;

