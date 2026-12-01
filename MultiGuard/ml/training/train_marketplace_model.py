import joblib
import pandas as pd

from pathlib import Path

from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    classification_report,
    confusion_matrix
)
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "data" / "raw" / "marketplace_fraud_synthetic.csv"
MODEL_PATH = BASE_DIR / "backend" / "models" / "marketplace_detector.joblib"


print("\n" + "=" * 60)
print("Marketplace fraud model training")
print("=" * 60)

df = pd.read_csv(DATA_PATH)

print("\nDataset shape:", df.shape)
print("\nLabel distribution:")
print(df["label"].value_counts())

required_columns = [
    "title",
    "description",
    "price",
    "category",
    "seller_information",
    "payment_method",
    "urgency_signal",
    "label"
]

missing_columns = [
    column for column in required_columns
    if column not in df.columns
]

if missing_columns:
    raise ValueError(f"Missing required columns: {missing_columns}")

df = df.dropna(subset=required_columns).drop_duplicates().copy()

if not set(df["label"].unique()).issubset({0, 1}):
    raise ValueError("Labels must be 0 (legitimate) or 1 (fraudulent).")

df["listing_text"] = (
    df["title"].astype(str) + " " +
    df["description"].astype(str) + " " +
    df["seller_information"].astype(str)
)

X = df[
    [
        "listing_text",
        "category",
        "payment_method",
        "urgency_signal",
        "price"
    ]
]

y = df["label"].astype(int)

# keep identical descriptions together during splitting
groups = df["description"].astype(str)


splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.20,
    random_state=42
)

train_indices, test_indices = next(
    splitter.split(X, y, groups=groups)
)

X_train = X.iloc[train_indices]
X_test = X.iloc[test_indices]

y_train = y.iloc[train_indices]
y_test = y.iloc[test_indices]

if y_train.nunique() < 2 or y_test.nunique() < 2:
    raise ValueError(
        "The group-based split did not include both classes. "
        "Try changing random_state."
    )

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))


# preprocess text and structured features
preprocessor = ColumnTransformer(
    transformers=[
        (
            "text",
            TfidfVectorizer(
                lowercase=True,
                stop_words="english",
                ngram_range=(1, 2),
                max_features=10000,
                min_df=1
            ),
            "listing_text"
        ),
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            [
                "category",
                "payment_method",
                "urgency_signal"
            ]
        ),
        (
            "price",
            StandardScaler(),
            ["price"]
        )
    ]
)


# create classification pipeline
model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        (
            "classifier",
            LogisticRegression(
                class_weight="balanced",
                max_iter=1000,
                random_state=42
            )
        )
    ]
)


# train model
print("\nTraining model...")

model.fit(X_train, y_train)


# evaluate model
predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

print("\n" + "=" * 60)
print("Model performance")
print("=" * 60)

print(f"\nAccuracy: {accuracy_score(y_test, predictions):.4f}")

print(
    "Average Precision (PR-AUC): "
    f"{average_precision_score(y_test, probabilities):.4f}"
)

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        predictions,
        target_names=["Legitimate", "Fraudulent"],
        zero_division=0
    )
)

print("Confusion Matrix:")
print(confusion_matrix(y_test, predictions))


# save trained model
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

joblib.dump(
    {
        "model": model,
        "feature_columns": [
            "listing_text",
            "category",
            "payment_method",
            "urgency_signal",
            "price"
        ]
    },
    MODEL_PATH
)

print("\nModel saved to:")
print(MODEL_PATH)

print("\nMarketplace fraud model training complete!")
