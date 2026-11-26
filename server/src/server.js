import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocketIO } from './services/socketService.js';
import { seedDatabase } from './scripts/seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // 1. Connect to Database (auto fallback to in-memory if needed)
    await connectDB();

    // 2. Auto-seed if database is empty
    await seedDatabase(false);

    // 3. Create HTTP & Socket.IO server
    const server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin: [
          'http://localhost:5173',
          'http://localhost:3000',
          'http://127.0.0.1:5173',
          'https://tinyhometomy.online',
          'https://www.tinyhometomy.online',
          process.env.CLIENT_URL,
        ].filter(Boolean),
        credentials: true,
      },
    });

    initSocketIO(io);

    // 4. Start listening
    server.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(` TinyHome E-Commerce Order System Backend Running`);
      console.log(` Port: ${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(` Official Currency: British Pound Sterling (£ GBP)`);
      console.log(` Health check: http://localhost:${PORT}/api/health`);
      console.log(` Storefront: http://localhost:5173`);
      console.log(` Admin Portal: http://localhost:5173/admin/login`);
      console.log(` Admin Credentials: admin@tinyhome.co.uk / Admin123!*`);
      console.log(`=======================================================`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        console.log('HTTP server closed');
      });
    });
  } catch (error) {
    console.error('Fatal error starting server:', error);
    process.exit(1);
  }
}

startServer();
