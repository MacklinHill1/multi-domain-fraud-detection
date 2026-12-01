import sqlite3
import json

import os
from pathlib import Path
from datetime import datetime, timezone


# store the database in the backend directory
# On Railway, set DATABASE_PATH to a file on a mounted volume (e.g. /data/multiguard.db) so history persists.
DB_PATH = Path(os.environ.get("DATABASE_PATH") or Path(__file__).resolve().parents[1] / "multiguard.db")
DB_PATH.parent.mkdir(parents=True, exist_ok=True)


def get_connection():
    """Create a connection to the MultiGuard database."""

    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    return connection


def init_db():
    """Create analysis history tables."""

    with get_connection() as connection:

        # review analysis history
        connection.execute("""
            CREATE TABLE IF NOT EXISTS review_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                review_text TEXT NOT NULL,
                prediction TEXT NOT NULL,
                risk_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                deceptive_probability REAL NOT NULL,
                truthful_probability REAL NOT NULL,
                explanation_json TEXT,
                created_at TEXT NOT NULL
            )
        """)

        # job analysis history
        connection.execute("""
            CREATE TABLE IF NOT EXISTS job_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                job_text TEXT NOT NULL,
                prediction TEXT NOT NULL,
                risk_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                fraudulent_probability REAL NOT NULL,
                legitimate_probability REAL NOT NULL,
                explanation_json TEXT,
                created_at TEXT NOT NULL
            )
        """)

        # phishing email analysis history
        connection.execute("""
            CREATE TABLE IF NOT EXISTS phishing_email_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email_text TEXT NOT NULL,
                prediction TEXT NOT NULL,
                risk_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                phishing_probability REAL NOT NULL,
                safe_probability REAL NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # phishing url analysis history
        connection.execute("""
            CREATE TABLE IF NOT EXISTS phishing_url_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT NOT NULL,
                prediction TEXT NOT NULL,
                risk_score REAL NOT NULL,
                risk_level TEXT NOT NULL,
                phishing_probability REAL NOT NULL,
                legitimate_probability REAL NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        
        # marketplace analysis history
        connection.execute("""
            CREATE TABLE IF NOT EXISTS marketplace_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                price REAL NOT NULL,
                category TEXT NOT NULL,
                seller_information TEXT,
                payment_method TEXT,
                urgency_signal TEXT,
                classification TEXT NOT NULL,
                risk_level TEXT NOT NULL,
                risk_score REAL NOT NULL,
                probabilities TEXT NOT NULL,
                explanation_json TEXT,
                created_at TEXT NOT NULL
            )
        """)

        # add new columns to existing marketplace databases
        columns = {
            row["name"]
            for row in connection.execute(
                "PRAGMA table_info(marketplace_analyses)"
            ).fetchall()
        }

        new_columns = {
            "seller_information": "TEXT",
            "payment_method": "TEXT",
            "urgency_signal": "TEXT",
            "explanation_json": "TEXT"
        }

        for column, column_type in new_columns.items():
            if column not in columns:
                connection.execute(
                    f"ALTER TABLE marketplace_analyses ADD COLUMN {column} {column_type}"
                )


        connection.commit()


def save_review_analysis(review_text: str, result: dict):
    """Save a completed review analysis to the database."""

    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO review_analyses (
                review_text,
                prediction,
                risk_score,
                risk_level,
                deceptive_probability,
                truthful_probability,
                explanation_json,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            review_text,
            result["prediction"],
            result["risk_score"],
            result["risk_level"],
            result["probabilities"]["deceptive"],
            result["probabilities"]["truthful"],
            json.dumps(result.get("explanation", {})),
            created_at
        ))

        analysis_id = cursor.lastrowid
        connection.commit()

    return {
        "id": analysis_id,
        "created_at": created_at
    }


def save_job_analysis(job_text: str, result: dict):
    """Save a completed job analysis to the database."""

    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO job_analyses (
                job_text,
                prediction,
                risk_score,
                risk_level,
                fraudulent_probability,
                legitimate_probability,
                explanation_json,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            job_text,
            result["prediction"],
            result["risk_score"],
            result["risk_level"],
            result["probabilities"]["fraudulent"],
            result["probabilities"]["legitimate"],
            json.dumps(result.get("explanation", {})),
            created_at
        ))

        analysis_id = cursor.lastrowid
        connection.commit()

    return {
        "id": analysis_id,
        "created_at": created_at
    }


def get_review_history(search=None, risk_level=None, limit=100, offset=0):
    """Retrieve saved review analyses, newest first."""

    query = "SELECT * FROM review_analyses"
    conditions = []
    parameters = []

    if search:
        conditions.append("review_text LIKE ?")
        parameters.append(f"%{search}%")

    if risk_level:
        conditions.append("risk_level = ?")
        parameters.append(risk_level)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    parameters.extend([limit, offset])

    with get_connection() as connection:
        rows = connection.execute(query, parameters).fetchall()

    results = []

    for row in rows:
        item = dict(row)
        item["explanation"] = json.loads(
            item.pop("explanation_json") or "{}"
        )
        results.append(item)

    return results


