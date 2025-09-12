const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();

const AICallAssistantService = require('../services/aiCallAssistant');
const WebRTCService = require('../services/webrtc');
const TwilioService = require('../services/twilioService');

const app = express();
const server = http.createServer(app);

// Initialize WebRTC service with Socket.IO
try {
  const webrtcService = new WebRTCService(server);
  console.log('WebRTC service initialized');
} catch (error) {
  console.log('WebRTC service not available:', error.message);
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/agent', require('./routes/agents'));
app.use('/api/call', require('./routes/calls'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/webcall', require('./routes/webCall').router);

// Test API endpoint
app.post('/api/test-ai', async (req, res) => {
  try {
    const { message } = req.body;
    const aiAssistant = new AICallAssistantService();
    const response = await aiAssistant.generateResponse(message || 'Hello, how are you?');
    res.json({ success: true, response, model: aiAssistant.selectModel(message || 'Hello') });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test TTS endpoint
app.post('/api/test-tts', async (req, res) => {
  try {
    const { text } = req.body;
    const aiAssistant = new AICallAssistantService();
    const audioBuffer = await aiAssistant.synthesizeSpeech(text || 'Hello, this is a test.');
    res.set('Content-Type', 'audio/mpeg');
    res.send(audioBuffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const aiAssistant = new AICallAssistantService();
const twilioService = new TwilioService();

// WebSocket for Twilio Media Streams
const wss = new WebSocket.Server({ server, path: '/stream' });

wss.on('connection', (ws) => {
  console.log('Twilio stream connected');
  
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.event === 'media' && data.media.payload) {
        const audioBuffer = Buffer.from(data.media.payload, 'base64');
        
        // Process with AI assistant
        await aiAssistant.processVoiceInputStreaming(audioBuffer, [], {
          onTranscript: (transcript) => console.log('Transcript:', transcript),
          onAudioChunk: (audioChunk) => {
            if (audioChunk) twilioService.sendAudioToStream(ws, audioChunk);
          }
        });
      }
    } catch (error) {
      console.error('Stream error:', error);
    }
  });
});

// WebRTC service handles Socket.IO connections automatically

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});