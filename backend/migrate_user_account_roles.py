"""Allow one email to have separate accounts for different roles in SQLite."""

import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "smart_startup_dpi.db"


def main() -> None:
    if not DB_PATH.exists():
        raise SystemExit(f"Database not found: {DB_PATH}")

    connection = sqlite3.connect(DB_PATH)
    try:
        table = connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='user_accounts'"
        ).fetchone()
        if not table:
            raise SystemExit("The user_accounts table was not found in the database.")

        unique_indexes = connection.execute("PRAGMA index_list('user_accounts')").fetchall()
        email_only_unique = False
        email_role_unique = False
        for index in unique_indexes:
            if not index[2]:
                continue
            columns = [row[2] for row in connection.execute(f"PRAGMA index_info('{index[1]}')")]
            if columns == ["email"]:
                email_only_unique = True
            if columns == ["email", "role"]:
                email_role_unique = True

        if email_role_unique and not email_only_unique:
            print("Database already supports one account per email and role; no migration needed.")
            return
        if not email_only_unique:
            raise SystemExit("Could not find the existing unique email index; database was not changed.")

        connection.execute("PRAGMA foreign_keys=OFF")
        connection.execute("BEGIN IMMEDIATE")
        connection.execute("ALTER TABLE user_accounts RENAME TO user_accounts_legacy")
        connection.execute(
            """
            CREATE TABLE user_accounts (
                id INTEGER NOT NULL PRIMARY KEY,
                email VARCHAR(160) NOT NULL,
                password VARCHAR(160) NOT NULL,
                role VARCHAR(40) NOT NULL,
                display_name VARCHAR(160) NOT NULL,
                linked_startup_id INTEGER,
                linked_mentor_id INTEGER,
                CONSTRAINT uq_user_accounts_email_role UNIQUE (email, role),
                FOREIGN KEY(linked_startup_id) REFERENCES startups (id),
                FOREIGN KEY(linked_mentor_id) REFERENCES mentors (id)
            )
            """
        )
        connection.execute(
            """
            INSERT INTO user_accounts
                (id, email, password, role, display_name, linked_startup_id, linked_mentor_id)
            SELECT id, email, password, role, display_name, linked_startup_id, linked_mentor_id
            FROM user_accounts_legacy
            """
        )
        connection.execute("DROP TABLE user_accounts_legacy")
        connection.execute("CREATE INDEX ix_user_accounts_id ON user_accounts (id)")
        connection.execute("CREATE INDEX ix_user_accounts_email ON user_accounts (email)")
        connection.commit()
        connection.execute("PRAGMA foreign_keys=ON")
        print("Migration complete. Existing accounts and passwords were preserved.")
    except Exception:
        if connection.in_transaction:
            connection.rollback()
        raise
    finally:
        connection.close()


if __name__ == "__main__":
    main()
