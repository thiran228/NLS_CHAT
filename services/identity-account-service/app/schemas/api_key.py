"""API key request/response schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from nls_shared.schemas.pagination import PaginatedResponse


class ApiKeyCreate(BaseModel):
    """Create a new API key."""

    name: str = Field(..., min_length=1, max_length=255)
    scopes: list[str] = Field(default_factory=lambda: ["read"])
    rate_limit_per_day: int = Field(default=1000, ge=1, le=1_000_000)
    expires_at: Optional[datetime] = None


class ApiKeyRead(BaseModel):
    """Returned after list / detail. Raw key is NEVER returned here."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    developer_id: uuid.UUID
    name: str
    key_prefix: str          # first 8 chars — safe to display
    scopes: Optional[list[str]]
    rate_limit_per_day: int
    is_active: bool
    expires_at: Optional[datetime]
    created_at: datetime
    last_used_at: Optional[datetime]


class ApiKeyCreated(ApiKeyRead):
    """
    Returned only at creation time — includes the full raw key.
    Store it securely; it will not be shown again.
    """

    raw_key: str = Field(..., description="Full API key — shown only once at creation.")


ApiKeyListResponse = PaginatedResponse[ApiKeyRead]
