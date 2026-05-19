"""AdminService — business logic for admin management."""

from __future__ import annotations

import logging
import uuid

from nls_shared.exceptions.base import ConflictError, NotFoundError

from app.infra.clerk_client import ClerkClient
from app.orm.admin import Admin
from app.repositories.admin_repository import AdminRepository
from app.repositories.user_repository import UserRepository
from app.schemas.admin import AdminCreate, AdminUpdate

logger = logging.getLogger(__name__)


class AdminNotFoundError(NotFoundError):
    default_detail = "Admin record not found."


class AdminAlreadyExistsError(ConflictError):
    default_detail = "This user already has an admin role."


class AdminService:
    def __init__(
        self,
        admin_repo: AdminRepository,
        user_repo: UserRepository,
        clerk_client: ClerkClient | None = None,
    ) -> None:
        self._admin_repo = admin_repo
        self._user_repo = user_repo
        self._clerk = clerk_client

    async def promote_to_admin(self, data: AdminCreate) -> Admin:
        """Promote a user to admin and sync publicMetadata to Clerk."""
        user = await self._user_repo.get_by_id(data.user_id)
        if not user:
            raise NotFoundError("Target user not found.")

        existing = await self._admin_repo.get_by_user_id(data.user_id)
        if existing:
            raise AdminAlreadyExistsError(
                f"User {data.user_id} is already an admin with role '{existing.role}'."
            )

        admin = await self._admin_repo.create(
            user_id=data.user_id,
            role=data.role,
            permissions=data.permissions,
            notes=data.notes,
        )

        # Sync to Clerk so the user's next JWT carries user_type=admin.
        # Without this, the user would get 403 on all admin routes despite the DB row.
        if self._clerk and user.clerk_id:
            try:
                await self._clerk.update_user_public_metadata(
                    user.clerk_id,
                    {"user_type": "admin", "admin_role": data.role},
                )
                logger.info(
                    "Clerk metadata synced for new admin: clerk_id=%s role=%s",
                    user.clerk_id, data.role,
                )
            except Exception as exc:
                logger.warning(
                    "DB admin row created but Clerk metadata sync failed for clerk_id=%s: %s. "
                    "User must have metadata updated manually before admin routes work.",
                    user.clerk_id, exc,
                )
        else:
            logger.warning(
                "Clerk client not configured — admin DB row created but publicMetadata not synced. "
                "Set CLERK_SECRET_KEY and re-promote the user, or update metadata manually in Clerk Dashboard."
            )

        logger.info("User promoted to admin: user_id=%s role=%s", data.user_id, data.role)
        return admin

    async def get_admin(self, admin_id: uuid.UUID) -> Admin:
        admin = await self._admin_repo.get_by_id(admin_id)
        if not admin:
            raise AdminNotFoundError()
        return admin

    async def update_admin(self, admin_id: uuid.UUID, data: AdminUpdate) -> Admin:
        admin = await self.get_admin(admin_id)
        patch = data.model_dump(exclude_unset=True)
        return await self._admin_repo.update(admin, **patch)

    async def remove_admin(self, admin_id: uuid.UUID) -> None:
        admin = await self.get_admin(admin_id)
        user = await self._user_repo.get_by_id(admin.user_id)
        await self._admin_repo.delete(admin)

        # Reset Clerk metadata so the user's next JWT loses admin access.
        if self._clerk and user and user.clerk_id:
            try:
                await self._clerk.update_user_public_metadata(
                    user.clerk_id, {"user_type": "user"}
                )
                logger.info(
                    "Clerk metadata reset to user after admin removal: clerk_id=%s",
                    user.clerk_id,
                )
            except Exception as exc:
                logger.warning(
                    "Admin DB row deleted but Clerk metadata reset failed for clerk_id=%s: %s",
                    user.clerk_id, exc,
                )

        logger.info("Admin role removed: admin_id=%s user_id=%s", admin_id, admin.user_id)

    async def list_admins(
        self, *, page: int = 1, size: int = 20
    ) -> tuple[list[Admin], int]:
        offset = (page - 1) * size
        admins = list(await self._admin_repo.list_admins(offset=offset, limit=size))
        total = await self._admin_repo.count_admins()
        return admins, total
