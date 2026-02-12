const express = require('express');
const router = express.Router();
const DesignController = require('../controllers/designController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/:id', requireAuth, asyncHandler(DesignController.getExportStatus));

module.exports = router;
