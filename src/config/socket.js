// Socket.io setup for real-time feedback
const { Server } = require('socket.io');
const logger = require('../utils/logger');

function setupSocket(httpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: '*', // Allow all origins for development
            methods: ['GET', 'POST']
        }
    });
    
    // Handle connections
    io.on('connection', (socket) => {
        logger.info(`Client connected: ${socket.id}`);
        
        // Join a tour session room
        socket.on('join_session', (sessionId) => {
            socket.join(sessionId);
            logger.info(`Client ${socket.id} joined session: ${sessionId}`);
        });
        
        // Leave a tour session room
        socket.on('leave_session', (sessionId) => {
            socket.leave(sessionId);
            logger.info(`Client ${socket.id} left session: ${sessionId}`);
        });
        
        // Handle disconnect
        socket.on('disconnect', () => {
            logger.info(`Client disconnected: ${socket.id}`);
        });
    });
    
    return io;
}

module.exports = setupSocket;

