from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row

from backend.config import BACKEND_DIR, DATABASE_URL


class DatabaseError(RuntimeError):
    """Raised when a configured database cannot be accessed."""


@contextmanager
def connection():
    if not DATABASE_URL:
        raise DatabaseError(
            "Configura DATABASE_URL con la cadena de conexión PostgreSQL."
        )
    try:
        with psycopg.connect(
            DATABASE_URL,
            connect_timeout=10,
            row_factory=dict_row,
        ) as database:
            yield database
    except psycopg.Error as error:
        raise DatabaseError("No se pudo acceder a la base de datos PostgreSQL.") from error


@contextmanager
def transaction(database):
    with database.transaction():
        yield


def initialize_schema():
    schema_path = BACKEND_DIR / "schema.sql"
    schema = schema_path.read_text(encoding="utf-8")
    try:
        with connection() as database:
            database.execute(schema, prepare=False)
    except DatabaseError as error:
        raise RuntimeError(
            "No se pudo inicializar el esquema PostgreSQL desde backend/schema.sql."
        ) from error


def verify_postgres_schema():
    try:
        with connection() as database:
            database.execute("SELECT initialized FROM app_state LIMIT 0")
            database.execute(
                "SELECT id, title, code, day, start_time, end_time, "
                "location, color, sort_order FROM classes LIMIT 0"
            )
            database.execute(
                "SELECT id, title, course, details, links, sort_order "
                "FROM subjects LIMIT 0"
            )
            database.execute(
                "SELECT id, code, title, dates, sort_order FROM exams LIMIT 0"
            )
            if database.execute(
                "SELECT id FROM app_state WHERE id = 1"
            ).fetchone() is None:
                raise RuntimeError("La fila inicial de app_state no existe.")
    except DatabaseError as error:
        raise RuntimeError(
            "No se pudo verificar el esquema PostgreSQL. "
            "Ejecuta backend/schema.sql en la base de datos."
        ) from error
