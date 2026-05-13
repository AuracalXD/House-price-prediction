"""
Boston Housing Price Prediction — FastAPI Backend
===================================================
Endpoints:
  GET  /api/data          — paginated dataset with filters
  GET  /api/stats         — summary statistics
  GET  /api/features      — feature correlations & importances
  POST /api/predict        — single-row prediction
  POST /api/upload         — replace dataset with new CSV
  GET  /api/models         — all model comparison metrics
  GET  /api/health         — liveness check
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pandas as pd
import sqlite3, io, os, warnings
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

warnings.filterwarnings("ignore")

# ── App & CORS ─────────────────────────────────────────────────────────────────
app = FastAPI(title="Boston Housing API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "boston.db"
FEATURE_COLS = ["CRIM","ZN","INDUS","CHAS","NOX","RM","AGE","DIS","RAD","TAX","PTRATIO","B","LSTAT"]
FEATURE_DESCRIPTIONS = {
    "CRIM":    "Per capita crime rate",
    "ZN":      "Residential land zoned for large lots (%)",
    "INDUS":   "Non-retail business acres (%)",
    "CHAS":    "Charles River adjacency (0/1)",
    "NOX":     "Nitric oxides concentration (ppm×10)",
    "RM":      "Average rooms per dwelling",
    "AGE":     "Owner-occupied units built pre-1940 (%)",
    "DIS":     "Distance to employment centres",
    "RAD":     "Highway accessibility index",
    "TAX":     "Property-tax rate per $10k",
    "PTRATIO": "Pupil-teacher ratio",
    "B":       "1000(Bk-0.63)² — racial composition proxy",
    "LSTAT":   "Lower-status population (%)",
}

# ── Global model state ─────────────────────────────────────────────────────────
_state: dict = {}

def get_db():
    return sqlite3.connect(DB_PATH)

# ── DB helpers ─────────────────────────────────────────────────────────────────
def init_db_from_df(df: pd.DataFrame):
    conn = get_db()
    df.to_sql("boston", conn, if_exists="replace", index=True, index_label="id")
    conn.commit(); conn.close()

def load_df() -> pd.DataFrame:
    conn = get_db()
    df = pd.read_sql("SELECT * FROM boston", conn)
    conn.close()
    return df.drop(columns=["id"], errors="ignore")

# ── Model training ─────────────────────────────────────────────────────────────
def train_all(df: pd.DataFrame):
    X = df[FEATURE_COLS]
    y = df["MEDV"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    scaler = StandardScaler()
    X_tr_sc = scaler.fit_transform(X_train)
    X_te_sc = scaler.transform(X_test)

    models = {
        "Linear Regression": (LinearRegression(), "linear"),
        "Ridge (α=1.0)":     (Ridge(alpha=1.0),   "linear"),
        "Lasso (α=0.1)":     (Lasso(alpha=0.1),   "linear"),
        "Random Forest":     (RandomForestRegressor(n_estimators=100, random_state=42), "tree"),
        "Gradient Boosting": (GradientBoostingRegressor(n_estimators=100, learning_rate=0.1,
                                                         max_depth=3, random_state=42), "tree"),
    }

    comparison = {}
    for name, (mdl, kind) in models.items():
        Xtr, Xte = (X_tr_sc, X_te_sc) if kind == "linear" else (X_train, X_test)
        mdl.fit(Xtr, y_train)
        preds = mdl.predict(Xte)
        comparison[name] = {
            "RMSE": round(float(np.sqrt(mean_squared_error(y_test, preds))), 4),
            "MAE":  round(float(mean_absolute_error(y_test, preds)), 4),
            "R2":   round(float(r2_score(y_test, preds)), 4),
        }

    # Best model — GB
    gb = GradientBoostingRegressor(n_estimators=100, learning_rate=0.1, max_depth=3, random_state=42)
    gb.fit(X_train, y_train)

    kf = KFold(n_splits=5, shuffle=True, random_state=42)
    cv_r2   = cross_val_score(gb, X, y, cv=kf, scoring="r2")
    cv_rmse = cross_val_score(gb, X, y, cv=kf, scoring="neg_root_mean_squared_error")

    fi = dict(zip(FEATURE_COLS, gb.feature_importances_.round(6).tolist()))
    corr = df.corr()["MEDV"].drop("MEDV").round(4).to_dict()

    _state.update({
        "gb": gb,
        "scaler": scaler,
        "comparison": comparison,
        "feature_importances": fi,
        "correlations": corr,
        "cv": {
            "r2_mean": round(float(cv_r2.mean()), 4),
            "r2_std":  round(float(cv_r2.std()), 4),
            "rmse_mean": round(float((-cv_rmse).mean()), 4),
            "rmse_std":  round(float((-cv_rmse).std()), 4),
        },
        "best_test": comparison["Gradient Boosting"],
    })

# ── Seed on startup ────────────────────────────────────────────────────────────
@app.on_event("startup")
def startup():
    csv_path = "boston.csv"
    if not os.path.exists(DB_PATH):
        if os.path.exists(csv_path):
            df = pd.read_csv(csv_path)
        else:
            # Generate synthetic Boston-like data so the API works standalone
            np.random.seed(42)
            n = 506
            df = pd.DataFrame({
                "CRIM":    np.random.exponential(3.6, n),
                "ZN":      np.random.choice([0,12.5,25,80], n),
                "INDUS":   np.random.uniform(1, 27, n),
                "CHAS":    np.random.choice([0, 1], n, p=[0.93, 0.07]),
                "NOX":     np.random.uniform(0.38, 0.87, n),
                "RM":      np.random.normal(6.28, 0.70, n).clip(3, 9),
                "AGE":     np.random.uniform(2, 100, n),
                "DIS":     np.random.exponential(3.8, n).clip(1, 12),
                "RAD":     np.random.choice([1,2,3,4,5,6,7,8,24], n),
                "TAX":     np.random.choice([187,222,270,330,384,403,432,666,711], n),
                "PTRATIO": np.random.uniform(12.6, 22, n),
                "B":       np.random.uniform(0, 396, n),
                "LSTAT":   np.random.exponential(12, n).clip(1.7, 38),
            })
            df["MEDV"] = (
                -0.1*df["CRIM"] + 0.05*df["ZN"] - 0.04*df["INDUS"]
                + 2.8*df["CHAS"] - 17*df["NOX"] + 3.8*df["RM"]
                - 0.01*df["AGE"] - 1.5*df["DIS"] + 0.3*df["RAD"]
                - 0.012*df["TAX"] - 0.95*df["PTRATIO"] + 0.009*df["B"]
                - 0.52*df["LSTAT"] + 36 + np.random.normal(0, 2, n)
            ).clip(5, 50).round(1)
        init_db_from_df(df)

    df = load_df()
    train_all(df)
    print(f"✓ Startup complete — {len(df)} rows, models trained")

# ── Routes ─────────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "rows": len(load_df())}


@app.get("/api/stats")
def stats():
    df = load_df()
    desc = df.describe().round(3)
    return {
        "rows": len(df),
        "columns": list(df.columns),
        "describe": desc.to_dict(),
        "medv_hist": np.histogram(df["MEDV"], bins=20)[0].tolist(),
        "medv_bins": np.histogram(df["MEDV"], bins=20)[1].round(2).tolist(),
    }


@app.get("/api/data")
def get_data(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=5, le=100),
    sort_col: str = Query("MEDV"),
    sort_dir: str = Query("desc"),
    min_medv: float = Query(None),
    max_medv: float = Query(None),
    min_rm: float = Query(None),
    max_rm: float = Query(None),
):
    df = load_df()
    if min_medv is not None: df = df[df["MEDV"] >= min_medv]
    if max_medv is not None: df = df[df["MEDV"] <= max_medv]
    if min_rm   is not None: df = df[df["RM"]   >= min_rm]
    if max_rm   is not None: df = df[df["RM"]   <= max_rm]

    asc = sort_dir == "asc"
    if sort_col in df.columns:
        df = df.sort_values(sort_col, ascending=asc)

    total = len(df)
    start = (page - 1) * page_size
    page_df = df.iloc[start:start + page_size]

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": int(np.ceil(total / page_size)),
        "rows": page_df.round(3).to_dict(orient="records"),
    }


@app.get("/api/features")
def features():
    return {
        "correlations": _state["correlations"],
        "importances": _state["feature_importances"],
        "descriptions": FEATURE_DESCRIPTIONS,
    }


@app.get("/api/models")
def models_comparison():
    return {
        "comparison": _state["comparison"],
        "best": "Gradient Boosting",
        "best_test": _state["best_test"],
        "cv": _state["cv"],
    }


class PredictRequest(BaseModel):
    CRIM: float = 0.02
    ZN: float = 0.0
    INDUS: float = 7.07
    CHAS: float = 0.0
    NOX: float = 0.469
    RM: float = 6.421
    AGE: float = 78.9
    DIS: float = 4.967
    RAD: float = 2.0
    TAX: float = 242.0
    PTRATIO: float = 17.8
    B: float = 396.9
    LSTAT: float = 9.14


@app.post("/api/predict")
def predict(req: PredictRequest):
    row = np.array([[getattr(req, f) for f in FEATURE_COLS]])
    pred = float(_state["gb"].predict(row)[0])
    return {
        "prediction": round(pred, 2),
        "unit": "$1,000s",
        "model": "Gradient Boosting",
    }


@app.post("/api/upload")
async def upload_csv(file: UploadFile = File(...)):
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(400, f"Could not parse CSV: {e}")

    missing = [c for c in FEATURE_COLS + ["MEDV"] if c not in df.columns]
    if missing:
        raise HTTPException(400, f"Missing columns: {missing}")

    df = df[FEATURE_COLS + ["MEDV"]].dropna()
    if len(df) < 20:
        raise HTTPException(400, "Need at least 20 valid rows")

    init_db_from_df(df)
    train_all(df)
    return {"rows": len(df), "message": "Dataset replaced and models retrained"}
