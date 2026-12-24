from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import samples, status
from app.config import settings

app = FastAPI(title="Veynce API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(status.router, prefix="/api")
app.include_router(samples.router, prefix="/api")
