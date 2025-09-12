# Web Call Feature Setup Guide

This guide explains how to set up and use the Web Call feature in Bolna, which allows users to test AI agents directly from the browser using WebRTC.

## 🚀 Features

- **Real-time Voice Calls**: Test agents directly in the browser using WebRTC
- **OpenRouter Integration**: Support for multiple LLM models (Claude 3.5 Sonnet, GPT-4o, LLaMA 3.1, etc.)
- **ElevenLabs Voice**: High-quality text-to-speech with multiple voice options
- **Whisper STT**: OpenAI Whisper for accurate speech-to-text conversion
- **Live Transcription**: Real-time conversation display
- **Streaming Audio**: Low-latency audio processing pipeline

## 📋 Prerequisites

### Required API Keys

1. **OpenRouter API Key** (Primary LLM provider)
   - Sign up at [OpenRouter](https://openrouter.ai/)
   - Get your API key from the dashboard
   - Supports Claude 3.5 Sonnet, GPT-4o, LLaMA 3.1, Mistral, and more

2. **ElevenLabs API Key** (Text-to-Speech)
   - Sign up at [ElevenLabs](https://elevenlabs.io/)
   - Get your API key from settings
   - Provides high-quality voice synthesis

3. **OpenAI API Key** (Speech-to-Text)
   - Sign up at [OpenAI](https://platform.openai.com/)
   - Get your API key from the dashboard
   - Used for Whisper speech recognition

### Browser Requirements

- Modern browser with WebRTC support (Chrome, Firefox, Safari, Edge)
- Microphone access permissions
- Speakers or headphones for audio output

## ⚙️ Environment Setup

### Backend Configuration

Add these environment variables to your `backend/.env` file:

```env
# OpenRouter Configuration (Required)
OPENROUTER_API_KEY=your_openrouter_api_key

# ElevenLabs Configuration (Required)
ELEVENLABS_API_KEY=your_elevenlabs_api_key

# OpenAI Configuration (Required for Whisper STT)
OPENAI_API_KEY=your_openai_api_key

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration

Update your `frontend/.env` file:

```env
REACT_APP_API_URL=http://localhost:5001
```

## 🛠️ Installation

### Backend Dependencies

The required dependencies are already included in `package.json`:

```bash
cd backend
npm install
```

Key dependencies:
- `socket.io` - WebSocket communication
- `axios` - HTTP requests to APIs
- `form-data` - File uploads for Whisper
- `buffer` - Audio data handling

### Frontend Dependencies

```bash
cd frontend
npm install
```

Key dependencies:
- `socket.io-client` - WebSocket client
- `simple-peer` - WebRTC utilities (already included)

## 🎯 Usage Guide

### 1. Creating an Agent with Web Call Support

1. **Navigate to Agents** → Click "Create Agent"

2. **Configure LLM Model**:
   - Go to the "LLM" tab
   - Select "OpenRouter (Recommended)" as provider
   - Choose your preferred model:
     - Claude 3.5 Sonnet (recommended for conversation)
     - GPT-4o (great for complex tasks)
     - LLaMA 3.1 405B (open source option)
     - Mistral Large (fast and efficient)

3. **Configure Voice**:
   - Go to the "Voice" tab
   - Select "ElevenLabs (Recommended)" as TTS provider
   - Choose a voice:
     - Rachel (Female) - Natural and professional
     - Bella (Female) - Warm and friendly
     - Antoni (Male) - Clear and articulate
     - Adam (Male) - Deep and authoritative

4. **Set System Prompt**:
   ```
   You are a helpful AI assistant. Keep your responses concise and conversational since this is a voice interaction. Speak naturally and ask follow-up questions to keep the conversation engaging.
   ```

5. **Save the Agent**

### 2. Testing with Web Call

1. **From Agents List**:
   - Find your agent
   - Click the "Web Call" button

2. **In the Web Call Window**:
   - Grant microphone permissions when prompted
   - Wait for "Connected" status
   - Click the green phone button to start the call
   - Speak naturally into your microphone
   - Listen to the AI response through your speakers
   - View the live transcript of the conversation
   - Click the red phone button to end the call

### 3. Monitoring Performance

- **Connection Status**: Green dot indicates WebSocket connection
- **Call Status**: Shows current state (Connecting, Active, Ended)
- **Live Transcript**: Real-time conversation display
- **Error Handling**: Clear error messages for troubleshooting

## 🔧 Technical Architecture

### Audio Processing Pipeline

1. **User Speech Capture**:
   ```
   Microphone → WebRTC → Audio Processing → WAV Format
   ```

2. **Speech-to-Text**:
   ```
   WAV Audio → OpenAI Whisper API → Text Transcript
   ```

3. **LLM Processing**:
   ```
   Text → OpenRouter API → AI Response Text
   ```

4. **Text-to-Speech**:
   ```
   AI Text → ElevenLabs API → Audio Buffer
   ```

5. **Audio Playback**:
   ```
   Audio Buffer → Browser Audio API → Speakers
   ```

### WebSocket Events

**Client to Server**:
- `join-call` - Start a new call session
- `audio-data` - Send audio chunks for processing
- `end-call` - Terminate the call

**Server to Client**:
- `call-ready` - Call session established
- `audio-response` - AI audio response with transcript
- `call-ended` - Call terminated
- `error` - Error occurred

## 🎛️ Customization Options

### Adding New LLM Models

Edit `frontend/src/pages/CreateAgent.js`:

```javascript
const OPENROUTER_MODELS = [
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'your-new-model-id', name: 'Your New Model' },
  // Add more models here
];
```

### Adding New Voices

Edit `frontend/src/pages/CreateAgent.js`:

```javascript
const ELEVENLABS_VOICES = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Female)' },
  { id: 'your-voice-id', name: 'Your Custom Voice' },
  // Add more voices here
];
```

### Adjusting Audio Quality

In `backend/src/services/webCallService.js`, modify TTS settings:

```javascript
voice_settings: {
  stability: 0.5,        // 0-1, higher = more stable
  similarity_boost: 0.75, // 0-1, higher = more similar to training
  style: 0.0,            // 0-1, style exaggeration
  use_speaker_boost: true // Enhance clarity
}
```

## 🐛 Troubleshooting

### Common Issues

1. **"Microphone not accessible"**:
   - Ensure browser has microphone permissions
   - Check if another app is using the microphone
   - Try refreshing the page

2. **"Connection failed"**:
   - Verify backend server is running on port 5001
   - Check CORS configuration in backend
   - Ensure WebSocket connection is not blocked by firewall

3. **"No audio response"**:
   - Verify ElevenLabs API key is valid
   - Check API quota/usage limits
   - Ensure speakers/headphones are working

4. **"Transcription not working"**:
   - Verify OpenAI API key is valid
   - Check microphone input levels
   - Ensure clear speech (avoid background noise)

5. **"AI not responding"**:
   - Verify OpenRouter API key is valid
   - Check selected model availability
   - Review system prompt configuration

### Debug Mode

Enable debug logging in the browser console:

```javascript
localStorage.setItem('debug', 'webcall:*');
```

### API Testing

Test individual components:

```bash
# Test OpenRouter
curl -X POST "https://openrouter.ai/api/v1/chat/completions" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "anthropic/claude-3.5-sonnet", "messages": [{"role": "user", "content": "Hello"}]}'

