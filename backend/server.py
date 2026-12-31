from http.server import ThreadingHTTPServer

from backend import database
from backend.api.handler import ApiHandler
from backend.config import HOST, PORT


def main():
    database.initialize_schema()
    database.verify_postgres_schema()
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
