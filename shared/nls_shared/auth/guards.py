"""
FastAPI dependency factories for Clerk-based authentication and authorisation.

Usage
─────
    @router.get("/me")
    async def get_me(auth: AuthContext = Depends(get_auth)):
        return {"clerk_id": auth.clerk_user_id}

    @router.post("/admin-only")
    async def admin_action(auth: AuthContext = Depends(require_user_type("admin"))):
        ...

    @router.post("/cases/{id}/accept")
    async def accept_case(auth: AuthContext = Depends(require_permission("org:cases:accept"))):
        ...

    # Provider routes — combined user_type + org checks
    @router.get("/firms/{firm_id}/cases")
    async def list_firm_cases(auth: AuthContext = Depends(require_provider_in_firm())):
        # auth.active_org_id is the firm's clerk_org_id
        ...

    @router.patch("/firms/{firm_id}/settings")
    async def update_firm(auth: AuthContext = Depends(require_provider_with_org_role("org:firm_admin"))):
        ...

    @router.post("/cases/{id}/accept")
    async def accept(auth: AuthContext = Depends(require_provider_with_permission("org:cases:accept"))):
        ...
"""

from __future__ import annotations

import logging
import os

from fastapi import Depends, Header, HTTPException, Request, status
from jose import JWTError

from nls_shared.auth.clerk import verify_clerk_token
from nls_shared.auth.context import AuthContext
from nls_shared.exceptions.base import ForbiddenError, UnauthorizedError

logger = logging.getLogger(__name__)


# ── Core auth dependency ──────────────────────────────────────────────────────


async def get_auth(
    authorization: str = Header(..., alias="authorization"),
    request: Request = None,  # type: ignore[assignment]
) -> AuthContext:
    """
    Primary FastAPI dependency — decodes Clerk JWT from the Authorization header.

    Returns AuthContext on success.
    Raises UnauthorizedError (HTTP 401) on any failure.
    """
    if not authorization.lower().startswith("bearer "):
        raise UnauthorizedError("Authorization header must use the Bearer scheme.")

    token = authorization[7:].strip()
    if not token:
        raise UnauthorizedError("Bearer token is empty.")

    # Read CLERK_JWKS_URL from env at call time so tests can patch it easily.
    jwks_url = os.getenv("CLERK_JWKS_URL", "")

    try:
        ctx = verify_clerk_token(token, jwks_url=jwks_url)
    except JWTError as exc:
        raise UnauthorizedError(f"Token validation failed: {exc}") from exc

    return ctx


# ── Role / permission guards ─────────────────────────────────────────────────


def require_user_type(*allowed: str):
    """
    Dependency factory — raises 403 if the caller's user_type is not in *allowed*.

    Example::
        auth: AuthContext = Depends(require_user_type("admin"))
    """
    def _dep(auth: AuthContext = Depends(get_auth)) -> AuthContext:
        if auth.user_type not in allowed:
            raise ForbiddenError(
                f"Endpoint requires user_type in {allowed}; got '{auth.user_type}'."
            )
        return auth

    return _dep


def require_permission(perm: str):
    """
    Dependency factory — raises 403 if the caller lacks the given Clerk permission.

    Example::
        auth: AuthContext = Depends(require_permission("org:cases:accept"))
    """
    def _dep(auth: AuthContext = Depends(get_auth)) -> AuthContext:
        if perm not in auth.permissions:
            raise ForbiddenError(f"Missing required permission: '{perm}'.")
        return auth

    return _dep


# ── Provider + org combined guards ────────────────────────────────────────────
# These are the standard choice for provider-catalog-service routes because
# providers always operate in two contexts simultaneously: as a provider account
# (user_type) and as a firm member (org role / permission).


def require_provider_in_firm():
    """
    Requires user_type=provider AND an active org session (firm).

    Use for any route that reads firm-scoped data but does not require a
    specific role — e.g. listing the firm's cases or members.
    The caller's active_org_id is the firm's clerk_org_id.
    """
    def _dep(auth: AuthContext = Depends(get_auth)) -> AuthContext:
        if auth.user_type != "provider":
            raise ForbiddenError("Only providers can access this endpoint.")
        if not auth.active_org_id:
            raise ForbiddenError("An active firm session is required. Switch to your firm in the app.")
        return auth

    return _dep


def require_provider_with_org_role(org_role: str):
    """
    Requires user_type=provider AND active_org_role == org_role.

    Use for firm-management actions that only firm admins can perform —
    e.g. editing firm settings, adding/removing members.

    Example::
        auth: AuthContext = Depends(require_provider_with_org_role("org:firm_admin"))
    """
    def _dep(auth: AuthContext = Depends(get_auth)) -> AuthContext:
        if auth.user_type != "provider":
            raise ForbiddenError("Only providers can access this endpoint.")
        if not auth.active_org_id:
            raise ForbiddenError("An active firm session is required.")
        if auth.active_org_role != org_role:
            raise ForbiddenError(f"Requires org role '{org_role}'; got '{auth.active_org_role}'.")
        return auth

    return _dep


def require_provider_with_permission(perm: str):
    """
    Requires user_type=provider AND a specific Clerk org permission.

    Use for case-level actions where the permission is defined on the org role —
    e.g. accepting a referral, uploading documents, viewing billing.

    Example::
        auth: AuthContext = Depends(require_provider_with_permission("org:cases:accept"))
    """
    def _dep(auth: AuthContext = Depends(get_auth)) -> AuthContext:
        if auth.user_type != "provider":
            raise ForbiddenError("Only providers can access this endpoint.")
        if perm not in auth.permissions:
            raise ForbiddenError(f"Missing required permission: '{perm}'.")
        return auth

    return _dep


# ── Internal service-to-service auth ─────────────────────────────────────────


def require_internal_secret(
    x_service_secret: str = Header(..., alias="x-service-secret"),
) -> None:
    """
    Guards admin/internal endpoints.  The caller must pass the shared
    INTERNAL_SERVICE_SECRET value in X-Service-Secret header.

    Replace with mTLS in a hardened production environment.
    """
    expected = os.getenv("INTERNAL_SERVICE_SECRET", "change-me-in-production")
    if x_service_secret != expected:
        raise ForbiddenError("Invalid or missing service secret.")
