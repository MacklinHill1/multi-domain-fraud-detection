import joblib

from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "models" / "phishing_email_detector.joblib"


class PhishingEmailDetector:

    def __init__(self):
        self.model = joblib.load(MODEL_PATH)

    def analyze(self, email_text: str):

        prediction = int(self.model.predict([email_text])[0])
        probabilities = self.model.predict_proba([email_text])[0]

        phishing_probability = float(probabilities[1])
        safe_probability = float(probabilities[0])

        risk_score = phishing_probability * 100

        if risk_score >= 75:
            risk_level = "High Risk"
        elif risk_score >= 40:
            risk_level = "Suspicious"
        else:
            risk_level = "Likely Legitimate"

        return {
            "prediction": prediction,
            "classification": (
                "Phishing Email" if prediction == 1 else "Safe Email"
            ),
            "risk_level": risk_level,
            "risk_score": round(risk_score, 2),
            "probabilities": {
                "safe": round(safe_probability * 100, 2),
                "phishing": round(phishing_probability * 100, 2)
            }
        }


phishing_email_detector = PhishingEmailDetector()
