"""
IdentityService — Clerk webhook event processing.

This is the heart of the identity-account-service. It handles the full
Clerk lifecycle:
  - user.created → upsert identities + create typed profile row(s)
  - user.updated → sync all changed fields across tables
  - user.deleted → soft-delete identity + mark account as deleted

After each successful DB write it publishes a domain event to RabbitMQ
so other bounded contexts (Core Engine, Provider Service) can react
without polling (e.g. provider.created, user.deleted).

Architecture: gemini-architecture.md §5.1
  "The Identity Service cryptographically verifies the Svix signature on
   all incoming Clerk webhooks to ensure the payload was not spoofed."
"""

from __future__ import annotations

import logging
import uuid
from typing import Any

from nls_shared.messaging.rabbitmq import RabbitMQPublisher

from app.orm.user import User
from app.repositories.admin_repository import AdminRepository
from app.repositories.developer_repository import DeveloperRepository
from app.repositories.identity_repository import IdentityRepository
from app.repositories.user_repository import UserRepository
from app.schemas.identity import ClerkUserData

logger = logging.getLogger(__name__)


class IdentityService:
    """
    Orchestrates Clerk webhook events and cross-table consistency.

    Never accesses the DB directly — delegates all SQL to repositories.
    Publishes domain events after each successful write.
    """

    def __init__(
        self,
        identity_repo: IdentityRepository,
        user_repo: UserRepository,
        admin_repo: AdminRepository,
        developer_repo: DeveloperRepository,
        publisher: RabbitMQPublisher | None = None,
    ) -> None:
        self._identity_repo = identity_repo
        self._user_repo = user_repo
        self._admin_repo = admin_repo
        self._developer_repo = developer_repo
        self._publisher = publisher

    # ── user.created ────────────────────────────────────────────────────────

    async def handle_user_created(self, data: dict[str, Any]) -> None:
        """
        Processes a Clerk `user.created` event.

        Creates rows in:
          1. identities (always)
          2. users (always — all types need a profile)
          3. admins (if user_type == "admin")
          4. developers (if user_type == "developer")
        """
        user_data = ClerkUserData(**data)
        clerk_id = user_data.id
        logger.info("handle_user_created: clerk_id=%s type=%s", clerk_id, user_data.user_type)

        # 1. Upsert identity (idempotent — handles duplicate webhooks)
        identity = await self._identity_repo.upsert(
            clerk_id=clerk_id,
            email=user_data.primary_email or "",
            roles=[user_data.user_type],
        )

        # 2. Create / get user profile
        existing_user = await self._user_repo.get_by_clerk_id(clerk_id)
        if not existing_user:
            preferred_industry_id = None
            preferred_category_id = None
            pub_meta = user_data.public_metadata
            if pub_meta.preferred_industry_id:
                try:
                    preferred_industry_id = uuid.UUID(pub_meta.preferred_industry_id)
                except ValueError:
                    pass
            if pub_meta.preferred_category_id:
                try:
                    preferred_category_id = uuid.UUID(pub_meta.preferred_category_id)
                except ValueError:
                    pass

            user = await self._user_repo.create(
                clerk_id=clerk_id,
                full_name=user_data.full_name,
                first_name=user_data.first_name,
                last_name=user_data.last_name,
                email=user_data.primary_email,
                phone=user_data.primary_phone,
                avatar_url=user_data.image_url,
                jurisdiction=pub_meta.jurisdiction,
                preferred_industry_id=preferred_industry_id,
                preferred_category_id=preferred_category_id,
                language=pub_meta.language,
                timezone=pub_meta.timezone,
                email_verified_at=user_data.email_verified_at,
            )
            logger.info("User profile created: id=%s clerk_id=%s", user.id, clerk_id)
        else:
            user = existing_user

        # 3. Type-specific profile rows
        user_type = user_data.user_type
        pub_meta = user_data.public_metadata

        if user_type == "admin":
            existing_admin = await self._admin_repo.get_by_user_id(user.id)
            if not existing_admin:
                await self._admin_repo.create(
                    user_id=user.id,
                    role=pub_meta.admin_role or "support_admin",
                    permissions=pub_meta.admin_permissions,
                )
                logger.info("Admin profile created for user_id=%s", user.id)

        elif user_type == "developer":
            existing_dev = await self._developer_repo.get_by_user_id(user.id)
            if not existing_dev:
                await self._developer_repo.create_developer(
                    user_id=user.id,
                    company_name=pub_meta.company_name,
                    website_url=pub_meta.website_url,
                )
                logger.info("Developer profile created for user_id=%s", user.id)

        # 4. Publish domain event
        await self._publish(
            f"identity.{user_type}.created",
            {
                "clerk_id": clerk_id,
                "internal_user_id": str(user.id),
                "email": user.email,
                "user_type": user_type,
            },
        )

    # ── user.updated ─────────────────────────────────────────────────────────

    async def handle_user_updated(self, data: dict[str, Any]) -> None:
        """
        Processes a Clerk `user.updated` event.

        Syncs all mutable fields across identities + users.
        Does NOT re-create admin/developer rows (that requires explicit promotion).
        """
        user_data = ClerkUserData(**data)
        clerk_id = user_data.id
        logger.info("handle_user_updated: clerk_id=%s", clerk_id)

        # 1. Sync identity row
        await self._identity_repo.upsert(
            clerk_id=clerk_id,
            email=user_data.primary_email or "",
            roles=[user_data.user_type],
        )

        # 2. Sync user profile
        user = await self._user_repo.get_by_clerk_id(clerk_id)
        if user:
            pub_meta = user_data.public_metadata
            await self._user_repo.sync_from_clerk(
                user,
                full_name=user_data.full_name,
                first_name=user_data.first_name,
                last_name=user_data.last_name,
                email=user_data.primary_email,
                phone=user_data.primary_phone,
                avatar_url=user_data.image_url,
                jurisdiction=pub_meta.jurisdiction,
                language=pub_meta.language,
                timezone=pub_meta.timezone,
                email_verified_at=user_data.email_verified_at,
            )
            logger.info("User profile synced: clerk_id=%s", clerk_id)

            await self._publish(
                f"identity.{user_data.user_type}.updated",
                {
                    "clerk_id": clerk_id,
                    "internal_user_id": str(user.id),
                    "user_type": user_data.user_type,
                },
            )

    # ── user.deleted ─────────────────────────────────────────────────────────

    async def handle_user_deleted(self, data: dict[str, Any]) -> None:
        """
        Processes a Clerk `user.deleted` event.

        Soft-deletes identity + marks user account as deleted.
        Hard data is retained for audit/GDPR erasure workflows.
        """
        clerk_id = data.get("id") or data.get("clerk_id")
        if not clerk_id:
            logger.warning("handle_user_deleted: missing clerk_id in payload")
            return

        logger.info("handle_user_deleted: clerk_id=%s", clerk_id)

        await self._identity_repo.soft_delete(clerk_id)

        user = await self._user_repo.get_by_clerk_id(clerk_id)
        if user:
            await self._user_repo.set_status(user, "deleted")
            logger.info("User soft-deleted: clerk_id=%s internal_id=%s", clerk_id, user.id)
            await self._publish(
                "identity.user.deleted",
                {"clerk_id": clerk_id, "internal_user_id": str(user.id)},
            )

    # ── Private helpers ───────────────────────────────────────────────────────

    async def _publish(self, routing_key: str, payload: dict) -> None:
        if self._publisher is None:
            return
        try:
            await self._publisher.publish(routing_key, payload)
        except Exception:
            logger.exception("Failed to publish event [%s] — continuing", routing_key)
