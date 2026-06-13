const express = require('express');
const { 
  getContests, 
  getContestBySlug, 
  registerForContest, 
  refreshContests 
} = require('../controllers/contestController');
const auth = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getContests);
router.get('/refresh', refreshContests);

// Get specific contest by platform and slug
router.get('/:platformId/:slug', getContestBySlug);

// Protected routes
router.post('/:platformId/:slug/register', auth, registerForContest);

module.exports = router;