const express = require('express');
const { getDashboardStats, getPerformanceData } = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

const router = express.Router();
router.get('/dashboard', auth, getDashboardStats);
router.get('/performance', auth, getPerformanceData);

module.exports = router;