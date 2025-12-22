const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Get user ID from header or body
    const userId = req.header('X-User-Id') || req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'User ID required' });
    }

    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};

const requireStore = (req, res, next) => {
  if (req.user && req.user.role !== 'store') {
    return res.status(403).json({ message: 'Access denied. Store role required.' });
  }
  next();
};

const requireUser = (req, res, next) => {
  if (req.user && req.user.role !== 'user') {
    return res.status(403).json({ message: 'Access denied. User role required.' });
  }
  next();
};

module.exports = { auth, requireStore, requireUser };

