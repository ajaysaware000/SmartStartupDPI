"""Add Mentor Connect directory, allocation, request, and session fields to SQLite."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "smart_startup_dpi.db"
COLUMNS = {
    "mentors": {
        "sector": "VARCHAR(160) NOT NULL DEFAULT ''",
        "profile_links": "TEXT NOT NULL DEFAULT ''",
        "availability_days": "VARCHAR(200) NOT NULL DEFAULT ''",
        "meeting_mode": "VARCHAR(40) NOT NULL DEFAULT 'Online'",
        "max_startups": "INTEGER NOT NULL DEFAULT 3",
    },
    "mentor_allocations": {
        "mentorship_category": "VARCHAR(120) NOT NULL DEFAULT 'General Mentorship'",
        "start_date": "VARCHAR(40) NOT NULL DEFAULT ''",
        "end_date": "VARCHAR(40) NOT NULL DEFAULT ''",
    },
    "regular_mentorship_sessions": {
        "attendance": "VARCHAR(40) NOT NULL DEFAULT 'Not Recorded'",
        "follow_up_date": "VARCHAR(40) NOT NULL DEFAULT ''",
        "success_notes": "TEXT NOT NULL DEFAULT ''",
    },
}


def main() -> None:
    if not DB_PATH.exists():
        raise SystemExit(f"Database not found: {DB_PATH}")

    with sqlite3.connect(DB_PATH) as connection:
        for table, columns in COLUMNS.items():
            exists = connection.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,)
            ).fetchone()
            if not exists:
                raise SystemExit(f"The {table} table was not found.")
            existing = {row[1] for row in connection.execute(f"PRAGMA table_info('{table}')")}
            for column, definition in columns.items():
                if column not in existing:
                    connection.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")
                    print(f"Added {table}.{column}")

        connection.execute(
            """CREATE TABLE IF NOT EXISTS mentor_connect_requests (
                id INTEGER NOT NULL PRIMARY KEY,
                startup_id INTEGER NOT NULL,
                mentor_id INTEGER NOT NULL,
                requested_topic VARCHAR(200) NOT NULL,
                preferred_date VARCHAR(40) NOT NULL DEFAULT '',
                request_date VARCHAR(40) NOT NULL DEFAULT '',
                status VARCHAR(40) NOT NULL DEFAULT 'Pending',
                FOREIGN KEY(startup_id) REFERENCES startups (id),
                FOREIGN KEY(mentor_id) REFERENCES mentors (id)
            )"""
        )
        connection.execute("CREATE INDEX IF NOT EXISTS ix_mentor_connect_requests_id ON mentor_connect_requests (id)")
        connection.execute("CREATE INDEX IF NOT EXISTS ix_mentor_connect_requests_startup_id ON mentor_connect_requests (startup_id)")
        connection.execute("CREATE INDEX IF NOT EXISTS ix_mentor_connect_requests_mentor_id ON mentor_connect_requests (mentor_id)")

    print("Mentor Connect database fields are ready.")


if __name__ == "__main__":
    main()
