"""
Async SQLAlchemy engine + session factory.

Each microservice calls create_engine_and_session(settings) once at startup
(in app/infra/db.py) and receives:
  - engine             : AsyncEngine   (for Alembic and create_all)
  - async_session_factory : async_sessionmaker  (for request-scoped sessions)
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

if TYPE_CHECKING:
    from nls_shared.config.base_settings import BaseServiceSettings


def create_engine_and_session(
    settings: "BaseServiceSettings",
) -> tuple[AsyncEngine, async_sessionmaker[AsyncSession]]:
    """
    Factory that creates an async SQLAlchemy engine and session maker from
    a BaseServiceSettings instance.

    Returns
    -------
    (engine, async_session_factory)
    """
    engine = create_async_engine(
        settings.database_url,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_pre_ping=settings.db_pool_pre_ping,
        echo=settings.debug,
    )

    factory: async_sessionmaker[AsyncSession] = async_sessionmaker(
        engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )

    return engine, factory
