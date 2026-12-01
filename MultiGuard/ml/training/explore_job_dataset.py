import pandas as pd
from pathlib import Path

# Locate the dataset from the project root
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = PROJECT_ROOT / "data" / "raw" / "fake_job_postings.csv"

# Load dataset
df = pd.read_csv(DATA_PATH)

print("\n========== DATASET OVERVIEW ==========")
print(f"Dataset shape: {df.shape}")
print(f"Number of rows: {len(df)}")
print(f"Number of columns: {len(df.columns)}")

print("\n========== COLUMNS ==========")
print(df.columns.tolist())

print("\n========== DATA TYPES ==========")
print(df.dtypes)

print("\n========== MISSING VALUES ==========")
print(df.isnull().sum())

print("\n========== DUPLICATE ROWS ==========")
print(f"Duplicate rows: {df.duplicated().sum()}")

print("\n========== FRAUD LABEL DISTRIBUTION ==========")
if "fraudulent" in df.columns:
    print(df["fraudulent"].value_counts(dropna=False))
    print("\nLabel percentages:")
    print(df["fraudulent"].value_counts(normalize=True) * 100)
else:
    print("WARNING: 'fraudulent' column was not found.")

print("\n========== SAMPLE JOB POSTING ==========")
for column in ["title", "company_profile", "description", "requirements"]:
    if column in df.columns:
        print(f"\n{column.upper()}:")
        print(str(df[column].dropna().iloc[0])[:500])

print("\n========== EXPLORATION COMPLETE ==========")
