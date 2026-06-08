import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import * as dotenv from 'dotenv';
import { logger } from './utils/logger';

// Route Imports
import authRouter from './routes/auth.routes';
import userRouter from './routes/user.routes';
import systemRouter from './routes/system.routes';
import profileRouter from './routes/profile.routes';
import recordRouter from './routes/record.routes';
import liveRouter from './routes/live.routes';
import reportRouter from './routes/report.routes';
import auditRouter from './routes/audit.routes';

import { initLiveSockets } from './sockets/live.socket';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// CORS Config
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(helmet({
  crossOriginResourcePolicy: false, // permits asset downloads (like pdf, xlsx) locally
}));
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - IP: ${req.ip}`);
  next();
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/systems', systemRouter);
app.use('/api/profiles', profileRouter);
app.use('/api/records', recordRouter);
app.use('/api/live', liveRouter);
app.use('/api/reports', reportRouter);
app.use('/api/audits', auditRouter);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'LJRMS API Server is operational.' });
});

// Socket.IO Setup
const io = new Server(httpServer, {
  cors: corsOptions,
});

initLiveSockets(io);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled request exception:', err);
  res.status(500).json({ error: 'Internal server error occurred.' });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  logger.info(`LJRMS Express server started on port ${PORT}`);
});
