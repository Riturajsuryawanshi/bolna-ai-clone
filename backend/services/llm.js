const axios = require('axios');

class LLMService {
  static async generateResponse(userMessage, agentConfig, transcript = []) {
    try {
      const messages = [
        {
          role: 'system',
          content: agentConfig.prompt || 'You are a helpful AI assistant.'
        }
      ];

      // Add recent conversation history
      const recentTranscript = transcript.slice(-10); // Last 10 messages
      recentTranscript.forEach(entry => {
        messages.push({
          role: entry.speaker === 'user' ? 'user' : 'assistant',
          content: entry.text
        });
      });

      // Add current user message
      messages.push({
        role: 'user',
        content: userMessage
      });

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: agentConfig.llm_model || 'openai/gpt-3.5-turbo',
          messages,
          max_tokens: 150,
          temperature: 0.7,
          stream: false
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('LLM Error:', error.response?.data || error.message);
      return 'I apologize, but I encountered an error processing your request.';
    }
  }

  static async generateStreamResponse(userMessage, agentConfig, transcript = [], callback) {
    try {
      const messages = [
        {
          role: 'system',
          content: agentConfig.prompt || 'You are a helpful AI assistant.'
        }
      ];

      // Add recent conversation history
      const recentTranscript = transcript.slice(-10);
      recentTranscript.forEach(entry => {
        messages.push({
          role: entry.speaker === 'user' ? 'user' : 'assistant',
          content: entry.text
        });
      });

      messages.push({
        role: 'user',
        content: userMessage
      });

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: agentConfig.llm_model || 'openai/gpt-3.5-turbo',
          messages,
          max_tokens: 150,
          temperature: 0.7,
          stream: true
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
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
            if (data === '[DONE]') return;
            
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullResponse += content;
                callback(content);
              }
            } catch (e) {
              // Ignore parsing errors
            }
          }
        }
      });

      response.data.on('end', () => {
        callback(null, fullResponse);
      });

    } catch (error) {
      console.error('LLM Stream Error:', error.response?.data || error.message);
      callback(null, 'I apologize, but I encountered an error processing your request.');
    }
  }
}

module.exports = LLMService;