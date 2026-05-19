"""
FastAPI dependency factories for identity-account-service.

Provides:
  - get_db           : request-scoped AsyncSession (ONE per request via cache)
  - get_identity_repo / get_user_repo / get_admin_repo / get_developer_repo
  - get_identity_service / get_user_service / get_admin_service / get_developer_service
  - get_clerk_client

Critical: All repository dependencies share the SAME AsyncSession per request.
FastAPI's Depends() caches the result of a dependency within a single request
when the dependency function is the same object. Because all repo dependencies
call `get_db`, and `get_db` is a single generator function, FastAPI returns
the same session to all repos in one request.

This ensures:
  - Repositories participate in the same DB transaction.
  - Only one connection is checked out from the pool per request.
  - Rollback on any exception covers all repo writes atomically.
"""

from __future__ import annotations

from typing import AsyncGenerator

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.infra.clerk_client import ClerkClient
from app.infra.db import async_session_factory
from app.repositories.admin_repository import AdminRepository
from app.repositories.developer_repository import DeveloperRepository
from app.repositories.identity_repository import IdentityRepository
from app.repositories.user_repository import UserRepository
from app.services.admin_service import AdminService
from app.services.developer_service import DeveloperService
from app.services.identity_service import IdentityService
from app.services.user_service import UserService


# ── Database session ─────────────────────────────────────────────────────────
# FastAPI caches generator dependencies within a single request, so all
# repos that Depend(get_db) will receive the same session object.


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Yields a request-scoped async DB session wrapped in a transaction.

    Commit happens automatically when the context exits cleanly.
    On exception the transaction is rolled back by SQLAlchemy.
    """
    async with async_session_factory() as session:
        async with session.begin():
            yield session


# ── Repositories ─────────────────────────────────────────────────────────────
# All four repo factories receive the SAME session via FastAPI's dependency
# cache — they share one transaction per request.


def get_identity_repo(db: AsyncSession = Depends(get_db)) -> IdentityRepository:
    return IdentityRepository(db)


def get_user_repo(db: AsyncSession = Depends(get_db)) -> UserRepository:
    return UserRepository(db)


def get_admin_repo(db: AsyncSession = Depends(get_db)) -> AdminRepository:
    return AdminRepository(db)


def get_developer_repo(db: AsyncSession = Depends(get_db)) -> DeveloperRepository:
    return DeveloperRepository(db)


# ── Clerk Management API client ───────────────────────────────────────────────


def get_clerk_client() -> ClerkClient:
    """
    Returns a ClerkClient instance using the service's CLERK_SECRET_KEY.
    This client is used for admin-initiated actions (ban, promote, etc.).
    """
    settings = get_settings()
    return ClerkClient(clerk_secret_key=settings.clerk_secret_key)


# ── Services ─────────────────────────────────────────────────────────────────


def get_identity_service(
    identity_repo: IdentityRepository = Depends(get_identity_repo),
    user_repo: UserRepository = Depends(get_user_repo),
    admin_repo: AdminRepository = Depends(get_admin_repo),
    developer_repo: DeveloperRepository = Depends(get_developer_repo),
) -> IdentityService:
    """
    Builds IdentityService with all four repositories.

    The RabbitMQ publisher is NOT injected here because it requires
    access to app.state, which is only available in a Request context.
    The webhook router injects it from request.app.state after DI resolves.
    """
    return IdentityService(
        identity_repo=identity_repo,
        user_repo=user_repo,
        admin_repo=admin_repo,
        developer_repo=developer_repo,
        publisher=None,
    )


def get_user_service(
    user_repo: UserRepository = Depends(get_user_repo),
) -> UserService:
    return UserService(user_repo)


def get_admin_service(
    admin_repo: AdminRepository = Depends(get_admin_repo),
    user_repo: UserRepository = Depends(get_user_repo),
    clerk_client: ClerkClient = Depends(get_clerk_client),
) -> AdminService:
    return AdminService(admin_repo, user_repo, clerk_client)


def get_developer_service(
    developer_repo: DeveloperRepository = Depends(get_developer_repo),
    user_repo: UserRepository = Depends(get_user_repo),
    clerk_client: ClerkClient = Depends(get_clerk_client),
) -> DeveloperService:
    return DeveloperService(developer_repo, user_repo, clerk_client)
