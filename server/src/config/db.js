import dns from 'dns';
import mongoose from 'mongoose';
import env from './env.js';

let cachedPromise = null;

export const connectDB = async (uri = env.mongodbUri) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  cachedPromise = (async () => {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (error) {
      // Some Windows/ISP DNS resolvers fail on mongodb+srv SRV queries (EBADRESP/ECONNREFUSED)
      if (uri.startsWith('mongodb+srv://') && /querySrv/i.test(error.message)) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      }
      cachedPromise = null;
      console.error(`MongoDB connection error: ${error.message}`);
      throw error;
    }
  })();

  return cachedPromise;
};

export default connectDB;
