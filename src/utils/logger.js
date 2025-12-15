// Simple logger utility
// In a real app, you might use winston or pino

function getTimestamp() {
    return new Date().toISOString();
}

const logger = {
    info: (message, data = '') => {
        console.log(`[${getTimestamp()}] INFO: ${message}`, data);
    },
    
    warn: (message, data = '') => {
        console.warn(`[${getTimestamp()}] WARN: ${message}`, data);
    },
    
    error: (message, data = '') => {
        console.error(`[${getTimestamp()}] ERROR: ${message}`, data);
    },
    
    debug: (message, data = '') => {
        if (process.env.NODE_ENV === 'development') {
            console.log(`[${getTimestamp()}] DEBUG: ${message}`, data);
        }
    }
};

module.exports = logger;

