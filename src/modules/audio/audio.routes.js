// Audio routes
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const audioController = require('./audio.controller');
const authMiddleware = require('../auth/auth.middleware');

// Make sure uploads directory exists
const uploadsDir = path.join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function(req, file, cb) {
        // Create unique filename: sessionId_chunkIndex_timestamp.ext
        const ext = path.extname(file.originalname) || '.m4a';
        const filename = `${req.body.sessionId}_${req.body.chunkIndex}_${Date.now()}${ext}`;
        cb(null, filename);
    }
});

// File filter - only allow audio files
const fileFilter = function(req, file, cb) {
    const allowedTypes = ['audio/mpeg', 'audio/m4a', 'audio/mp4', 'audio/aac', 'audio/wav', 'audio/x-m4a'];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only audio files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB max file size
    }
});

// All routes need authentication
router.use(authMiddleware);

// Upload audio chunk
router.post('/upload', upload.single('file'), audioController.uploadChunk);

// Get chunks for a session
router.get('/session/:sessionId', audioController.getSessionChunks);

module.exports = router;

