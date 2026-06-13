const axios = require('axios');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const User = require('../models/User');
const { fetchAllContests, findContest, invalidateCache, PLATFORMS } = require('../utils/contestFetcher');

// In-memory leaderboard storage (for demo mode)
const leaderboard = {};

// GET /api/contests - Get all contests from live platforms
exports.getContests = async (req, res) => {
  try {
    const { platform } = req.query;
    let contests = await fetchAllContests();

    // Filter by platform if specified
    if (platform && platform !== 'all') {
      contests = contests.filter(c => c.platformId === platform);
    }

    res.json({ 
      contests,
      platforms: Object.values(PLATFORMS),
      totalCount: contests.length,
    });
  } catch (error) {
    console.error('Get contests error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/contests/:platformId/:slug - Get a specific contest
exports.getContestBySlug = async (req, res) => {
  try {
    const { platformId, slug } = req.params;
    const contest = findContest(platformId, slug);
    
    if (!contest) return res.status(404).json({ message: 'Contest not found' });
    
    // Get leaderboard for this contest
    const contestLeaderboard = leaderboard[`${platformId}:${slug}`] || [];
    
    res.json({ 
      contest,
      leaderboard: contestLeaderboard,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/contests/:platformId/:slug/register - Register for a contest
exports.registerForContest = async (req, res) => {
  try {
    const { platformId, slug } = req.params;
    const contest = findContest(platformId, slug);
    
    if (!contest) return res.status(404).json({ message: 'Contest not found' });
    
    const contestKey = `${platformId}:${slug}`;
    if (!leaderboard[contestKey]) leaderboard[contestKey] = [];
    
    // Check if user already registered
    const alreadyJoined = leaderboard[contestKey].find(e => e.userId === req.user.id);
    if (!alreadyJoined) {
      leaderboard[contestKey].push({
        userId: req.user.id,
        name: req.user.name,
        score: 0,
        problemsSolved: 0,
        timeTaken: 0,
      });
    }
    
    res.json({ 
      message: 'Successfully registered!',
      contestUrl: contest.url,
      platform: contest.platform,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Refresh contest cache
exports.refreshContests = async (req, res) => {
  try {
    invalidateCache();
    const contests = await fetchAllContests();
    res.json({ 
      message: 'Contests refreshed successfully',
      contests,
      totalCount: contests.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};