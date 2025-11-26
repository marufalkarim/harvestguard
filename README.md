## Deploying to GitHub and GitHub Pages

1. Initialize git in the project root and commit your code:

```powershell
cd c:\Users\maruf\Desktop\Projects\PROJECT-Hackfest
git init
git add .
git commit -m "Initial commit: HarvestGuard"
```

2. Create a GitHub repository (via website or CLI) and push:

```powershell
git remote add origin https://github.com/<your-org-or-username>/harvestguard.git
git branch -M main
git push -u origin main
```

3. The repo includes a GitHub Actions workflow that builds and deploys the `client` to GitHub Pages when you push to the `main` branch.

4. Once the workflow completes successfully, your site will be available at `https://<your-org-or-username>.github.io/harvestguard/`.

Setting base path:
- If your repo name is `harvestguard`, set `VITE_BASE=/harvestguard/` before building to ensure asset paths are correct for GitHub Pages. You can pass that through the Actions workflow by setting secret `VITE_BASE` or set it locally:

```powershell
cd client
setx VITE_BASE "/harvestguard/"
npm run build
```

Notes:
- If your site needs to call the backend, set `VITE_API_BASE` or update the `client/.env` to point to the deployed backend base URL (See `client/.env.example`). The client reads `VITE_API_BASE` at build time.
- If you do not deploy the backend, the app still runs from GitHub Pages using the mocked backend responses included in the server code. You can test interactive behavior using the mocked data or deploy the backend to a service like Railway/Render for a full demo (details below).

Configuring build-time environment variables in GitHub Actions
- Add repository secrets for the GitHub Actions workflow to set `VITE_API_BASE` (deployed backend URL) and `VITE_BASE` (repo-specific base path like `/harvestguard/`).

Go to repo Settings → Secrets → Actions → New repository secret and add:
- Name: `VITE_API_BASE`  — Value: `https://harvestguard-api.yourdomain.com` (or similar)
- Name: `VITE_BASE` — Value: `/harvestguard/`

This ensures the client is built for your backend's endpoint and proper base path for Pages.

# HarvestGuard — Hackfest Submission

A tech-based solution to reduce post-harvest food loss in Bangladesh.

This project includes a mobile-first React frontend and a basic Express backend.

Main features implemented:
- Mobile-first landing & onboarding with English/Bangla support
- Farmer registration & profiles
- Crop batch registration and listing
- Hyper-local weather integration (OpenWeatherMap proxy)
- ETCL prediction logic (simple heuristic model)
- Image upload + AI wrapper (HuggingFace or mocked)
- Offline storage (LocalStorage) + sync when online
- CSV/JSON export, achievement badges

## Install & Run (Windows / cross-platform)

1) Install dependencies for server and client

```powershell
cd PROJECT-Hackfest
npm install
cd client
npm install
cd ../server
npm install
```

2) Environment variables

Create a `.env` file in `server` folder with:

```env
PORT=4000
JWT_SECRET=your_jwt_secret
OWM_API_KEY=your_openweathermap_api_key
HF_API_KEY=your_huggingface_api_key (optional)
```

3) Run both backend & frontend

From root:

```powershell
npm run start
```

This starts the backend at http://localhost:4000 and the client at http://localhost:5173 by default.

## Notes on AI and Weather
- You need to create a free account at OpenWeatherMap and set `OWM_API_KEY` in `server/.env` to enable live weather. Without the key, the server returns mocked 3-day data for development and demo.
- The crop photo scan uses the HuggingFace inference API if you set `HF_API_KEY`. Otherwise, the server returns a quick mocked classification for fast mobile performance.

## Demo Ideas (2-minute)
1. Show landing page and switch to Bangla/English toggle and the onboarding flow.
2. Register a farmer and log a new paddy batch.
3. Demo weather advisory in Bangla and the ETCL risk (mock key or real key).
4. Upload a short photo and show the scan result (mock or HF API).
5. Export CSV/JSON from the Batches page and show a saved badge earned.

## Quick features demo

- Landing page explaining the problem and solution
- Register a farmer, log in, register a crop batch
- View batch details, weather advisories in Bangla, ETCL
- Upload a crop photo to run a quick freshness scan
- Export your batches as CSV/JSON


## Notes
- Use your own OpenWeatherMap API key for live weather
- HuggingFace inference key is optional; without it, the app will use a fast mocked classifier to ensure mobile speed
- For deployment, the backend can be hosted on a small VPS or services like Railway/Render; the client can be deployed to Netlify/Vercel

## Quick Backend Deployment (Render / Railway)
If you want your pages to use a deployed backend (so the site on GitHub Pages is fully interactive), follow these quick steps for Render:

1. Push the repository to GitHub (see above).
2. Sign into Render (https://render.com) and create a new Web Service: connect your GitHub repo, select `server` directory, and set the environment to `Node`.
3. Add environment variables in Render's dashboard (JWT_SECRET, OWM_API_KEY, HF_API_KEY if available).
4. Render will automatically build and expose a URL for your API (e.g., `https://harvestguard-server.onrender.com`). Use this URL as `VITE_API_BASE` for the GitHub Pages build or in the `client/.env` and re-run the build.

Railway offers similar steps: connect the repo and configure the build to use `server/index.js` as entry point and add environment variables.

Good luck with the hackathon! 🎯