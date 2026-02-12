const express = require('express');
const router = express.Router();
const FolderController = require('../controllers/folderController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/:id', requireAuth, asyncHandler(FolderController.getFolder));

module.exports = router;
