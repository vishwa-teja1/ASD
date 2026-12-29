# ASD Detection & Assistance System

An AI-powered screening-support, Explainable AI (SHAP), and daily routine assistance platform designed to support people with autism-related needs, caregivers, and families.

> **Important Medical Disclaimer:** This application is an experimental screening-support and assistance tool, **NOT a medical diagnostic system**. It does not diagnose autism or replace qualified healthcare professionals.

---

## 1. Problem Statement & Objectives

- **Problem:** Families and individuals seeking early information about autism traits often encounter opaque tools or fragmented daily-support utilities.
- **Objectives:**
  1. Provide a structured, accessible AQ-10 Adult screening-support interface with informed consent.
  2. Integrate genuine Machine Learning classification with **SHAP** explainability (explaining model behavior, not medical causation).
  3. Offer an independent **Daily Assistance** module (routines, visual schedule, task step breakdown, accessibility preferences).
  4. Enforce privacy-by-design: no screening history is stored without explicit consent.

---

## 2. System Architecture

```text
+-----------------------+        REST / JSON        +------------------------+
|   React + TypeScript  | <-----------------------> |  Node.js + Express API |
|   Tailwind + Lucide   |                           |  Auth, Routines, Tasks |
+-----------------------+                           +------------------------+
            |                                                   |
            | REST / JSON                                       v
            v                                       +------------------------+
+-----------------------+                           | PostgreSQL / Supabase  |
|  Python FastAPI ML    |                           | (or local SQLite dev)  |
|  Scikit-learn + SHAP  |                           +------------------------+
+-----------------------+
```

---

## 3. Technology Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS v4, Lucide Icons, Vite
- **Backend:** Node.js, Express.js, Zod validation, JWT + bcryptjs, Helmet, CORS
- **ML & XAI:** Python, FastAPI, Pandas, NumPy, Scikit-learn, SHAP, Joblib
- **Database:** PostgreSQL / Supabase (with Row-Level Security in `database/schema.sql`) and built-in local SQLite fallback for zero-config development

---

## 4. Machine Learning Workflow & Dataset Documentation

- **Dataset:** UCI Machine Learning Repository — *Autism Screening Adult Data Set* (AQ-10 Adult).
- **Pipeline (`ml_service/train.py`):**
  1. Load CSV from `ml_service/data/autism_screening.csv` and clean missing/inconsistent values (`?`).
  2. Split into Train (64%), Validation (16%), and Test (20%) with stratification.
  3. Fit `ColumnTransformer` (`SimpleImputer`, `StandardScaler`, `OneHotEncoder`) **only on training data** to prevent data leakage.
  4. Compare **Logistic Regression**, **Decision Tree**, **Random Forest**, and **XGBoost** (if installed).
  5. Evaluate Accuracy, Precision, Recall, F1-score, Confusion Matrix, ROC-AUC, and Brier Score.
  6. Generate SHAP global feature importance and save `artifacts/model_bundle.joblib` + `artifacts/metrics.json`.
- **Unconfigured State:** If no dataset/model is present, `/api/model/status` reports `not_configured` and `/api/screening/predict` returns HTTP `503`—never fabricating predictions or accuracy scores.

---

## 5. API Documentation

### Node.js Backend (`http://localhost:4000`)
- `GET /health` — Service health check
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Sign in
- `GET /api/auth/me` — Current user profile
- `DELETE /api/auth/account` — Delete account and all user data
- `GET /api/preferences` / `PUT /api/preferences` — Accessibility & theme preferences
- `GET /api/routines` / `POST /api/routines` / `PUT /api/routines/:id` / `DELETE /api/routines/:id`
- `GET /api/tasks` / `POST /api/tasks` / `PUT /api/tasks/:id` / `DELETE /api/tasks/:id`
- `GET /api/screening/history` / `POST /api/screening/history` (requires `consentStatus: true`) / `DELETE /api/screening/history`

### Python FastAPI ML Service (`http://localhost:8000`)
- `GET /health` — Service health check
- `GET /api/model/status` — Model readiness, metrics, and global SHAP importance
- `POST /api/screening/predict` — Screening-support probability & AQ-10 score
- `POST /api/screening/explain` — Individual SHAP feature contributions

---

## 6. Local Installation & Running

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Python ML Service
```bash
cd ml_service
cp .env.example .env
pip install -r requirements.txt
# Optional: place autism_screening.csv in ml_service/data/ and run:
# python train.py
uvicorn app:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## 7. Deployment Guide (Render + Supabase + Vercel)

The root `render.yaml` defines the Node backend and Python ML service. The trained
`ml_service/artifacts/model_bundle.joblib` is included so the deployed ML service
can load the model; the source CSV and local SQLite database remain excluded.

1. **Database (Supabase):** Create a project and run `database/schema.sql` in its
   SQL Editor. Copy the database connection string from the project settings.
2. **APIs (Render):** Create a Blueprint from this GitHub repository and select
   the root `render.yaml`. When prompted, set `DATABASE_URL` to the Supabase
   connection string. Render generates `JWT_SECRET` and deploys both services.
   Wait for both `/health` checks to pass and copy their public service URLs.
3. **Frontend (Vercel):** In the `asd-assistance` project’s Environment Variables,
   set `VITE_API_BASE_URL` to the backend URL and `VITE_ML_API_BASE_URL` to the
   ML service URL. Apply them to Production, then redeploy the frontend.
4. **Verify:** Open `/health` on both services and `/api/model/status` on the ML
   service. The status should report the model as configured.

The Render Blueprint uses free-tier services, which may sleep when idle and take
longer to respond on the first request. The frontend will not fetch production
data until its two Vercel API URL variables are set and redeployed.

---

## 8. Limitations & Ethical Considerations

- Screening results are probabilistic outputs from an experimental model trained on public AQ-10 data and **must not** be used for clinical diagnosis.
- Routine completion metrics reflect personal organization only, not autism severity or clinical improvement.
