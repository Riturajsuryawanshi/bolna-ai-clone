# Real-time AI Call Assistant Setup

## Quick Start

1. **Install Dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Configure Environment:**
   - Update `backend/.env` with your API keys:
     - `OPENROUTER_API_KEY` - For AI model routing
     - `OPENAI_API_KEY` - For Whisper STT
     - `ELEVENLABS_API_KEY` - For TTS
     - `TWILIO_ACCOUNT_SID` & `TWILIO_AUTH_TOKEN` - For phone calls

3. **Start System:**
   ```bash
   # Run the startup script
   start-realtime.bat
   
   # Or manually:
   cd backend && npm run dev
   cd frontend && npm start
   ```

4. **Test Voice Call:**
   - Open http://localhost:3000/voice-call
   - Click "Start Call"
   - Allow microphone access
   - Click "Start Recording" to speak
   - Click "Stop Recording" to get AI response

## API Flow

1. **WebRTC Call:** Browser captures audio → Socket.IO → Backend
2. **STT:** OpenAI Whisper transcribes audio to text
3. **AI Routing:** OpenRouter selects best model:
   - Fast queries → Mistral 7B
   - Reasoning → Claude 3.5 Sonnet  
   - Multimodal → GPT-4o
4. **TTS:** ElevenLabs converts response to speech
5. **Stream Back:** Audio streams to browser in real-time

## Phone Integration

- Twilio webhook: `/api/realtime/twilio/voice`
- Media stream: `wss://your-domain/stream`
- Handles incoming/outgoing calls with streaming audio

## Key Features

- ✅ Real-time voice processing
- ✅ Intelligent model routing
- ✅ WebRTC browser calls
- ✅ Twilio phone integration
- ✅ Streaming audio responses
- ✅ Conversation history
- ✅ Production-ready architecture