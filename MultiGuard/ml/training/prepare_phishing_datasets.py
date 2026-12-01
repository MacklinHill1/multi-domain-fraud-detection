import pandas as pd
from pathlib import Path


# Dataset paths
BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DIR = BASE_DIR / "data" / "processed"

EMAIL_PATH = DATA_DIR / "Phishing_Email.csv"
URL_PATH = DATA_DIR / "url_features_extracted1.csv"


def prepare_email_dataset():
    print("\n" + "=" * 60)
    print("PREPARING PHISHING EMAIL DATASET")
    print("=" * 60)

    df = pd.read_csv(EMAIL_PATH)

    # Keep only the columns needed for training
    df = df[["Email Text", "Email Type"]].copy()

    # Remove missing values
    df = df.dropna(subset=["Email Text", "Email Type"])

    # Remove empty email messages
    df["Email Text"] = df["Email Text"].astype(str).str.strip()
    df = df[df["Email Text"] != ""]

    # Convert labels to numeric values
    df["label"] = df["Email Type"].map({
        "Safe Email": 0,
        "Phishing Email": 1
    })

    # Remove any rows with unexpected labels
    df = df.dropna(subset=["label"])
    df["label"] = df["label"].astype(int)

    # Remove duplicate email messages
    df = df.drop_duplicates(subset=["Email Text"])

    # Keep only training columns
    df = df[["Email Text", "label"]]

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    output_path = PROCESSED_DIR / "phishing_email_clean.csv"
    df.to_csv(output_path, index=False)

    print(f"Cleaned email rows: {len(df)}")
    print("\nLabel distribution:")
    print(df["label"].value_counts().rename({
        0: "Safe Email",
        1: "Phishing Email"
    }))
    print(f"\nSaved to: {output_path}")


def prepare_url_dataset():
    print("\n" + "=" * 60)
    print("PREPARING PHISHING URL DATASET")
    print("=" * 60)

    df = pd.read_csv(URL_PATH)

    # Remove rows with missing labels or URLs
    df = df.dropna(subset=["URL", "ClassLabel"])

    # Remove duplicate URLs
    df = df.drop_duplicates(subset=["URL"])

    # Convert labels to integers
    df["label"] = 1 - df["ClassLabel"].astype(int)

    # Keep URL and engineered features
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

    df = df[["URL"] + feature_columns + ["label"]]

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    output_path = PROCESSED_DIR / "phishing_url_clean.csv"
    df.to_csv(output_path, index=False)

    print(f"Cleaned URL rows: {len(df)}")
    print("\nLabel distribution:")
    print(df["label"].value_counts().rename({
        0: "Legitimate URL",
        1: "Phishing URL"
    }))
    print(f"\nSaved to: {output_path}")


if __name__ == "__main__":
    prepare_email_dataset()
    prepare_url_dataset()

    print("\n" + "=" * 60)
    print("PHISHING DATASET PREPARATION COMPLETE")
    print("=" * 60)
