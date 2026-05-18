"""
AuthContext — the decoded JWT payload exposed to every FastAPI route.

Built from the Clerk JWT claims (v2 session token format):
  - sub          → clerk_user_id
  - publicMetadata.user_type  → user_type
  - o.rol        → active_org_role   (compressed org role)
  - o.per        → permissions       (compressed permissions set)
  - o.id         → active_org_id

The internal_user_id is NOT in the JWT; it is resolved by the Identity
Service and cached in Redis.  Other services receive it via an internal
header (X-Internal-User-Id) injected by the API Gateway after a fast
Redis lookup, or they call the Identity Service GET /v1/users/me endpoint.
"""

from __future__ import annotations

import uuid
from typing import Literal

from pydantic import BaseModel, Field


class AuthContext(BaseModel):
    """
    Decoded Clerk JWT context — available in every authenticated FastAPI route
    via `Depends(get_auth)`.
    """

    # Clerk's stable user identifier (the JWT 'sub' claim).
    clerk_user_id: str = Field(..., description="Clerk user ID from JWT sub claim.")

    # Our internal UUID — resolved from the Identity Service / Redis cache.
    # None when the service does not have access to Identity Service (rare).
    internal_user_id: uuid.UUID | None = Field(
        None, description="NLS internal user UUID resolved from Identity Service."
    )

    # From Clerk publicMetadata.user_type embedded in the JWT.
    user_type: Literal["admin", "user", "provider", "developer"] = Field(
        ..., description="Top-level user type from Clerk publicMetadata."
    )

    # Active Clerk Organization (= NLS Firm).
    active_org_id: str | None = Field(
        None, description="Active Clerk Org ID (firm clerk_org_id)."
    )

    # e.g. "org:attorney", "org:firm_admin"
    active_org_role: str | None = Field(
        None, description="Active org-scoped role string."
    )

    # e.g. {"org:cases:accept", "org:cases:view"}
    permissions: set[str] = Field(
        default_factory=set, description="Set of Clerk permission strings from JWT."
    )

    # Raw claims — available for advanced edge cases; not used in hot paths.
    raw_claims: dict = Field(default_factory=dict, exclude=True)
