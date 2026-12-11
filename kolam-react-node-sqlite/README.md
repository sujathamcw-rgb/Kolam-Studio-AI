# Kolam Studio AI — Full-Stack App (React + Node.js + SQLite)

Converted from the standalone HTML prototype into a full-stack **React + Node.js + SQLite** application.

## Project Structure
- `frontend/` — React + TypeScript + Vite + Tailwind CSS UI
- `backend/` — Node.js + Express + `node:sqlite` (`kolam.db`) + `@google/genai`
- `dev.mjs` — Unified dev launcher for both frontend and backend

## Quick Start

1. Install dependencies once:
   ```powershell
   npm.cmd --prefix backend install
   npm.cmd --prefix frontend install
   ```
2. *(Optional)* Add your `GEMINI_API_KEY` in `backend/.env` (without it, Demo Mode works out of the box).
3. Start the app with one command:
   ```powershell
   npm.cmd run dev
   ```
   Open `http://localhost:5173`.

## Production Build (Single-Server Mode)
```powershell
npm.cmd run build
npm.cmd run start
```
Then open `http://localhost:4000`.
