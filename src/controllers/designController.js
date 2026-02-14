const CanvaService = require('../services/canvaService');
const { ExportFormats } = require("../utils/exportFormats");

class DesignController {
  // POST /api/designs
  static async createDesign(req, res, next) {
    try {
      const { title, asset_id } = req.body;

      const designData = {
        design_type: {
          type: "preset",
          name: "doc",
        },
        title: title || "Mon Design avec Asset",
        // On associe l'asset dès la création
        asset_id: asset_id,
      };

      const designResponse = await CanvaService.createDesign(
        req.accessToken,
        designData,
      );

      res.status(201).json({
        success: true,
        data: {
          message: "Design créé avec succès",
          design: designResponse.design,
          url: designResponse.design.url,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/designs/:id
  static async getDesign(req, res, next) {
    try {
      const { id } = req.params;
      const design = await CanvaService.getDesign(req.accessToken, id);

      res.json({
        success: true,
        data: { design },
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/designs/:id/export
  static async exportDesign(req, res, next) {
    try {
      const { id } = req.params;
      const { format, pages, quality, width, height, fps, loop, duration } =
        req.body;

      // Validation du format
      if (!format) {
        return res.status(400).json({
          success: false,
          error: "Le format est requis",
          supportedFormats: ExportFormats.getSupportedFormats(),
        });
      }

      // Construire les options selon le format
      const options = {};

      if (pages) options.pages = pages;
      if (quality) options.quality = quality;
      if (width) options.width = width;
      if (height) options.height = height;
      if (fps) options.fps = fps;
      if (loop !== undefined) options.loop = loop;
      if (duration) options.duration = duration;

      const exportJob = await CanvaService.exportDesign(
        req.accessToken,
        id,
        format,
        options,
      );

      res.json({
        success: true,
        data: {
          message: `Export ${format.toUpperCase()} en cours`,
          export: {
            jobId: exportJob.job.id,
            status: exportJob.job.status,
            format: format,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /* static async exportDesign(req, res, next) {
    try {
      const { id } = req.params;
      const { format } = req.body;

      const exportJob = await CanvaService.exportDesign(
        req.accessToken,
        id,
        format,
      );

      res.json({
        success: true,
        data: {
          message: "Export en cours",
          exportJob,
        },
      });
    } catch (error) {
      next(error);
    }
  } */

  // GET /api/exports/:id
  static async getExportStatus(req, res, next) {
    try {
      const { id } = req.params;
      const exportStatus = await CanvaService.getExportStatus(
        req.accessToken,
        id,
      );

      res.json({
        success: true,
        data: { exportStatus },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/designs/:id/export-formats
  static async getExportFormats(req, res, next) {
    try {
      const { id } = req.params;

      const formats = await CanvaService.getDesignExportFormats(
        req.accessToken,
        id,
      );

      res.json({
        success: true,
        data: { formats },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/exports/:id
  static async getExportStatus(req, res, next) {
    try {
      const { id } = req.params;

      const exportStatus = await CanvaService.getExportStatus(
        req.accessToken,
        id,
      );

      res.json({
        success: true,
        data: {
          export: {
            id: exportStatus.job.id,
            status: exportStatus.job.status,
            urls: exportStatus.job.urls || null,
            error: exportStatus.job.error || null,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/designs
  static async listDesigns(req, res, next) {
    try {
      const canvaResponse = await CanvaService.listDesigns(req.accessToken);

      res.json({
        success: true,
        data: {
          designs: canvaResponse.items.map((design) => ({
            id: design.id,
            title: design.title,
            thumbnailUrl: design.thumbnail?.url || null,
            createdAt: design.created_at,
            updatedAt: design.updated_at,
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DesignController;
