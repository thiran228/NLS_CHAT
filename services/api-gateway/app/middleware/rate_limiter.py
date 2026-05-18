"""
Redis-backed sliding-window rate limiter middleware.

Uses a per-IP, per-minute counter stored in Redis.
Requests to /health and /ready are always bypassed.

Algorithm
─────────
  key = "rate_limit:<client_ip>:<unix_minute>"
  INCR  key          → count
  EXPIRE key 60      → auto-cleanup
  If count > limit   → HTTP 429

Logging
───────
  DEBUG  every request — ip, count/limit, key
  WARNING on 429 — ip, count, limit, path
"""
from __future__ import annotations

import logging
import os
import time

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

import redis.asyncio as aioredis

from nls_shared.logging.context import request_id_var

logger = logging.getLogger(__name__)

_BYPASS_PATHS: frozenset[str] = frozenset({"/health", "/ready", "/metrics"})


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    IP-based rate limiter using Redis.

    Parameters
    ----------
    limit : int
        Maximum requests allowed per IP per minute.
        Defaults to 100. Set RATE_LIMIT_PER_MINUTE in env for override.
    """

    def __init__(self, app, limit: int = 100) -> None:
        super().__init__(app)
        self._limit = limit
        self._redis: aioredis.Redis | None = None

    def _get_redis(self) -> aioredis.Redis:
        """Lazy-init Redis connection. Reuses the same client across requests."""
        if self._redis is None:
            redis_url = os.getenv("REDIS_URL", "redis://redis:6379/0")
            self._redis = aioredis.from_url(redis_url, decode_responses=False)
        return self._redis

    async def dispatch(self, request: Request, call_next):
        # Always allow health/readiness probes through
        if request.url.path in _BYPASS_PATHS:
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        minute_bucket = int(time.time() // 60)
        key = f"rate_limit:{client_ip}:{minute_bucket}"

        redis = self._get_redis()
        count = await redis.incr(key)
        if count == 1:
            # Set TTL only on first increment to avoid resetting the window
            await redis.expire(key, 60)

        logger.debug(
            "Rate check ip=%s  count=%d/%d  key=%s",
            client_ip, count, self._limit, key,
        )

        if count > self._limit:
            request_id = request_id_var.get("-")
            logger.warning(
                "Rate limit exceeded ip=%s  count=%d  limit=%d  path=%s  rid=%s",
                client_ip, count, self._limit, request.url.path, request_id,
            )
            return JSONResponse(
                status_code=429,
                content={
                    "detail": f"Rate limit exceeded. Maximum {self._limit} requests per minute."
                },
                headers={"Retry-After": "60"},
            )

        return await call_next(request)
