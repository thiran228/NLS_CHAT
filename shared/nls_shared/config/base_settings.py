"""
BaseServiceSettings — pydantic-settings base shared by all NLS microservices.

Every service extends this and overrides service_name / service_port.
All config comes from environment variables (or .env file).
"""

from functools import lru_cache
from typing import Any

from pydantic import computed_field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_INSECURE_SECRET = "change-me-in-production"


class BaseServiceSettings(BaseSettings):
    """
    Common configuration for every NLS microservice.

    Grouped into sections:
      - Service identity
      - Database  (async asyncpg + sync psycopg for Alembic)
      - Redis     (cache, rate-limit, distributed locks)
      - CORS
      - Auth      (Clerk JWKS + webhook secret)
      - Internal  (service-to-service X-Service-Secret)
      - RabbitMQ  (event bus)
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── Service identity ─────────────────────────────────────────────────────
    service_name: str = "nls-service"
    environment: str = "development"       # development | staging | production
    debug: bool = False

    # ── Database ─────────────────────────────────────────────────────────────
    # Async DSN used by the running service (asyncpg driver).
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/nls"
    # Sync DSN used only by Alembic offline SQL generation.
    database_url_sync: str = "postgresql+psycopg://postgres:password@localhost:5432/nls"

    db_pool_size: int = 10
    db_max_overflow: int = 20
    db_pool_pre_ping: bool = True

    # ── Redis ─────────────────────────────────────────────────────────────────
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_db: int = 0

    @computed_field  # type: ignore[prop-decorator]
    @property
    def redis_url(self) -> str:
        return f"redis://{self.redis_host}:{self.redis_port}/{self.redis_db}"

    # ── CORS ──────────────────────────────────────────────────────────────────
    # Override with a JSON list in production:
    # CORS_ORIGINS='["https://app.nls.com"]'
    cors_origins: list[str] = ["*"]

    # ── Clerk auth ────────────────────────────────────────────────────────────
    # JWT verification against Clerk's JWKS endpoint (cached locally).
    # Leave clerk_jwks_url empty in development to enable the dev bypass:
    # the raw Bearer token value is treated as the clerk_user_id directly.
    clerk_secret_key: str = ""
    clerk_jwks_url: str = ""
    clerk_publishable_key: str = ""
    clerk_webhook_secret: str = ""  # Svix webhook signing secret

    # ── Internal service-to-service auth ─────────────────────────────────────
    # Services calling admin/internal endpoints include this in X-Service-Secret.
    internal_service_secret: str = _INSECURE_SECRET

    # ── RabbitMQ event bus ────────────────────────────────────────────────────
    rabbitmq_host: str = "localhost"
    rabbitmq_port: int = 5672
    rabbitmq_user: str = "guest"
    rabbitmq_password: str = "guest"
    rabbitmq_vhost: str = "/"

    @computed_field  # type: ignore[prop-decorator]
    @property
    def rabbitmq_url(self) -> str:
        return (
            f"amqp://{self.rabbitmq_user}:{self.rabbitmq_password}"
            f"@{self.rabbitmq_host}:{self.rabbitmq_port}{self.rabbitmq_vhost}"
        )

    # ── Production safety validator ───────────────────────────────────────────
    @model_validator(mode="after")
    def _enforce_production_secrets(self) -> "BaseServiceSettings":
        if self.environment == "production":
            if self.internal_service_secret == _INSECURE_SECRET:
                raise ValueError(
                    "INTERNAL_SERVICE_SECRET must be changed from the default in production."
                )
            if not self.clerk_jwks_url:
                raise ValueError("CLERK_JWKS_URL must be set in production.")
        return self

    def to_log_dict(self) -> dict[str, Any]:
        """Return a safe dict (no secrets) for startup logging."""
        return {
            "service": self.service_name,
            "env": self.environment,
            "debug": self.debug,
            "db": self.database_url.split("@")[-1] if "@" in self.database_url else "***",
            "redis": f"{self.redis_host}:{self.redis_port}/{self.redis_db}",
            "clerk_jwks_configured": bool(self.clerk_jwks_url),
            "rabbitmq": f"{self.rabbitmq_host}:{self.rabbitmq_port}",
        }
