"""
User ORM model — NLS domain profile.

The `users` table stores the rich domain profile for end-users (user_type="user").
Provider and admin users also have a row here because every Clerk identity
that maps to any type needs a profile record.

Soft link columns (preferred_industry_id, preferred_category_id) reference
tables owned by the Provider & Catalog Service; they are UUIDs without DB
foreign keys (cross-service boundary).
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Index, String, text
from sqlalchemy.dialects.postgresql import TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nls_shared.db.base import Base


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        Index("ix_users_clerk_id", "clerk_id", unique=True),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # Clerk user identifier — 1:1 with identities.clerk_id.
    clerk_id: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False
    )

    # ── Profile fields extracted from Clerk webhook payload ──────────────────
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)

    # From Clerk user.first_name + user.last_name (stored separately for sorting).
    first_name: Mapped[str | None] = mapped_column(String(128), nullable=True)
    last_name: Mapped[str | None] = mapped_column(String(128), nullable=True)

    # Primary email (denormalised from identity for fast reads).
    email: Mapped[str | None] = mapped_column(String(320), nullable=True)

    # From Clerk user.phone_numbers[0].phone_number
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)

    # From Clerk user.image_url (profile picture)
    avatar_url: Mapped[str | None] = mapped_column(String(2048), nullable=True)

    # From Clerk publicMetadata (if set at sign-up or via admin)
    jurisdiction: Mapped[str | None] = mapped_column(String(64), nullable=True)

    # Soft links to Provider & Catalog Service tables.
    preferred_industry_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), nullable=True
    )
    preferred_category_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), nullable=True
    )

    # From Clerk publicMetadata or user profile
    language: Mapped[str | None] = mapped_column(String(10), nullable=True)
    timezone: Mapped[str | None] = mapped_column(String(64), nullable=True)

    # Lifecycle: active | suspended | deleted
    account_status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="active",
        server_default="active",
    )

    # Clerk timestamps (mirrored from webhook payload).
    email_verified_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
    updated_at: Mapped[datetime | None] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True, onupdate=lambda: datetime.now(timezone.utc)
    )
