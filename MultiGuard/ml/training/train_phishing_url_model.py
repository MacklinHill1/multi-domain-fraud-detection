import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    average_precision_score
)


# Project paths
BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "data" / "processed" / "phishing_url_clean.csv"
MODEL_DIR = BASE_DIR / "backend" / "models"
MODEL_PATH = MODEL_DIR / "phishing_url_detector.joblib"


def train_model():
    print("\n" + "=" * 60)
    print("PHISHING URL MODEL TRAINING")
    print("=" * 60)

    # Load cleaned dataset
    df = pd.read_csv(DATA_PATH)

    # Features used by the model
    feature_columns = [
        "url_length",
        "has_ip_address",
        "dot_count",
        "https_flag",
        "url_entropy",
        "token_count",
        "subdomain_count",
        "query_param_count",
        "tld_length",
        "path_length",
        "has_hyphen_in_domain",
        "number_of_digits",
        "tld_popularity",
        "suspicious_file_extension",
        "domain_name_length",
        "percentage_numeric_chars"
    ]

    X = df[feature_columns]
    y = df["label"]

    print(f"\nTotal records: {len(df)}")

    print("\nClass distribution:")
    print(y.value_counts().sort_index())

    # Split into training and testing data
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    print(f"\nTraining records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")

    # Build Random Forest model
    model = RandomForestClassifier(
        n_estimators=200,
        class_weight="balanced",
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    print("\nTraining model...")
    model.fit(X_train, y_train)

    # Generate predictions
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    # Evaluate model
    accuracy = accuracy_score(y_test, y_pred)
    average_precision = average_precision_score(y_test, y_prob)

    print("\n" + "=" * 60)
    print("MODEL PERFORMANCE")
    print("=" * 60)

    print(f"\nAccuracy: {accuracy:.4f}")
    print(f"Average Precision (PR-AUC): {average_precision:.4f}")

    print("\nClassification Report:")
    print(
        classification_report(
            y_test,
            y_pred,
            target_names=["Legitimate URL", "Phishing URL"],
            digits=4
        )
    )

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    # Display feature importance
    importance = pd.DataFrame({
        "Feature": feature_columns,
        "Importance": model.feature_importances_
    }).sort_values(by="Importance", ascending=False)

    print("\nFeature Importance:")
    print(importance.to_string(index=False))

    # Save model and feature metadata
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    joblib.dump({
        "model": model,
        "feature_columns": feature_columns
    }, MODEL_PATH)

    print(f"\nModel saved to: {MODEL_PATH}")

    print("\n" + "=" * 60)
    print("PHISHING URL MODEL TRAINING COMPLETE")
    print("=" * 60)


if __name__ == "__main__":
    train_model()
