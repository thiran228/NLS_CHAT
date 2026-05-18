"""API Gateway health probe endpoints."""

from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health", include_in_schema=False)
async def liveness() -> dict:
    """Kubernetes liveness probe — returns 200 if the process is running."""
    return {"status": "ok", "service": "api-gateway"}
