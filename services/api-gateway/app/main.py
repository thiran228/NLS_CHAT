"""
API Gateway — application entry point.

The gateway is a thin reverse proxy. It:
  1. Terminates TLS (in production via load balancer — not here).
  2. Applies rate limiting (Redis sliding window per IP).
  3. Passes the raw Authorization header through to upstream services.
     Each upstream service verifies the Clerk JWT locally using nls_shared.
  4. Forwards to the correct upstream based on URL prefix.

No JWT parsing happens here — that is intentional. It keeps the gateway
stateless and avoids duplicating JWKS verification logic.
"""
from __future__ import annotations

import logging

from fastapi import FastAPI

from nls_shared.app_factory import create_app
from nls_shared.logging.setup import configure_logging

from .config.settings import get_settings
from .middleware.rate_limiter import RateLimitMiddleware
from .api.v1 import router as v1_router
from .health import router as health_router

settings = get_settings()
configure_logging(settings)
logger = logging.getLogger(__name__)

app: FastAPI = create_app(
    service_name=settings.service_name,
    cors_origins=settings.cors_origins,
    version="1.0.0",
    enable_docs=settings.environment != "production",
)

app.add_middleware(RateLimitMiddleware, limit=settings.rate_limit_per_minute)
app.include_router(health_router)
app.include_router(v1_router)

logger.info("API Gateway ready [env=%s port=%s]", settings.environment, settings.service_port)