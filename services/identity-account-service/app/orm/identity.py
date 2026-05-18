"""
Identity ORM model — thin Clerk projection.

The `identities` table is the source-of-truth mapping between Clerk's
external user IDs and our internal UUIDs. Every `user.created` Clerk
webhook creates one row here, regardless of user_type.

The `roles` JSONB column stores the Clerk publicMetadata.user_type as a
JSON array so it can hold multiple roles in the future (e.g., ["admin", "developer"]).
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, Index, String, text
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nls_shared.db.base import Base


class Identity(Base):
    __tablename__ = "identities"

    __table_args__ = (
        Index("ix_identities_clerk_id", "clerk_id", unique=True),
        Index("ix_identities_email", "email", unique=True),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # Clerk's stable external user identifier (e.g. "user_2abc...").
    clerk_id: Mapped[str] = mapped_column(String(255), nullable=False)

    # Primary email from Clerk (the first verified email address).
    email: Mapped[str] = mapped_column(String(320), nullable=False)

    # JSON array of role strings, e.g. ["user"] or ["admin", "developer"].
    # Populated from Clerk publicMetadata.user_type on webhook.
    roles: Mapped[list] = mapped_column(
        JSONB,
        nullable=False,
        default=list,
        server_default='["user"]',
    )

    # False when the user is soft-deleted (user.deleted webhook).
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
