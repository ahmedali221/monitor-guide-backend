// Auth middleware - protects routes that need authentication
const jwt = require('jsonwebtoken');
const logger = require('../../utils/logger');

function authMiddleware(req, res, next) {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }
        
        // Token format: "Bearer <token>"
        const parts = authHeader.split(' ');
        
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token format'
            });
        }
        
        const token = parts[1];
        
        // Verify token
        const secret = process.env.JWT_SECRET || 'default_secret';
        const decoded = jwt.verify(token, secret);
        
        // Add user info to request
        req.user = {
            userId: decoded.userId
        };
        
        next();
    } catch (error) {
        logger.error('Auth middleware error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }
        
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
}

module.exports = authMiddleware;

