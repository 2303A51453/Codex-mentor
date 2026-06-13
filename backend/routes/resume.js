const express = require('express');
const { 
  saveResume, getResume, analyzeResume, enhanceContent, 
  atsKeywordCheck, tailorForJD, getTemplates, exportResume,
  generateShareLink, getSharedResume
} = require('../controllers/resumeController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, saveResume);
router.get('/', auth, getResume);
router.post('/analyze', auth, analyzeResume);
router.post('/enhance', auth, enhanceContent);
router.post('/ats-check', auth, atsKeywordCheck);
router.post('/tailor', auth, tailorForJD);
router.get('/templates', auth, getTemplates);
router.post('/export', auth, exportResume);
router.post('/share', auth, generateShareLink);
router.get('/shared/:shareId', getSharedResume);

module.exports = router;