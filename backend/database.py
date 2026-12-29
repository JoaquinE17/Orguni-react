import sqlite3
from contextlib import contextmanager

from backend.config import DATABASE_PATH


@contextmanager
def connection():
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    database = sqlite3.connect(DATABASE_PATH, timeout=5)
    database.row_factory = sqlite3.Row
    try:
        yield database
    finally:
        database.close()


@contextmanager
def transaction(database):
    database.execute("BEGIN IMMEDIATE")
    try:
        yield
        database.commit()
    except Exception:
        database.rollback()
        raise


def initialize_schema():
    with connection() as database:
        database.executescript(
            """
            CREATE TABLE IF NOT EXISTS app_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                initialized INTEGER NOT NULL DEFAULT 0
            );
            INSERT OR IGNORE INTO app_state (id, initialized) VALUES (1, 0);

            CREATE TABLE IF NOT EXISTS classes (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                code TEXT NOT NULL,
                day TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                location TEXT NOT NULL,
                color TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS subjects (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                course TEXT NOT NULL,
                details TEXT NOT NULL,
                links TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS exams (
                id TEXT PRIMARY KEY,
                code TEXT NOT NULL,
                title TEXT NOT NULL,
                dates TEXT NOT NULL
            );
            """
        )
