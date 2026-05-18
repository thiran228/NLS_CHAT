"""User request/response schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from nls_shared.schemas.pagination import PaginatedResponse


# ── Request schemas ───────────────────────────────────────────────────────────


class UserUpdate(BaseModel):
    """PATCH /v1/users/me — only provided fields are applied."""

    full_name: Optional[str] = Field(None, min_length=1, max_length=255)
    phone: Optional[str] = Field(None, max_length=30, pattern=r"^\+?[1-9]\d{6,29}$")
    avatar_url: Optional[str] = Field(None, max_length=2048)
    jurisdiction: Optional[str] = Field(None, max_length=64)
    preferred_industry_id: Optional[uuid.UUID] = None
    preferred_category_id: Optional[uuid.UUID] = None
    language: Optional[str] = Field(None, max_length=10)
    timezone: Optional[str] = Field(None, max_length=64)


class UserStatusUpdate(BaseModel):
    """Used by admin endpoints to change account lifecycle state."""

    action: str = Field(..., pattern="^(suspend|reactivate)$")


# ── Response schemas ──────────────────────────────────────────────────────────


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    clerk_id: str
    full_name: str
    first_name: Optional[str]
    last_name: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    avatar_url: Optional[str]
    jurisdiction: Optional[str]
    preferred_industry_id: Optional[uuid.UUID]
    preferred_category_id: Optional[uuid.UUID]
    language: Optional[str]
    timezone: Optional[str]
    account_status: str
    email_verified_at: Optional[datetime]
    created_at: datetime
    updated_at: Optional[datetime]


# Convenience alias for paginated list responses
UserListResponse = PaginatedResponse[UserRead]
