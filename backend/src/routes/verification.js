const express = require('express');
const { verifyUserAccess, sendVerificationCode, verifyCode, requireEmailVerification } = require('../../middleware/verification');
const router = express.Router();

// POST /api/verification/send-code
router.post('/send-code', verifyUserAccess, async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!requireEmailVerification) {
      return res.json({
        success: true,
        message: 'Email verification disabled',
        skipVerification: true
      });
    }
    
    const code = await sendVerificationCode(email);
    
    res.json({
      success: true,
      message: `Verification code sent to ${email}`,
      // In development, return code for testing
      ...(process.env.NODE_ENV === 'development' && { code })
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/verification/verify-code
router.post('/verify-code', async (req, res) => {
  try {
    const { email, code } = req.body;
    
    if (!requireEmailVerification) {
      return res.json({
        success: true,
        message: 'Email verification disabled'
      });
    }
    
    const result = verifyCode(email, code);
    
    if (!result.valid) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }
    
    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/verification/check-access
router.post('/check-access', verifyUserAccess, (req, res) => {
  res.json({
    success: true,
    message: 'Access granted',
    requiresVerification: requireEmailVerification
  });
});

module.exports = router;