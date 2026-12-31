import json

from backend import database


INSERT_STATEMENTS = {
    "classes": """INSERT INTO classes
        (id, title, code, day, start_time, end_time, location, color, sort_order)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
    "subjects": """INSERT INTO subjects
        (id, title, course, details, links, sort_order)
        VALUES (%s, %s, %s, %s, %s, %s)""",
    "exams": """INSERT INTO exams
        (id, code, title, dates, sort_order)
        VALUES (%s, %s, %s, %s, %s)""",
}


def _read(database_connection):
    state = database_connection.execute(
        "SELECT initialized FROM app_state WHERE id = 1"
    ).fetchone()
    if state is None or not state["initialized"]:
        return None

    classes = [
        {
            "id": row["id"],
            "title": row["title"],
            "code": row["code"],
            "day": row["day"],
            "startTime": row["start_time"],
            "endTime": row["end_time"],
            "location": row["location"],
            "color": row["color"],
        }
        for row in database_connection.execute(
            "SELECT * FROM classes ORDER BY sort_order"
        )
    ]
    subjects = [
        {
            "id": row["id"],
            "title": row["title"],
            "course": row["course"],
            "details": _decode_json(row["details"]),
            "links": _decode_json(row["links"]),
        }
        for row in database_connection.execute(
            "SELECT * FROM subjects ORDER BY sort_order"
        )
    ]
    exams = [
        {
            "id": row["id"],
            "code": row["code"],
            "title": row["title"],
            "dates": _decode_json(row["dates"]),
        }
        for row in database_connection.execute(
            "SELECT * FROM exams ORDER BY sort_order"
        )
    ]
    return {"classes": classes, "subjects": subjects, "exams": exams}


def _decode_json(value):
    return json.loads(value) if isinstance(value, str) else value


def _rows(collection, items):
    from psycopg.types.json import Jsonb

    if collection == "classes":
        return [
            (
                item["id"],
                item["title"],
                item["code"],
                item["day"],
                item["startTime"],
                item["endTime"],
                item["location"],
                item["color"],
                position,
            )
            for position, item in enumerate(items)
        ]
    if collection == "subjects":
        return [
            (
                item["id"],
                item["title"],
                item["course"],
                Jsonb(item["details"]),
                Jsonb(item["links"]),
                position,
            )
            for position, item in enumerate(items)
        ]
    return [
        (
            item["id"],
            item["code"],
            item["title"],
            Jsonb(item["dates"]),
            position,
        )
        for position, item in enumerate(items)
    ]


def _replace_all(database_connection, data):
    for collection in ("classes", "subjects", "exams"):
        database_connection.execute(f"DELETE FROM {collection}")
        database_connection.executemany(
            INSERT_STATEMENTS[collection], _rows(collection, data[collection])
        )


def _lock_state(database_connection):
    database_connection.execute("SELECT id FROM app_state WHERE id = 1 FOR UPDATE")


def get_personalization():
    with database.connection() as connection:
        return _read(connection)


def initialize_personalization(data):
    with database.connection() as connection:
        with database.transaction(connection):
            _lock_state(connection)
            current = _read(connection)
            if current is not None:
                return current
            _replace_all(connection, data)
            connection.execute("UPDATE app_state SET initialized = 1 WHERE id = 1")
            return _read(connection)


def replace_personalization(data):
    with database.connection() as connection:
        with database.transaction(connection):
            _lock_state(connection)
            _replace_all(connection, data)
            connection.execute("UPDATE app_state SET initialized = 1 WHERE id = 1")
            return _read(connection)


def replace_collection(collection, items):
    with database.connection() as connection:
        with database.transaction(connection):
            _lock_state(connection)
            if _read(connection) is None:
                raise RuntimeError(
                    "El horario compartido todavía no fue inicializado."
                )
            connection.execute(f"DELETE FROM {collection}")
            connection.executemany(
                INSERT_STATEMENTS[collection], _rows(collection, items)
            )
            return _read(connection)
