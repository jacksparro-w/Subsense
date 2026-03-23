from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import Base, engine
from app.routers import auth, subscriptions, notifications, audit, ai

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SubSense API",
    description="AI-powered subscription management backend",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(subscriptions.router)
app.include_router(notifications.router)
app.include_router(audit.router)
app.include_router(ai.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "SubSense API"}
