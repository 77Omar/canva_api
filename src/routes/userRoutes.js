const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/me', requireAuth, asyncHandler(UserController.getCurrentUser));

module.exports = router;
