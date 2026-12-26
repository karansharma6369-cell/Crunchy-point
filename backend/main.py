
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from pathlib import Path
import sqlite3
import json
from starlette.middleware.sessions import SessionMiddleware
import os
import secrets
from pwdlib import PasswordHash
from fastapi import Request, Form, HTTPException
from fastapi.responses import RedirectResponse
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


SESSION_SECRET = os.getenv("ADMIN_SESSION_SECRET")

if not SESSION_SECRET:
    raise RuntimeError("ADMIN_SESSION_SECRET is not configured")


password_hash = PasswordHash.recommended()

app = FastAPI(
    title="Smart Feedback System",
    version="1.0.0"
)
app.add_middleware(
    SessionMiddleware,
    secret_key=SESSION_SECRET,
    session_cookie="admin_session",
    same_site="lax",
    https_only=False
)

# =================================
# PATHS
# =================================

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
DB_PATH = Path(__file__).resolve().parent / "feedback.db"


# =================================
# DATABASE SETUP
# =================================

def create_database():

    connection = sqlite3.connect(DB_PATH)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            overall_rating INTEGER NOT NULL,
            favorite_food TEXT NOT NULL,
            taste_rating INTEGER NOT NULL,
            quality_rating INTEGER NOT NULL,
            service_rating INTEGER NOT NULL,
            packaging_rating INTEGER NOT NULL,
            improvement_areas TEXT,
            suggestion TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    connection.execute("""
        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    connection.commit()
    connection.close()


create_database()
print("Database location:", DB_PATH)


# =================================
# FEEDBACK DATA MODEL
# =================================

class FeedbackData(BaseModel):

    overall_rating: int = Field(ge=1, le=5)
    favorite_food: str = Field(min_length=1, max_length=100)

    taste_rating: int = Field(ge=1, le=5)
    quality_rating: int = Field(ge=1, le=5)
    service_rating: int = Field(ge=1, le=5)
    packaging_rating: int = Field(ge=1, le=5)

    improvement_areas: list[str] = Field(default_factory=list)
    suggestion: str = Field(default="", max_length=2000)


# =================================
# STATIC FILES
# =================================

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)


# =================================
# PAGE ROUTES
# =================================

@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/feedback")
def feedback():
    return FileResponse(FRONTEND_DIR / "feedback.html")


@app.get("/admin/login")
def admin_login():
    return FileResponse(FRONTEND_DIR / "admin" / "login.html")


@app.get("/admin/dashboard")
def admin_dashboard(request: Request):
    require_admin(request)

    return FileResponse(
        FRONTEND_DIR / "admin" / "dashboard.html"
    )


@app.get("/thankyou.html")
def thankyou():
    return FileResponse(FRONTEND_DIR / "thankyou.html")

@app.get("/admin/register")
def admin_register_page():
    connection = sqlite3.connect(DB_PATH)

    admin_count = connection.execute(
        "SELECT COUNT(*) FROM admins"
    ).fetchone()[0]

    connection.close()

    if admin_count > 0:
        raise HTTPException(
            status_code=403,
            detail="Admin registration is already completed."
        )

    return FileResponse(FRONTEND_DIR / "admin" / "register.html")


# =================================
# SUBMIT FEEDBACK API
# =================================

@app.post("/submit-feedback")
def submit_feedback(data: FeedbackData):

    connection = sqlite3.connect(DB_PATH)

    connection.execute("""
        INSERT INTO feedback (
            overall_rating,
            favorite_food,
            taste_rating,
            quality_rating,
            service_rating,
            packaging_rating,
            improvement_areas,
            suggestion
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.overall_rating,
        data.favorite_food,
        data.taste_rating,
        data.quality_rating,
        data.service_rating,
        data.packaging_rating,
        json.dumps(data.improvement_areas),
        data.suggestion
    ))

    connection.commit()
    connection.close()

    return {
        "message": "Feedback submitted successfully"
    }

@app.post("/admin/register")
def create_admin(
    setup_key: str = Form(...),
    username: str = Form(...),
    password: str = Form(...)
):
    # Verify setup key
    correct_key = os.getenv("ADMIN_SETUP_KEY")

    if not correct_key or not secrets.compare_digest(
        setup_key, correct_key
    ):
        raise HTTPException(
            status_code=403,
            detail="Invalid setup key"
        )

    username = username.strip()

    if len(username) < 3 or len(username) > 30:
        raise HTTPException(
            status_code=400,
            detail="Username must be 3-30 characters"
        )

    if len(password) < 10:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 10 characters"
        )

    connection = sqlite3.connect(DB_PATH)

    try:
        admin_count = connection.execute(
            "SELECT COUNT(*) FROM admins"
        ).fetchone()[0]

        if admin_count > 0:
            raise HTTPException(
                status_code=403,
                detail="Admin registration is already completed"
            )

        hashed_password = password_hash.hash(password)

        connection.execute(
            """
            INSERT INTO admins (username, password_hash)
            VALUES (?, ?)
            """,
            (username, hashed_password)
        )

        connection.commit()

    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    finally:
        connection.close()

    return RedirectResponse(
        url="/admin/login",
        status_code=303
    )
