// Tour controller - handles tour session management
const Tour = require('./tour.model');
const logger = require('../../utils/logger');

// Start a new tour session
async function startTour(req, res, next) {
    try {
        const { sessionId } = req.body;
        const userId = req.user.userId;
        
        // Check if sessionId provided
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a sessionId'
            });
        }
        
        // Check if user has an active tour
        const activeTour = await Tour.findOne({
            userId: userId,
            status: 'active'
        });
        
        if (activeTour) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active tour. Please end it first.',
                data: { activeSessionId: activeTour.sessionId }
            });
        }
        
        // Check if sessionId already exists
        const existingSession = await Tour.findOne({ sessionId });
        
        if (existingSession) {
            return res.status(400).json({
                success: false,
                message: 'Session ID already exists'
            });
        }
        
        // Create new tour session
        const tour = new Tour({
            sessionId,
            userId,
            status: 'active',
            startTime: new Date()
        });
        
        await tour.save();
        
        logger.info(`Tour started: ${sessionId} by user ${userId}`);
        
        res.status(201).json({
            success: true,
            message: 'Tour started successfully',
            data: {
                sessionId: tour.sessionId,
                startTime: tour.startTime,
                status: tour.status
            }
        });
    } catch (error) {
        next(error);
    }
}

// End a tour session
async function endTour(req, res, next) {
    try {
        const { sessionId } = req.body;
        const userId = req.user.userId;
        
        // Check if sessionId provided
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a sessionId'
            });
        }
        
        // Find the tour
        const tour = await Tour.findOne({
            sessionId,
            userId
        });
        
        if (!tour) {
            return res.status(404).json({
                success: false,
                message: 'Tour not found'
            });
        }
        
        if (tour.status === 'ended') {
            return res.status(400).json({
                success: false,
                message: 'Tour already ended'
            });
        }
        
        // Update tour status
        tour.status = 'ended';
        tour.endTime = new Date();
        await tour.save();
        
        logger.info(`Tour ended: ${sessionId}`);
        
        res.json({
            success: true,
            message: 'Tour ended successfully',
            data: {
                sessionId: tour.sessionId,
                startTime: tour.startTime,
                endTime: tour.endTime,
                status: tour.status,
                totalChunks: tour.totalChunks
            }
        });
    } catch (error) {
        next(error);
    }
}

// Get current active tour
async function getActiveTour(req, res, next) {
    try {
        const userId = req.user.userId;
        
        const tour = await Tour.findOne({
            userId,
            status: 'active'
        });
        
        if (!tour) {
            return res.json({
                success: true,
                message: 'No active tour',
                data: { tour: null }
            });
        }
        
        res.json({
            success: true,
            data: {
                tour: {
                    sessionId: tour.sessionId,
                    startTime: tour.startTime,
                    status: tour.status,
                    totalChunks: tour.totalChunks
                }
            }
        });
    } catch (error) {
        next(error);
    }
}

// Get tour history
async function getTourHistory(req, res, next) {
    try {
        const userId = req.user.userId;
        
        const tours = await Tour.find({ userId })
            .sort({ createdAt: -1 })
            .limit(20);
        
        res.json({
            success: true,
            data: { tours }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    startTour,
    endTour,
    getActiveTour,
    getTourHistory
};

