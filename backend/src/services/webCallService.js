const axios = require('axios');
const WebCall = require('../models/WebCall');

class WebCallService {
  constructor() {
    this.activeCalls = new Map();
  }

  async processAudioChunk(socketId, audioData, agent) {
    try {
      // Convert audio to text using Whisper
      const transcript = await this.speechToText(audioData);
      
      if (transcript && transcript.trim()) {
        // Get LLM response via OpenRouter
        const agentResponse = await this.getLLMResponse(transcript, agent);
        
        // Convert response to speech via ElevenLabs
        const audioResponse = await this.textToSpeech(agentResponse, agent);
        
        return {
          transcript,
          agentResponse,
          audioResponse
        };
      }
    } catch (error) {
      console.error('Error processing audio chunk:', error);
      throw error;
    }
  }

  async speechToText(audioData) {
    try {
      if (process.env.OPENAI_API_KEY) {
        const FormData = require('form-data');
        const form = new FormData();
        
        // Convert audio buffer to blob
        const audioBlob = Buffer.from(audioData);
        form.append('file', audioBlob, {
          filename: 'audio.wav',
          contentType: 'audio/wav'
        });
        form.append('model', 'whisper-1');
        form.append('language', 'en');
        
        const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', form, {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            ...form.getHeaders()
          }
        });
        
        return response.data.text;
      }
      
      // Mock response for development
      return "Hello, this is a mock transcript";
    } catch (error) {
      console.error('STT Error:', error);
      return null;
    }
  }

  async getLLMResponse(text, agent) {
    try {
      const model = agent.llmModel || 'anthropic/claude-3.5-sonnet';
      const systemPrompt = agent.prompt || "You are a helpful AI assistant. Keep responses concise and conversational for voice interaction.";
      
      if (process.env.OPENROUTER_API_KEY) {
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
          model: model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text }
          ],
          max_tokens: 150,
          temperature: 0.7
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://bolna.ai',
            'X-Title': 'Bolna Voice AI'
          }
        });
        return response.data.choices[0].message.content;
      }
      
      // Fallback to OpenAI if OpenRouter not available
      if (process.env.OPENAI_API_KEY) {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text }
          ],
          max_tokens: 150
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        });
        return response.data.choices[0].message.content;
      }
      
      // Mock response for development
      return `Thank you for saying: "${text}". How can I help you today?`;
    } catch (error) {
      console.error('LLM Error:', error);
      return "I'm sorry, I couldn't process that request.";
    }
  }

  async textToSpeech(text, agent) {
    try {
      const voiceId = agent.elevenlabsVoice || '21m00Tcm4TlvDq8ikWAM';
      
      if (process.env.ELEVENLABS_API_KEY) {
        const response = await axios.post(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
          {
            text,
            model_id: "eleven_turbo_v2",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
              style: 0.0,
              use_speaker_boost: true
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
      }
      
      // Fallback to OpenAI TTS
      if (process.env.OPENAI_API_KEY) {
        const response = await axios.post('https://api.openai.com/v1/audio/speech', {
          model: 'tts-1',
          input: text,
          voice: 'alloy'
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        });
        return Buffer.from(response.data);
      }
      
      // Mock audio response
      return Buffer.alloc(0);
    } catch (error) {
      console.error('TTS Error:', error);
      return Buffer.alloc(0);
    }
  }

  startCall(socketId, agentId) {
    this.activeCalls.set(socketId, {
      agentId,
      startTime: new Date(),
      transcript: []
    });
  }

  endCall(socketId) {
    const callData = this.activeCalls.get(socketId);
    if (callData) {
      const endTime = new Date();
      const duration = Math.floor((endTime - callData.startTime) / 1000);
      
      // Save to database
      const webCall = WebCall.create({
        agentId: callData.agentId,
        startTime: callData.startTime,
        endTime,
        duration,
        transcript: callData.transcript
      });
      webCall.save();
      
      this.activeCalls.delete(socketId);
      return { ...callData, endTime, duration };
    }
    return null;
  }

  addToTranscript(socketId, type, text) {
    const call = this.activeCalls.get(socketId);
    if (call) {
      call.transcript.push({
        type,
        text,
        timestamp: new Date()
      });
    }
  }
}

module.exports = new WebCallService();