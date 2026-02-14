class ExportFormats {
  static isValidFormat(format) {
    const validFormats = ["pdf", "png", "jpg", "pptx", "gif", "mp4"];
    return validFormats.includes(format.toLowerCase());
  }

  static buildFormatConfig(format, options = {}) {
    const formatLower = format.toLowerCase();
    const config = { type: formatLower };

    // Selon le format, ajouter les options appropriées
    switch (formatLower) {
      case "pdf":
        // PDF : pages optionnelles
        if (options.pages && Array.isArray(options.pages)) {
          config.pages = options.pages;
        }
        break;

      case "png":
      case "jpg":
        // PNG/JPG : pages, width, height
        if (options.pages && Array.isArray(options.pages)) {
          config.pages = options.pages;
        }
        if (options.width) {
          config.width = parseInt(options.width);
        }
        if (options.height) {
          config.height = parseInt(options.height);
        }
        // Note: quality n'est PAS supporté pour PNG/JPG dans l'API Canva
        break;

      case "pptx":
        // PPTX : pas d'options supplémentaires
        break;

      case "gif":
        // GIF : pour vidéos animées
        if (options.fps) {
          config.fps = parseInt(options.fps);
        }
        break;

      case "mp4":
        // MP4 : qualité
        if (options.quality && ["pro", "standard"].includes(options.quality)) {
          config.quality = options.quality;
        }
        break;
    }

    return config;
  }

  static getSupportedFormats() {
    return ["pdf", "png", "jpg", "pptx", "gif", "mp4"];
  }
}

module.exports = { ExportFormats };
