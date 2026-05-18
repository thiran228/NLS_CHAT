"""
IdentityRepository — DB access for the `identities` table.

Only this repository and the IdentityService may write to `identities`.
All reads by other layers go through this class.
"""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.orm.identity import Identity


class IdentityRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_by_clerk_id(self, clerk_id: str) -> Identity | None:
        result = await self._db.execute(
            select(Identity).where(Identity.clerk_id == clerk_id)
        )
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> Identity | None:
        result = await self._db.execute(
            select(Identity).where(Identity.email == email.lower())
        )
        return result.scalar_one_or_none()

    async def get_by_id(self, identity_id: uuid.UUID) -> Identity | None:
        result = await self._db.execute(
            select(Identity).where(Identity.id == identity_id)
        )
        return result.scalar_one_or_none()

    async def upsert(
        self,
        *,
        clerk_id: str,
        email: str,
        roles: list[str],
        is_active: bool = True,
    ) -> Identity:
        """
        Create-or-update the identity row for the given Clerk user.
        Called by identity_service on both user.created and user.updated.
        """
        existing = await self.get_by_clerk_id(clerk_id)
        if existing:
            existing.email = email.lower()
            existing.roles = roles
            existing.is_active = is_active
            await self._db.flush()
            await self._db.refresh(existing)
            return existing

        identity = Identity(
            id=uuid.uuid4(),
            clerk_id=clerk_id,
            email=email.lower(),
            roles=roles,
            is_active=is_active,
        )
        self._db.add(identity)
        await self._db.flush()
        await self._db.refresh(identity)
        return identity

    async def soft_delete(self, clerk_id: str) -> Identity | None:
        """Mark identity as inactive on user.deleted event."""
        identity = await self.get_by_clerk_id(clerk_id)
        if identity:
            identity.is_active = False
            await self._db.flush()
            await self._db.refresh(identity)
        return identity
