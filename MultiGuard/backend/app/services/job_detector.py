import joblib
from pathlib import Path


class JobDetector:
    def __init__(self):
        MODEL_PATH = (
            Path(__file__).resolve().parents[2]
            / "models"
            / "job_detector.joblib"
        )

        # Load the trained model
        self.model = joblib.load(MODEL_PATH)

        # Access the TF-IDF vectorizer and classifier
        self.vectorizer = self.model.named_steps["tfidf"]
        self.classifier = self.model.named_steps["classifier"]

        # Find the class index representing fraudulent postings
        self.fraud_index = list(self.classifier.classes_).index(1)

        print("Job detection model loaded successfully!")


    # Identify the strongest TF-IDF feature contributions toward fraudulent and legitimate predictions
    def explain(self, job_text, top_n=5):
        # Convert job text into TF-IDF features
        features = self.vectorizer.transform([job_text])

        # Get model coefficients and contributions
        coefficients = self.classifier.coef_[0]
        contributions = features.multiply(coefficients).toarray()[0]

        # Get feature names
        feature_names = self.vectorizer.get_feature_names_out()

        # Sort features by contribution
        sorted_indices = contributions.argsort()

        # Strongest fraudulent signals
        fraudulent_signals = [
            {
                "term": feature_names[i],
                "contribution": round(float(contributions[i]), 4)
            }
            for i in sorted_indices[-top_n:][::-1]
            if contributions[i] > 0
        ]

        # Strongest legitimate signals
        legitimate_signals = [
            {
                "term": feature_names[i],
                "contribution": round(float(abs(contributions[i])), 4)
            }
            for i in sorted_indices[:top_n]
            if contributions[i] < 0
        ]

        return {
            "fraudulent_signals": fraudulent_signals,
            "legitimate_signals": legitimate_signals
        }

    def analyze(self, job_text):
        """
        Analyze a job posting and return its fraud risk assessment.
        """

        # Get prediction probabilities
        probabilities = self.model.predict_proba([job_text])[0]

        fraudulent_probability = float(
            probabilities[self.fraud_index]
        )

        legitimate_probability = 1 - fraudulent_probability

        # Convert probability into a percentage
        risk_score = round(fraudulent_probability * 100, 2)

        # Assign risk classification
        if risk_score >= 70:
            risk_level = "high_risk"
        elif risk_score >= 40:
            risk_level = "suspicious"
        else:
            risk_level = "likely_legitimate"

        # Generate explanation
        explanation = self.explain(job_text)

        return {
            "prediction": (
                "fraudulent"
                if fraudulent_probability >= 0.5
                else "legitimate"
            ),
            "risk_score": risk_score,
            "risk_level": risk_level,
            "probabilities": {
                "fraudulent": round(fraudulent_probability * 100, 2),
                "legitimate": round(legitimate_probability * 100, 2)
            },
            "explanation": explanation
        }


# Create one reusable detector instance
job_detector = JobDetector()
