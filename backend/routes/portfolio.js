const express = require('express');
const { 
  savePortfolio, getPortfolio, getTemplates, generatePreview,
  enhanceContent, exportPortfolio, sharePortfolio, getSharedPortfolio
} = require('../controllers/portfolioController');
const auth = require('../middleware/auth');

const router = express.Router();
router.post('/', auth, savePortfolio);
router.get('/', auth, getPortfolio);
router.get('/templates', auth, getTemplates);
router.post('/preview', auth, generatePreview);
router.post('/enhance', auth, enhanceContent);
router.post('/export', auth, exportPortfolio);
router.post('/share', auth, sharePortfolio);
router.get('/shared/:shareId', getSharedPortfolio);

module.exports = router;