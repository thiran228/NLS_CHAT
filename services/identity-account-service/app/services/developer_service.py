"""DeveloperService — business logic for developer profiles, API keys, webhooks."""

from __future__ import annotations

import logging
import uuid

from nls_shared.exceptions.base import ForbiddenError, NotFoundError

from app.orm.api_key import ApiKey
from app.orm.developer import Developer
from app.orm.webhook import Webhook
from app.repositories.developer_repository import DeveloperRepository
from app.schemas.api_key import ApiKeyCreate, ApiKeyCreated, ApiKeyRead
from app.schemas.developer import DeveloperRead, DeveloperUpdate
from app.schemas.webhook import WebhookCreate, WebhookRead

logger = logging.getLogger(__name__)


class DeveloperNotFoundError(NotFoundError):
    default_detail = "Developer profile not found."


class DeveloperService:
    def __init__(self, repo: DeveloperRepository) -> None:
        self._repo = repo

    # ── Developer profile ─────────────────────────────────────────────────────

    async def get_developer_by_user_id(self, user_id: uuid.UUID) -> Developer:
        dev = await self._repo.get_by_user_id(user_id)
        if not dev:
            raise DeveloperNotFoundError()
        return dev

    async def update_developer(
        self, developer_id: uuid.UUID, data: DeveloperUpdate
    ) -> Developer:
        dev = await self._repo.get_by_id(developer_id)
        if not dev:
            raise DeveloperNotFoundError()
        patch = data.model_dump(exclude_unset=True)
        return await self._repo.update_developer(dev, **patch)

    # ── API keys ──────────────────────────────────────────────────────────────

    async def list_api_keys(self, developer_id: uuid.UUID) -> list[ApiKey]:
        return list(await self._repo.list_api_keys(developer_id))

    async def create_api_key(
        self, developer_id: uuid.UUID, data: ApiKeyCreate
    ) -> tuple[ApiKey, str]:
        """Returns (ApiKey, raw_key). raw_key must be shown to user exactly once."""
        api_key, raw_key = await self._repo.create_api_key(developer_id, data)
        logger.info("API key created: id=%s developer_id=%s", api_key.id, developer_id)
        return api_key, raw_key

    async def revoke_api_key(
        self, developer_id: uuid.UUID, key_id: uuid.UUID
    ) -> ApiKey:
        api_key = await self._repo.get_api_key_by_id(key_id)
        if not api_key or api_key.developer_id != developer_id:
            raise NotFoundError("API key not found or does not belong to this developer.")
        return await self._repo.revoke_api_key(api_key)

    # ── Webhooks ──────────────────────────────────────────────────────────────

    async def list_webhooks(self, developer_id: uuid.UUID) -> list[Webhook]:
        return list(await self._repo.list_webhooks(developer_id))

    async def create_webhook(
        self, developer_id: uuid.UUID, data: WebhookCreate
    ) -> tuple[Webhook, str]:
        """Returns (Webhook, raw_secret). raw_secret must be shown to user once."""
        webhook, raw_secret = await self._repo.create_webhook(developer_id, data)
        logger.info("Webhook registered: id=%s url=%s", webhook.id, webhook.url)
        return webhook, raw_secret

    async def delete_webhook(
        self, developer_id: uuid.UUID, webhook_id: uuid.UUID
    ) -> None:
        webhook = await self._repo.get_webhook_by_id(webhook_id)
        if not webhook or webhook.developer_id != developer_id:
            raise NotFoundError("Webhook not found or does not belong to this developer.")
        await self._repo.delete_webhook(webhook)
        logger.info("Webhook deleted: id=%s", webhook_id)
