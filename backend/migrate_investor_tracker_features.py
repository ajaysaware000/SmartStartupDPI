"""Add investor directory, deal funding, and follow-up fields to SQLite."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "smart_startup_dpi.db"
COLUMNS = {
    "investors": {
        "investor_type": "VARCHAR(120) NOT NULL DEFAULT 'Angel Investor'",
        "profile_links": "TEXT NOT NULL DEFAULT ''",
        "status": "VARCHAR(40) NOT NULL DEFAULT 'Active'",
    },
    "investor_startup_statuses": {
        "funding_requested": "FLOAT NOT NULL DEFAULT 0",
        "funding_committed": "FLOAT NOT NULL DEFAULT 0",
        "funding_date": "VARCHAR(40) NOT NULL DEFAULT ''",
        "outcome": "VARCHAR(120) NOT NULL DEFAULT ''",
    },
    "investor_followup_sessions": {
        "discussion_notes": "TEXT NOT NULL DEFAULT ''",
        "next_action": "TEXT NOT NULL DEFAULT ''",
        "follow_up_date": "VARCHAR(40) NOT NULL DEFAULT ''",
    },
}


def main() -> None:
    if not DB_PATH.exists():
        raise SystemExit(f"Database not found: {DB_PATH}")
    with sqlite3.connect(DB_PATH) as connection:
        for table, columns in COLUMNS.items():
            if not connection.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,)
            ).fetchone():
                raise SystemExit(f"The {table} table was not found.")
            existing = {row[1] for row in connection.execute(f"PRAGMA table_info('{table}')")}
            for column, definition in columns.items():
                if column not in existing:
                    connection.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")
                    print(f"Added {table}.{column}")
    print("Investor Connect database fields are ready.")


if __name__ == "__main__":
    main()
