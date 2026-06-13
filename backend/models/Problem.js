const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: String,
  expectedOutput: String,
  isHidden: { type: Boolean, default: false },
});

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  category: { type: String, required: true },
  examples: [{
    input: String,
    output: String,
    explanation: String,
  }],
  constraints: [String],
  hints: [String],
  editorial: String,
  companyTags: [String],
  testCases: [testCaseSchema],
  timeLimit: { type: Number, default: 2 },
  memoryLimit: { type: Number, default: 256 },
  solutionCode: String,
  likes: { type: Number, default: 0 },
  dislikes: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Problem', problemSchema);