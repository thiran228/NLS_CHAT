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
