"""
DB infrastructure — engine + session factory for identity-account-service.

Initialised once at module import. The engine is exposed so that:
  - The lifespan context can await engine.dispose() on shutdown.
  - Alembic's env.py can use the engine for async migrations.
  - Health-check endpoints can run a quick SELECT 1.
"""

from nls_shared.db.session import create_engine_and_session

from app.config import get_settings

_settings = get_settings()
engine, async_session_factory = create_engine_and_session(_settings)
