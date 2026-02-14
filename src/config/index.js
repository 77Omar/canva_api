require("dotenv").config();

const config = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || "development",
  },

  canva: {
    clientId: process.env.CANVA_CLIENT_ID,
    clientSecret: process.env.CANVA_CLIENT_SECRET,
    redirectUri:
      process.env.CANVA_REDIRECT_URI ||
      "http://127.0.0.1:3000/api/auth/callback",
    apiBaseUrl:
      process.env.CANVA_API_BASE_URL || "https://api.canva.com/rest/v1",
    oauthBaseUrl:
      process.env.CANVA_OAUTH_BASE_URL || "https://www.canva.com/api/oauth",
    scopes: [
      "profile:read",
      "design:content:read",
      "design:content:write",
      "design:meta:read",
      "asset:read",
      "asset:write",
      "folder:read",
      "folder:write",
    ],
  },

  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  },
};

module.exports = config;
