import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    average_precision_score
)

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = PROJECT_ROOT / "data" / "raw" / "fake_job_postings.csv"
MODEL_PATH = PROJECT_ROOT / "backend" / "models" / "job_detector.joblib"

# Load dataset
print("Loading job posting dataset...")
df = pd.read_csv(DATA_PATH)

# Combine relevant text fields
text_columns = [
    "title",
    "company_profile",
    "description",
    "requirements",
    "benefits"
]

df[text_columns] = df[text_columns].fillna("")

df["combined_text"] = df[text_columns].agg(" ".join, axis=1)

# Prepare features and labels
X = df["combined_text"]
y = df["fraudulent"]

print(f"\nTotal postings: {len(df)}")
print(f"Legitimate postings: {(y == 0).sum()}")
print(f"Fraudulent postings: {(y == 1).sum()}")

# Split dataset while preserving the class distribution
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print(f"\nTraining samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")

# Build model pipeline
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            max_features=30000,
            min_df=2
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=1000,
            class_weight="balanced",
            random_state=42
        )
    )
])

# Train model
print("\nTraining job fraud detection model...")
model.fit(X_train, y_train)

# Evaluate model
print("\n========== MODEL EVALUATION ==========")

predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

print(f"\nAccuracy: {accuracy_score(y_test, predictions):.4f}")

print(
    "\nAverage Precision (PR-AUC): "
    f"{average_precision_score(y_test, probabilities):.4f}"
)

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        predictions,
        target_names=["Legitimate", "Fraudulent"],
        digits=4
    )
)

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

# Save trained model
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
joblib.dump(model, MODEL_PATH)

print(f"\nModel saved to: {MODEL_PATH}")
print("\nJOB DETECTION TRAINING COMPLETE!")
