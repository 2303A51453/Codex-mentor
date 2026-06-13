const jwt = require('jsonwebtoken');

// Token blacklist for session invalidation (when third-party login detected)
const tokenBlacklist = new Set();
const userActiveTokens = {}; // userId -> Set of active token hashes

module.exports = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });
  
  // Check if token is blacklisted (session invalidated by another login)
  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ 
      message: 'Session expired. Another login was detected. Please log in again.',
      sessionExpired: true 
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { 
      id: decoded.id,
      _id: decoded.id,
      name: 'Demo User',
      email: 'demo@codexmentor.com',
      role: 'student'
    };
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Invalidate all tokens for a user (called on new login)
module.exports.invalidateUserTokens = (userId, newToken) => {
  if (userActiveTokens[userId]) {
    // Add all old tokens to blacklist
    userActiveTokens[userId].forEach(t => {
      if (t !== newToken) tokenBlacklist.add(t);
    });
  }
  // Track the new token
  if (!userActiveTokens[userId]) userActiveTokens[userId] = new Set();
  userActiveTokens[userId].add(newToken);
};

// Clean up old blacklisted tokens periodically
module.exports.cleanupBlacklist = () => {
  if (tokenBlacklist.size > 10000) {
    tokenBlacklist.clear();
  }
};

// Check if a session is still valid
module.exports.isSessionValid = (token) => {
  return !tokenBlacklist.has(token);
};