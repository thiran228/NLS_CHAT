"""
UserRepository — DB access for the `users` table.

All SQL is expressed through SQLAlchemy 2.0 select() / update() so queries
are composable and easy to mock in unit tests. The session is always injected
— the repository never opens its own connection.
"""

from __future__ import annotations

import uuid
from typing import Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.orm.user import User
from app.schemas.user import UserUpdate


class UserRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    # ── Reads ────────────────────────────────────────────────────────────────

    async def get_by_id(self, user_id: uuid.UUID) -> User | None:
        result = await self._db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    async def get_by_clerk_id(self, clerk_id: str) -> User | None:
        result = await self._db.execute(
            select(User).where(User.clerk_id == clerk_id)
        )
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> User | None:
        result = await self._db.execute(
            select(User).where(User.email == email.lower())
        )
        return result.scalar_one_or_none()

    async def list_users(
        self,
        *,
        status: str | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> Sequence[User]:
        stmt = select(User)
        if status is not None:
            stmt = stmt.where(User.account_status == status)
        stmt = stmt.order_by(User.created_at.desc()).offset(offset).limit(limit)
        result = await self._db.execute(stmt)
        return result.scalars().all()

    async def count_users(self, *, status: str | None = None) -> int:
        stmt = select(func.count()).select_from(User)
        if status is not None:
            stmt = stmt.where(User.account_status == status)
        result = await self._db.execute(stmt)
        return result.scalar_one()

    # ── Writes ───────────────────────────────────────────────────────────────

    async def create(
        self,
        *,
        clerk_id: str,
        full_name: str,
        first_name: str | None,
        last_name: str | None,
        email: str | None,
        phone: str | None,
        avatar_url: str | None,
        jurisdiction: str | None,
        preferred_industry_id: uuid.UUID | None,
        preferred_category_id: uuid.UUID | None,
        language: str | None,
        timezone: str | None,
        email_verified_at=None,
    ) -> User:
        user = User(
            id=uuid.uuid4(),
            clerk_id=clerk_id,
            full_name=full_name,
            first_name=first_name,
            last_name=last_name,
            email=email.lower() if email else None,
            phone=phone,
            avatar_url=avatar_url,
            jurisdiction=jurisdiction,
            preferred_industry_id=preferred_industry_id,
            preferred_category_id=preferred_category_id,
            language=language,
            timezone=timezone,
            account_status="active",
            email_verified_at=email_verified_at,
        )
        self._db.add(user)
        await self._db.flush()
        await self._db.refresh(user)
        return user

    async def update(self, user: User, data: UserUpdate) -> User:
        """PATCH semantics — only applies fields explicitly set by caller."""
        patch = data.model_dump(exclude_unset=True)
        if not patch:
            return user
        for field, value in patch.items():
            setattr(user, field, value)
        await self._db.flush()
        await self._db.refresh(user)
        return user

    async def sync_from_clerk(self, user: User, **kwargs) -> User:
        """
        Update a user row with fresh data from a Clerk user.updated webhook.
        Only overwrites non-None values from kwargs.
        """
        for field, value in kwargs.items():
            if value is not None:
                setattr(user, field, value)
        await self._db.flush()
        await self._db.refresh(user)
        return user

    async def set_status(self, user: User, status: str) -> User:
        user.account_status = status
        await self._db.flush()
        await self._db.refresh(user)
        return user
