# EcoCycle – Community Waste Recycling Marketplace

> **"Turn Your Waste Into Someone's Resource."**

EcoCycle is a full-stack circular economy marketplace connecting **Residents / Waste Sellers**, **Waste Collectors & Recycling Companies**, and **Community Administrators** across Bengaluru (Whitefield, Electronic City, Indiranagar, Jayanagar, Marathahalli).

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts, Axios
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer
- **Database Fallback:** Connects to `MONGODB_URI` when configured and reachable; otherwise automatically launches an embedded MongoDB server (`mongodb-memory-server`) and seeds realistic demonstration data so the platform works immediately out of the box.

## Project Structure
```
ecocycle/
  frontend/
    public/demo-images/
    src/
      components/
      context/
      dashboards/
      layouts/
      pages/
      services/
      types/
      App.tsx
      main.tsx
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    seed/
    uploads/
    server.js
```

## Configuration Notes
1. **MongoDB (`MONGODB_URI`)**: Copy `.env.example` to `backend/.env` and set `MONGODB_URI` to your local `mongod` or MongoDB Atlas connection string. If no external MongoDB instance is running, EcoCycle falls back automatically to `mongodb-memory-server`.
2. **Password Recovery (SMTP)**: The Forgot Password flow generates a 6-digit recovery code and displays it locally in demo mode when no external SMTP provider is configured.

## Demonstration Accounts (Seeded Data)
All demo accounts use password: `Password@123`
- **Resident:** `aarav.resident@ecocycle.in` (10 seeded residents total)
- **Collector:** `rajesh.collector@ecocycle.in` (3 collectors + 2 recycling companies seeded)
- **Recycling Company:** `suresh.collector@ecocycle.in`
- **Administrator (Protected Portal `/admin-login`):** `admin@ecocycle.in`

## Running Locally
### 1. Backend
```bash
cd backend
npm install
npm start
```
Backend runs on `http://localhost:5000`. To re-seed manually against an external MongoDB instance: `npm run seed`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` with `/api` and `/uploads` proxied to port `5000`.

## Deploying Live (Production)
EcoCycle includes a root [package.json](package.json) and [render.yaml](render.yaml) so the Express server serves both `/api` and the built `frontend/dist` bundle in production:
1. Create a free MongoDB Atlas cluster (or omit `MONGODB_URI` for temporary demo storage on single-instance hosts) and set `MONGODB_URI` + `JWT_SECRET` in your hosting environment.
2. Deploy directly on **Render** (Blueprint via `render.yaml`) or any Node.js host:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start` (with `NODE_ENV=production` and `SERVE_FRONTEND=true`)

