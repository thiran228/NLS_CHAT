"""Admin request/response schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from nls_shared.schemas.pagination import PaginatedResponse


class AdminCreate(BaseModel):
    """Promote a user to admin."""

    user_id: uuid.UUID
    role: str = Field(..., description="e.g. super_admin, content_admin, support_admin")
    permissions: Optional[list[str]] = None
    notes: Optional[str] = Field(None, max_length=1024)


class AdminUpdate(BaseModel):
    """Update admin role/permissions."""

    role: Optional[str] = None
    permissions: Optional[list[str]] = None
    notes: Optional[str] = Field(None, max_length=1024)


class AdminRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    role: str
    permissions: Optional[list[str]]
    notes: Optional[str]
    created_at: datetime


AdminListResponse = PaginatedResponse[AdminRead]
