"""
DeveloperRepository — DB access for developers, api_keys, webhooks, embed_widgets.
"""

from __future__ import annotations

import hashlib
import secrets
import uuid
from datetime import datetime
from typing import Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.orm.api_key import ApiKey
from app.orm.developer import Developer
from app.orm.embed_widget import EmbedWidget
from app.orm.webhook import Webhook, WebhookDelivery
from app.schemas.api_key import ApiKeyCreate
from app.schemas.webhook import WebhookCreate


class DeveloperRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    # ── Developer ────────────────────────────────────────────────────────────

    async def get_by_id(self, dev_id: uuid.UUID) -> Developer | None:
        result = await self._db.execute(
            select(Developer).where(Developer.id == dev_id)
        )
        return result.scalar_one_or_none()

    async def get_by_user_id(self, user_id: uuid.UUID) -> Developer | None:
        result = await self._db.execute(
            select(Developer).where(Developer.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def create_developer(
        self, *, user_id: uuid.UUID, company_name: str | None, website_url: str | None
    ) -> Developer:
        dev = Developer(
            id=uuid.uuid4(),
            user_id=user_id,
            company_name=company_name,
            website_url=website_url,
        )
        self._db.add(dev)
        await self._db.flush()
        await self._db.refresh(dev)
        return dev

    async def update_developer(self, dev: Developer, **kwargs) -> Developer:
        for field, value in kwargs.items():
            if value is not None:
                setattr(dev, field, value)
        await self._db.flush()
        await self._db.refresh(dev)
        return dev

    # ── API Keys ─────────────────────────────────────────────────────────────

    async def list_api_keys(self, developer_id: uuid.UUID) -> Sequence[ApiKey]:
        result = await self._db.execute(
            select(ApiKey)
            .where(ApiKey.developer_id == developer_id)
            .order_by(ApiKey.created_at.desc())
        )
        return result.scalars().all()

    async def get_api_key_by_id(self, key_id: uuid.UUID) -> ApiKey | None:
        result = await self._db.execute(
            select(ApiKey).where(ApiKey.id == key_id)
        )
        return result.scalar_one_or_none()

    async def create_api_key(
        self, developer_id: uuid.UUID, data: ApiKeyCreate
    ) -> tuple[ApiKey, str]:
        """
        Creates an API key.

        Returns
        -------
        (ApiKey ORM instance, raw_key string)
        The raw_key is returned once and must be shown to the developer immediately.
        Only the SHA-256 hash is stored.
        """
        raw_key = f"nlsk_{secrets.token_urlsafe(32)}"
        key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
        key_prefix = raw_key[:8]

        api_key = ApiKey(
            id=uuid.uuid4(),
            developer_id=developer_id,
            name=data.name,
            key_hash=key_hash,
            key_prefix=key_prefix,
            scopes=data.scopes,
            rate_limit_per_day=data.rate_limit_per_day,
            expires_at=data.expires_at,
        )
        self._db.add(api_key)
        await self._db.flush()
        await self._db.refresh(api_key)
        return api_key, raw_key

    async def revoke_api_key(self, api_key: ApiKey) -> ApiKey:
        api_key.is_active = False
        await self._db.flush()
        await self._db.refresh(api_key)
        return api_key

    # ── Webhooks ─────────────────────────────────────────────────────────────

    async def list_webhooks(self, developer_id: uuid.UUID) -> Sequence[Webhook]:
        result = await self._db.execute(
            select(Webhook)
            .where(Webhook.developer_id == developer_id)
            .order_by(Webhook.created_at.desc())
        )
        return result.scalars().all()

    async def get_webhook_by_id(self, webhook_id: uuid.UUID) -> Webhook | None:
        result = await self._db.execute(
            select(Webhook).where(Webhook.id == webhook_id)
        )
        return result.scalar_one_or_none()

    async def create_webhook(
        self, developer_id: uuid.UUID, data: WebhookCreate
    ) -> tuple[Webhook, str]:
        """
        Creates a webhook with a generated HMAC secret.

        Returns
        -------
        (Webhook ORM instance, raw_secret)
        The raw_secret is shown to the developer once for their HMAC validation.
        """
        raw_secret = secrets.token_urlsafe(32)
        secret_hash = hashlib.sha256(raw_secret.encode()).hexdigest()

        webhook = Webhook(
            id=uuid.uuid4(),
            developer_id=developer_id,
            url=data.url,
            secret_hash=secret_hash,
            event_subscriptions=data.event_subscriptions,
        )
        self._db.add(webhook)
        await self._db.flush()
        await self._db.refresh(webhook)
        return webhook, raw_secret

    async def delete_webhook(self, webhook: Webhook) -> None:
        await self._db.delete(webhook)
        await self._db.flush()

    async def log_delivery(
        self,
        *,
        webhook_id: uuid.UUID,
        event_type: str,
        reference_id: uuid.UUID | None,
        http_status_code: int | None,
        success: bool,
    ) -> WebhookDelivery:
        delivery = WebhookDelivery(
            id=uuid.uuid4(),
            webhook_id=webhook_id,
            event_type=event_type,
            reference_id=reference_id,
            http_status_code=http_status_code,
            success=success,
            delivered_at=datetime.utcnow() if success else None,
        )
        self._db.add(delivery)
        await self._db.flush()
        return delivery
