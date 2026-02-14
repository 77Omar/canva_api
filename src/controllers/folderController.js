const CanvaService = require('../services/canvaService');

class FolderController {
  
  // GET /api/folders/:id
  static async getFolder(req, res, next) {
    try {
      const { id } = req.params;
      const folder = await CanvaService.getFolder(req.accessToken, id);

      res.json({
        success: true,
        data: { folder }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = FolderController;
