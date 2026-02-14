const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/login', asyncHandler(AuthController.login));
router.get('/callback', asyncHandler(AuthController.callback));
router.post('/refresh', asyncHandler(AuthController.refreshToken));

module.exports = router;
