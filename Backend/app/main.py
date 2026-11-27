import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Routers
from app.routes.genai_routes import router as GenAIRouter
from app.routes.notes_routes import router as NotesRouter
from app.routes.auth_routes import router as AuthRouter
from app.routes.dictionary import router as DictionaryRouter
from app.routes.analytics import router as AnalyticsRouter
from app.routes.library import router as LibraryRouter

# Database
from app.database import db

app = FastAPI(
    title="Knowledge Hub API",
    description="Backend for authentication, analytics, dictionary, and open library system.",
    version="2.0.0",
)

# Ensure static/upload directories exist before mounting
os.makedirs("app/static/avatars", exist_ok=True)
os.makedirs("app/uploads/files", exist_ok=True)

app.mount("/avatars", StaticFiles(directory="app/static/avatars"), name="avatars")
app.mount("/books", StaticFiles(directory="app/uploads/files"), name="books")

# CORS
frontend_url = os.getenv("FRONTEND_URL", "").strip()
allow_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
if frontend_url:
    allow_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(AuthRouter, prefix="/auth")
app.include_router(GenAIRouter, prefix="/genai")
app.include_router(NotesRouter, prefix="/notes")
app.include_router(DictionaryRouter, prefix="/dictionary")
app.include_router(AnalyticsRouter, prefix="/analytics")
app.include_router(LibraryRouter, prefix="/library")


@app.get("/")
def root():
    return {"status": "ok", "docs": "/docs"}


# Database init
db.Base.metadata.create_all(bind=db.engine)