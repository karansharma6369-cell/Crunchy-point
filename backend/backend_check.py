import sqlite3
from pathlib import Path

DB_PATH = Path(r"F:\karan\Smart-Feedback-System\backend\feedback.db")

connection = sqlite3.connect(DB_PATH)

tables = connection.execute("""
    SELECT name FROM sqlite_master
    WHERE type='table'
""").fetchall()

print("Database:", DB_PATH)
print("Tables:", tables)

connection.close()