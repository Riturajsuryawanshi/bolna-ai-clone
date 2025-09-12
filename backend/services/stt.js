const axios = require('axios');

class STTService {
  static async transcribe(audioData, options = {}) {
    try {
      // Use Deepgram for STT
      const response = await axios.post(
        'https://api.deepgram.com/v1/listen',
        audioData,
        {
          headers: {
            'Authorization': `Token ${process.env.DEEPGRAM_API_KEY}`,
            'Content-Type': 'audio/wav'
          },
          params: {
            model: 'nova-2',
            language: 'en-US',
            punctuate: true,
            diarize: false,
            ...options
          }
        }
      );

      const transcript = response.data?.results?.channels?.[0]?.alternatives?.[0]?.transcript;
      return transcript?.trim() || null;
    } catch (error) {
      console.error('STT Error:', error.response?.data || error.message);
      return null;
    }
  }

  static async transcribeStream(audioStream, callback, options = {}) {
    // For real-time streaming transcription
    try {
      const WebSocket = require('ws');
      const ws = new WebSocket('wss://api.deepgram.com/v1/listen', {
        headers: {
          'Authorization': `Token ${process.env.DEEPGRAM_API_KEY}`
        }
      });

      ws.on('open', () => {
        console.log('Deepgram WebSocket connected');
      });

      ws.on('message', (data) => {
        const result = JSON.parse(data);
        if (result.channel?.alternatives?.[0]?.transcript) {
          callback(result.channel.alternatives[0].transcript);
        }
      });

      ws.on('error', (error) => {
        console.error('Deepgram WebSocket error:', error);
      });

      return ws;
    } catch (error) {
      console.error('STT Stream Error:', error);
      return null;
    }
  }
}

module.exports = STTService;