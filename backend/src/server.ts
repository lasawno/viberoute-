import express, { Express } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createMapboxService } from './services/MapboxService.js';
import { createAlertService } from './services/AlertService.js';
import { createTruckRestrictionService } from './services/TruckRestrictionService.js';
import { setupSocketHandlers } from './socket/handlers.js';
import alertRoutes, { initializeAlertRoutes } from './routes/alerts.js';
import trafficRoutes, { initializeTrafficRoutes } from './routes/traffic.js';
import trucksRoutes from './routes/trucks.js';

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Initialize HTTP server with Socket.io
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
});

// Initialize services
const mapboxService = createMapboxService();
const alertService = createAlertService(mapboxService);
const truckRestrictionService = createTruckRestrictionService();

// Setup Socket.io handlers
setupSocketHandlers(io, alertService, mapboxService, truckRestrictionService);

// Initialize routes with services
initializeAlertRoutes(alertService);
initializeTrafficRoutes(mapboxService);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API Routes
app.use('/api/alerts', alertRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/trucks', trucksRoutes);

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
    });
  }
);

// Start server
async function start() {
  try {
    await connectDB();
    console.log('Database connected');

    httpServer.listen(PORT, () => {
      console.log(`VibeRoute backend running on http://localhost:${PORT}`);
      console.log(`WebSocket server ready at ws://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  httpServer.close(() => {
    process.exit(0);
  });
});
