"""Developer request/response schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from nls_shared.schemas.pagination import PaginatedResponse


class DeveloperRegister(BaseModel):
    """POST /v1/developers/register — self-upgrade from user to developer."""

    company_name: Optional[str] = Field(None, max_length=255)
    website_url: Optional[str] = Field(None, max_length=2048)


class DeveloperUpdate(BaseModel):
    """PATCH /v1/developers/me — partial update."""

    company_name: Optional[str] = Field(None, max_length=255)
    website_url: Optional[str] = Field(None, max_length=2048)


class DeveloperRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    company_name: Optional[str]
    website_url: Optional[str]
    account_status: str
    created_at: datetime


DeveloperListResponse = PaginatedResponse[DeveloperRead]
