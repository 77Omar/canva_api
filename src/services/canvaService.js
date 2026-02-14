const axios = require("axios");
const crypto = require("crypto");
const config = require("../config");
const { ExportFormats } = require("../utils/exportFormats");

class CanvaService {
  // Générer code_verifier et code_challenge pour PKCE
  static generatePKCE() {
    const codeVerifier = crypto.randomBytes(64).toString("base64url");
    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");
    const state = crypto.randomBytes(32).toString("base64url");

    return {
      codeVerifier,
      codeChallenge,
      state,
    };
  }

  // Générer l'URL d'autorisation OAuth avec PKCE
  static getAuthorizationUrl() {
    const { codeChallenge, state, codeVerifier } = this.generatePKCE(); // Récupérez aussi le codeVerifier ici

    const params = new URLSearchParams({
      code_challenge: codeChallenge,
      code_challenge_method: "s256",
      client_id: config.canva.clientId,
      redirect_uri: config.canva.redirectUri,
      response_type: "code",
      scope: config.canva.scopes.join(" "),
      state: state,
    });

    return {
      authUrl: `${config.canva.oauthBaseUrl}/authorize?${params.toString()}`,
      state,
      codeVerifier, // AJOUTEZ CETTE LIGNE pour pouvoir le stocker en session
    };
  }

  // Échanger le code contre un token (avec code_verifier)
  static async exchangeCodeForToken(code, codeVerifier) {
    try {
      console.log(" Échange du code contre un token avec PKCE...");

      // Préparation des données avec client_id et client_secret dans le body
      const data = new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        code_verifier: codeVerifier,
        redirect_uri: config.canva.redirectUri,
        client_id: config.canva.clientId,
        client_secret: config.canva.clientSecret,
      });

      console.log(" Envoi de la requête token à Canva...");
      console.log(" Redirect URI utilisé:", config.canva.redirectUri);
      console.log(" Client ID:", config.canva.clientId);
      console.log(" Code verifier length:", codeVerifier?.length);
      console.log(" Code length:", code?.length);

