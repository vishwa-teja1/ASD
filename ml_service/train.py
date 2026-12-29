"""
ASD Screening ML Training Pipeline
----------------------------------
Trains and evaluates classification models on the documented UCI/Kaggle
Autism Screening Adult Data Set (AQ-10 Adult) with strict data-leakage prevention
and SHAP explainability integration.

Dataset source:
  UCI Machine Learning Repository - Autism Screening Adult Data Set
  Place the CSV file at: ml_service/data/autism_screening.csv
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "autism_screening.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

AQ_FEATURES = [f"A{i}_Score" for i in range(1, 11)]
NUMERIC_FEATURES = AQ_FEATURES + ["age"]
CATEGORICAL_FEATURES = ["gender", "jundice", "austim", "used_app_before"]
ALL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES
TARGET_COL = "Class/ASD"


def load_and_clean_dataset(csv_path: Path) -> tuple[pd.DataFrame, pd.Series]:
    """Load dataset, clean missing/inconsistent values, and extract features/target."""
    df = pd.read_csv(csv_path, na_values=["?", "NA", "na", ""])
    df.columns = [c.strip() for c in df.columns]

    if TARGET_COL not in df.columns:
        raise ValueError(f"Expected target column '{TARGET_COL}' not found in dataset.")

    # Normalize target to binary 0/1
    y = df[TARGET_COL].astype(str).str.strip().str.upper().map({"YES": 1, "NO": 0, "1": 1, "0": 0})
    valid_mask = y.notna()
    df = df.loc[valid_mask].copy()
    y = y.loc[valid_mask].astype(int)

    # Ensure AQ_FEATURES are numeric 0/1
    for col in AQ_FEATURES:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df["age"] = pd.to_numeric(df["age"], errors="coerce")
    # Remove impossible ages
    df.loc[(df["age"] < 18) | (df["age"] > 120), "age"] = np.nan

    for col in CATEGORICAL_FEATURES:
        df[col] = df[col].astype(str).str.strip().str.lower().replace({"nan": np.nan, "none": np.nan})

    return df[ALL_FEATURES], y


def build_preprocessor() -> ColumnTransformer:
    """Create preprocessing pipeline (fitted only on training data to prevent leakage)."""
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )


def evaluate_model(model: Pipeline, X_eval: pd.DataFrame, y_eval: pd.Series) -> dict[str, Any]:
    """Compute classification, ROC-AUC, confusion matrix, and calibration metrics."""
    y_pred = model.predict(X_eval)
    y_prob = model.predict_proba(X_eval)[:, 1]
    return {
        "accuracy": float(accuracy_score(y_eval, y_pred)),
        "precision": float(precision_score(y_eval, y_pred, zero_division=0)),
        "recall": float(recall_score(y_eval, y_pred, zero_division=0)),
        "f1_score": float(f1_score(y_eval, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_eval, y_prob)),
        "brier_score": float(brier_score_loss(y_eval, y_prob)),
        "confusion_matrix": confusion_matrix(y_eval, y_pred).tolist(),
    }


def get_candidate_models() -> dict[str, Any]:
    """Return candidate classifiers for comparison."""
    models: dict[str, Any] = {
        "logistic_regression": LogisticRegression(max_iter=1000, random_state=42),
        "decision_tree": DecisionTreeClassifier(max_depth=6, random_state=42),
        "random_forest": RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42),
    }
    try:
        from xgboost import XGBClassifier  # type: ignore

        models["xgboost"] = XGBClassifier(
            n_estimators=150,
            max_depth=4,
            learning_rate=0.05,
            eval_metric="logloss",
            random_state=42,
        )
    except ImportError:
        pass
    return models


def train_and_save() -> None:
    if not DATA_PATH.exists():
        print(
            f"[ERROR] Dataset not found at: {DATA_PATH}\n"
            "Download the UCI 'Autism Screening Adult Data Set' CSV and save it as:\n"
            f"  {DATA_PATH}\n"
            "No synthetic or fabricated data will be used."
        )
        sys.exit(1)

    X, y = load_and_clean_dataset(DATA_PATH)
    print(f"Loaded dataset: {len(X)} records, positive class rate: {y.mean():.3f}")

    # 64% train, 16% validation, 20% test
    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=42
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train_val, y_train_val, test_size=0.20, stratify=y_train_val, random_state=42
    )

    candidates = get_candidate_models()
    results: dict[str, Any] = {}
    best_name = ""
    best_val_auc = -1.0
    best_pipeline: Pipeline | None = None

    for name, clf in candidates.items():
        pipe = Pipeline(steps=[("preprocessor", build_preprocessor()), ("classifier", clf)])
        pipe.fit(X_train, y_train)
        val_metrics = evaluate_model(pipe, X_val, y_val)
        results[name] = {"validation": val_metrics}
        if val_metrics["roc_auc"] > best_val_auc:
            best_val_auc = val_metrics["roc_auc"]
            best_name = name
            best_pipeline = pipe

    assert best_pipeline is not None
    test_metrics = evaluate_model(best_pipeline, X_test, y_test)
    results[best_name]["test"] = test_metrics

    # Build SHAP background & global importance on training set
    preprocessor = best_pipeline.named_steps["preprocessor"]
    classifier = best_pipeline.named_steps["classifier"]
    X_train_transformed = preprocessor.transform(X_train)
    feature_names = list(preprocessor.get_feature_names_out())

    background = shap.sample(X_train_transformed, min(100, len(X_train_transformed)), random_state=42)
    explainer = shap.Explainer(classifier, background, feature_names=feature_names)
    shap_values = explainer(X_train_transformed[: min(200, len(X_train_transformed))])

    vals = shap_values.values
    if vals.ndim == 3:
        vals = vals[:, :, 1]
    mean_abs_shap = np.abs(vals).mean(axis=0)
    global_importance = sorted(
        [{"feature": f, "mean_abs_shap": float(v)} for f, v in zip(feature_names, mean_abs_shap)],
        key=lambda x: x["mean_abs_shap"],
        reverse=True,
    )

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    bundle = {
        "pipeline": best_pipeline,
        "explainer": explainer,
        "feature_names": feature_names,
        "global_importance": global_importance,
        "model_name": best_name,
        "model_version": "1.0.0",
        "dataset_info": {
            "name": "Autism Screening Adult Data Set (AQ-10 Adult)",
            "total_records": int(len(X)),
            "train_records": int(len(X_train)),
            "val_records": int(len(X_val)),
            "test_records": int(len(X_test)),
        },
    }
    joblib.dump(bundle, ARTIFACTS_DIR / "model_bundle.joblib")

    metrics_payload = {
        "selected_model": best_name,
        "model_version": "1.0.0",
        "candidates": results,
        "global_importance": global_importance[:15],
        "dataset_info": bundle["dataset_info"],
    }
    (ARTIFACTS_DIR / "metrics.json").write_text(json.dumps(metrics_payload, indent=2))
    print(f"Training complete. Selected model: {best_name} (Test ROC-AUC: {test_metrics['roc_auc']:.4f})")


if __name__ == "__main__":
    train_and_save()
