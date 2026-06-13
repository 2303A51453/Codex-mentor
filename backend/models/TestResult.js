const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionIndex: Number,
  userAnswer: String,
  isCorrect: Boolean,
  pointsEarned: Number,
});

const testResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mockTest: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
  answers: [answerSchema],
  score: Number,
  percentage: Number,
  sectionScores: Map,
  timeSpent: Number,
  completedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('TestResult', testResultSchema);