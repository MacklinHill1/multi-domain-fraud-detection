import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import reviews, jobs, marketplace
from contextlib import asynccontextmanager
from app.database import init_db
from app.routes.phishing import router as phishing_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title="MultiGuard API",
    description="Multi-domain fraud and deception detection platform",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(reviews.router)
app.include_router(jobs.router)
app.include_router(phishing_router)
app.include_router(marketplace.router)

# Add CORS middleware for front and back-end communication
# CORS_ORIGINS: comma-separated extra origins (e.g. your production Vercel domain).
# Vercel preview/production *.vercel.app domains are allowed via the regex.
extra_origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080",
        *extra_origins,
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to the MultiGuard API!",
        "status": "running"
        }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

@app.get("/api/test")
def test_connection():
    return {
        "success": True,
        "message": "React successfully connected to the MultiGuard backend!"
    }