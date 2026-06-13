const express = require('express');
const { getAllUsers, deleteUser, createProblem } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

const router = express.Router();
router.use(auth, isAdmin);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.post('/problems', createProblem);

module.exports = router;