const CanvaService = require('../services/canvaService');

class AssetController {
  // POST /api/assets/upload
  static async uploadAsset(req, res, next) {
    try {
      console.log(" Body reçu:", req.body);
      console.log(" Headers:", req.headers);

      // Vérifier si req.body existe
      if (!req.body) {
        return res.status(400).json({
          success: false,
          error: { message: "Request body is required" },
        });
      }

      // Valider les données requises
      const { name, url } = req.body;

      if (!name || !url) {
        return res.status(400).json({
          success: false,
          error: { message: "Name and URL are required" },
        });
      }

      const asset = await CanvaService.uploadAsset(req.accessToken, req.body);

      res.status(201).json({
        success: true,
        data: {
          message: "Asset uploadé avec succès",
          asset,
        },
      });
    } catch (error) {
      console.error(" Erreur dans uploadAsset:", error);
      next(error);
    }
  }
  // GET /api/assets/:id
  static async getAsset(req, res, next) {
    try {
      const { id } = req.params;
      const asset = await CanvaService.getAsset(req.accessToken, id);

      res.json({
        success: true,
        data: { asset },
      });
    } catch (error) {
      next(error);
    }
  }

  // Dans assetController.js
  static async getUploadStatus(req, res, next) {
    try {
      const { jobId } = req.params; // Récupère l'ID depuis l'URL /:jobId
      const statusData = await CanvaService.checkUploadStatus(
        req.accessToken,
        jobId,
      );

      res.json({
        success: true,
        data: statusData,
      });
    } catch (error) {
      console.error(" Erreur dans getUploadStatus:", error);
      next(error);
    }
  }
}

module.exports = AssetController;
