
import os
import psycopg
from pathlib import Path
from dotenv import load_dotenv

# Load root folder .env
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL not found in .env")

try:
    connection = psycopg.connect(
        DATABASE_URL,
        sslmode="require"
    )

    print("Successfully connected to Supabase!")

    with connection.cursor() as cursor:
        cursor.execute("SELECT version();")
        result = cursor.fetchone()
        print(result[0])

    connection.close()

except Exception as e:
    print("Database connection failed:")
    print(e)
