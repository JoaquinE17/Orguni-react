import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR.parent / ".env")

DATABASE_URL = os.environ.get("DATABASE_URL")
HOST = os.environ.get("ORGUNI_HOST", "127.0.0.1")
PORT = int(os.environ.get("ORGUNI_PORT", "8000"))
CORS_ORIGINS = {
    origin.strip()
    for origin in os.environ.get("ORGUNI_CORS_ORIGINS", "").split(",")
    if origin.strip()
}
