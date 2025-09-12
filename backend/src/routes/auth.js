const express = require('express');
const jwt = require('jsonwebtoken');
const admin = require('../../config/firebase');
const DatabaseModels = require('../../models/database');
const { authenticateToken } = require('../../middleware/auth');
const router = express.Router();

// POST /api/auth/verify
router.post('/verify', async (req, res) => {
  try {
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({
        success: false,
        error: 'ID token required'
      });
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    // Get or create user in database
    let user = await DatabaseModels.getUserByAuthId(decodedToken.uid);
    
    if (!user) {
      user = await DatabaseModels.createUser({
        auth_id: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || decodedToken.email.split('@')[0],
        created_at: new Date().toISOString()
      });
    }

    // Generate JWT for session
    const sessionToken = jwt.sign(
      { userId: user.id, authId: user.auth_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      sessionToken
    });
  } catch (error) {
    console.error('Auth verify error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name
    }
  });
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, (req, res) => {
  // In a real app, you might want to blacklist the token
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

module.exports = router;