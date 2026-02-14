# Canva Connect Backend API

A Node.js/Express backend that integrates the Canva Connect API. Canva is used purely as a graphic engine — users stay entirely within your platform without any exposure to Canva endpoints or redirections.

---

## Requirements

- Node.js v18+
- npm
- A Canva Developer account with MFA enabled

---

## Quick Setup (Ubuntu)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
nano .env
# Fill in your Canva credentials:
# CANVA_CLIENT_ID=your_client_id
# CANVA_CLIENT_SECRET=your_client_secret

# 3. Start the server
npm run dev
```

---

## Authentication Flow (OAuth 2.0 + PKCE)

```
1. GET  /api/auth/login        → Returns authUrl
2. Open authUrl in browser     → Authenticate on Canva
3. Canva redirects to callback → You receive access_token
4. Use token: Authorization: Bearer <TOKEN>
```

> **Note:** The redirect URI must be set to `http://127.0.0.1:3000/api/auth/callback` in your Canva Developer Portal under **Authentication → Authorized Redirects**.

---

## API Endpoints

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

**Response:**
```json
{
  "success": true,
  "message": "API Canva Connect OK",
  "timestamp": "2026-02-02T23:51:38.604Z"
}
```

---

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/login` | Get OAuth authorization URL |
| GET | `/api/auth/callback` | OAuth callback (handled automatically) |
| POST | `/api/auth/refresh` | Refresh access token |

**POST /api/auth/refresh — Body:**
```json
{
  "refresh_token": "your_refresh_token"
}
```

---

### Users *(Auth required)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user profile |

**GET /api/users/me — Response:**
```json
{
    "success": true,
    "data": {
        "user": {
            "team_user": {
                "user_id": "oUYCtOTRkurBlPyJk3iFXM",
                "team_id": "oBYCtyS6SSDIpKFZ_RqQu4"
            }
        }
    }
}
```

---

### Designs *(Auth required)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/designs` | Create a new design |
| GET | `/api/designs/:id` | Get a design by ID |
| POST | `/api/designs/:id/export` | Export a design |

**POST /api/designs — Body:**
```json
{
  "title": "Mountain Poster",
  "asset_id": "MAHA85EIxbs"
}
```

**GET /api/designs/:id — Example:**
```
GET /api/designs/DAHA84kKa2E
Authorization: Bearer <TOKEN>
```

**POST /api/designs/:id/export — Body (PDF):**
```json
{
  "format": "pdf"
}
```

**POST /api/designs/:id/export — Body (PNG with options):**
```json
{
  "format": "png",
  "quality": "high",
  "width": 1920
}
```

> **Supported formats:** `pdf`, `png`, `jpg`, `pptx`, `gif`, `mp4`

---

### Exports *(Auth required)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exports/:id` | Get export job status |
| GET | `/api/exports/:id/download` | Download exported file via our server |

**GET /api/exports/:id — Example:**
```
GET /api/exports/b42bc63c-9fe4-41e0-b497-82e0a7cbf730
Authorization: Bearer <TOKEN>
```

**Response (in progress):**
```json
{
  "success": true,
  "data": {
    "export": {
      "id": "b42bc63c-9fe4-41e0-b497-82e0a7cbf730",
      "status": "in_progress",
      "isReady": false
    }
  }
}
```

**Response (ready):**
```json
{
  "success": true,
  "data": {
    "export": {
      "id": "b42bc63c-9fe4-41e0-b497-82e0a7cbf730",
      "status": "success",
      "isReady": true,
      "downloadUrl": "/api/exports/b42bc63c-9fe4-41e0-b497-82e0a7cbf730/download"
    }
  }
}
```

---

### Assets *(Auth required)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/assets/upload` | Upload an image asset from URL |
| GET | `/api/assets/status/:jobId` | Get upload job status |
| GET | `/api/assets/:id` | Get asset by ID |

**POST /api/assets/upload — Body:**
```json
{
  "name": "My Test Image",
  "url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "asset": {
      "id": "60c83c85-d72c-4833-a3ea-cbb976b6e7a1",
      "name": "My Test Image",
      "status": "in_progress",
      "isReady": false,
      "isProcessing": true
    }
  }
}
```

**GET /api/assets/status/:jobId — Example:**
```
GET /api/assets/status/60c83c85-d72c-4833-a3ea-cbb976b6e7a1
Authorization: Bearer <TOKEN>
```

---

### Folders *(Auth required)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/folders/:id` | Get a folder by ID |

---

## Testing with Postman

### Step 1 — Health check (no auth needed)
```
GET http://localhost:3000/api/health
```

### Step 2 — Get OAuth URL
```
GET http://localhost:3000/api/auth/login
```
Copy the `authUrl` from the response and open it in your browser. After authorizing, copy the `access_token`.

### Step 3 — Test authenticated endpoints
Add this header to all authenticated requests:
```
Authorization: Bearer <your_access_token>
```

---

## Security

All Canva API responses are filtered through DTOs before being sent to the client:
- No Canva `edit_url` or internal URLs are exposed
- No tokens are returned to the frontend
- Exports are proxied through our server (`/api/exports/:id/download`)
- Error messages are sanitized

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `CANVA_CLIENT_ID` |  | Canva integration Client ID |
| `CANVA_CLIENT_SECRET` |  | Canva integration Client Secret |
| `CANVA_REDIRECT_URI` |  | Must match Canva portal setting |
| `PORT` | Optional | Server port (default: 3000) |
| `NODE_ENV` | Optional | `development` or `production` |

---

## Project Structure

```
src/
├── config/         # Environment configuration
├── controllers/    # Request handlers
├── dto/            # Data Transfer Objects (filter Canva responses)
├── middleware/     # Auth, error handling
├── routes/         # API routes
├── services/       # Canva API calls
└── server.js       # Entry point
```
# canva_api
