// Auth controller - handles login and registration
const jwt = require('jsonwebtoken');
const User = require('./auth.model');
const logger = require('../../utils/logger');

// Generate JWT token
function generateToken(userId) {
    const secret = process.env.JWT_SECRET || 'default_secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    
    return jwt.sign({ userId }, secret, { expiresIn });
}

// Login user
async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        
        // Check if email and password provided
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }
        
        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Check password
        const isMatch = await user.comparePassword(password);
        
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Generate token
        const token = generateToken(user._id);
        
        logger.info(`User logged in: ${user.email}`);
        
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: user.toJSON()
            }
        });
    } catch (error) {
        next(error);
    }
}

// Register new user
async function register(req, res, next) {
    try {
        const { email, password, name, role } = req.body;
        
        // Check required fields
        if (!email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email, password and name'
            });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        
        // Create new user
        const user = new User({
            email,
            password,
            name,
            role: role || 'guide'
        });
        
        await user.save();
        
        // Generate token
        const token = generateToken(user._id);
        
        logger.info(`New user registered: ${user.email}`);
        
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                token,
                user: user.toJSON()
            }
        });
    } catch (error) {
        next(error);
    }
}

// Get current user profile
async function getProfile(req, res, next) {
    try {
        // req.user is set by auth middleware
        const user = await User.findById(req.user.userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        res.json({
            success: true,
            data: { user: user.toJSON() }
        });
    } catch (error) {
        next(error);
    }
}

// Refresh token
async function refreshToken(req, res, next) {
    try {
        // req.user is set by auth middleware
        const token = generateToken(req.user.userId);
        
        res.json({
            success: true,
            data: { token }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    login,
    register,
    getProfile,
    refreshToken
};

