const express = require('express');
const { v4: uuidv4 } = require('uuid');
// Simple auth for development
const authenticateToken = (req, res, next) => {
  req.user = { id: 'default-user' };
  next();
};
const DatabaseModels = require('../../models/database');
const router = express.Router();

// Agent templates
const templates = {
  sales: {
    name: 'Sales Assistant',
    prompt: 'You are a friendly sales assistant. Help customers understand our products and guide them through the purchase process.',
    type: 'sales'
  },
  support: {
    name: 'Customer Support',
    prompt: 'You are a helpful customer support agent. Assist customers with their questions and resolve issues professionally.',
    type: 'support'
  },
  appointment: {
    name: 'Appointment Scheduler',
    prompt: 'You are an appointment scheduling assistant. Help customers book appointments and manage their calendar.',
    type: 'appointment'
  }
};

// GET /api/agent/templates
router.get('/templates', (req, res) => {
  res.json({ templates });
});

// POST /api/agent/create
router.post('/create', async (req, res) => {
  console.log('Creating agent:', req.body);
  try {
    const agentData = {
      id: uuidv4(),
      user_id: 'default-user',
      config: req.body,
      created_at: new Date().toISOString()
    };
    
    const agent = await DatabaseModels.createAgent(agentData);
    
    res.status(201).json({
      success: true,
      agent
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/agent/list
router.get('/list', async (req, res) => {
  console.log('Listing agents for user: default-user');
  try {
    const agents = await DatabaseModels.getAgentsByUserId('default-user');
    res.json({
      success: true,
      agents,
      total: agents.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/agent/:id
router.get('/:id', async (req, res) => {
  try {
    const agent = await DatabaseModels.getAgentById(req.params.id, 'default-user');
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found'
      });
    }
    
    res.json({
      success: true,
      agent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/agent/:id
router.put('/:id', async (req, res) => {
  try {
    const agent = await DatabaseModels.updateAgent(req.params.id, 'default-user', {
      config: req.body,
      updated_at: new Date().toISOString()
    });
    
    res.json({
      success: true,
      agent
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/agent/:id
router.delete('/:id', async (req, res) => {
  try {
    await DatabaseModels.deleteAgent(req.params.id, 'default-user');
    
    res.json({
      success: true,
      message: 'Agent deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/agent/:id/test
router.post('/:id/test', async (req, res) => {
  try {
    const { message } = req.body;
    const agent = await DatabaseModels.getAgentById(req.params.id, 'default-user');
    
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const AICallAssistantService = require('../../services/aiCallAssistant');
    const aiAssistant = new AICallAssistantService();
    
    const response = await aiAssistant.generateResponse(
      message || 'Hello, how can you help me?',
      []
    );
    
    res.json({
      success: true,
      agent: agent.config,
      userMessage: message,
      aiResponse: response,
      model: aiAssistant.selectModel(message || 'Hello')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;