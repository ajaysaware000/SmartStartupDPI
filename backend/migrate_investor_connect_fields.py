"""Add incubator Investor Connect opportunity fields to the SQLite database."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "smart_startup_dpi.db"
NEW_COLUMNS = {
    "application_deadline": "VARCHAR(40) NOT NULL DEFAULT ''",
    "investment_range": "VARCHAR(120) NOT NULL DEFAULT ''",
    "investment_stage": "VARCHAR(80) NOT NULL DEFAULT ''",
    "investor_theme": "VARCHAR(200) NOT NULL DEFAULT ''",
    "investor_links": "TEXT NOT NULL DEFAULT ''",
    "eoi_application_link": "VARCHAR(500) NOT NULL DEFAULT ''",
}


def main() -> None:
    if not DB_PATH.exists():
        raise SystemExit(f"Database not found: {DB_PATH}")

    with sqlite3.connect(DB_PATH) as connection:
        table = connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='investor_connect_activities'"
        ).fetchone()
        if not table:
            raise SystemExit("The investor_connect_activities table was not found.")

        existing = {row[1] for row in connection.execute("PRAGMA table_info('investor_connect_activities')")}
        for column, definition in NEW_COLUMNS.items():
            if column not in existing:
                connection.execute(f"ALTER TABLE investor_connect_activities ADD COLUMN {column} {definition}")
                print(f"Added {column}")

    print("Investor Connect database fields are ready.")


if __name__ == "__main__":
    main()
