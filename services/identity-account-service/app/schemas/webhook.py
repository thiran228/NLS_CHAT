"""Webhook and WebhookDelivery request/response schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from nls_shared.schemas.pagination import PaginatedResponse


class WebhookCreate(BaseModel):
    """Register a new webhook endpoint."""

    url: str = Field(..., max_length=2048, description="HTTPS target URL.")
    event_subscriptions: list[str] = Field(
        ...,
        min_length=1,
        description='List of event types, e.g. ["case.matched", "provider.verified"].',
    )


class WebhookUpdate(BaseModel):
    url: Optional[str] = Field(None, max_length=2048)
    event_subscriptions: Optional[list[str]] = None
    is_active: Optional[bool] = None


class WebhookRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    developer_id: uuid.UUID
    url: str
    event_subscriptions: list[str]
    is_active: bool
    created_at: datetime


class WebhookDeliveryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    webhook_id: uuid.UUID
    event_type: str
    reference_id: Optional[uuid.UUID]
    http_status_code: Optional[int]
    success: bool
    attempt_count: int
    delivered_at: Optional[datetime]


WebhookListResponse = PaginatedResponse[WebhookRead]
WebhookDeliveryListResponse = PaginatedResponse[WebhookDeliveryRead]
