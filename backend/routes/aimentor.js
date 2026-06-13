const express = require('express');
const { 
  chat, getChatHistory, clearChat, 
  bookmarkMessage, getBookmarks, deleteBookmark,
  rateMessage, searchHistory, generateStudyPlan 
} = require('../controllers/aiMentorController');
const auth = require('../middleware/auth');

const router = express.Router();
router.post('/chat', auth, chat);
router.get('/history', auth, getChatHistory);
router.delete('/clear', auth, clearChat);

// Bookmarks
router.post('/bookmark', auth, bookmarkMessage);
router.get('/bookmarks', auth, getBookmarks);
router.delete('/bookmark/:id', auth, deleteBookmark);

// Ratings
router.post('/rate', auth, rateMessage);

// Search
router.get('/search', auth, searchHistory);

// Study Plan
router.post('/study-plan', auth, generateStudyPlan);

module.exports = router;
