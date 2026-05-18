"""
UserService — business logic for user profile operations.

Rules:
  - Never imports from app.routers.
  - All DB access goes through injected UserRepository.
  - Raises domain exceptions — never HTTP exceptions.
  - All public methods are async.
"""

from __future__ import annotations

import logging
import uuid

from nls_shared.exceptions.base import ConflictError, GoneError, NotFoundError

from app.orm.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserUpdate

logger = logging.getLogger(__name__)


# ── Domain exceptions ─────────────────────────────────────────────────────────


class UserNotFoundError(NotFoundError):
    default_detail = "User not found."


class UserSuspendedError(ConflictError):
    http_status = 403
    default_detail = "This account has been suspended."


class UserDeletedError(GoneError):
    default_detail = "This account has been permanently deleted."


# ── Service ───────────────────────────────────────────────────────────────────


class UserService:
    def __init__(self, repo: UserRepository) -> None:
        self._repo = repo

    # ── Profile reads ─────────────────────────────────────────────────────────

    async def get_user(self, user_id: uuid.UUID) -> User:
        user = await self._repo.get_by_id(user_id)
        if not user:
            raise UserNotFoundError()
        return user

    async def get_user_by_clerk_id(self, clerk_id: str) -> User:
        """
        Resolves a Clerk ID to the NLS user record.

        Raises:
            UserNotFoundError (404): clerk_id has no NLS profile.
            UserDeletedError (410): clerk_id belongs to a deleted account.
        """
        user = await self._repo.get_by_clerk_id(clerk_id)
        if not user:
            raise UserNotFoundError(
                "No NLS profile found for this Clerk identity. "
                "Ensure the Clerk webhook has been processed."
            )
        if user.account_status == "deleted":
            raise UserDeletedError()
        return user

    # ── Profile writes ────────────────────────────────────────────────────────

    async def update_user(self, user_id: uuid.UUID, data: UserUpdate) -> User:
        user = await self.get_user(user_id)
        self._assert_operable(user)
        return await self._repo.update(user, data)

    # ── Lifecycle ─────────────────────────────────────────────────────────────

    async def deactivate_user(self, user_id: uuid.UUID) -> User:
        """Soft-delete (account_status = 'deleted')."""
        user = await self.get_user(user_id)
        if user.account_status == "deleted":
            raise UserDeletedError("Account is already deleted.")
        logger.info("User deactivated: id=%s", user.id)
        return await self._repo.set_status(user, "deleted")

    async def suspend_user(self, user_id: uuid.UUID) -> User:
        """Admin action — suspend an active account."""
        user = await self.get_user(user_id)
        self._assert_operable(user)
        logger.info("User suspended: id=%s", user.id)
        return await self._repo.set_status(user, "suspended")

    async def reactivate_user(self, user_id: uuid.UUID) -> User:
        """Admin action — re-activate a suspended account."""
        user = await self.get_user(user_id)
        if user.account_status == "deleted":
            raise UserDeletedError("Cannot reactivate a deleted account.")
        logger.info("User reactivated: id=%s", user.id)
        return await self._repo.set_status(user, "active")

    # ── Paginated list ────────────────────────────────────────────────────────

    async def list_users(
        self, *, status: str | None = None, page: int = 1, size: int = 20
    ) -> tuple[list[User], int]:
        offset = (page - 1) * size
        users = list(await self._repo.list_users(status=status, offset=offset, limit=size))
        total = await self._repo.count_users(status=status)
        return users, total

    # ── Private helpers ───────────────────────────────────────────────────────

    @staticmethod
    def _assert_operable(user: User) -> None:
        if user.account_status == "deleted":
            raise UserDeletedError()
        if user.account_status == "suspended":
            raise UserSuspendedError()
