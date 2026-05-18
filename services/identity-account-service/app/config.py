"""
Identity-Account-Service settings.

Extends BaseServiceSettings with service-specific defaults and any
extra environment variables needed only by this service.
"""

from functools import lru_cache

from nls_shared.config.base_settings import BaseServiceSettings


class Settings(BaseServiceSettings):
    """Service-specific overrides on top of the shared base settings."""

    service_name: str = "identity-account-service"
    service_port: int = 8001

    # Override DB defaults — service connects to its own nls_identity database.
    database_url: str = (
        "postgresql+asyncpg://postgres:password@localhost:5432/nls_identity"
    )
    database_url_sync: str = (
        "postgresql+psycopg://postgres:password@localhost:5432/nls_identity"
    )


@lru_cache
def get_settings() -> Settings:
    """Cached singleton — safe to call repeatedly at module import time."""
    return Settings()
