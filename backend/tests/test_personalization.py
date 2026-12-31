import json
import os
import threading
import unittest
from http.server import ThreadingHTTPServer
from unittest.mock import patch
from urllib.request import Request, urlopen

from backend import database
from backend.api import handler
from backend.api.handler import ApiHandler
from backend.services import personalization


class DatabaseConfigurationTests(unittest.TestCase):
    def test_connection_requires_postgres_url(self):
        with patch.object(database, "DATABASE_URL", None):
            with self.assertRaisesRegex(database.DatabaseError, "DATABASE_URL"):
                with database.connection():
                    pass


@unittest.skipUnless(
    os.environ.get("TEST_DATABASE_URL"),
    "Set TEST_DATABASE_URL to run PostgreSQL integration tests.",
)
class PersonalizationApiTests(unittest.TestCase):
    def setUp(self):
        self.original_database_url = database.DATABASE_URL
        database.DATABASE_URL = os.environ["TEST_DATABASE_URL"]
        database.initialize_schema()
        with database.connection() as connection:
            with database.transaction(connection):
                connection.execute("TRUNCATE classes, subjects, exams")
                connection.execute(
                    "UPDATE app_state SET initialized = FALSE WHERE id = 1"
                )

    def tearDown(self):
        database.DATABASE_URL = self.original_database_url

    def test_initialization_is_idempotent_after_shared_edits(self):
        initial = {
            "classes": [
                {
                    "id": "class-1",
                    "title": "Álgebra",
                    "code": "ALG",
                    "day": "lunes",
                    "startTime": "08:00",
                    "endTime": "09:30",
                    "location": "Aula 1",
                    "color": "violet",
                }
            ],
            "subjects": [
                {
                    "id": "subject-1",
                    "title": "Álgebra",
                    "course": "C1",
                    "details": ["Teoría"],
                    "links": [{"label": "Campus", "href": "https://example.org"}],
                }
            ],
            "exams": [
                {
                    "id": "exam-1",
                    "code": "ALG",
                    "title": "Álgebra",
                    "dates": ["Parcial 1"],
                }
            ],
        }

        self.assertEqual(personalization.initialize(initial), initial)
        edited = {**initial, "classes": []}
        self.assertEqual(personalization.replace(edited), edited)
        self.assertEqual(personalization.initialize(initial), edited)

    def test_invalid_update_leaves_database_unchanged(self):
        empty = {"classes": [], "subjects": [], "exams": []}
        personalization.replace(empty)
        invalid = {
            "classes": [
                {
                    "id": "invalid",
                    "title": "Clase",
                    "code": "C",
                    "day": "lunes",
                    "startTime": "10:00",
                    "endTime": "09:00",
                    "location": "",
                    "color": "violet",
                }
            ],
            "subjects": [],
            "exams": [],
        }

        with self.assertRaises(ValueError):
            personalization.replace(invalid)

        self.assertEqual(personalization.get_personalization(), empty)

    def test_duplicate_class_ids_are_rejected(self):
        duplicate = {
            "id": "same",
            "title": "Clase",
            "code": "C",
            "day": "lunes",
            "startTime": "08:00",
            "endTime": "09:00",
            "location": "",
            "color": "violet",
        }
        data = {"classes": [duplicate, duplicate], "subjects": [], "exams": []}

        with self.assertRaises(ValueError):
            personalization.replace(data)

    def test_collection_update_preserves_other_sections(self):
        original = {
            "classes": [],
            "subjects": [
                {
                    "id": "subject-1",
                    "title": "Álgebra",
                    "course": "C1",
                    "details": [],
                    "links": [],
                }
            ],
            "exams": [],
        }
        personalization.replace(original)

        self.assertEqual(
            personalization.replace_collection("classes", []), original
        )

    def test_data_persists_between_database_connections(self):
        data = {
            "classes": [],
            "subjects": [],
            "exams": [
                {
                    "id": "exam-1",
                    "code": "ALG",
                    "title": "Álgebra",
                    "dates": ["Parcial 1"],
                }
            ],
        }
        personalization.replace(data)

        self.assertEqual(personalization.get_personalization(), data)

    def test_http_initialization_and_collection_update(self):
        http_server = ThreadingHTTPServer(("127.0.0.1", 0), ApiHandler)
        thread = threading.Thread(target=http_server.serve_forever)
        thread.start()
        base_url = f"http://127.0.0.1:{http_server.server_port}"
        try:
            with urlopen(f"{base_url}/api/personalization") as response:
                initial = json.load(response)
            self.assertFalse(initial["initialized"])

            initial_data = {"classes": [], "subjects": [], "exams": []}
            request = Request(
                f"{base_url}/api/personalization/initialize",
                data=json.dumps(initial_data).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urlopen(request) as response:
                initialized = json.load(response)
            self.assertEqual(initialized["data"], initial_data)

            request = Request(
                f"{base_url}/api/personalization/classes",
                data=json.dumps({"items": []}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="PATCH",
            )
            with urlopen(request) as response:
                updated = json.load(response)
            self.assertEqual(updated["data"], initial_data)
        finally:
            http_server.shutdown()
            thread.join()
            http_server.server_close()

    def test_cors_preflight_allows_configured_origin_only(self):
        original_origins = handler.CORS_ORIGINS
        handler.CORS_ORIGINS = {"https://orguni.example"}
        http_server = ThreadingHTTPServer(("127.0.0.1", 0), ApiHandler)
        thread = threading.Thread(target=http_server.serve_forever)
        thread.start()
        base_url = f"http://127.0.0.1:{http_server.server_port}"
        try:
            request = Request(
                f"{base_url}/api/personalization",
                headers={
                    "Origin": "https://orguni.example",
                    "Access-Control-Request-Method": "PATCH",
                },
                method="OPTIONS",
            )
            with urlopen(request) as response:
                self.assertEqual(response.status, 204)
                self.assertEqual(
                    response.headers["Access-Control-Allow-Origin"],
                    "https://orguni.example",
                )
                self.assertIn("PATCH", response.headers["Access-Control-Allow-Methods"])

            request = Request(
                f"{base_url}/api/personalization",
                headers={"Origin": "https://not-orguni.example"},
                method="OPTIONS",
            )
            with urlopen(request) as response:
                self.assertIsNone(response.headers.get("Access-Control-Allow-Origin"))
        finally:
            handler.CORS_ORIGINS = original_origins
            http_server.shutdown()
            thread.join()
            http_server.server_close()


if __name__ == "__main__":
    unittest.main()
