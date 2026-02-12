const express = require('express');
const router = express.Router();
const AssetController = require('../controllers/assetController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.post('/upload', requireAuth, asyncHandler(AssetController.uploadAsset));
router.get('/:id', requireAuth, asyncHandler(AssetController.getAsset));

// Route pour vérifier si l'upload est fini
router.get('/status/:jobId', requireAuth, asyncHandler(AssetController.getUploadStatus));

module.exports = router;
