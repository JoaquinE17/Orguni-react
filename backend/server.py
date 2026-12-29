from http.server import ThreadingHTTPServer

from backend.api.handler import ApiHandler
from backend.config import HOST, PORT
from backend.database import initialize_schema


def main():
    initialize_schema()
    server = ThreadingHTTPServer((HOST, PORT), ApiHandler)
    print(f"Orguni API disponible en http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nCerrando API...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
