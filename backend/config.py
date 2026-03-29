import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = int(os.getenv("DB_PORT", 3306))
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "utsavia")
    JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-here")
    DEBUG = os.getenv("DEBUG", "False").lower() in ("true", "1", "yes")
