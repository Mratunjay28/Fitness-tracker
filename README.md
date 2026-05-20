# FitAI

FitAI is a lightweight fitness tracker with a MERN-style frontend and backend.

## Project structure

- `frontend/` - React + Vite frontend
- `backend/` - Express backend API

## Features

- Dashboard with workout and calorie summaries
- Meal and workout logging
- Weight tracking and analytics pages
- AI Coach mock interface
- Clean dark UI with responsive layout

## Run locally

Install dependencies for both projects:

```bash
cd frontend && npm install
cd ../backend && npm install
```

Start the app from the repository root:

```bash
npm run backend
npm run frontend
```

Or run both with:

```bash
npm run dev
```

## Backend

- Runs on `http://127.0.0.1:4000`
- API path prefix: `/api`

## Frontend

- Runs on `http://localhost:5178` (or next available port)
- Proxies `/api` requests to the backend

## Notes

- Use `npm run build` inside `frontend/` to create a production build.
- The project is structured for easy deployment as separate frontend and backend services.
