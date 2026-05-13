# Boston Housing ML Dashboard

Full-stack dashboard — **Next.js 14** frontend + **FastAPI** backend + **SQLite** storage.

## Features

| Page | What it does |
|------|-------------|
| **Overview** | Stats, MEDV distribution histogram, correlations |
| **Predict** | Sliders for all 13 features → live GB prediction |
| **Features** | Importance bars, correlation bars, radar chart |
| **Models** | Side-by-side comparison of 5 algorithms + CV metrics |
| **Dataset** | Paginated, filterable, sortable table of all rows |
| **Upload CSV** | Drop a new CSV → auto-retrain all models |

---

## Quick Start

### 1. Backend (FastAPI)

```bash
cd backend

# (Optional) copy your boston.csv here so real data is seeded
# cp /path/to/boston.csv .

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API auto-generates synthetic Boston-like data if `boston.csv` is absent — useful for demo purposes.

Backend docs: http://localhost:8000/docs

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

---

## Architecture

```
boston-dashboard/
├── backend/
│   ├── main.py            # FastAPI app — all routes + ML training
│   ├── requirements.txt
│   └── boston.csv         # (optional) place your CSV here
└── frontend/
    ├── src/
    │   ├── app/           # Next.js App Router
    │   │   ├── layout.tsx
    │   │   ├── page.tsx   # Root page — view routing
    │   │   └── globals.css
    │   ├── components/
    │   │   ├── Sidebar.tsx
    │   │   ├── Overview.tsx
    │   │   ├── Predict.tsx
    │   │   ├── Features.tsx
    │   │   ├── Models.tsx
    │   │   ├── DataTable.tsx
    │   │   └── Upload.tsx
    │   └── lib/
    │       └── api.ts     # Typed API client + feature metadata
    ├── next.config.js     # /api/* proxied to :8000
    ├── package.json
    └── tsconfig.json
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Liveness check |
| GET | `/api/stats` | Descriptive stats + histogram |
| GET | `/api/data` | Paginated dataset with filters |
| GET | `/api/features` | Importances + correlations |
| GET | `/api/models` | Model comparison + CV results |
| POST | `/api/predict` | Single prediction (JSON body) |
| POST | `/api/upload` | Upload new CSV + retrain |

## Models Trained

- Linear Regression
- Ridge Regression (α=1.0)
- Lasso Regression (α=0.1)
- Random Forest (100 trees)
- **Gradient Boosting** ← best model, used for predictions

## CSV Format

```
CRIM,ZN,INDUS,CHAS,NOX,RM,AGE,DIS,RAD,TAX,PTRATIO,B,LSTAT,MEDV
0.02731,0.0,7.07,0,0.469,6.421,78.9,4.9671,2,242,17.8,396.9,9.14,21.6
```
