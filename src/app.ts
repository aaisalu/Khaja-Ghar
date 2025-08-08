import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import corsOptions from './config/cors.ts';
import { generalLimiter } from './middleware/rateLimiter.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import routes from './routes/index.ts';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Rate limiting
app.use(generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (development only)
if (process.env['NODE_ENV'] === 'development') {
  app.use((req, _, next) => {
    console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
    next();
  });
}

// Routes
app.use('/api', routes);

// 404 handler
// app.use('*', notFound);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
