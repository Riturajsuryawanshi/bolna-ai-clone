# Bolna Web Call + Authentication + Database Setup Guide

This guide will help you set up the complete Web Call + Authentication + Database system for your Bolna.ai dashboard.

## 🚀 Features Implemented

✅ **Web Call (Browser Voice Calls)**
- WebRTC peer-to-peer audio streaming
- Real-time STT → LLM → TTS pipeline
- Socket.io signaling server
- Low-latency bi-directional streaming

✅ **Authentication**
- Firebase Auth (email/password + Google login)
- JWT session management
- Secure user sessions

✅ **Database & Storage**
- Supabase (Postgres) for structured data
- Users, Agents, and Call Logs tables
- Row Level Security (RLS)

✅ **Integration**
- Complete web call flow
- Automatic call log saving
- Call history with transcripts

## 📋 Prerequisites

1. **Node.js 16+** and npm
2. **Firebase Project** (for authentication)
3. **Supabase Project** (for database)
4. **API Keys** for:
   - Deepgram (STT)
   - OpenRouter/OpenAI (LLM)
   - ElevenLabs (TTS)

## 🔧 Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable **Authentication** → **Sign-in method**:
   - Enable **Email/Password**
   - Enable **Google** (optional)
4. Go to **Project Settings** → **General** → **Your apps**
5. Add a web app and copy the config
6. Go to **Project Settings** → **Service accounts**
7. Generate a new private key (download JSON)

### 2. Supabase Setup

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Go to **SQL Editor** and run the schema:

```sql
-- Copy and paste the contents of database/schema.sql
```

4. Go to **Settings** → **API** and copy:
   - Project URL
   - Anon public key
   - Service role key (secret)

### 3. Backend Configuration

Update `backend/.env`:

```env
PORT=5001

# AI Providers
DEEPGRAM_API_KEY=your_deepgram_api_key
OPENAI_API_KEY=your_openrouter_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key

# Database
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Firebase Auth
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# JWT
JWT_SECRET=your_very_long_and_secure_jwt_secret_key_here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. Frontend Configuration

Update `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5001/api

# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_firebase_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id

# Supabase Configuration
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 6. Run the Application

**Start Backend:**
```bash
cd backend
npm run dev
```

**Start Frontend:**
```bash
cd frontend
npm start
```

## 🧪 Testing the System

### 1. Authentication Test
1. Open `http://localhost:3000`
2. Click "Sign up" and create an account
3. Try Google login (if configured)
4. Verify you're logged in and see the dashboard

### 2. Agent Creation Test
1. Go to **Agents** → **Create Agent**
2. Fill in agent details:
   - Name: "Test Agent"
   - Prompt: "You are a helpful assistant"
   - Select LLM model and TTS voice
3. Save the agent

### 3. Web Call Test
1. Go to **Agents** page
2. Click **"Web Call"** button on your agent
3. Allow microphone access when prompted
4. Click the phone button to start call
5. Speak into microphone
6. Verify AI responds with voice

### 4. Call Logs Test
1. After making a call, go to **Call Logs**
2. Verify your call appears in the list
3. Click **"View Transcript"** to see conversation
4. Check call duration and status

## 🔧 Troubleshooting

### Common Issues

**1. WebRTC Connection Failed**
- Check microphone permissions
- Ensure HTTPS in production
- Verify Socket.io connection

**2. Authentication Errors**
- Verify Firebase config
- Check API keys
- Ensure JWT secret is set

**3. Database Connection Issues**
- Verify Supabase credentials
- Check RLS policies
- Ensure schema is applied

**4. Audio Processing Errors**
- Check Deepgram API key
- Verify ElevenLabs API key
- Test with different audio formats

### Debug Mode

Enable debug logging:

**Backend:**
```javascript
// Add to server.js
process.env.DEBUG = 'socket.io:*';
```

**Frontend:**
```javascript
// Add to console
localStorage.debug = 'socket.io-client:*';
```

## 📊 Architecture Overview

```
Frontend (React)
├── Firebase Auth
├── WebRTC Audio
├── Socket.io Client
└── Supabase Client

Backend (Node.js)
├── Express API
├── Socket.io Server
├── Firebase Admin
├── Supabase Client
└── AI Services
    ├── STT (Deepgram)
    ├── LLM (OpenRouter)
    └── TTS (ElevenLabs)

Database (Supabase)
├── users
├── agents
└── calls
```

## 🚀 Production Deployment

### Backend Deployment
1. Set production environment variables
2. Deploy to Heroku/Railway/Vercel
3. Configure CORS for production domain
4. Set up SSL certificates

### Frontend Deployment
1. Build for production: `npm run build`
2. Deploy to Netlify/Vercel/S3
3. Update API URLs
4. Configure Firebase domains

### Database Security
1. Review RLS policies
2. Set up backup schedules
3. Monitor usage and costs
4. Configure alerts

## 📞 Support

If you encounter issues:

1. Check the console for error messages
2. Verify all API keys are correct
3. Test individual components (auth, database, WebRTC)
4. Review the troubleshooting section above

## 🎯 Next Steps

- Add call recording functionality
- Implement real-time transcription display
- Add voice activity detection
- Create agent performance analytics
- Add multi-language support