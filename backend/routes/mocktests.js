const express = require('express');
const { getMockTests, getMockTestById, submitMockTest } = require('../controllers/mocktestController');
const auth = require('../middleware/auth');

const router = express.Router();
router.get('/', getMockTests);
router.get('/:id', getMockTestById);
router.post('/:id/submit', auth, submitMockTest);

module.exports = router;