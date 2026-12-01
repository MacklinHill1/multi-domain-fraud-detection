import pandas as pd
from pathlib import Path

# Locate the raw dataset directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data" / "raw"

DATASETS = {
    "PHISHING EMAIL DATASET": DATA_DIR / "Phishing_Email.csv",
    "PHISHING URL DATASET": DATA_DIR / "url_features_extracted1.csv"
}


def load_dataset(file_path):
    """Load a CSV while handling common encoding differences."""

    try:
        return pd.read_csv(file_path)
    except UnicodeDecodeError:
        return pd.read_csv(file_path, encoding="latin-1")


def explore_dataset(name, file_path):
    print("\n" + "=" * 65)
    print(name)
    print("=" * 65)

    if not file_path.exists():
        print(f"ERROR: File not found: {file_path}")
        return

    df = load_dataset(file_path)

    print("\n========== DATASET OVERVIEW ==========")
    print(f"File: {file_path.name}")
    print(f"Shape: {df.shape}")
    print(f"Rows: {len(df)}")
    print(f"Columns: {len(df.columns)}")

    print("\n========== COLUMN NAMES ==========")
    print(df.columns.tolist())

    print("\n========== DATA TYPES ==========")
    print(df.dtypes)

    print("\n========== MISSING VALUES ==========")
    missing = df.isnull().sum()
    print(missing[missing > 0] if missing.any() else "No missing values")

    print("\n========== DUPLICATE ROWS ==========")
    print(df.duplicated().sum())

    print("\n========== SAMPLE RECORDS ==========")
    print(df.head(5).to_string())

    print("\n========== UNIQUE VALUE COUNTS ==========")

    for column in df.columns:
        if df[column].nunique(dropna=True) <= 20:
            print(f"\n{column}:")
            print(df[column].value_counts(dropna=False).head(20))

    print("\n========== NUMERIC COLUMN SUMMARY ==========")
    numeric_columns = df.select_dtypes(include="number").columns

    if len(numeric_columns) > 0:
        print(df[numeric_columns].describe().to_string())
    else:
        print("No numeric columns found.")

    print("\n========== END OF DATASET REPORT ==========")


if __name__ == "__main__":
    for name, file_path in DATASETS.items():
        explore_dataset(name, file_path)
