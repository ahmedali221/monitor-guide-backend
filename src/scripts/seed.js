// Seed script - creates a test user for development
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import User model
const User = require('../modules/auth/auth.model');

async function seed() {
    try {
        // Connect to database
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/monitor_guide';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');
        
        // Check if test user exists
        const existingUser = await User.findOne({ email: 'test@example.com' });
        
        if (existingUser) {
            console.log('Test user already exists');
            console.log('Email: test@example.com');
            console.log('Password: password123');
        } else {
            // Create test user
            const testUser = new User({
                email: 'test@example.com',
                password: 'password123',
                name: 'Test Guide',
                role: 'guide'
            });
            
            await testUser.save();
            
            console.log('Test user created successfully!');
            console.log('Email: test@example.com');
            console.log('Password: password123');
        }
        
        // Create a monitor user too
        const monitorExists = await User.findOne({ email: 'monitor@example.com' });
        
        if (!monitorExists) {
            const monitorUser = new User({
                email: 'monitor@example.com',
                password: 'password123',
                name: 'Test Monitor',
                role: 'monitor'
            });
            
            await monitorUser.save();
            console.log('\nMonitor user created:');
            console.log('Email: monitor@example.com');
            console.log('Password: password123');
        }
        
        console.log('\nDone!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seed();

