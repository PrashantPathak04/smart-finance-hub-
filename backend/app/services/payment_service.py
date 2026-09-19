def process_payment(user_id: int, amount: float, method: str = "stripe"):
    # Placeholder: integrate with Stripe/Razorpay SDKs here
    return {"status": "success", "provider": method, "amount": amount}


def process_emi_payment(user_id: int, loan_id: int, amount: float):
    # Placeholder for EMI payment flow
    return process_payment(user_id, amount, method="stripe")
