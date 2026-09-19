from fastapi import HTTPException
from app.services import ml_service


def predict_credit_score(payload: dict):
    # Placeholder call to ML service
    return ml_service.predict_credit_score(payload)


def detect_fraud(payload: dict):
    return ml_service.detect_fraud(payload)


def predict_approval(payload: dict):
    return ml_service.predict_approval(payload)
