def predict_credit_score(payload: dict):
    # Dummy ML prediction
    return {"score": 680, "explain": "placeholder model"}


def detect_fraud(payload: dict):
    # Dummy fraud detection
    return {"fraud": False, "score": 0.02}


def predict_approval(payload: dict):
    return {"approval_probability": 0.72}
