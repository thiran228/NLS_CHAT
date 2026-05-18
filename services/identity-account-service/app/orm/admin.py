"""
Admin ORM model.

One row per user promoted to admin role. The FK to users.id is a hard
foreign key (same DB). The `permissions` JSONB column stores fine-grained
permission strings (e.g. ["ban_users", "manage_providers"]).
"""

import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, String, text
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from nls_shared.db.base import Base


class Admin(Base):
    __tablename__ = "admins"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # Hard FK — same database.
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # e.g. "super_admin", "content_admin", "support_admin", "compliance_admin"
    role: Mapped[str] = mapped_column(String(64), nullable=False)

    # Fine-grained permissions list, e.g. ["ban_users", "view_audit_logs"]
    permissions: Mapped[list | None] = mapped_column(JSONB, nullable=True)

    # Optional: extra metadata set by super_admins
    notes: Mapped[str | None] = mapped_column(String(1024), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
