# Deployment Guide & Production Checklist

## Environment Setup Guide

### 1. Backend (Render)
1. Push your code to GitHub.
2. Sign in to [Render](https://render.com) and create a new **Blueprint Instance** (or Web Service).
3. Connect your repository. Render will automatically detect `backend/render.yaml` if you deploy from the root, but since this is a monorepo, you may need to specify the `backend` Root Directory.
4. Set the Root Directory to `backend`.
5. The `render.yaml` file configures a persistent disk for SQLite at `/opt/render/project/src/backend/database`. This ensures your `database.sqlite` file is not lost during deployments.
6. **Required Environment Variables in Render Dashboard**:
   - `JWT_SECRET`: A long random string.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: From your Cloudinary dashboard.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: For logging into your dashboard.
   - `FRONTEND_URL`: The URL of your deployed Vercel frontend (e.g., `https://my-gallery.vercel.app`).

### 2. Frontend (Vercel)
1. Sign in to [Vercel](https://vercel.com) and create a new Project.
2. Connect your repository.
3. Set the **Root Directory** to `frontend`.
4. Ensure the Framework Preset is set to **Vite**.
5. **Required Environment Variables in Vercel Dashboard**:
   - `VITE_API_URL`: The URL of your deployed Render backend (e.g., `https://black-and-white-api.onrender.com`).
6. Deploy. The `vercel.json` file ensures that React Router works correctly on refresh.

---

## Production Checklist

### Pre-Flight
- [x] All `.env` files are ignored in Git.
- [x] Hardcoded `localhost` URLs are replaced with environment variables.
- [x] API limits are configured (500 req / 15 min).
- [x] Cloudinary limits are configured (5MB max upload).
- [x] Database file is excluded from Git (`.gitignore`).
- [x] CORS is restricted to `process.env.FRONTEND_URL`.

### Post-Deployment
- [ ] Visit frontend URL and verify the gallery loads.
- [ ] Attempt to login to `/admin` using your configured `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- [ ] Upload a test image to ensure Cloudinary keys and SQLite persistence are working.
- [ ] Refresh a deeply nested page (e.g., `/collections/street`) to verify Vercel URL rewrites.

---

## Backup Strategy
Since the database is SQLite, you must periodically back it up from the Render dashboard. You can use the Render Shell to download the `database.sqlite` file securely, or implement a cron job in `server.js` to automatically upload the database file to a secure Cloudinary folder or AWS S3 bucket on a weekly basis.
