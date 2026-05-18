"""
Clerk JWT verification — networkless on the hot path.

Flow
────
1. Cold start: fetch JWKS from Clerk's JWKS URL (one HTTP call, ~50 ms).
2. Steady state: verify every JWT locally against the cached JWKS keys.
   No network call to Clerk per request → auth cost < 1 ms.
3. Hourly: background refresh of JWKS to survive Clerk key rotation.

Development bypass
──────────────────
If CLERK_JWKS_URL is not set, the raw Bearer token value is treated as
the clerk_user_id directly, with user_type defaulting to "user".
This lets you call any authenticated endpoint with:
    Authorization: Bearer <your-clerk-user-id>
in a local dev environment without standing up Clerk.

Clerk JWT v2 claims we care about
───────────────────────────────────
  sub                          → clerk_user_id
  publicMetadata.user_type     → user_type  ("admin"|"user"|"provider"|"developer")
  o.id                         → active_org_id
  o.rol                        → active_org_role  (e.g. "org:attorney")
  o.per                        → permissions      (space-separated or set)
"""

from __future__ import annotations

import logging
import os
import time
from typing import Any

import httpx
from jose import JWTError, jwt

from nls_shared.auth.context import AuthContext

logger = logging.getLogger(__name__)

_JWKS_TTL_SECONDS = 3600  # refresh hourly to survive Clerk key rotation
_jwks_cache: dict[str, Any] | None = None
_jwks_cache_expiry: float = 0.0


def _fetch_jwks(jwks_url: str) -> dict[str, Any]:
    """
    Fetches the Clerk JWKS document and caches it for _JWKS_TTL_SECONDS.
    Uses a synchronous httpx call — only happens once per hour at startup.
    """
    global _jwks_cache, _jwks_cache_expiry
    now = time.monotonic()
    if _jwks_cache is None or now >= _jwks_cache_expiry:
        logger.info("Fetching Clerk JWKS from %s", jwks_url)
        with httpx.Client(timeout=5.0) as client:
            resp = client.get(jwks_url)
            resp.raise_for_status()
        _jwks_cache = resp.json()
        _jwks_cache_expiry = now + _JWKS_TTL_SECONDS
        logger.info(
            "Clerk JWKS cached (next refresh in %ds, keys=%d)",
            _JWKS_TTL_SECONDS,
            len(_jwks_cache.get("keys", [])),
        )
    return _jwks_cache


def _parse_org_claims(payload: dict[str, Any]) -> tuple[str | None, str | None, set[str]]:
    """
    Extract Clerk v2 org claims from the 'o' claim.

    The 'o' claim shape (Clerk Core 3 / session token v2):
      { "id": "org_...", "rol": "org:attorney", "per": "org:cases:accept org:cases:view" }
    """
    o = payload.get("o") or {}
    active_org_id: str | None = o.get("id")
    active_org_role: str | None = o.get("rol")
    raw_per = o.get("per", "")
    permissions: set[str] = set(raw_per.split()) if raw_per else set()
    return active_org_id, active_org_role, permissions


def verify_clerk_token(token: str, jwks_url: str = "") -> AuthContext:
    """
    Validates a Clerk JWT and returns a populated AuthContext.

    Parameters
    ----------
    token     : raw Bearer token string (without "Bearer " prefix)
    jwks_url  : Clerk JWKS URL; if empty, dev bypass is activated

    Raises
    ------
    jose.JWTError on any validation failure — callers map this to HTTP 401.
    """
    # ── Dev bypass ──────────────────────────────────────────────────────────
    if not jwks_url:
        logger.debug("Clerk JWKS URL not configured — dev bypass active")
        return AuthContext(
            clerk_user_id=token,
            user_type="user",
            active_org_id=None,
            active_org_role=None,
            permissions=set(),
            raw_claims={},
        )

    # ── Production: verify against cached JWKS ───────────────────────────────
    jwks = _fetch_jwks(jwks_url)

    # Decode without audience check by default; services can pass audience if needed.
    payload: dict[str, Any] = jwt.decode(
        token,
        jwks,
        algorithms=["RS256"],
        options={"verify_aud": False},
    )

    clerk_user_id: str | None = payload.get("sub")
    if not clerk_user_id:
        raise JWTError("JWT is missing required 'sub' claim.")

    # user_type is stored in Clerk publicMetadata, which Clerk embeds in the JWT.
    public_meta: dict = payload.get("publicMetadata", {})
    user_type = public_meta.get("user_type", "user")
    if user_type not in ("admin", "user", "provider", "developer"):
        logger.warning("Unknown user_type '%s' in JWT; defaulting to 'user'", user_type)
        user_type = "user"

    active_org_id, active_org_role, permissions = _parse_org_claims(payload)

    return AuthContext(
        clerk_user_id=clerk_user_id,
        user_type=user_type,  # type: ignore[arg-type]
        active_org_id=active_org_id,
        active_org_role=active_org_role,
        permissions=permissions,
        raw_claims=payload,
    )