@app.post("/admin/login")
def admin_login(
    request: Request,
    username: str = Form(...),
    password: str = Form(...)
):
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    admin = connection.execute(
        "SELECT * FROM admins WHERE username = ?",
        (username.strip(),)
    ).fetchone()

    connection.close()

    if not admin or not password_hash.verify(
        password, admin["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    request.session.clear()
    request.session["admin_id"] = admin["id"]

    return RedirectResponse(
        url="/admin/dashboard",
        status_code=303
    )
# =================================
# ADMIN DASHBOARD SUMMARY API
# =================================

@app.get("/admin/summary")
def admin_summary(request: Request):
    require_admin(request)

    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            COUNT(*) AS total_feedback,
            ROUND(AVG(overall_rating), 1) AS average_rating,
            COUNT(
                CASE
                    WHEN TRIM(suggestion) != '' THEN 1
                END
            ) AS total_suggestions
        FROM feedback
    """)

    summary = dict(cursor.fetchone())

    cursor.execute("""
        SELECT favorite_food, COUNT(*) AS total
        FROM feedback
        GROUP BY favorite_food
        ORDER BY total DESC
        LIMIT 1
    """)

    popular_food = cursor.fetchone()

    connection.close()

    summary["popular_food"] = (
        popular_food["favorite_food"]
        if popular_food else "No data"
    )

    summary["average_rating"] = (
        summary["average_rating"]
        if summary["average_rating"] is not None
        else 0
    )

    return summary

# =================================
# ADMIN FEEDBACK LIST API
# =================================

@app.get("/admin/feedback")
def get_admin_feedback(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            id,
            favorite_food,
            overall_rating,
            taste_rating,
            quality_rating,
            service_rating,
            created_at
        FROM feedback
        ORDER BY id DESC
        LIMIT 10
    """)

    feedback_records = [
        dict(row) for row in cursor.fetchall()
    ]

    connection.close()

    return {
        "feedback": feedback_records
    }

# =================================
# RATING ANALYSIS API
# =================================

@app.get("/admin/rating-analysis")
def rating_analysis(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        SELECT overall_rating, COUNT(*)
        FROM feedback
        GROUP BY overall_rating
        ORDER BY overall_rating
    """)

    results = cursor.fetchall()
    connection.close()

    ratings = {
        str(star): 0
        for star in range(1, 6)
    }

    for star, total in results:
        ratings[str(star)] = total

    return {
        "ratings": ratings
    }

# =================================
# FOOD POPULARITY API
# =================================

@app.get("/admin/food-analysis")
def food_analysis(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        SELECT favorite_food, COUNT(*) AS total
        FROM feedback
        GROUP BY favorite_food
        ORDER BY total DESC
    """)

    results = cursor.fetchall()
    connection.close()

    return {
        "foods": [
            {
                "name": row[0],
                "total": row[1]
            }
            for row in results
        ]
    }

# =================================
# CUSTOMER SATISFACTION API
# =================================

@app.get("/admin/satisfaction-analysis")
def satisfaction_analysis(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            ROUND(AVG(taste_rating), 1),
            ROUND(AVG(quality_rating), 1),
            ROUND(AVG(service_rating), 1),
            ROUND(AVG(packaging_rating), 1)
        FROM feedback
    """)

    result = cursor.fetchone()
    connection.close()

    return {
        "taste": result[0] or 0,
        "quality": result[1] or 0,
        "service": result[2] or 0,
        "packaging": result[3] or 0
    }

# =================================
# CUSTOMER SUGGESTIONS API
# =================================

@app.get("/admin/suggestions")
def get_suggestions(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            id,
            favorite_food,
            overall_rating,
            suggestion,
            created_at
        FROM feedback
        WHERE suggestion IS NOT NULL
          AND TRIM(suggestion) != ''
        ORDER BY id DESC
    """)

    suggestions = [
        dict(row) for row in cursor.fetchall()
    ]

    connection.close()

    return {
        "total_suggestions": len(suggestions),
        "suggestions": suggestions
    }

# =================================
# DATE-WISE FEEDBACK API
# =================================

@app.get("/admin/date-analysis")
def date_analysis(request: Request):
    require_admin(request)


    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            DATE(created_at) AS feedback_date,
            COUNT(*) AS total_feedback
        FROM feedback
        GROUP BY DATE(created_at)
        ORDER BY feedback_date ASC
        LIMIT 30
    """)

    results = cursor.fetchall()
    connection.close()

    return {
        "dates": [
            {
                "date": row[0],
                "total": row[1]
            }
            for row in results
        ]
    }

def require_admin(request: Request):
    admin_id = request.session.get("admin_id")

    if not admin_id:
        raise HTTPException(
            status_code=401,
            detail="Please login first"
        )

    return admin_id

@app.post("/admin/logout")
def admin_logout(request: Request):
    request.session.clear()

    return RedirectResponse(
        url="/admin/login",
        status_code=303
    )