# Test ElevenLabs
curl -X POST "https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM" \
  -H "xi-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world", "model_id": "eleven_turbo_v2"}'
```

## 📊 Performance Optimization

### Latency Reduction

1. **Use ElevenLabs Turbo Model**: Faster synthesis
2. **Optimize Audio Chunks**: Smaller buffer sizes for real-time processing
3. **WebSocket Keep-Alive**: Maintain persistent connections
4. **Audio Compression**: Use efficient audio formats

### Cost Optimization

1. **Model Selection**: Choose cost-effective models for your use case
2. **Audio Length Limits**: Set maximum call duration
3. **Caching**: Cache common responses (future enhancement)
4. **Usage Monitoring**: Track API usage and costs

## 🔒 Security Considerations

1. **API Key Protection**: Never expose API keys in frontend code
2. **Rate Limiting**: Implement call frequency limits
3. **Audio Privacy**: Audio data is processed in real-time, not stored
4. **User Authentication**: Implement proper user authentication for production

## 📈 Scaling for Production

1. **Load Balancing**: Use multiple backend instances
2. **Redis Sessions**: Store call sessions in Redis for scalability
3. **CDN**: Serve audio responses through CDN
4. **Monitoring**: Implement comprehensive logging and monitoring
5. **Database**: Replace in-memory storage with persistent database

## 🤝 Contributing

To add new features or improvements:

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Need Help?** 
- Check the [main README](README.md) for general setup
- Review [API documentation](API.md) for endpoint details
- Create an issue on GitHub for bug reports or feature requests