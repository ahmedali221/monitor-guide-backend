// Global error handler middleware
const logger = require('./logger');

function errorHandler(err, req, res, next) {
    // Log the error
    logger.error(`Error: ${err.message}`, err.stack);
    
    // Default error status and message
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Something went wrong';
    
    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation error: ' + err.message;
    }
    
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }
    
    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
    }
    
    if (err.code === 11000) {
        // MongoDB duplicate key error
        statusCode = 400;
        message = 'Duplicate entry';
    }
    
    // Send error response
    res.status(statusCode).json({
        success: false,
        message: message,
        // Only show stack trace in development
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
}

module.exports = errorHandler;

