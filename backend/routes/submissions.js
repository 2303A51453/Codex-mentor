const express = require('express');
const { runCode, submitSolution } = require('../controllers/submissionController');
const auth = require('../middleware/auth');

const router = express.Router();
router.post('/run', auth, runCode);
router.post('/submit', auth, submitSolution);

module.exports = router;