import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse

from backend import database
from backend.config import CORS_ORIGINS
from backend.domain.personalization import COLLECTIONS, ValidationError
from backend.services import personalization


MAX_BODY_SIZE = 1_000_000


class ApiHandler(BaseHTTPRequestHandler):
    def _send_json(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def _send_cors_headers(self):
        origin = self.headers.get("Origin")
        if origin in CORS_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        if self.headers.get("Origin") in CORS_ORIGINS:
            self.send_header(
                "Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, OPTIONS"
            )
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def _read_json(self):
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError as error:
            raise ValidationError("Content-Length inválido.") from error
        if content_length <= 0 or content_length > MAX_BODY_SIZE:
            raise ValidationError("El cuerpo debe tener entre 1 byte y 1 MB.")
        try:
            return json.loads(self.rfile.read(content_length))
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise ValidationError("El cuerpo no contiene JSON válido.") from error

    def _execute(self, operation):
        try:
            status, value = operation()
            self._send_json(status, value)
        except ValidationError as error:
            self._send_json(400, {"error": str(error)})
        except personalization.NotInitializedError as error:
            self._send_json(409, {"error": str(error)})
        except database.DatabaseError as error:
            print(f"Error de PostgreSQL: {error}")
            self._send_json(500, {"error": "No se pudo acceder a la base de datos."})

    def do_GET(self):
        if urlparse(self.path).path != "/api/personalization":
            self._send_json(404, {"error": "Ruta no encontrada."})
            return

        def get_personalization():
            data = personalization.get_personalization()
            return 200, {"initialized": data is not None, "data": data}

        self._execute(get_personalization)

    def do_POST(self):
        if urlparse(self.path).path != "/api/personalization/initialize":
            self._send_json(404, {"error": "Ruta no encontrada."})
            return
        self._execute(
            lambda: (
                200,
                {"data": personalization.initialize(self._read_json())},
            )
        )

    def do_PUT(self):
        if urlparse(self.path).path != "/api/personalization":
            self._send_json(404, {"error": "Ruta no encontrada."})
            return
        self._execute(
            lambda: (
                200,
                {"data": personalization.replace(self._read_json())},
            )
        )

    def do_PATCH(self):
        parts = [part for part in urlparse(self.path).path.split("/") if part]
        if len(parts) != 3 or parts[:2] != ["api", "personalization"]:
            self._send_json(404, {"error": "Ruta no encontrada."})
            return
        collection = parts[2]
        if collection not in COLLECTIONS:
            self._send_json(404, {"error": "Colección no encontrada."})
            return

        def patch_collection():
            body = self._read_json()
            if not isinstance(body, dict) or set(body) != {"items"}:
                raise ValidationError("El cuerpo debe contener únicamente items.")
            data = personalization.replace_collection(collection, body["items"])
            return 200, {"data": data}

        self._execute(patch_collection)

    def log_message(self, format_string, *args):
        print("%s - %s" % (self.address_string(), format_string % args))
