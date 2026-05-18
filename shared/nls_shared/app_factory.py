"""
FastAPI application factory — shared by all NLS microservices.

create_app() wires up the standard cross-cutting concerns:
  - CORS middleware
  - Access logging middleware (method, path, status, duration, IP, request_id)
  - NLS exception handler (NLSBaseError → JSON response)
  - Catch-all 500 handler with full traceback logging

Access log format (console + app.log):
  INFO  nls.access  POST /v1/webhooks/clerk 200 12ms ip=172.20.0.1 rid=abc-123
  WARN  nls.access  GET  /v1/users/me       404 3ms  ip=172.20.0.1 rid=def-456
  ERROR nls.access  GET  /v1/users/me       500 8ms  ip=172.20.0.1 rid=ghi-789
"""

from __future__ import annotations

import logging
import time
import uuid
from typing import Callable

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from nls_shared.exceptions.base import NLSBaseError, nls_exception_handler
from nls_shared.logging.context import request_id_var

logger = logging.getLogger(__name__)
access_logger = logging.getLogger("nls.access")


def create_app(
    service_name: str,
    cors_origins: list[str],
    lifespan: Callable | None = None,
    *,
    version: str = "1.0.0",
    enable_docs: bool = True,
) -> FastAPI:
    """
    Build a pre-configured FastAPI application.

    Parameters
    ----------
    service_name  : human-readable name shown in OpenAPI title
    cors_origins  : list of allowed origins (["*"] for dev)
    lifespan      : optional asynccontextmanager for startup/shutdown hooks
    version       : API version string shown in OpenAPI
    enable_docs   : set False in production to hide /docs and /redoc
    """
    app = FastAPI(
        title=service_name,
        version=version,
        docs_url="/docs" if enable_docs else None,
        redoc_url="/redoc" if enable_docs else None,
        lifespan=lifespan,
    )

    # ── CORS ──────────────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_credentials=False,  # Bearer tokens — no cookie auth
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ── Access logging + request-ID injection ─────────────────────────────────
    @app.middleware("http")
    async def access_log_middleware(request: Request, call_next) -> JSONResponse:
        # Honour an X-Request-ID forwarded by the gateway; mint one otherwise.
        request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
        token = request_id_var.set(request_id)

        client_ip = request.client.host if request.client else "-"
        method = request.method
        path = request.url.path
        qs = f"?{request.url.query}" if request.url.query else ""

        start = time.perf_counter()

        try:
            response = await call_next(request)
        except Exception as exc:
            duration_ms = int((time.perf_counter() - start) * 1000)
            access_logger.error(
                "%s %s%s  unhandled_exception  %dms  ip=%s  rid=%s  exc=%s: %s",
                method, path, qs, duration_ms, client_ip, request_id,
                type(exc).__name__, exc,
                exc_info=True,
            )
            request_id_var.reset(token)
            raise
        finally:
            # Always reset the ContextVar when the task is done.
            pass

        duration_ms = int((time.perf_counter() - start) * 1000)
        status_code = response.status_code

        # Log level based on HTTP status family
        if status_code >= 500:
            log_level = logging.ERROR
        elif status_code >= 400:
            log_level = logging.WARNING
        else:
            log_level = logging.INFO

        access_logger.log(
            log_level,
            "%s %s%s  %d  %dms  ip=%s  rid=%s",
            method, path, qs, status_code, duration_ms, client_ip, request_id,
        )

        response.headers["x-request-id"] = request_id
        request_id_var.reset(token)
        return response

    # ── Domain exception handler ──────────────────────────────────────────────
    app.add_exception_handler(NLSBaseError, nls_exception_handler)  # type: ignore[arg-type]

    # ── Catch-all unhandled exception handler ─────────────────────────────────
    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        request_id = request_id_var.get("-")
        logger.error(
            "Unhandled exception on %s %s  rid=%s  exc=%s: %s",
            request.method,
            request.url.path,
            request_id,
            type(exc).__name__,
            exc,
            exc_info=True,
        )
        return JSONResponse(
            status_code=500,
            content={"detail": "An internal server error occurred."},
            headers={"x-request-id": request_id},
        )

    return app
