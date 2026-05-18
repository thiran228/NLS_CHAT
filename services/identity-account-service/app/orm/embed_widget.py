"""
EmbedWidget ORM model.

Allows developers to embed NLS chat or provider-search widgets in their
own applications. Linked to both a developer and (optionally) an API key.
The `provider_id` is a soft link to the Provider & Catalog Service.
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, ForeignKey, String, text
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nls_shared.db.base import Base


class EmbedWidget(Base):
    __tablename__ = "embed_widgets"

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

    # Soft link to Provider & Catalog Service — no DB FK.
    provider_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), nullable=True
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)

    # e.g. "chat", "provider_search", "intake_form"
    widget_type: Mapped[str | None] = mapped_column(String(64), nullable=True)

    # JSON config: colours, locale, allowed domains, feature flags, etc.
    config: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    # Nullable FK — ties the widget to a specific API key for rate limiting.
    api_key_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("api_keys.id", ondelete="SET NULL"),
        nullable=True,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )
