const express = require('express');
const router = express.Router();
const DesignController = require('../controllers/designController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.post('/', requireAuth, asyncHandler(DesignController.createDesign));
router.get('/:id', requireAuth, asyncHandler(DesignController.getDesign));
router.post('/:id/export', requireAuth, asyncHandler(DesignController.exportDesign));
router.post('/:id/export', requireAuth, asyncHandler(DesignController.exportDesign));
router.get('/:id/export-formats',requireAuth, asyncHandler(DesignController.getExportFormats)); 

module.exports = router;