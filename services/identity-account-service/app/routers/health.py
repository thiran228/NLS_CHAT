"""Health / readiness probes."""

from fastapi import APIRouter
from sqlalchemy import text

from app.infra.db import engine

router = APIRouter(tags=["health"])


@router.get("/health", include_in_schema=False)
async def liveness() -> dict:
    """Kubernetes liveness probe — returns 200 as long as the process is running."""
    return {"status": "ok", "service": "identity-account-service"}


@router.get("/ready", include_in_schema=False)
async def readiness() -> dict:
    """
    Kubernetes readiness probe — checks database connectivity.
    Uses a raw connection (no transaction overhead).
    """
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    return {"status": "ready"}
