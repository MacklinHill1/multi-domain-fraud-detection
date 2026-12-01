import joblib

from pathlib import Path

from app.services.phishing_url_features import extract_url_features


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "models" / "phishing_url_detector.joblib"


class PhishingURLDetector:

    def __init__(self):
        saved_data = joblib.load(MODEL_PATH)

        self.model = saved_data["model"]
        self.feature_columns = saved_data["feature_columns"]

    def analyze(self, url: str):

        features = extract_url_features(url)

        features = features[self.feature_columns]

        prediction = int(self.model.predict(features)[0])
        probabilities = self.model.predict_proba(features)[0]

        phishing_probability = float(probabilities[1])
        legitimate_probability = float(probabilities[0])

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
                "Phishing URL" if prediction == 1 else "Legitimate URL"
            ),
            "risk_level": risk_level,
            "risk_score": round(risk_score, 2),
            "probabilities": {
                "legitimate": round(legitimate_probability * 100, 2),
                "phishing": round(phishing_probability * 100, 2)
            }
        }


phishing_url_detector = PhishingURLDetector()
