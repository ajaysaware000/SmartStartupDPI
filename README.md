<<<<<<< HEAD
# SmartStartupDPI_week1
=======
# Smart Startup Mission (SmartStartupDPI)

AI-Enabled State Startup & Incubator Digital Public Infrastructure (DPI) focused on **Mentor Connect & Tracker**, **Investor Connect & Tracker**, **Market Connect**, **Startup Portal**, and **Mentor Dashboard Board**.

## Project Structure
- `backend/`: FastAPI + SQLAlchemy + SQLite (`smart_startup_dpi.db`) + AI Mentor Matchmaker & Copilot
- `frontend/`: React + Vite SPA with role-based portals

## Demo Accounts
- **Incubator Admin:** `admin@smartdpi.gov.in` / `admin123`
- **Startup Login:** `startup@smartdpi.gov.in` / `startup123`
- **Mentor Login:** `mentor@smartdpi.gov.in` / `mentor123`

## Running Locally
1. Backend:
   ```powershell
   cd backend
   .\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8080
   ```
2. Frontend:
   ```powershell
   cd frontend
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
>>>>>>> 5d08eae (Initial SmartStartupDPI project)
