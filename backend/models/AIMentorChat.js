const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema({
  messageId: { type: mongoose.Schema.Types.ObjectId },
  role: String,
  content: String,
  note: String,
  timestamp: { type: Date, default: Date.now },
});

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: String,
  rating: { type: Number, min: 1, max: 5 },
  timestamp: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [messageSchema],
  bookmarks: [bookmarkSchema],
});

module.exports = mongoose.model('AIMentorChat', chatSchema);
