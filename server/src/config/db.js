import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tinyhome_ecommerce';
  
  try {
    // Attempt standard/Atlas connection with 10s timeout for SRV DNS & TLS handshake
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    const safeUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    console.log(`[MongoDB] Connected successfully to: ${safeUri}`);
  } catch (err) {
    const safeUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    console.warn(`[MongoDB] Could not connect to specified MongoDB at "${safeUri}": ${err.message}`);
    console.log('[MongoDB] Initializing in-memory MongoMemoryServer using pre-cached 8.2.6 binary...');
    
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        binary: {
          version: '8.2.6',
        },
        instance: {
          dbName: 'tinyhome_ecommerce',
        },
      });
      const inMemoryUri = memoryServer.getUri();
      await mongoose.connect(inMemoryUri);
      console.log(`[MongoDB] Successfully connected to In-Memory MongoDB at: ${inMemoryUri}`);
    } catch (fallbackError) {
      console.error('[MongoDB] Fatal error initializing In-Memory MongoDB:', fallbackError);
      throw fallbackError;
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error event:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Connection disconnected.');
  });
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}
