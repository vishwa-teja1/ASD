from fastapi.testclient import TestClient
from app import app
from train import build_preprocessor

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_model_status_unconfigured():
    res = client.get("/api/model/status")
    assert res.status_code == 200
    data = res.json()
    assert "configured" in data


def test_predict_validation_rejects_invalid_age():
    payload = {
        "A1_Score": 1,
        "A2_Score": 0,
        "A3_Score": 1,
        "A4_Score": 0,
        "A5_Score": 1,
        "A6_Score": 0,
        "A7_Score": 1,
        "A8_Score": 0,
        "A9_Score": 1,
        "A10_Score": 0,
        "age": 5,
        "gender": "f",
        "jundice": "no",
        "austim": "no",
        "used_app_before": "no",
    }
    res = client.post("/api/screening/predict", json=payload)
    assert res.status_code == 422


def test_preprocessor_builds():
    pre = build_preprocessor()
    assert pre is not None
