"""
ApiKey ORM model.

Stores hashed API keys for developer access. The raw key is shown once
at creation; only the SHA-256 hash is persisted. The `key_prefix` (first 8
chars) is shown in listings so developers can identify keys without
exposing the secret.
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, ForeignKey, Integer, String, text
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nls_shared.db.base import Base


class ApiKey(Base):
    __tablename__ = "api_keys"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    developer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("developers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Human-readable label chosen by the developer (e.g. "production-key").
    name: Mapped[str] = mapped_column(String(255), nullable=False)

    # SHA-256 hash of the raw key (never store raw keys).
    key_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)

    # First 8 chars of the raw key (safe to display; no security value alone).
    key_prefix: Mapped[str] = mapped_column(String(16), nullable=False)

    # Permission scopes — JSON array e.g. ["read", "write"].
    scopes: Mapped[list | None] = mapped_column(JSONB, nullable=True)

    # Per-day rate limit for this key.
    rate_limit_per_day: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1000, server_default="1000"
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    # Optional: hard expiry date.
    expires_at: Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )

    # Last time this key was successfully used (updated asynchronously).
    last_used_at: Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True), nullable=True)
