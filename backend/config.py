import os
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parent
DATABASE_PATH = Path(
    os.environ.get("ORGUNI_DATABASE", BACKEND_DIR / "data" / "orguni.sqlite3")
)
HOST = os.environ.get("ORGUNI_HOST", "127.0.0.1")
PORT = int(os.environ.get("ORGUNI_PORT", "8000"))
CORS_ORIGINS = {
    origin.strip()
    for origin in os.environ.get("ORGUNI_CORS_ORIGINS", "").split(",")
    if origin.strip()
}
