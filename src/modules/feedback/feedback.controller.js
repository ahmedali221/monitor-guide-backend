// Feedback controller - handles feedback retrieval
const Feedback = require('./feedback.model');
const logger = require('../../utils/logger');

// Get live feedback for a session (polling fallback)
async function getLiveFeedback(req, res, next) {
    try {
        const { sessionId } = req.params;
        const userId = req.user.userId;
        const { since } = req.query; // Optional: get feedback since a timestamp
        
        let query = { sessionId, userId };
        
        // If 'since' is provided, only get newer feedback
        if (since) {
            query.createdAt = { $gt: new Date(since) };
        }
        
        const feedback = await Feedback.find(query)
            .sort({ createdAt: -1 })
            .limit(50);
        
        res.json({
            success: true,
            data: {
                feedback: feedback.map(f => ({
                    id: f._id,
                    title: f.title,
                    content: f.content,
                    type: f.type,
                    isRead: f.isRead,
                    timestamp: f.createdAt
                }))
            }
        });
    } catch (error) {
        next(error);
    }
}

// Get all feedback for a session
async function getSessionFeedback(req, res, next) {
    try {
        const { sessionId } = req.params;
        const userId = req.user.userId;
        
        const feedback = await Feedback.find({ sessionId, userId })
            .sort({ createdAt: -1 });
        
        res.json({
            success: true,
            data: { feedback }
        });
    } catch (error) {
        next(error);
    }
}

// Mark feedback as read
async function markAsRead(req, res, next) {
    try {
        const { feedbackId } = req.params;
        const userId = req.user.userId;
        
        const feedback = await Feedback.findOneAndUpdate(
            { _id: feedbackId, userId },
            { isRead: true },
            { new: true }
        );
        
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Marked as read',
            data: { feedback }
        });
    } catch (error) {
        next(error);
    }
}

// Get unread feedback count
async function getUnreadCount(req, res, next) {
    try {
        const userId = req.user.userId;
        const { sessionId } = req.query;
        
        let query = { userId, isRead: false };
        
        if (sessionId) {
            query.sessionId = sessionId;
        }
        
        const count = await Feedback.countDocuments(query);
        
        res.json({
            success: true,
            data: { unreadCount: count }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getLiveFeedback,
    getSessionFeedback,
    markAsRead,
    getUnreadCount
};

