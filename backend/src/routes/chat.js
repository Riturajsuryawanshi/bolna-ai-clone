const express = require('express');
const axios = require('axios');
const router = express.Router();

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message, model = 'anthropic/claude-3.5-sonnet' } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Use OpenRouter if available
    if (process.env.OPENROUTER_API_KEY) {
      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
        model: model,
        messages: [
          { role: 'user', content: message }
        ],
        max_tokens: 500
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://bolna.ai',
          'X-Title': 'Bolna Voice AI'
        }
      });

      res.json({
        success: true,
        response: response.data.choices[0].message.content,
        model: model
      });
    } else {
      // Mock response for development
      res.json({
        success: true,
        response: `Mock response to: "${message}"`,
        model: 'mock'
      });
    }
  } catch (error) {
    console.error('Chat error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;