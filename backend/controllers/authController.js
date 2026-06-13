const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { demoUser } = require('../config/demoData');
const { invalidateUserTokens } = require('../middleware/auth');

let isMongoConnected = true;

// Check if mongoose is connected
const mongoose = require('mongoose');
setTimeout(() => {
  isMongoConnected = mongoose.connection.readyState === 1;
}, 2000);

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, college, graduationYear, branch, skills } = req.body;
    
    if (!isMongoConnected) {
      // Demo mode - simulate registration
      if (email === demoUser.email) {
        return res.status(400).json({ message: 'User already exists' });
      }
      const token = generateToken('demo-user-' + Date.now());
      return res.status(201).json({ 
        _id: 'demo-user-' + Date.now(), 
        name, email, 
        role: 'student', 
        token 
      });
    }
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({ name, email, password, college, graduationYear, branch, skills });
    const token = generateToken(user._id);
    res.status(201).json({ _id: user._id, name, email, role: user.role, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    // Demo login
    if (email === 'demo@codexmentor.com' && password === 'Demo123') {
      const token = generateToken(demoUser._id);
      // Invalidate previous sessions for this user (third-party login protection)
      invalidateUserTokens(demoUser._id, token);
      return res.json({ 
        _id: demoUser._id, 
        name: demoUser.name, 
        email: demoUser.email, 
        role: demoUser.role, 
        token 
      });
    }

    if (!isMongoConnected) {
      return res.status(401).json({ message: 'Invalid credentials. Try demo@codexmentor.com / Demo123' });
    }
    
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({ _id: user._id, name: user.name, email, role: user.role, token: generateToken(user._id) });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current user (protected)
exports.getMe = async (req, res) => {
  if (!isMongoConnected) {
    // Return demo user data
    return res.json({
      ...demoUser,
      _id: req.user.id || demoUser._id,
    });
  }
  const user = await User.findById(req.user.id).select('-password');
  if (user) res.json(user);
  else res.status(404).json({ message: 'User not found' });
};