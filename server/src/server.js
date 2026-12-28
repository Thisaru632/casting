import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';

const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Cast Hub API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('Failed to start Cast Hub server:', error.message);
    process.exit(1);
  }
};

startServer();
