const express = require('express');
const { v4: uuidv4 } = require('uuid');
const DatabaseModels = require('../../models/database');
const router = express.Router();

// Simple auth for development
const authenticateToken = (req, res, next) => {
  req.user = { id: 'default-user' };
  next();
};

// POST /api/call/start
router.post('/start', authenticateToken, async (req, res) => {
  try {
    const { agentId, phoneNumber } = req.body;
    
    const agent = await DatabaseModels.getAgentById(agentId, req.user.id);
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found'
      });
    }

    const call = await DatabaseModels.createCall({
      agent_id: agentId,
      user_id: req.user.id,
      phone_number: phoneNumber,
      status: 'initiated',
      started_at: new Date().toISOString()
    });

    res.json({
      success: true,
      call
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/call/list
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const calls = await DatabaseModels.getCallsByUserId(req.user.id);
    
    res.json({
      success: true,
      calls
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/call/status/:id
router.get('/status/:id', authenticateToken, async (req, res) => {
  try {
    const call = await DatabaseModels.getCallById(req.params.id, req.user.id);
    if (!call) {
      return res.status(404).json({
        success: false,
        error: 'Call not found'
      });
    }

    res.json({
      success: true,
      call
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;