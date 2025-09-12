const axios = require('axios');
const FormData = require('form-data');

class AICallAssistantService {
  constructor() {
    this.openRouterApiKey = process.env.OPENROUTER_API_KEY;
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
  }

  // Determine best model based on query type
  selectModel(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Reasoning queries - use Claude 3.5 Sonnet
    if (message.includes('analyze') || message.includes('explain') || 
        message.includes('why') || message.includes('how') ||
        message.includes('compare') || message.includes('reason')) {
      return 'anthropic/claude-3.5-sonnet';
    }
    
    // Multimodal queries - use GPT-4o
    if (message.includes('image') || message.includes('picture') || 
        message.includes('photo') || message.includes('visual')) {
      return 'openai/gpt-4o';
    }
    
    // Fast queries - use Mistral (default)
    return 'mistralai/mistral-7b-instruct';
  }

  // Real-time speech-to-text using OpenAI Whisper
  async transcribeAudio(audioBuffer) {
    try {
      const formData = new FormData();
      formData.append('file', audioBuffer, {
        filename: 'audio.wav',
        contentType: 'audio/wav'
      });
      formData.append('model', 'whisper-1');
      formData.append('language', 'en');

      const response = await axios.post(
        'https://api.openai.com/v1/audio/transcriptions',
        formData,
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            ...formData.getHeaders()
          }
        }
      );

      return response.data.text;
    } catch (error) {
      console.error('Whisper transcription error:', error.response?.data || error.message);
      return null;
    }
  }

  // Generate AI response using OpenRouter
  async generateResponse(userMessage, conversationHistory = []) {
    try {
      const model = this.selectModel(userMessage);
      
      const messages = [
        {
          role: 'system',
          content: 'You are a helpful AI voice assistant. Keep responses concise and conversational for voice interaction.'
        },
        ...conversationHistory.slice(-6), // Last 6 messages for context
        {
          role: 'user',
          content: userMessage
        }
      ];

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model,
          messages,
          max_tokens: 150,
          temperature: 0.7,
          stream: false
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
            'X-Title': 'Bolna AI Call Assistant'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('OpenRouter API error:', error.response?.data || error.message);
      return 'I apologize, but I encountered an error. Please try again.';
    }
  }

  // Streaming AI response
  async generateStreamingResponse(userMessage, conversationHistory = [], onChunk) {
    try {
      const model = this.selectModel(userMessage);
      
      const messages = [
        {
          role: 'system',
          content: 'You are a helpful AI voice assistant. Keep responses concise and conversational for voice interaction.'
        },
        ...conversationHistory.slice(-6),
        {
          role: 'user',
          content: userMessage
        }
      ];

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model,
          messages,
          max_tokens: 150,
          temperature: 0.7,
          stream: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
            'X-Title': 'Bolna AI Call Assistant'
          },
          responseType: 'stream'
        }
      );

      let fullResponse = '';
      
      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              onChunk(null, fullResponse);
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullResponse += content;
                onChunk(content);
              }
            } catch (e) {
              // Ignore parsing errors
            }
          }
        }
      });

      response.data.on('error', (error) => {
        console.error('Streaming error:', error);
        onChunk(null, 'I apologize, but I encountered an error.');
      });

    } catch (error) {
      console.error('Streaming API error:', error.response?.data || error.message);
      onChunk(null, 'I apologize, but I encountered an error.');
    }
  }

  // Text-to-speech using ElevenLabs
  async synthesizeSpeech(text, voiceId = 'pNInz6obpgDQGcFmaJgB') {
    try {
      const response = await axios.post(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
            style: 0.0,
            use_speaker_boost: true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.elevenLabsApiKey
          },
          responseType: 'arraybuffer'
        }
      );

      return Buffer.from(response.data);
    } catch (error) {
      console.error('ElevenLabs TTS error:', error.response?.data || error.message);
      throw error;
    }
  }

  // Streaming TTS
  async synthesizeStreamingSpeech(text, voiceId = 'pNInz6obpgDQGcFmaJgB', onChunk) {
    try {
      const response = await axios.post(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.elevenLabsApiKey
          },
          responseType: 'stream'
        }
      );

      response.data.on('data', (chunk) => {
        onChunk(chunk);
      });

      response.data.on('end', () => {
        onChunk(null);
      });

      response.data.on('error', (error) => {
        console.error('Streaming TTS error:', error);
        onChunk(null);
      });

    } catch (error) {
      console.error('Streaming TTS error:', error);
      onChunk(null);
    }
  }

  // Complete pipeline: STT -> LLM -> TTS
  async processVoiceInput(audioBuffer, conversationHistory = []) {
    try {
      // Step 1: Transcribe audio
      const transcript = await this.transcribeAudio(audioBuffer);
      if (!transcript) {
        throw new Error('Failed to transcribe audio');
      }

      // Step 2: Generate AI response
      const aiResponse = await this.generateResponse(transcript, conversationHistory);

      // Step 3: Convert to speech
      const audioResponse = await this.synthesizeSpeech(aiResponse);

      return {
        transcript,
        aiResponse,
        audioResponse,
        model: this.selectModel(transcript)
      };
    } catch (error) {
      console.error('Voice processing pipeline error:', error);
      throw error;
    }
  }

  // Streaming pipeline for real-time interaction
  async processVoiceInputStreaming(audioBuffer, conversationHistory = [], callbacks = {}) {
    try {
      const { onTranscript, onTextChunk, onAudioChunk, onComplete } = callbacks;

      // Step 1: Transcribe audio
      const transcript = await this.transcribeAudio(audioBuffer);
      if (!transcript) {
        throw new Error('Failed to transcribe audio');
      }

      if (onTranscript) onTranscript(transcript);

      let fullResponse = '';
      let audioChunks = [];

      // Step 2: Generate streaming AI response
      await this.generateStreamingResponse(transcript, conversationHistory, (chunk, complete) => {
        if (chunk) {
          fullResponse += chunk;
          if (onTextChunk) onTextChunk(chunk);
          
          // Convert text chunks to audio as they arrive
          if (chunk.length > 10) { // Only synthesize meaningful chunks
            this.synthesizeStreamingSpeech(chunk, undefined, (audioChunk) => {
              if (audioChunk) {
                audioChunks.push(audioChunk);
                if (onAudioChunk) onAudioChunk(audioChunk);
              }
            });
          }
        } else if (complete) {
          // Process complete response
          if (onComplete) {
            onComplete({
              transcript,
              aiResponse: complete,
              audioChunks,
              model: this.selectModel(transcript)
            });
          }
        }
      });

    } catch (error) {
      console.error('Streaming voice processing error:', error);
      throw error;
    }
  }
}

module.exports = AICallAssistantService;