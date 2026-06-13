const express = require('express');
const { getProblems, getProblemById, createProblem } = require('../controllers/problemController');
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

const router = express.Router();
router.get('/', getProblems);
router.get('/:id', getProblemById);
router.post('/', auth, isAdmin, createProblem);

module.exports = router;