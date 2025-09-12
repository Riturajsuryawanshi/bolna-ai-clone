# Quick Start - Web Call Feature

## 1. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

## 2. Start Servers
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm start
```

## 3. Test Web Call
1. Open http://localhost:3000
2. Go to Agents page
3. Click "Web Call" button
4. Allow microphone access
5. Click "Start Call" and speak

## Ready to Use!
- Works with mock responses (no API keys needed)
- Real audio capture via WebRTC
- Live transcript display
- Call logging to console

## Add API Keys Later
Add to `backend/.env`:
```
DEEPGRAM_API_KEY=your_key
OPENAI_API_KEY=your_key  
ELEVENLABS_API_KEY=your_key
```