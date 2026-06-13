const express = require('express');
const { 
  generateQuestion, evaluateAnswer, setupInterview, 
  getSessionResults, getCodingQuestions 
} = require('../controllers/interviewController');
const auth = require('../middleware/auth');

const router = express.Router();
router.post('/setup', auth, setupInterview);
router.post('/generate', auth, generateQuestion);
router.post('/evaluate', auth, evaluateAnswer);
router.get('/results/:sessionId', auth, getSessionResults);
router.get('/coding-questions', auth, getCodingQuestions);

module.exports = router;