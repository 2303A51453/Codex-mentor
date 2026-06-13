const mongoose = require('mongoose');

const mcqSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: String,
  explanation: String,
});

const codingQuestionSchema = new mongoose.Schema({
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
  points: Number,
});

const sectionSchema = new mongoose.Schema({
  name: String,
  type: { type: String, enum: ['aptitude', 'hr', 'coding'] },
  questions: [mcqSchema],
  codingQuestions: [codingQuestionSchema],
  duration: Number,
});

const mockTestSchema = new mongoose.Schema({
  title: String,
  level: { type: String, enum: ['Easy', 'Medium', 'Advanced'] },
  duration: Number,
  sections: [sectionSchema],
  totalPoints: Number,
  passingScore: Number,
  negativeMarking: { type: Boolean, default: false },
});

module.exports = mongoose.model('MockTest', mockTestSchema);