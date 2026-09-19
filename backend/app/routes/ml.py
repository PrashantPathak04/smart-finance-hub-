from fastapi import APIRouter
from app.controllers import ml_controller

router = APIRouter()


@router.post("/credit_score")
def credit_score(payload: dict):
    return ml_controller.predict_credit_score(payload)


@router.post("/fraud")
def fraud(payload: dict):
    return ml_controller.detect_fraud(payload)


@router.post("/approval")
def approval(payload: dict):
    return ml_controller.predict_approval(payload)
