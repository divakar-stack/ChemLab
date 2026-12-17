# ChemLab — Virtual Chemistry Lab

**ChemLab** is an offline-first mobile and web chemistry learning, reference, and 3D virtual laboratory application built with **Expo**, **React Native**, **TypeScript**, **SQLite**, and a **FastAPI** backend.

## Tech Stack

- **Frontend:** Expo (SDK 58), React Native, TypeScript, Expo Router, React Native Reanimated, React Native WebView
- **Offline Storage:** `expo-sqlite` (`assets/database/chemlab_offline.db` with 171 pre-seeded syllabus compounds), `AsyncStorage`
- **Backend (Optional Cloud AI & Sync):** Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL (Neon), SymPy, Google Gemini API, PubChem PUG REST

## Key Features

- **14 Chemistry Modules:** Home, Learn Centre, Formula Library (with Constants & Ions, Formula Finder, SymPy Rearranger & AI Explainer), Molecular Explorer (2D/3D), Reaction Studio + Equation Balancer, 118-Element Periodic Table, Compound Database, Chemistry Toolkit (24 deterministic calculators), Everyday Chemistry, Research & Innovation, Environmental Chemistry, Chemical Safety, AI Tutor (English/Tamil/Tanglish), and Virtual Lab (19 experiments across 15 domains + 4 interactive 3D benchtop simulations).
- **Hybrid Offline-First Architecture:** All core calculators, periodic table, formula library, SQLite compound database, and Virtual Lab simulations work without internet access.

## Quick Setup

### 1. Frontend (Expo)

```bash
npm install
npx expo start
```

- Press `w` to open on **Web**, or run `npx expo run:android` for a native **Android** development build.

### 2. Optional Backend (FastAPI)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
