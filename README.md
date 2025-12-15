# Monitor Guide App - Backend

Node.js backend for the Monitor Guide App. Handles tour guide session management, audio chunk uploads, and real-time feedback.

## Requirements

- Node.js 18+
- MongoDB (local or Atlas)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from env.example.txt):
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/monitor_guide
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

3. (Optional) Seed the database with test users:
```bash
node src/scripts/seed.js
```

This creates:
- Test Guide: test@example.com / password123
- Test Monitor: monitor@example.com / password123

4. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/profile` - Get current user profile (requires auth)
- `POST /auth/refresh` - Refresh JWT token (requires auth)

### Tour
- `POST /tour/start` - Start a new tour session (requires auth)
- `POST /tour/end` - End a tour session (requires auth)
- `GET /tour/active` - Get current active tour (requires auth)
- `GET /tour/history` - Get tour history (requires auth)

### Audio
- `POST /audio/upload` - Upload audio chunk (requires auth, multipart/form-data)
- `GET /audio/session/:sessionId` - Get chunks for a session (requires auth)

### Feedback
- `GET /feedback/live/:sessionId` - Get live feedback for polling (requires auth)
- `GET /feedback/session/:sessionId` - Get all feedback for session (requires auth)
- `PATCH /feedback/:feedbackId/read` - Mark feedback as read (requires auth)
- `GET /feedback/unread` - Get unread feedback count (requires auth)

## Socket.io Events

Connect to the server with Socket.io for real-time feedback.

### Client Events (send these)
- `join_session` - Join a tour session room. Payload: sessionId
- `leave_session` - Leave a tour session room. Payload: sessionId

### Server Events (listen to these)
- `feedback` - New feedback message received

## Example Usage

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Start Tour
```bash
curl -X POST http://localhost:3000/tour/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"sessionId":"abc-123-xyz"}'
```

### Upload Audio Chunk
```bash
curl -X POST http://localhost:3000/audio/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "sessionId=abc-123-xyz" \
  -F "chunkIndex=0" \
  -F "startTime=2024-01-01T10:00:00Z" \
  -F "endTime=2024-01-01T10:00:30Z" \
  -F "file=@/path/to/audio.m4a"
```

## Project Structure

```
backend/
├── src/
│   ├── index.js          # Main server entry point
│   ├── config/
│   │   ├── database.js   # MongoDB connection
│   │   └── socket.js     # Socket.io setup
│   ├── modules/
│   │   ├── auth/         # Authentication module
│   │   ├── tour/         # Tour session module
│   │   ├── audio/        # Audio upload module
│   │   └── feedback/     # Feedback module
│   ├── utils/
│   │   ├── logger.js     # Logging utility
│   │   └── errorHandler.js
│   └── scripts/
│       └── seed.js       # Database seeding
├── uploads/              # Uploaded audio files
├── package.json
└── README.md
```

