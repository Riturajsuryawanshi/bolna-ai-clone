const express = require('express');
const router = express.Router();
const AICallAssistantService = require('../services/aiCallAssistant');
const WebRTCService = require('../services/webrtcService');
const TwilioService = require('../services/twilioService');

const aiAssistant = new AICallAssistantService();
const twilioService = new TwilioService();

// Start WebRTC call
router.post('/webrtc/start', async (req, res) => {
  try {
    const { userId } = req.body;
    const session = WebRTCService.createCallSession(userId);
    res.json({ success: true, callId: session.id, iceServers: WebRTCService.getIceServers() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Process voice input
router.post('/voice/process', async (req, res) => {
  try {
    const { callId, audioData } = req.body;
    const session = WebRTCService.getCallSession(callId);
    if (!session) return res.status(404).json({ error: 'Call not found' });

    const audioBuffer = Buffer.from(audioData, 'base64');
    const result = await aiAssistant.processVoiceInput(audioBuffer, session.conversationHistory);
    
    WebRTCService.addToConversation(callId, 'user', result.transcript);
    WebRTCService.addToConversation(callId, 'assistant', result.aiResponse);

    res.json({
      transcript: result.transcript,
      response: result.aiResponse,
      audio: result.audioResponse.toString('base64'),
      model: result.model
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Twilio webhook
router.post('/twilio/voice', (req, res) => {
  const twiml = twilioService.generateStreamingTwiML(`wss://${req.get('host')}/stream`);
  res.type('text/xml').send(twiml);
});

// Twilio status
router.post('/twilio/status', (req, res) => {
  twilioService.handleStatusCallback(req.body);
  res.sendStatus(200);
});

module.exports = router;