"""
Domain enumerations for identity-account-service.

These enums encode the closed value-sets that appear as string columns in
the DB. Using Python enums (vs raw strings) ensures consistency across the
ORM, schemas, and business logic layers without coupling them directly.
"""

from enum import StrEnum


class UserType(StrEnum):
    """Clerk publicMetadata.user_type — top-level role in the system."""

    ADMIN = "admin"
    USER = "user"
    PROVIDER = "provider"
    DEVELOPER = "developer"


class AccountStatus(StrEnum):
    """Lifecycle state for users, developers, and API keys."""

    ACTIVE = "active"
    SUSPENDED = "suspended"
    DELETED = "deleted"


class AdminRole(StrEnum):
    """Granular admin roles within the NLS platform."""

    SUPER_ADMIN = "super_admin"
    CONTENT_ADMIN = "content_admin"
    SUPPORT_ADMIN = "support_admin"
    COMPLIANCE_ADMIN = "compliance_admin"


class WebhookEventType(StrEnum):
    """Clerk webhook event types handled by this service."""

    USER_CREATED = "user.created"
    USER_UPDATED = "user.updated"
    USER_DELETED = "user.deleted"
    SESSION_CREATED = "session.created"
    SESSION_ENDED = "session.ended"
    ORG_CREATED = "organization.created"
    ORG_UPDATED = "organization.updated"
    ORG_DELETED = "organization.deleted"
    ORG_MEMBERSHIP_CREATED = "organizationMembership.created"
    ORG_MEMBERSHIP_UPDATED = "organizationMembership.updated"
    ORG_MEMBERSHIP_DELETED = "organizationMembership.deleted"


class ApiKeyScope(StrEnum):
    """Permissions scopes available for developer API keys."""

    READ = "read"
    WRITE = "write"
    WEBHOOK = "webhook"
    ADMIN = "admin"
