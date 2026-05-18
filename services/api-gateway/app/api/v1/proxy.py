"""
API Gateway — reverse proxy router.

Routes requests to upstream microservices based on URL prefix.
Uses a persistent httpx connection pool for low latency.

Route-to-service mapping (aligned with 4-service macro model):
  identity-account-service (8001):
    /v1/users/*          → user profiles, self-service
    /v1/admins/*         → admin management
    /v1/developers/*     → developer profiles, API keys, webhooks
    /v1/webhooks/*       → Clerk webhook receiver (no auth strip)
  provider-service (8002):
    /v1/providers/*      → provider profiles & search
    /v1/verifications/*  → provider verification flows
  ai-agents-service (8005):
    /v1/agents/*         → AI agent sessions
    /v1/conversations/*  → conversation history
  firms-service (8009):
    /v1/firms/*          → law firm management
    /v1/industries/*     → industry taxonomy
"""
from __future__ import annotations

import logging
import re as _re
import time
from functools import lru_cache

from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import Response
import httpx

from nls_shared.exceptions.base import BadGatewayError
from nls_shared.logging.context import request_id_var
from ...config.settings import get_settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/v1")

# ── Header filter sets ─────────────────────────────────────────────────────────
# These are hop-by-hop headers that must not be forwarded.
_REQUEST_STRIP_HEADERS: frozenset[str] = frozenset(
    {"host", "accept-encoding", "content-encoding", "transfer-encoding"}
)
_RESPONSE_STRIP_HEADERS: frozenset[str] = frozenset(
    {"content-encoding", "transfer-encoding", "content-length", "connection"}
)
_UPSTREAM_REWRITE = _re.compile(r"https?://[^/]+")

# Routes that bypass auth forwarding (the service handles its own verification)
_WEBHOOK_PREFIXES: frozenset[str] = frozenset({"webhooks"})


@lru_cache(maxsize=1)
def _get_service_map() -> dict[str, str]:
    """
    Maps URL prefixes → upstream base URLs.
    Cached per process — settings are read once at cold start.
    """
    s = get_settings()
    return {
        # ── identity-account-service ──────────────────────────────────────────
        "users":      s.identity_service_url,
        "admins":     s.identity_service_url,
        "developers": s.identity_service_url,
        "webhooks":   s.identity_service_url,  # Clerk webhook receiver
        # ── provider-service ──────────────────────────────────────────────────
        "providers":     s.provider_service_url,
        "verifications": s.provider_service_url,
        # ── firms-service ─────────────────────────────────────────────────────
        "firms":      s.firms_service_url,
        "industries": s.firms_service_url,
        # ── ai-agents-service ─────────────────────────────────────────────────
        "agents":        s.agent_service_url,
        "conversations": s.agent_service_url,
    }


# ── Persistent HTTP connection pool ───────────────────────────────────────────
_http_client: httpx.AsyncClient | None = None


def _get_http_client() -> httpx.AsyncClient:
    """Lazy-initialise a persistent httpx client. Thread-safe for asyncio."""
    global _http_client
    if _http_client is None:
        _http_client = httpx.AsyncClient(
            timeout=30.0,
            limits=httpx.Limits(
                max_keepalive_connections=20,
                max_connections=100,
            ),
        )
    return _http_client


# ── Proxy route ────────────────────────────────────────────────────────────────


@router.api_route(
    "/{service_prefix}/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    summary="Reverse proxy to upstream microservices",
    include_in_schema=False,
)
async def proxy(
    service_prefix: str,
    path: str,
    request: Request,
) -> Response:
    """
    Forward requests to the correct upstream microservice.

    The gateway does NOT verify JWTs — it passes the Authorization header
    through intact so each service can verify it locally using the shared
    Clerk JWKS verification (nls_shared.auth.clerk.verify_clerk_token).

    Exception: /v1/webhooks/* routes forward the raw body unmutated so
    that the Svix HMAC signature check inside identity-account-service
    can verify it (any modification of the body will break the signature).
    """
    request_id = request_id_var.get("-")
    service_map = _get_service_map()
    base_url = service_map.get(service_prefix)

    if not base_url:
        logger.warning(
            "No upstream for prefix '/%s'  rid=%s", service_prefix, request_id
        )
        raise HTTPException(
            status_code=404,
            detail=f"No upstream service registered for prefix '/{service_prefix}'.",
        )

    # Reconstruct the upstream path preserving /v1/ prefix
    upstream_path = f"{service_prefix}/{path}".rstrip("/")
    url = f"{base_url}/v1/{upstream_path}"

    body = await request.body()

    # Forward all headers except hop-by-hop ones.
    headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() not in _REQUEST_STRIP_HEADERS
    }

    logger.debug(
        "Proxying %s %s → %s  body=%dB  rid=%s",
        request.method, request.url.path, url, len(body), request_id,
    )

    client = _get_http_client()
    start = time.perf_counter()

    try:
        upstream_response = await client.request(
            method=request.method,
            url=url,
            headers=headers,
            content=body,
            params=dict(request.query_params),
            follow_redirects=False,
        )
    except httpx.TimeoutException as exc:
        duration_ms = int((time.perf_counter() - start) * 1000)
        logger.error(
            "Upstream timeout %s %s → %s  %dms  rid=%s  exc=%s",
            request.method, request.url.path, url, duration_ms, request_id, exc,
        )
        raise BadGatewayError("Upstream service timed out. Please retry.") from exc
    except httpx.ConnectError as exc:
        duration_ms = int((time.perf_counter() - start) * 1000)
        logger.error(
            "Upstream unreachable %s %s → %s  %dms  rid=%s  exc=%s",
            request.method, request.url.path, url, duration_ms, request_id, exc,
        )
        raise BadGatewayError("Upstream service is unavailable.") from exc
    except httpx.HTTPError as exc:
        duration_ms = int((time.perf_counter() - start) * 1000)
        logger.error(
            "Upstream HTTP error %s %s → %s  %dms  rid=%s  exc=%s",
            request.method, request.url.path, url, duration_ms, request_id, exc,
        )
        raise BadGatewayError("Upstream service returned an unexpected error.") from exc

    duration_ms = int((time.perf_counter() - start) * 1000)
    status_code = upstream_response.status_code

    log_level = logging.ERROR if status_code >= 500 else (
        logging.WARNING if status_code >= 400 else logging.DEBUG
    )
    logger.log(
        log_level,
        "Upstream %s %s → %s  status=%d  %dms  rid=%s",
        request.method, request.url.path, url, status_code, duration_ms, request_id,
    )

    # Build response headers — strip hop-by-hop headers
    response_headers = {
        k: v
        for k, v in upstream_response.headers.items()
        if k.lower() not in _RESPONSE_STRIP_HEADERS
    }

    # Rewrite absolute Location headers so they point to the gateway origin
    if "location" in response_headers:
        response_headers["location"] = _UPSTREAM_REWRITE.sub(
            str(request.base_url).rstrip("/"),
            response_headers["location"],
        )

    return Response(
        content=upstream_response.content,
        status_code=status_code,
        headers=response_headers,
        media_type=upstream_response.headers.get("content-type"),
    )
