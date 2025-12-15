// Main server file
const express = require('express');
const cors = require('cors');
const http = require('http');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import our modules
const connectDatabase = require('./config/database');
const setupSocket = require('./config/socket');
const errorHandler = require('./utils/errorHandler');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const tourRoutes = require('./modules/tour/tour.routes');
const audioRoutes = require('./modules/audio/audio.routes');
const feedbackRoutes = require('./modules/feedback/feedback.routes');

// Create Express app
const app = express();

// Create HTTP server for Socket.io
const server = http.createServer(app);

// Setup Socket.io
const io = setupSocket(server);

// Make io accessible in routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/tour', tourRoutes);
app.use('/audio', audioRoutes);
app.use('/feedback', feedbackRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Error handling middleware (should be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Connect to database
        await connectDatabase();
        
        // Start listening
        server.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT}`);
            logger.info(`Health check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

