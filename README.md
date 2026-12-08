# AI PDF Chat

A full-stack MERN Retrieval-Augmented Generation (RAG) web application that lets users sign in with Google, upload PDF documents, and chat with an AI assistant that answers strictly from the uploaded document content with chunk source citations.

## Live Demo

- **Frontend:** `https://your-app.vercel.app` _(placeholder)_
- **Backend API:** `https://your-backend.onrender.com` _(placeholder)_

## Features

- **Google OAuth 2.0 Authentication:** Authorization code flow built with Node's native `fetch` (no Passport dependency).
- **JWT `httpOnly` Cookie Sessions:** Secure, production-ready cookies (`sameSite: "none"` and `secure: true` in production) with `GET /api/auth/me` and `POST /api/auth/logout`.
- **PDF Upload & Text Extraction:** In-memory `multer` uploads (10 MB limit, PDF-only validation, up to 10 documents per user) parsed with `pdf-parse` and split into overlapping 800-character chunks.
- **RAG Chat with Sources:** Keyword-based chunk retrieval (with automatic fallback to opening chunks for summary queries) paired with the Google Gemini API and 1-based chunk citations under assistant replies.
- **Security & Rate Limiting:** `helmet` HTTP headers, 1 MB JSON body limit, startup environment variable validation, `trust proxy` support, and IP rate limiting (`100 req / 15 min` on `/api`, `15 req / min` on `/api/chat`).

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js (ES Modules), Express, Mongoose, Multer, `pdf-parse`, Helmet, `express-rate-limit`
- **Database:** MongoDB
- **AI & Auth:** Google Gemini API, Google OAuth 2.0, JSON Web Tokens

## Folder Structure

```text
ai-pdf-chat
├── client
│   ├── src
│   │   ├── api          # Axios instance with credentials
│   │   ├── components   # Navbar, ProtectedRoute, UploadBox, DocumentList, ChatWindow, MessageBubble
│   │   ├── context      # AuthContext provider
│   │   ├── hooks        # useAuth hook
│   │   ├── pages        # Login, Dashboard, Chat, NotFound
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server
│   ├── src
│   │   ├── config       # db.js, env.js
│   │   ├── controllers  # auth, document, chat controllers
│   │   ├── middleware   # auth, upload, rateLimiter, errorHandler
│   │   ├── models       # User, Document, Chunk, Chat
│   │   ├── routes       # auth, document, chat routes
│   │   ├── services     # googleOAuth, pdf, chunk, search, ai
│   │   ├── utils        # AppError, asyncHandler, generateToken
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Example Value |
| --- | --- | --- |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://username:password@cluster.mongodb.net/ai-pdf-chat` |
| `JWT_SECRET` | Secret key for signing JWTs | `replace-with-a-long-random-secret-key` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID | `your-google-client-id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret | `your-google-client-secret` |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL | `http://localhost:5000/api/auth/google/callback` |
| `CLIENT_URL` | Frontend origin (no trailing slash) | `http://localhost:5173` |
| `GEMINI_API_KEY` | Google Gemini API key | `your-gemini-api-key` |
| `AI_MODEL` | Gemini model identifier | `gemini-3.5-flash-lite` |

### Client (`client/.env`)

| Variable | Description | Example Value |
| --- | --- | --- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   cd server
   npm install

   cd ../client
   npm install
   ```

2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and fill in your MongoDB URI, JWT secret, Google OAuth credentials, and Gemini API key.
   - Copy `client/.env.example` to `client/.env` and set `VITE_API_URL=http://localhost:5000/api`.

3. **Run the development servers:**
   ```bash
   # Terminal 1 (Server)
   cd server
   npm run dev

   # Terminal 2 (Client)
   cd client
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.
