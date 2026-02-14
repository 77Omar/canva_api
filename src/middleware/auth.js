const { ApiError } = require('./errorHandler');

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Token manquant');
  }

  req.accessToken = authHeader.substring(7);
  next();
};

module.exports = { requireAuth };
