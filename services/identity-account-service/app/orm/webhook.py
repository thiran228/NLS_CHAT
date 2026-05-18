"""
Webhook and WebhookDelivery ORM models.

Webhook: a developer-registered endpoint that receives NLS domain events.
WebhookDelivery: delivery attempt log (success/failure, response code).
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, ForeignKey, Integer, String, text
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP, UUID
from sqlalchemy.orm import Mapped, mapped_column

from nls_shared.db.base import Base


class Webhook(Base):
    __tablename__ = "webhooks"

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

    # Target HTTPS URL.
    url: Mapped[str] = mapped_column(String(2048), nullable=False)

    # HMAC-SHA256 secret hash — used to sign outgoing payloads.
    secret_hash: Mapped[str] = mapped_column(String(64), nullable=False)

    # JSON array of event type strings the developer subscribes to,
    # e.g. ["case.matched", "provider.verified"].
    event_subscriptions: Mapped[list] = mapped_column(JSONB, nullable=False)

    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default="true"
    )

    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=text("now()")
    )


class WebhookDelivery(Base):
    __tablename__ = "webhook_deliveries"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    webhook_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("webhooks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # The NLS domain event type that triggered the delivery.
    event_type: Mapped[str] = mapped_column(String(128), nullable=False)

    # UUID of the entity that changed (e.g. case_id, provider_id).
    reference_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), nullable=True
    )

    # HTTP response status code from the developer's endpoint.
    http_status_code: Mapped[int | None] = mapped_column(Integer, nullable=True)

    success: Mapped[bool] = mapped_column(Boolean, nullable=False)

    # Number of delivery attempts (for retry tracking).
    attempt_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1, server_default="1"
    )

    delivered_at: Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True), nullable=True)
