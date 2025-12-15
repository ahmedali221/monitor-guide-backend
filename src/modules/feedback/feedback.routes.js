// Feedback routes
const express = require('express');
const router = express.Router();
const feedbackController = require('./feedback.controller');
const authMiddleware = require('../auth/auth.middleware');

// All routes need authentication
router.use(authMiddleware);

// Get live feedback (for polling)
router.get('/live/:sessionId', feedbackController.getLiveFeedback);

// Get all feedback for a session
router.get('/session/:sessionId', feedbackController.getSessionFeedback);

// Mark feedback as read
router.patch('/:feedbackId/read', feedbackController.markAsRead);

// Get unread count
router.get('/unread', feedbackController.getUnreadCount);

module.exports = router;

