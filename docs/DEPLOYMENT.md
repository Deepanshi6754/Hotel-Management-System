# HotelEase — Deployment Guide

## 1. Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user.
2. Allow network access from your backend host.
3. Set `MONGODB_URI=<your-production-mongodb-uri>` in backend environment variables.

## 2. Backend (Render / Railway / Node.js Host)
- **Root / Start Command**: `cd backend && npm start` (`node src/server.js`)
- **Required Env Vars**: `NODE_ENV=production`, `PORT`, `MONGODB_URI`, strong `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (startup throws if left at dev defaults), `FRONTEND_URL`, `CORS_ORIGINS`, and `SMTP_*`.
- **Health Checks**: `GET /health` or `GET /api/v1/health`

## 3. Frontend (Vercel / Netlify)
- **Build Command**: `npm run build` (from `frontend/`)
- **Output Directory**: `dist`
- **Env Vars**: `VITE_API_URL=https://<backend-host>/api/v1`, `VITE_SOCKET_URL=https://<backend-host>`
- **SPA Routing**: Configured via `frontend/vercel.json` and `frontend/public/_redirects`.
