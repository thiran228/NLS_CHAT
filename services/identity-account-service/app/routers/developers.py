"""
Developer API endpoints — v1.

Route layout
────────────
  ── Developer profile (developer type only) ──
  GET    /v1/developers/me                         Get own developer profile
  PATCH  /v1/developers/me                         Update own developer profile

  ── API Keys ──
  GET    /v1/developers/me/api-keys                List own API keys
  POST   /v1/developers/me/api-keys                Create a new API key (returns raw key once)
  DELETE /v1/developers/me/api-keys/{key_id}       Revoke an API key

  ── Webhooks ──
  GET    /v1/developers/me/webhooks                List own webhooks
  POST   /v1/developers/me/webhooks                Register a new webhook (returns raw secret once)
  DELETE /v1/developers/me/webhooks/{webhook_id}   Remove a webhook
"""

import uuid
import logging

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse

from nls_shared.auth.context import AuthContext
from nls_shared.auth.guards import get_auth, require_user_type

from app.deps import get_developer_service, get_user_service
from app.schemas.api_key import ApiKeyCreate, ApiKeyCreated, ApiKeyListResponse, ApiKeyRead
from app.schemas.developer import DeveloperRead, DeveloperRegister, DeveloperUpdate
from app.schemas.webhook import WebhookCreate, WebhookListResponse, WebhookRead
from app.services.developer_service import DeveloperService
from app.services.user_service import UserService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/developers", tags=["developers"])

_require_developer = require_user_type("developer")


# ── Self-registration ─────────────────────────────────────────────────────────


@router.post(
    "/register",
    response_model=DeveloperRead,
    status_code=status.HTTP_201_CREATED,
    summary="Register as a developer — upgrades current user account",
)
async def register_as_developer(
    payload: DeveloperRegister,
    auth: AuthContext = Depends(get_auth),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> DeveloperRead:
    dev = await dev_service.register_developer(auth.clerk_user_id, payload)
    return DeveloperRead.model_validate(dev)


# ── Developer profile ─────────────────────────────────────────────────────────


@router.get(
    "/me",
    response_model=DeveloperRead,
    summary="Get own developer profile",
)
async def get_my_developer_profile(
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> DeveloperRead:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    return DeveloperRead.model_validate(dev)


@router.patch(
    "/me",
    response_model=DeveloperRead,
    summary="Update own developer profile",
)
async def update_my_developer_profile(
    payload: DeveloperUpdate,
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> DeveloperRead:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    updated = await dev_service.update_developer(dev.id, payload)
    return DeveloperRead.model_validate(updated)


# ── API Keys ─────────────────────────────────────────────────────────────────


@router.get(
    "/me/api-keys",
    response_model=ApiKeyListResponse,
    summary="List own API keys",
)
async def list_api_keys(
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> ApiKeyListResponse:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    keys = await dev_service.list_api_keys(dev.id)
    return ApiKeyListResponse(
        items=[ApiKeyRead.model_validate(k) for k in keys],
        total=len(keys),
        page=1,
        size=len(keys),
        pages=1,
    )


@router.post(
    "/me/api-keys",
    response_model=ApiKeyCreated,
    status_code=status.HTTP_201_CREATED,
    summary="Create API key — raw key returned once",
)
async def create_api_key(
    payload: ApiKeyCreate,
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> ApiKeyCreated:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    api_key, raw_key = await dev_service.create_api_key(dev.id, payload)
    response = ApiKeyCreated.model_validate(api_key)
    response.raw_key = raw_key
    return response


@router.delete(
    "/me/api-keys/{key_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Revoke an API key",
)
async def revoke_api_key(
    key_id: uuid.UUID,
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> None:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    await dev_service.revoke_api_key(dev.id, key_id)


# ── Webhooks ─────────────────────────────────────────────────────────────────


@router.get(
    "/me/webhooks",
    response_model=WebhookListResponse,
    summary="List own webhooks",
)
async def list_webhooks(
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> WebhookListResponse:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    webhooks = await dev_service.list_webhooks(dev.id)
    return WebhookListResponse(
        items=[WebhookRead.model_validate(w) for w in webhooks],
        total=len(webhooks),
        page=1,
        size=len(webhooks),
        pages=1,
    )


@router.post(
    "/me/webhooks",
    response_model=WebhookRead,
    status_code=status.HTTP_201_CREATED,
    summary="Register webhook — signing secret returned in X-Webhook-Secret header",
)
async def create_webhook(
    payload: WebhookCreate,
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> WebhookRead:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    webhook, raw_secret = await dev_service.create_webhook(dev.id, payload)
    data = WebhookRead.model_validate(webhook).model_dump(mode="json")
    # Raw secret is passed as a one-time header — never stored again.
    return JSONResponse(
        content=data,
        status_code=status.HTTP_201_CREATED,
        headers={"X-Webhook-Secret": raw_secret},
    )


@router.delete(
    "/me/webhooks/{webhook_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove a webhook",
)
async def delete_webhook(
    webhook_id: uuid.UUID,
    auth: AuthContext = Depends(_require_developer),
    user_service: UserService = Depends(get_user_service),
    dev_service: DeveloperService = Depends(get_developer_service),
) -> None:
    user = await user_service.get_user_by_clerk_id(auth.clerk_user_id)
    dev = await dev_service.get_developer_by_user_id(user.id)
    await dev_service.delete_webhook(dev.id, webhook_id)
