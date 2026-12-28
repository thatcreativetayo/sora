import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { createModelIndexes } from '../models/index.js';

export function getMongoUri(uri = env.MONGODB_URI): string {
  if (!uri) {
    throw new Error('Missing required environment variable: MONGODB_URI');
  }

  return uri;
}

export async function connectDatabase(uri = env.MONGODB_URI): Promise<void> {
  try {
    await mongoose.connect(getMongoUri(uri), {
      autoIndex: false,
      serverSelectionTimeoutMS: 5_000,
    });

    await createModelIndexes();
  } catch (error) {
    await mongoose.disconnect();
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
