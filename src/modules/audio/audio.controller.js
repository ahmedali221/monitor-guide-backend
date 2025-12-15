// Audio controller - handles audio chunk uploads and processing
const path = require('path');
const fs = require('fs');
const AudioChunk = require('./audio.model');
const Tour = require('../tour/tour.model');
const Feedback = require('../feedback/feedback.model');
const logger = require('../../utils/logger');

// Upload audio chunk
async function uploadChunk(req, res, next) {
    try {
        const userId = req.user.userId;
        const { sessionId, chunkIndex, startTime, endTime } = req.body;
        const file = req.file;
        
        // Validate required fields
        if (!sessionId || chunkIndex === undefined || !startTime || !endTime) {
            // Delete uploaded file if validation fails
            if (file) {
                fs.unlinkSync(file.path);
            }
            return res.status(400).json({
                success: false,
                message: 'Please provide sessionId, chunkIndex, startTime, and endTime'
            });
        }
        
        if (!file) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an audio file'
            });
        }
        
        // Check if tour exists
        const tour = await Tour.findOne({ sessionId, userId });
        
        if (!tour) {
            fs.unlinkSync(file.path);
            return res.status(404).json({
                success: false,
                message: 'Tour session not found'
            });
        }
        
        // Check if chunk already exists
        const existingChunk = await AudioChunk.findOne({ sessionId, chunkIndex });
        
        if (existingChunk) {
            fs.unlinkSync(file.path);
            return res.status(400).json({
                success: false,
                message: 'Chunk already uploaded'
            });
        }
        
        // Save chunk to database
        const chunk = new AudioChunk({
            sessionId,
            userId,
            chunkIndex: parseInt(chunkIndex),
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            filePath: file.path,
            originalName: file.originalname,
            fileSize: file.size
        });
        
        await chunk.save();
        
        // Update tour chunk count
        tour.totalChunks = await AudioChunk.countDocuments({ sessionId });
        await tour.save();
        
        logger.info(`Chunk uploaded: session=${sessionId}, index=${chunkIndex}`);
        
        // Process the audio (mock STT and analysis)
        processAudioChunk(chunk, req.app.get('io'));
        
        res.status(201).json({
            success: true,
            message: 'Chunk uploaded successfully',
            data: {
                chunkId: chunk._id,
                sessionId: chunk.sessionId,
                chunkIndex: chunk.chunkIndex
            }
        });
    } catch (error) {
        // Clean up file on error
        if (req.file) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (e) {
                // ignore cleanup errors
            }
        }
        next(error);
    }
}

// Mock audio processing (in real app, this would call a real STT service)
async function processAudioChunk(chunk, io) {
    try {
        // Simulate processing delay (1-3 seconds)
        const delay = Math.random() * 2000 + 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // Mock transcription
        const mockTranscriptions = [
            "Welcome to our historic city tour. This building was constructed in 1850.",
            "As you can see, the architecture here is a mix of Gothic and Renaissance styles.",
            "This monument was built to commemorate the great battle of 1920.",
            "The fountain in the center was designed by a famous Italian architect.",
            "Please notice the intricate carvings on the door, they date back to the 18th century."
        ];
        
        const transcription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
        
        // Update chunk with transcription
        chunk.transcription = transcription;
        chunk.processedAt = new Date();
        await chunk.save();
        
        // Generate mock feedback (sometimes)
        if (Math.random() > 0.5) {
            const feedbackTypes = ['suggestion', 'correction', 'info'];
            const feedbackMessages = [
                {
                    title: 'Historical Accuracy',
                    content: 'Consider mentioning that the building was renovated in 1920.',
                    type: 'suggestion'
                },
                {
                    title: 'Date Correction',
                    content: 'The monument was actually built in 1918, not 1920.',
                    type: 'correction'
                },
                {
                    title: 'Additional Info',
                    content: 'The architect you mentioned also designed 3 other buildings in this area.',
                    type: 'info'
                },
                {
                    title: 'Engagement Tip',
                    content: 'Great explanation! Consider adding a fun fact about the carvings.',
                    type: 'suggestion'
                }
            ];
            
            const randomFeedback = feedbackMessages[Math.floor(Math.random() * feedbackMessages.length)];
            
            // Save feedback to database
            const feedback = new Feedback({
                sessionId: chunk.sessionId,
                userId: chunk.userId,
                chunkId: chunk._id,
                title: randomFeedback.title,
                content: randomFeedback.content,
                type: randomFeedback.type
            });
            
            await feedback.save();
            
            // Emit feedback via Socket.io
            if (io) {
                io.to(chunk.sessionId).emit('feedback', {
                    id: feedback._id,
                    title: feedback.title,
                    content: feedback.content,
                    type: feedback.type,
                    timestamp: feedback.createdAt
                });
                
                logger.info(`Feedback emitted to session ${chunk.sessionId}`);
            }
        }
        
        logger.info(`Chunk processed: session=${chunk.sessionId}, index=${chunk.chunkIndex}`);
    } catch (error) {
        logger.error('Error processing chunk:', error.message);
    }
}

// Get chunks for a session
async function getSessionChunks(req, res, next) {
    try {
        const { sessionId } = req.params;
        const userId = req.user.userId;
        
        const chunks = await AudioChunk.find({ sessionId, userId })
            .select('-filePath')
            .sort({ chunkIndex: 1 });
        
        res.json({
            success: true,
            data: { chunks }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    uploadChunk,
    getSessionChunks
};

