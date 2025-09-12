const express = require('express');
// Simple auth middleware for development
const authenticateToken = (req, res, next) => {
  req.user = { id: 'default-user' };
  next();
};
const DatabaseModels = require('../../models/database');
const WebRTCService = require('../../services/webrtc');
const router = express.Router();

let webrtcService;

function setupWebCallSocket(server) {
  webrtcService = new WebRTCService(server);
}

// POST /api/webcall/start
router.post('/start', authenticateToken, async (req, res) => {
  try {
    const { agentId } = req.body;
    
    const agent = await DatabaseModels.getAgentById(agentId, req.user.id);
    console.log('Found agent:', agent);
    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found'
      });
    }

    // Create call record
    const call = await DatabaseModels.createCall({
      agent_id: agentId,
      user_id: req.user.id,
      status: 'initiated',
      started_at: new Date().toISOString(),
      transcript: []
    });
    
    console.log('Created call:', call.id);

    res.json({
      success: true,
      callId: call.id,
      agent: agent.config
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/webcall/calls
router.get('/calls', authenticateToken, async (req, res) => {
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

// GET /api/webcall/calls/:id
router.get('/calls/:id', authenticateToken, async (req, res) => {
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

module.exports = { router, setupWebCallSocket };