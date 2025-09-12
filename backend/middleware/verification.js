const allowedUsers = process.env.ALLOWED_USERS ? process.env.ALLOWED_USERS.split(',') : [];
const requireEmailVerification = process.env.REQUIRE_EMAIL_VERIFICATION === 'true';

const verifyUserAccess = (req, res, next) => {
  const userEmail = req.body.email || req.user?.email;
  
  if (!userEmail) {
    return res.status(400).json({
      success: false,
      error: 'Email is required'
    });
  }

  // Check if user is in allowed list
  if (allowedUsers.length > 0 && !allowedUsers.includes(userEmail)) {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Contact admin for access.',
      code: 'USER_NOT_ALLOWED'
    });
  }

  next();
};

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// In-memory verification codes (use Redis in production)
const verificationCodes = new Map();

const sendVerificationCode = async (email) => {
  const code = generateVerificationCode();
  verificationCodes.set(email, {
    code,
    expires: Date.now() + 10 * 60 * 1000 // 10 minutes
  });
  
  // In production, send email here
  console.log(`Verification code for ${email}: ${code}`);
  
  return code;
};

const verifyCode = (email, code) => {
  const stored = verificationCodes.get(email);
  
  if (!stored) {
    return { valid: false, error: 'No verification code found' };
  }
  
  if (Date.now() > stored.expires) {
    verificationCodes.delete(email);
    return { valid: false, error: 'Verification code expired' };
  }
  
  if (stored.code !== code) {
    return { valid: false, error: 'Invalid verification code' };
  }
  
  verificationCodes.delete(email);
  return { valid: true };
};

module.exports = {
  verifyUserAccess,
  sendVerificationCode,
  verifyCode,
  requireEmailVerification
};