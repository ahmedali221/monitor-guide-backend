// Audio chunk model
const mongoose = require('mongoose');

const audioChunkSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    chunkIndex: {
        type: Number,
        required: true
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    originalName: {
        type: String
    },
    fileSize: {
        type: Number
    },
    duration: {
        type: Number, // in seconds
        default: 30
    },
    processedAt: {
        type: Date,
        default: null
    },
    transcription: {
        type: String,
        default: null
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
});

// Make sure we don't have duplicate chunks for same session
audioChunkSchema.index({ sessionId: 1, chunkIndex: 1 }, { unique: true });

const AudioChunk = mongoose.model('AudioChunk', audioChunkSchema);

module.exports = AudioChunk;

