import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

AUTH_DB_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:12345@localhost:5432/fastapi_auth",
)

if AUTH_DB_URL.startswith("postgres://"):
    AUTH_DB_URL = AUTH_DB_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif AUTH_DB_URL.startswith("postgresql://"):
    AUTH_DB_URL = AUTH_DB_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(AUTH_DB_URL)
AuthSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = AuthSessionLocal()
    try:
        yield db
    finally:
        db.close()