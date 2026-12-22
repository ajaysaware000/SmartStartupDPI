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
# SmartStartupDPI

**A digital platform for connecting and supporting the startup ecosystem.**

SmartStartupDPI brings startup, incubator, mentor, and investor activities into one platform. It supports profiles, ecosystem connections, meeting follow-ups, feedback, tracking, and AI-assisted features.

## Platform modules

| Module | Purpose |
| --- | --- |
| **Startup Management** | Manage startup profiles, development stages, milestones, funding, and support. |
| **Incubator Management** | Manage incubators, programs, facilities, startup associations, and services. |
| **Mentor Management** | Manage mentor profiles, expertise, availability, requests, and mentorship activity. |
| **Investor Management** | Manage investor profiles, interests, startup connections, and deal progress. |
| **Connect & Tracker** | Track mentor and investor connections, meetings, follow-ups, and feedback. |
| **AI Features** | Provide AI Copilot and recommendation or evaluation features available in the application. |

## Technology

- **Frontend:** React, Vite
- **Backend:** Python, FastAPI, SQLAlchemy
- **Local database:** SQLite

## Requirements

Install [Python](https://www.python.org/downloads/) and [Node.js](https://nodejs.org/) before running the project.

## Run the project locally

Open the project folder in VS Code. Use **two terminals** and keep both running.

### 1. Start the backend

In terminal one:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8080 --reload
