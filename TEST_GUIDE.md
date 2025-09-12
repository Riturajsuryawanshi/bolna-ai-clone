# Testing Guide - Real-time AI Call Assistant

## Quick Test URLs

1. **API Testing**: http://localhost:3000/test-api
2. **Agent Testing**: http://localhost:3000/agent-tester  
3. **Voice Calls**: http://localhost:3000/voice-call

## Test Steps

### 1. Test AI Models
- Go to `/test-api`
- Click "Fast Query" → Should use Mistral
- Click "Reasoning Query" → Should use Claude 3.5 Sonnet
- Click "Multimodal Query" → Should use GPT-4o

### 2. Test Agents
- Go to `/agent-tester`
- Click "Create Test Agent" 
- Select the created agent
- Type a message and click "Test Agent"
- Try the quick test buttons

### 3. Test Voice Calls
- Go to `/voice-call`
- Click "Start Call"
- Allow microphone access
- Click "Start Recording" → speak
- Click "Stop Recording" → get AI response

### 4. Test Phone Calls (Twilio)
- In `/agent-tester`, enter a phone number
- Click "Make Test Call"
- Should initiate actual Twilio call

## API Endpoints Working

- ✅ `POST /api/test-ai` - Test AI models
- ✅ `POST /api/test-tts` - Test text-to-speech
- ✅ `POST /api/agent/create` - Create agents
- ✅ `GET /api/agent/list` - List agents
- ✅ `POST /api/agent/:id/test` - Test specific agent
- ✅ `POST /api/call/start` - Start phone calls
- ✅ WebSocket endpoints for real-time voice

## Troubleshooting

If APIs don't work:
1. Check backend is running on port 5001
2. Verify API keys in `.env` file
3. Check browser console for errors
4. Test direct API calls with curl/Postman