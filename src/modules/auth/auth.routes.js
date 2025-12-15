// Auth routes
const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const authMiddleware = require('./auth.middleware');

// Public routes
router.post('/login', authController.login);
router.post('/register', authController.register);

// Protected routes (need to be logged in)
router.get('/profile', authMiddleware, authController.getProfile);
router.post('/refresh', authMiddleware, authController.refreshToken);

module.exports = router;

