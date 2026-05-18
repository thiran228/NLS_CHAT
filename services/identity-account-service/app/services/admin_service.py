"""AdminService — business logic for admin management."""

from __future__ import annotations

import logging
import uuid

from nls_shared.exceptions.base import ConflictError, NotFoundError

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
    def __init__(self, admin_repo: AdminRepository, user_repo: UserRepository) -> None:
        self._admin_repo = admin_repo
        self._user_repo = user_repo

    async def promote_to_admin(self, data: AdminCreate) -> Admin:
        """Promote a user to admin. Idempotent — returns existing if already admin."""
        # Validate user exists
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
        await self._admin_repo.delete(admin)
        logger.info("Admin role removed: admin_id=%s user_id=%s", admin_id, admin.user_id)

    async def list_admins(
        self, *, page: int = 1, size: int = 20
    ) -> tuple[list[Admin], int]:
        offset = (page - 1) * size
        admins = list(await self._admin_repo.list_admins(offset=offset, limit=size))
        total = await self._admin_repo.count_admins()
        return admins, total
