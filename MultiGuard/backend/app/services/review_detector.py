import joblib
from pathlib import Path

# Locate the saved machine learning model
BASE_DIR = Path(__file__).resolve().parents[2]  # the backend folder
MODEL_PATH = BASE_DIR / "models" / "review_detector.joblib"

class ReviewDetector:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Review detection model not found: {MODEL_PATH}"
            )

        # Load the trained TF-IDF + Logistic Regression pipeline
        self.model = joblib.load(MODEL_PATH)

        # Access the individual pipeline components
        self.vectorizer = self.model.named_steps["tfidf"]
        self.classifier = self.model.named_steps["classifier"]

    # Explain the model's prediction for a given review
    def explain(self, review_text: str, top_n: int = 5):
        # Convert review into TF-IDF feature values
        vector = self.vectorizer.transform([review_text])

        # Get the vocabulary and learned model coefficients
        feature_names = self.vectorizer.get_feature_names_out()
        coefficients = self.classifier.coef_[0]

        # LogisticRegression's binary coefficients point toward classes_[1]
        deceptive_class_index = list(
            self.classifier.classes_
        ).index("deceptive")

        direction = 1 if deceptive_class_index == 1 else -1

        # Calculate each feature's contribution toward deceptive classification
        contributions = vector.toarray()[0] * coefficients * direction

        deceptive_signals = []
        truthful_signals = []

        for index, contribution in enumerate(contributions):
            if contribution == 0:
                continue

            signal = {
                "term": feature_names[index],
                "contribution": round(float(abs(contribution)), 4)
            }

            if contribution > 0:
                deceptive_signals.append(signal)
            else:
                truthful_signals.append(signal)

        # Return strongest signals first
        deceptive_signals.sort(
            key=lambda item: item["contribution"],
            reverse=True
        )

        truthful_signals.sort(
            key=lambda item: item["contribution"],
            reverse=True
        )

        return {
            "deceptive_signals": deceptive_signals[:top_n],
            "truthful_signals": truthful_signals[:top_n]
        }

    def analyze(self, review_text: str):
        # Generate prediction and probabilities
        prediction = self.model.predict([review_text])[0]
        probabilities = self.model.predict_proba([review_text])[0]

        class_probabilities = dict(
            zip(self.model.classes_, probabilities)
        )

        deceptive_probability = float(
            class_probabilities["deceptive"]
        )

        truthful_probability = float(
            class_probabilities["truthful"]
        )

        risk_score = round(deceptive_probability * 100, 2)

        if risk_score >= 70:
            risk_level = "high_risk"
        elif risk_score >= 40:
            risk_level = "suspicious"
        else:
            risk_level = "likely_legitimate"

        # Generate model-based explanation
        explanation = self.explain(review_text)

        return {
            "prediction": prediction,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "probabilities": {
                "deceptive": round(deceptive_probability * 100, 2),
                "truthful": round(truthful_probability * 100, 2)
            },
            "explanation": explanation
        }


# Create one reusable detector instance
review_detector = ReviewDetector()