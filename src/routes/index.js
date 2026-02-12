const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const designRoutes = require('./designRoutes');
const exportRoutes = require('./exportRoutes');
const assetRoutes = require('./assetRoutes');
const folderRoutes = require('./folderRoutes');

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Canva Connect OK',
    timestamp: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/designs', designRoutes);
router.use('/exports', exportRoutes);
router.use('/assets', assetRoutes);
router.use('/folders', folderRoutes);

module.exports = router;
