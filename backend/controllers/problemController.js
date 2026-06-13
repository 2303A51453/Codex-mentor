const Problem = require('../models/Problem');
const { demoProblems } = require('../config/demoData');

const mongoose = require('mongoose');
let isMongoConnected = mongoose.connection.readyState === 1;

// Check connection periodically
setInterval(() => {
  isMongoConnected = mongoose.connection.readyState === 1;
}, 5000);

exports.getProblems = async (req, res) => {
  try {
    if (!isMongoConnected) {
      const { category, difficulty, page = 1, limit = 20 } = req.query;
      let filtered = [...demoProblems];
      if (category) filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
      if (difficulty) filtered = filtered.filter(p => p.difficulty.toLowerCase() === difficulty.toLowerCase());
      const total = filtered.length;
      const paginated = filtered.slice((page - 1) * limit, page * limit);
      return res.json({ problems: paginated, total, page, pages: Math.ceil(total / limit) });
    }
    
    const { category, difficulty, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    const problems = await Problem.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Problem.countDocuments(filter);
    res.json({ problems, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProblemById = async (req, res) => {
  try {
    if (!isMongoConnected) {
      const problem = demoProblems.find(p => p._id === req.params.id);
      if (!problem) return res.status(404).json({ message: 'Problem not found' });
      return res.json(problem);
    }
    
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ message: 'Problem not found' });
    res.json(problem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProblem = async (req, res) => {
  try {
    if (!isMongoConnected) {
      const problem = { _id: 'demo-problem-' + Date.now(), ...req.body };
      demoProblems.push(problem);
      return res.status(201).json(problem);
    }
    
    const problem = await Problem.create(req.body);
    res.status(201).json(problem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};