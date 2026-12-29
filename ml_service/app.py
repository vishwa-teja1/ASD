"""
FastAPI ML & SHAP Explainability Service for ASD Detection & Assistance System.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / os.getenv("MODEL_ARTIFACT_PATH", "artifacts/model_bundle.joblib")
METRICS_PATH = BASE_DIR / os.getenv("METRICS_ARTIFACT_PATH", "artifacts/metrics.json")

app = FastAPI(
    title="ASD Screening ML & SHAP API",
    version="1.0.0",
    description="Experimental ASD screening-support inference and SHAP explainability service. Not a medical diagnostic tool.",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:4000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScreeningInput(BaseModel):
    A1_Score: Literal[0, 1]
    A2_Score: Literal[0, 1]
    A3_Score: Literal[0, 1]
    A4_Score: Literal[0, 1]
    A5_Score: Literal[0, 1]
    A6_Score: Literal[0, 1]
    A7_Score: Literal[0, 1]
    A8_Score: Literal[0, 1]
    A9_Score: Literal[0, 1]
    A10_Score: Literal[0, 1]
    age: int = Field(..., ge=18, le=120)
    gender: Literal["m", "f"]
    jundice: Literal["yes", "no"]
    austim: Literal["yes", "no"]
    used_app_before: Literal["yes", "no"]


def _load_bundle():
    if not MODEL_PATH.exists():
        return None
    return joblib.load(MODEL_PATH)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ml_service"}


@app.get("/api/model/status")
def model_status():
    bundle = _load_bundle()
    if bundle is None:
        return {
            "configured": False,
            "status": "not_configured",
            "message": "ML model is not trained yet. Place the documented dataset in ml_service/data/autism_screening.csv and run train.py.",
        }

    metrics = {}
    if METRICS_PATH.exists():
        metrics = json.loads(METRICS_PATH.read_text())

    return {
        "configured": True,
        "status": "ready",
        "model_name": bundle["model_name"],
        "model_version": bundle["model_version"],
        "dataset_info": bundle["dataset_info"],
        "metrics": metrics.get("candidates", {}),
        "global_importance": bundle["global_importance"][:15],
    }


def _to_dataframe(payload: ScreeningInput) -> pd.DataFrame:
    return pd.DataFrame([payload.model_dump()])


@app.post("/api/screening/predict")
def predict_screening(payload: ScreeningInput):
    bundle = _load_bundle()
    if bundle is None:
        raise HTTPException(
            status_code=503,
            detail="ML model is not configured. Train the model with a documented dataset first.",
        )

    pipeline = bundle["pipeline"]
    df = _to_dataframe(payload)
    prob = float(pipeline.predict_proba(df)[0, 1])
    aq_total = sum(getattr(payload, f"A{i}_Score") for i in range(1, 11))

    return {
        "model_version": bundle["model_version"],
        "model_name": bundle["model_name"],
        "probability_score": round(prob, 4),
        "aq10_total_score": aq_total,
        "screening_band": "elevated_traits" if prob >= 0.5 else "lower_traits",
        "disclaimer": (
            "This experimental screening-support output is NOT a medical diagnosis. "
            "Please consult a qualified healthcare professional for clinical evaluation."
        ),
    }


@app.post("/api/screening/explain")
def explain_screening(payload: ScreeningInput):
    bundle = _load_bundle()
    if bundle is None:
        raise HTTPException(
            status_code=503,
            detail="ML model is not configured. Train the model with a documented dataset first.",
        )

    pipeline = bundle["pipeline"]
    explainer = bundle["explainer"]
    feature_names = bundle["feature_names"]

    df = _to_dataframe(payload)
    transformed = pipeline.named_steps["preprocessor"].transform(df)
    shap_exp = explainer(transformed)

    vals = shap_exp.values
    base_val = shap_exp.base_values
    if vals.ndim == 3:
        vals = vals[0, :, 1]
        base_val = float(base_val[0, 1]) if np.ndim(base_val) > 1 else float(base_val[1])
    else:
        vals = vals[0]
        base_val = float(base_val[0]) if np.ndim(base_val) > 0 else float(base_val)

    contributions = sorted(
        [
            {
                "feature": fname,
                "shap_value": round(float(sval), 5),
                "direction": "positive" if sval >= 0 else "negative",
            }
            for fname, sval in zip(feature_names, vals)
        ],
        key=lambda x: abs(x["shap_value"]),
        reverse=True,
    )

    return {
        "model_version": bundle["model_version"],
        "base_value": round(base_val, 5),
        "contributions": contributions[:15],
        "global_importance": bundle["global_importance"][:15],
        "plain_language_summary": (
            "The model's output was influenced by several input features. "
            "This visualization shows how each feature contributed to the model's prediction, "
            "not medical causation."
        ),
    }