def get_job_history(search=None, risk_level=None, limit=100, offset=0):
    """Retrieve saved job analyses, newest first."""

    query = "SELECT * FROM job_analyses"
    conditions = []
    parameters = []

    if search:
        conditions.append("job_text LIKE ?")
        parameters.append(f"%{search}%")

    if risk_level:
        conditions.append("risk_level = ?")
        parameters.append(risk_level)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    parameters.extend([limit, offset])

    with get_connection() as connection:
        rows = connection.execute(query, parameters).fetchall()

    results = []

    for row in rows:
        item = dict(row)
        item["explanation"] = json.loads(
            item.pop("explanation_json") or "{}"
        )
        results.append(item)

    return results


def save_phishing_email_analysis(email_text: str, result: dict):
    """Save a completed phishing email analysis."""

    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO phishing_email_analyses (
                email_text,
                prediction,
                risk_score,
                risk_level,
                phishing_probability,
                safe_probability,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            email_text,
            result["classification"],
            result["risk_score"],
            result["risk_level"],
            result["probabilities"]["phishing"],
            result["probabilities"]["safe"],
            created_at
        ))

        analysis_id = cursor.lastrowid
        connection.commit()

    return {
        "id": analysis_id,
        "created_at": created_at
    }


def save_phishing_url_analysis(url: str, result: dict):
    """Save a completed phishing URL analysis."""

    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO phishing_url_analyses (
                url,
                prediction,
                risk_score,
                risk_level,
                phishing_probability,
                legitimate_probability,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            url,
            result["classification"],
            result["risk_score"],
            result["risk_level"],
            result["probabilities"]["phishing"],
            result["probabilities"]["legitimate"],
            created_at
        ))

        analysis_id = cursor.lastrowid
        connection.commit()

    return {
        "id": analysis_id,
        "created_at": created_at
    }


def get_phishing_email_history(search=None, risk_level=None, limit=100, offset=0):
    """Retrieve saved phishing email analyses, newest first."""

    query = "SELECT * FROM phishing_email_analyses"
    conditions = []
    parameters = []

    if search:
        conditions.append("email_text LIKE ?")
        parameters.append(f"%{search}%")

    if risk_level:
        conditions.append("risk_level = ?")
        parameters.append(risk_level)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    parameters.extend([limit, offset])

    with get_connection() as connection:
        rows = connection.execute(query, parameters).fetchall()

    return [dict(row) for row in rows]


def get_phishing_url_history(search=None, risk_level=None, limit=100, offset=0):
    """Retrieve saved phishing URL analyses, newest first."""

    query = "SELECT * FROM phishing_url_analyses"
    conditions = []
    parameters = []

    if search:
        conditions.append("url LIKE ?")
        parameters.append(f"%{search}%")

    if risk_level:
        conditions.append("risk_level = ?")
        parameters.append(risk_level)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    parameters.extend([limit, offset])

    with get_connection() as connection:
        rows = connection.execute(query, parameters).fetchall()

    return [dict(row) for row in rows]


def save_marketplace_analysis(
    title: str,
    description: str,
    price: float,
    category: str,
    seller_information: str,
    payment_method: str,
    urgency_signal: str,
    result: dict
):
    """Save a completed marketplace analysis."""

    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO marketplace_analyses (
                title,
                description,
                price,
                category,
                seller_information,
                payment_method,
                urgency_signal,
                classification,
                risk_level,
                risk_score,
                probabilities,
                explanation_json,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            title,
            description,
            price,
            category,
            seller_information,
            payment_method,
            urgency_signal,
            result["classification"],
            result["risk_level"],
            result["risk_score"],
            json.dumps(result["probabilities"]),
            json.dumps(result.get("explanation", {})),
            created_at
        ))

        analysis_id = cursor.lastrowid
        connection.commit()

    return {
        "id": analysis_id,
        "created_at": created_at
    }


def get_marketplace_history(search=None, risk_level=None, limit=100, offset=0):
    """Retrieve saved marketplace analyses, newest first."""

    query = "SELECT * FROM marketplace_analyses"
    conditions = []
    parameters = []

    if search:
        conditions.append("""
            (title LIKE ? OR description LIKE ?
            OR seller_information LIKE ?)
        """)
        search_value = f"%{search}%"
        parameters.extend([search_value, search_value, search_value])

    if risk_level:
        risk_mapping = {
            "high_risk": "High Risk",
            "suspicious": "Suspicious",
            "likely_legitimate": "Likely Legitimate"
        }

        conditions.append("risk_level = ?")
        parameters.append(risk_mapping.get(risk_level, risk_level))

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    parameters.extend([limit, offset])

    with get_connection() as connection:
        rows = connection.execute(query, parameters).fetchall()

    results = []

    for row in rows:
        item = dict(row)

        item["probabilities"] = json.loads(
            item["probabilities"] or "{}"
        )

        item["explanation"] = json.loads(
            item.get("explanation_json") or "{}"
        )

        item.pop("explanation_json", None)

        results.append(item)

    return results