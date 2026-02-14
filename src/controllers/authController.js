const CanvaService = require("../services/canvaService");

// Stockage temporaire des sessions PKCE (en production, utilisez Redis ou une DB)
const pkceStorage = new Map();

class AuthController {
  // GET /api/auth/login
  static login(req, res) {
    // Générer PKCE une seule fois
    const pkce = CanvaService.generatePKCE();

    // Créer l'URL d'autorisation avec le code_challenge
    const params = new URLSearchParams({
      code_challenge: pkce.codeChallenge,
      code_challenge_method: "s256",
      client_id: require("../config").canva.clientId,
      redirect_uri: require("../config").canva.redirectUri,
      response_type: "code",
      scope: require("../config").canva.scopes.join(" "),
      state: pkce.state,
    });

    const authUrl = `${require("../config").canva.oauthBaseUrl}/authorize?${params.toString()}`;

    // Stocker le code_verifier avec le state pour récupération ultérieure
    pkceStorage.set(pkce.state, {
      codeVerifier: pkce.codeVerifier,
      timestamp: Date.now(),
    });

    // Nettoyer les anciennes entrées (plus de 10 minutes)
    for (const [key, value] of pkceStorage.entries()) {
      if (Date.now() - value.timestamp > 600000) {
        pkceStorage.delete(key);
      }
    }

    res.json({
      success: true,
      data: {
        authUrl,
        message:
          "Ouvrez cette URL dans votre navigateur pour vous authentifier",
      },
    });
  }

  // GET /api/auth/callback
  static async callback(req, res, next) {
    try {

      console.log(" Callback");
      const { code, state, error } = req.query;

      console.log(" Callback reçu:", {
        code: code?.substring(0, 20) + "...",
        state: state?.substring(0, 20) + "...",
        error,
      });

      if (error) {
        return res.status(400).json({
          success: false,
          error: `Erreur d'authentification: ${error}`,
        });
      }

      if (!code) {
        return res.status(400).json({
          success: false,
          error: "Code d'autorisation manquant",
        });
      }

      if (!state) {
        return res.status(400).json({
          success: false,
          error: "State manquant (protection CSRF)",
        });
      }

      // Récupérer le code_verifier stocké
      const pkceData = pkceStorage.get(state);

      console.log(" PKCE Storage:", {
        stateExists: !!pkceData,
        totalStored: pkceStorage.size,
        storedStates: Array.from(pkceStorage.keys()).map(
          (k) => k.substring(0, 20) + "...",
        ),
      });

      if (!pkceData) {
        return res.status(400).json({
          success: false,
          error: "State invalide ou session expirée",
          debug: {
            receivedState: state?.substring(0, 20) + "...",
            storedStates: Array.from(pkceStorage.keys()).map(
              (k) => k.substring(0, 20) + "...",
            ),
          },
        });
      }

      console.log(" Code verifier trouvé, échange du code...");

      // Échanger le code contre un token
      const tokens = await CanvaService.exchangeCodeForToken(
        code,
        pkceData.codeVerifier,
      );

      // Nettoyer le storage
      pkceStorage.delete(state);

      console.log(" Structure des tokens reçus:", tokens);
      console.log(" Tokens reçus avec succès");

      res.json({
        success: true,
        data: {
          message: " AUTHENTIFICATION RÉUSSIE !",
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          expires_in: tokens.expires_in,
          token_type: tokens.token_type,
        },
      });
    } catch (error) {
      console.error(
        " Erreur dans callback:",
        error.response?.data || error.message,
      );
      next(error);
    }
  }

  // POST /api/auth/refresh
  static async refreshToken(req, res, next) {
    try {
      const { refresh_token } = req.body;

      if (!refresh_token) {
        return res.status(400).json({
          success: false,
          error: "Refresh token manquant",
        });
      }

      const tokens = await CanvaService.refreshAccessToken(refresh_token);

      res.json({
        success: true,
        data: {
          message: "Token rafraîchi avec succès",
          tokens,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;