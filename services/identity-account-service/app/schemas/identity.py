"""
Clerk webhook event schemas.

These Pydantic models parse the raw JSON payload sent by Clerk (via Svix).
We extract every field needed to populate all identity-service DB tables.

Clerk user.created / user.updated payload shape (Clerk Core 3, 2025+):
{
  "data": {
    "id": "user_2abc...",
    "first_name": "Jane",
    "last_name": "Doe",
    "email_addresses": [
      {"id": "idn_...", "email_address": "jane@example.com",
       "verification": {"status": "verified", "strategy": "..."},
       "linked_to": [...]}
    ],
    "phone_numbers": [
      {"id": "iph_...", "phone_number": "+15555551234",
       "reserved_for_second_factor": false,
       "verification": {"status": "verified", "strategy": "..."}}
    ],
    "primary_email_address_id": "idn_...",
    "primary_phone_number_id": "iph_...",
    "username": null,
    "image_url": "https://img.clerk.com/...",
    "has_image": true,
    "external_id": null,
    "public_metadata": {
      "user_type": "user",
      "preferred_industry_id": null,
      "preferred_category_id": null,
      "jurisdiction": null,
      "language": "en",
      "timezone": "America/New_York",
      "company_name": null,   # for developers
      "website_url": null,    # for developers
      "admin_role": null      # for admins
    },
    "private_metadata": {
      "ban_reason": null,
      "ban_date": null,
      "internal_user_id": null  # set by us after first webhook
    },
    "unsafe_metadata": {},
    "created_at": 1716000000000,  # Unix ms
    "updated_at": 1716000000000
  },
  "object": "event",
  "type": "user.created",
  "timestamp": 1716000000000
}
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


# ── Sub-models for nested Clerk structures ────────────────────────────────────


class ClerkEmailAddress(BaseModel):
    id: str
    email_address: str
    verification: dict[str, Any] | None = None


class ClerkPhoneNumber(BaseModel):
    id: str
    phone_number: str
    verification: dict[str, Any] | None = None


class ClerkPublicMetadata(BaseModel):
    """
    Fields we expect in Clerk publicMetadata.
    Extra fields are ignored (model_config extra='ignore').
    """

    user_type: str = "user"           # "admin" | "user" | "provider" | "developer"
    preferred_industry_id: str | None = None
    preferred_category_id: str | None = None
    jurisdiction: str | None = None
    language: str | None = None
    timezone: str | None = None

    # Developer-specific
    company_name: str | None = None
    website_url: str | None = None

    # Admin-specific
    admin_role: str | None = None       # "super_admin", "content_admin", etc.
    admin_permissions: list[str] | None = None

    model_config = {"extra": "ignore"}


class ClerkPrivateMetadata(BaseModel):
    ban_reason: str | None = None
    ban_date: str | None = None
    internal_user_id: str | None = None

    model_config = {"extra": "ignore"}


# ── Main webhook data payload ─────────────────────────────────────────────────


class ClerkUserData(BaseModel):
    """
    The `data` object inside a Clerk user.* webhook event.
    Extracts every column needed to populate:
      - identities
      - users
      - admins (if user_type=admin)
      - developers (if user_type=developer)
    """

    id: str  # Clerk user ID  e.g. "user_2abc..."

    first_name: str | None = None
    last_name: str | None = None
    username: str | None = None
    image_url: str | None = None
    has_image: bool = False

    email_addresses: list[ClerkEmailAddress] = Field(default_factory=list)
    phone_numbers: list[ClerkPhoneNumber] = Field(default_factory=list)

    primary_email_address_id: str | None = None
    primary_phone_number_id: str | None = None

    public_metadata: ClerkPublicMetadata = Field(default_factory=ClerkPublicMetadata)
    private_metadata: ClerkPrivateMetadata = Field(default_factory=ClerkPrivateMetadata)
    unsafe_metadata: dict[str, Any] = Field(default_factory=dict)

    # Clerk timestamps in Unix milliseconds
    created_at: int | None = None
    updated_at: int | None = None

    model_config = {"extra": "ignore"}

    # ── Computed helpers ──────────────────────────────────────────────────────

    @property
    def primary_email(self) -> str | None:
        """Return the primary email address string or the first available one."""
        if self.primary_email_address_id:
            for ea in self.email_addresses:
                if ea.id == self.primary_email_address_id:
                    return ea.email_address
        return self.email_addresses[0].email_address if self.email_addresses else None

    @property
    def primary_phone(self) -> str | None:
        """Return the primary phone number string or the first available one."""
        if self.primary_phone_number_id:
            for pn in self.phone_numbers:
                if pn.id == self.primary_phone_number_id:
                    return pn.phone_number
        return self.phone_numbers[0].phone_number if self.phone_numbers else None

    @property
    def full_name(self) -> str:
        parts = [p for p in [self.first_name, self.last_name] if p]
        return " ".join(parts) if parts else (self.username or "Unknown")

    @property
    def user_type(self) -> str:
        return self.public_metadata.user_type

    @property
    def email_verified_at(self) -> datetime | None:
        """Return verification timestamp for the primary email, if verified."""
        for ea in self.email_addresses:
            if ea.id == self.primary_email_address_id:
                v = ea.verification or {}
                if v.get("status") == "verified" and self.created_at:
                    from datetime import timezone as tz
                    return datetime.fromtimestamp(self.created_at / 1000, tz=tz.utc)
        return None


# ── Webhook envelope ──────────────────────────────────────────────────────────


class ClerkWebhookEvent(BaseModel):
    """Top-level Clerk webhook payload envelope."""

    type: str                     # e.g. "user.created"
    data: dict[str, Any]          # raw data dict — parsed per event type
    object: str = "event"
    timestamp: int | None = None  # Unix ms

    model_config = {"extra": "ignore"}
