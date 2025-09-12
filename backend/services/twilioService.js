const twilio = require('twilio');

class TwilioService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
  }

  // Make outbound call
  async makeCall(toNumber, webhookUrl) {
    try {
      const call = await this.client.calls.create({
        url: webhookUrl,
        to: toNumber,
        from: this.phoneNumber,
        record: true,
        recordingStatusCallback: `${webhookUrl}/recording`,
        statusCallback: `${webhookUrl}/status`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        statusCallbackMethod: 'POST'
      });

      return {
        callSid: call.sid,
        status: call.status,
        to: call.to,
        from: call.from
      };
    } catch (error) {
      console.error('Twilio call error:', error);
      throw error;
    }
  }

  // Generate TwiML for incoming calls
  generateTwiML(message, gatherOptions = {}) {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const twiml = new VoiceResponse();

    if (message) {
      twiml.say({
        voice: 'alice',
        language: 'en-US'
      }, message);
    }

    if (gatherOptions.gather) {
      const gather = twiml.gather({
        input: 'speech',
        action: gatherOptions.action || '/api/twilio/process-speech',
        method: 'POST',
        speechTimeout: gatherOptions.speechTimeout || 3,
        timeout: gatherOptions.timeout || 10,
        language: 'en-US',
        enhanced: true
      });

      if (gatherOptions.prompt) {
        gather.say({
          voice: 'alice',
          language: 'en-US'
        }, gatherOptions.prompt);
      }
    }

    return twiml.toString();
  }

  // Generate streaming TwiML for real-time interaction
  generateStreamingTwiML(streamUrl) {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const twiml = new VoiceResponse();

    // Start media stream
    const start = twiml.start();
    start.stream({
      url: streamUrl,
      track: 'both_tracks'
    });

    // Initial greeting
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, 'Hello! I\'m your AI assistant. How can I help you today?');

    // Keep the call alive for streaming
    twiml.pause({ length: 3600 }); // 1 hour max

    return twiml.toString();
  }

  // Handle call status updates
  handleStatusCallback(statusData) {
    const { CallSid, CallStatus, From, To, Duration } = statusData;
    
    console.log(`Call ${CallSid} status: ${CallStatus}`);
    
    return {
      callSid: CallSid,
      status: CallStatus,
      from: From,
      to: To,
      duration: Duration ? parseInt(Duration) : 0
    };
  }

  // Handle recording callbacks
  handleRecordingCallback(recordingData) {
    const { CallSid, RecordingSid, RecordingUrl, RecordingDuration } = recordingData;
    
    console.log(`Recording ${RecordingSid} for call ${CallSid} completed`);
    
    return {
      callSid: CallSid,
      recordingSid: RecordingSid,
      recordingUrl: RecordingUrl,
      duration: RecordingDuration ? parseInt(RecordingDuration) : 0
    };
  }

  // End call
  async endCall(callSid) {
    try {
      const call = await this.client.calls(callSid).update({
        status: 'completed'
      });

      return {
        callSid: call.sid,
        status: call.status
      };
    } catch (error) {
      console.error('Error ending call:', error);
      throw error;
    }
  }

  // Get call details
  async getCallDetails(callSid) {
    try {
      const call = await this.client.calls(callSid).fetch();
      
      return {
        callSid: call.sid,
        status: call.status,
        from: call.from,
        to: call.to,
        duration: call.duration,
        startTime: call.startTime,
        endTime: call.endTime,
        price: call.price,
        priceUnit: call.priceUnit
      };
    } catch (error) {
      console.error('Error fetching call details:', error);
      throw error;
    }
  }

  // Handle media stream events
  handleMediaStream(streamData) {
    const { event, sequenceNumber, media } = streamData;
    
    switch (event) {
      case 'connected':
        console.log('Media stream connected');
        break;
      case 'start':
        console.log('Media stream started');
        break;
      case 'media':
        // Handle incoming audio data
        if (media && media.payload) {
          const audioData = Buffer.from(media.payload, 'base64');
          return audioData;
        }
        break;
      case 'stop':
        console.log('Media stream stopped');
        break;
    }
    
    return null;
  }

  // Send audio to stream
  sendAudioToStream(ws, audioBuffer) {
    if (ws && ws.readyState === 1) { // WebSocket.OPEN
      const base64Audio = audioBuffer.toString('base64');
      const message = {
        event: 'media',
        streamSid: ws.streamSid,
        media: {
          payload: base64Audio
        }
      };
      
      ws.send(JSON.stringify(message));
    }
  }
}

module.exports = TwilioService;