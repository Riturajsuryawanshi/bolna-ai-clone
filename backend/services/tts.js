const axios = require('axios');

class TTSService {
  static async synthesize(text, options = {}) {
    try {
      const provider = options.provider || 'elevenlabs';
      
      switch (provider) {
        case 'elevenlabs':
          return await this.synthesizeElevenLabs(text, options);
        case 'openai':
          return await this.synthesizeOpenAI(text, options);
        default:
          return await this.synthesizeElevenLabs(text, options);
      }
    } catch (error) {
      console.error('TTS Error:', error);
      return null;
    }
  }

  static async synthesizeElevenLabs(text, options = {}) {
    try {
      const voiceId = options.voice_id || 'pNInz6obpgDQGcFmaJgB'; // Default voice
      
      const response = await axios.post(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
        {
          text,
          model_id: options.model_id || 'eleven_monolingual_v1',
          voice_settings: {
            stability: options.stability || 0.5,
            similarity_boost: options.similarity_boost || 0.5,
            style: options.style || 0.0,
            use_speaker_boost: options.use_speaker_boost || true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': process.env.ELEVENLABS_API_KEY
          },
          responseType: 'arraybuffer'
        }
      );

      return Buffer.from(response.data);
    } catch (error) {
      console.error('ElevenLabs TTS Error:', error.response?.data || error.message);
      throw error;
    }
  }

  static async synthesizeOpenAI(text, options = {}) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/audio/speech',
        {
          model: options.model || 'tts-1',
          input: text,
          voice: options.voice || 'alloy',
          response_format: options.format || 'mp3',
          speed: options.speed || 1.0
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      );

      return Buffer.from(response.data);
    } catch (error) {
      console.error('OpenAI TTS Error:', error.response?.data || error.message);
      throw error;
    }
  }

  static async synthesizeStream(text, options = {}, callback) {
    // For real-time streaming TTS
    try {
      const provider = options.provider || 'elevenlabs';
      
      if (provider === 'elevenlabs') {
        const voiceId = options.voice_id || 'pNInz6obpgDQGcFmaJgB';
        
        const response = await axios.post(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
          {
            text,
            model_id: options.model_id || 'eleven_monolingual_v1',
            voice_settings: {
              stability: options.stability || 0.5,
              similarity_boost: options.similarity_boost || 0.5
            }
          },
          {
            headers: {
              'Accept': 'audio/mpeg',
              'Content-Type': 'application/json',
              'xi-api-key': process.env.ELEVENLABS_API_KEY
            },
            responseType: 'stream'
          }
        );

        response.data.on('data', (chunk) => {
          callback(chunk);
        });

        response.data.on('end', () => {
          callback(null);
        });

      } else {
        // Fallback to non-streaming
        const audio = await this.synthesize(text, options);
        callback(audio);
        callback(null);
      }
    } catch (error) {
      console.error('TTS Stream Error:', error);
      callback(null);
    }
  }
}

module.exports = TTSService;