      const response = await axios.post(
        `https://api.canva.com/rest/v1/oauth/token`,
        data.toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          timeout: 15000,
        },
      );

      console.log(" Réponse token reçue avec succès");
      console.log(" Token type:", response.data.token_type);
      console.log(" Expires in:", response.data.expires_in);

      return response.data;
    } catch (error) {
      console.error(" Erreur d'échange token:");

      if (error.response) {
        console.error(" Status:", error.response.status);
        console.error(" Status Text:", error.response.statusText);
        console.error(
          " Headers:",
          JSON.stringify(error.response.headers, null, 2),
        );

        // Afficher les données d'erreur de manière lisible
        if (typeof error.response.data === "string") {
          // Si c'est du HTML (erreur Cloudflare)
          if (error.response.data.includes("<!DOCTYPE html>")) {
            console.error(
              " Cloudflare Challenge détecté (HTML reçu au lieu de JSON)",
            );
            console.error(
              " Data (premiers 500 chars):",
              error.response.data.substring(0, 500),
            );
          } else {
            console.error(" Data:", error.response.data);
          }
        } else {
          console.error(" Data:", JSON.stringify(error.response.data, null, 2));
        }
      } else if (error.request) {
        console.error(" Pas de réponse reçue");
        console.error(" Request:", error.request);
      } else {
        console.error(" Error message:", error.message);
      }

      throw error;
    }
  }

  // Rafraîchir le token
  static async refreshAccessToken(refreshToken) {
    try {
      const response = await axios.post(
        `${config.canva.oauthBaseUrl}/token`,
        new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: config.canva.clientId,
          client_secret: config.canva.clientSecret,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            /*  "User-Agent":
              "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36", */
            Accept: "application/json",
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error(" Erreur refresh:", error.response?.status);
      throw error;
    }
  }

  // Récupérer l'utilisateur courant

  static async getCurrentUser(accessToken) {
    console.log(" Appel API Canva - Get Current User");

    try {
      const response = await axios.get(`${config.canva.apiBaseUrl}/users/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      console.log(" User reçu:", response.data);
      return response.data;
    } catch (error) {
      console.error(" Erreur get user:", error.response?.status);
      console.error("Data:", error.response?.data);
      throw error;
    }
  }

  // Créer un design
  static async createDesign(accessToken, designData) {
    const response = await axios.post(
      `${config.canva.apiBaseUrl}/designs`,
      designData,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }

  // Récupérer un design
  static async getDesign(accessToken, designId) {
    const response = await axios.get(
      `${config.canva.apiBaseUrl}/designs/${designId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }

  // Exporter un design
  static async exportDesign(
    accessToken,
    designId,
    format = "pdf",
    options = {},
  ) {
    console.log(" Export design:", { designId, format, options });

    // Valider le format
    if (!ExportFormats.isValidFormat(format)) {
      throw new Error(
        `Format invalide: ${format}. Formats supportés: ${ExportFormats.getSupportedFormats().join(", ")}`,
      );
    }

    // Construire la config du format (sans quality pour jpg/png)
    const formatConfig = ExportFormats.buildFormatConfig(format, options);

    console.log(
      " Format config envoyé à Canva:",
      JSON.stringify(formatConfig, null, 2),
    );

    try {
      const response = await axios.post(
        `${config.canva.apiBaseUrl}/exports`,
        {
          design_id: designId,
          format: formatConfig,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      console.log(" Export lancé:", response.data);
      return response.data;
    } catch (error) {
      console.error(" Erreur export:", error.response?.data);
      throw error;
    }
  }

  /*  static async exportDesign(accessToken, designId, format = "pdf") {
    const response = await axios.post(
      `${config.canva.apiBaseUrl}/exports`, 
      {
        design_id: designId, // ← ET ICI
        format: {
          type: format,
        },
      },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }
 */

  // Récupérer les formats disponibles pour un design
  static async getDesignExportFormats(accessToken, designId) {
    console.log(" Récupération formats disponibles pour:", designId);

    try {
      const response = await axios.get(
        `${config.canva.apiBaseUrl}/designs/${designId}/export-formats`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      console.log(" Formats disponibles:", response.data);
      return response.data;
    } catch (error) {
      console.error(" Erreur récupération formats:", error.response?.data);
      throw error;
    }
  }

  // Vérifier le statut d'export
  static async getExportStatus(accessToken, exportId) {
    const response = await axios.get(
      `${config.canva.apiBaseUrl}/exports/${exportId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }

  // Upload un asset via URL
  static async uploadAsset(accessToken, assetData) {
    console.log(" Début de l'upload via URL...");

    try {
      const response = await axios.post(
        `${config.canva.apiBaseUrl}/url-asset-uploads`, // Changement de l'endpoint ici
        {
          name: assetData.name,
          url: assetData.url,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      // Canva renvoie un objet contenant un "job"
      // Exemple de réponse : { job: { id: "123", status: "in_progress" } }
      console.log(" Requête acceptée par Canva, Job ID:", response.data.job.id);
      return response.data;
    } catch (error) {
      console.error(" Erreur API Canva (URL upload):");
      if (error.response) {
        console.error("Détails:", JSON.stringify(error.response.data, null, 2));
      }
      throw error;
    }
  }

  // Dans CanvaService.js
  static async checkUploadStatus(accessToken, jobId) {
    try {
      const response = await axios.get(
        `${config.canva.apiBaseUrl}/url-asset-uploads/${jobId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        " Erreur lors de la vérification du statut:",
        error.response?.data || error.message,
      );
      throw error;
    }
  }
  
  static async listDesigns(accessToken) {
    const response = await axios.get(`${config.canva.apiBaseUrl}/designs`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return response.data;
  }

  // Récupérer un asset
  static async getAsset(accessToken, assetId) {
    const response = await axios.get(
      `${config.canva.apiBaseUrl}/assets/${assetId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }

  // Récupérer un dossier
  static async getFolder(accessToken, folderId) {
    const response = await axios.get(
      `${config.canva.apiBaseUrl}/folders/${folderId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    return response.data;
  }
}

module.exports = CanvaService;
