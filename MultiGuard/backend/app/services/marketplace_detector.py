import joblib
import pandas as pd

from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "models" / "marketplace_detector.joblib"

saved_model = joblib.load(MODEL_PATH)
model = saved_model["model"]


def build_explanation(
    description: str,
    seller_information: str,
    payment_method: str,
    urgency_signal: str
):
    fraudulent_signals = []
    legitimate_signals = []

    description_lower = description.lower()
    seller_lower = seller_information.lower()

    # payment warning signs
    risky_payment_methods = [
        "gift cards",
        "cryptocurrency",
        "wire transfer",
        "friends and family payment"
    ]

    if payment_method.lower() in risky_payment_methods:
        fraudulent_signals.append({
            "term": f"Requested payment: {payment_method}",
            "contribution": "Potentially unsafe payment method"
        })
    elif payment_method.lower() in [
        "cash on pickup",
        "platform payment",
        "paypal goods and services"
    ]:
        legitimate_signals.append({
            "term": f"Requested payment: {payment_method}",
            "contribution": "Offers a comparatively safer payment option"
        })

    # urgency and pressure warning signs
    if urgency_signal.lower() != "none":
        fraudulent_signals.append({
            "term": urgency_signal,
            "contribution": "May pressure buyers into acting quickly"
        })

    # seller information warning signs
    seller_warning_phrases = [
        "no reviews",
        "new seller",
        "new account",
        "refuses to meet",
        "cannot meet",
        "out of town",
        "no previous sales",
        "pay before shipping",
        "payment before shipping"
    ]

    for phrase in seller_warning_phrases:
        if phrase in seller_lower:
            fraudulent_signals.append({
                "term": phrase.capitalize(),
                "contribution": "Potential seller trust concern"
            })

    # listing description warning signs
    description_warning_phrases = [
        "deposit",
        "pay immediately",
        "must pay today",
        "first person to pay",
        "no refunds",
        "send payment first",
        "ship after payment",
        "wire the money",
        "gift card"
    ]

    for phrase in description_warning_phrases:
        if phrase in description_lower:
            fraudulent_signals.append({
                "term": phrase.capitalize(),
                "contribution": "Potential payment or transaction warning sign"
            })

    if not fraudulent_signals:
        legitimate_signals.append({
            "term": "No obvious warning phrases detected",
            "contribution": "No matching warning signs found in the provided details"
        })

    if not legitimate_signals:
        legitimate_signals.append({
            "term": "Review listing details carefully",
            "contribution": "No clear protective signals identified"
        })

    return {
        "fraudulent_signals": fraudulent_signals,
        "legitimate_signals": legitimate_signals
    }


def analyze_marketplace_listing(
    title: str,
    description: str,
    price: float,
    category: str,
    seller_information: str,
    payment_method: str,
    urgency_signal: str
):
    listing_text = (
        title + " " +
        description + " " +
        seller_information
    )

    listing_data = pd.DataFrame([{
        "listing_text": listing_text,
        "category": category,
        "payment_method": payment_method,
        "urgency_signal": urgency_signal,
        "price": price
    }])

    prediction = int(model.predict(listing_data)[0])
    probabilities = model.predict_proba(listing_data)[0]

    legitimate_probability = float(probabilities[0])
    fraud_probability = float(probabilities[1])

    risk_score = round(fraud_probability * 100, 2)

    if risk_score >= 75:
        risk_level = "High Risk"
    elif risk_score >= 40:
        risk_level = "Suspicious"
    else:
        risk_level = "Likely Legitimate"

    classification = (
        "Fraudulent Listing"
        if prediction == 1
        else "Legitimate Listing"
    )

    explanation = build_explanation(
        description=description,
        seller_information=seller_information,
        payment_method=payment_method,
        urgency_signal=urgency_signal
    )

    return {
        "prediction": prediction,
        "classification": classification,
        "risk_level": risk_level,
        "risk_score": risk_score,
        "probabilities": {
            "legitimate": round(legitimate_probability * 100, 2),
            "fraudulent": round(fraud_probability * 100, 2)
        },
        "explanation": explanation
    }