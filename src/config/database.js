// Database connection setup
const mongoose = require('mongoose');
const logger = require('../utils/logger');

async function connectDatabase() {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/monitor_guide';
    
    try {
        await mongoose.connect(mongoUri);
        logger.info('Connected to MongoDB successfully');
    } catch (error) {
        logger.error('MongoDB connection error:', error.message);
        throw error;
    }
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
        logger.error('MongoDB error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
    });
}

module.exports = connectDatabase;

