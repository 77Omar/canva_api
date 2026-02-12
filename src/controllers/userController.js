const CanvaService = require('../services/canvaService');

class UserController {
  
  // GET /api/users/me
  static async getCurrentUser(req, res, next) {
    try {
      const user = await CanvaService.getCurrentUser(req.accessToken);

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
