"""
Identity-Account-Service — application entry point.

Wires together:
  - FastAPI app via shared create_app() factory
  - RabbitMQ publisher (connected at startup, closed at shutdown)
  - All routers (health, webhooks, users, admins, developers)
  - Structured logging

Startup log example:
  INFO  identity-account-service  Starting up...
  INFO  nls_shared.messaging.rabbitmq  RabbitMQ publisher connected. Exchange: nls.events
  INFO  identity-account-service  Ready on port 8001
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI

from nls_shared.app_factory import create_app
from nls_shared.logging.setup import configure_logging
from nls_shared.messaging.rabbitmq import RabbitMQPublisher

from app.config import get_settings
from app.infra.db import engine
from app.routers import admins, developers, health, users, webhooks

settings = get_settings()
configure_logging(settings)
logger = logging.getLogger(__name__)


# ── Lifespan ─────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Startup: connect RabbitMQ publisher, store it in app.state.
    Shutdown: close publisher + dispose DB engine pool.
    """
    logger.info(
        "Starting %s [env=%s]",
        settings.service_name,
        settings.environment,
    )
    logger.info("Config: %s", settings.to_log_dict())

    # ── RabbitMQ publisher ────────────────────────────────────────────────────
    publisher = RabbitMQPublisher(settings.rabbitmq_url)
    try:
        await publisher.connect()
        _app.state.publisher = publisher
    except Exception:
        logger.warning(
            "Could not connect to RabbitMQ — proceeding without event publishing. "
            "Events will be logged but not sent. Check RABBITMQ_URL."
        )
        _app.state.publisher = None

    logger.info("%s ready on port %s", settings.service_name, settings.service_port)

    yield  # ← application is serving requests

    # ── Shutdown ──────────────────────────────────────────────────────────────
    logger.info("Shutting down %s...", settings.service_name)
    if _app.state.publisher is not None:
        await publisher.close()
    await engine.dispose()
    logger.info("Shutdown complete.")


# ── Application ───────────────────────────────────────────────────────────────


app = create_app(
    service_name=settings.service_name,
    cors_origins=settings.cors_origins,
    lifespan=lifespan,
    version="1.0.0",
    enable_docs=settings.environment != "production",
)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(health.router)
app.include_router(webhooks.router, prefix="/v1")
app.include_router(users.router, prefix="/v1")
app.include_router(admins.router, prefix="/v1")
app.include_router(developers.router, prefix="/v1")
