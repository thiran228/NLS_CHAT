"""
AdminRepository — DB access for the `admins` table.
"""

from __future__ import annotations

import uuid
from typing import Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.orm.admin import Admin


class AdminRepository:
    def __init__(self, db: AsyncSession) -> None:
        self._db = db

    async def get_by_id(self, admin_id: uuid.UUID) -> Admin | None:
        result = await self._db.execute(select(Admin).where(Admin.id == admin_id))
        return result.scalar_one_or_none()

    async def get_by_user_id(self, user_id: uuid.UUID) -> Admin | None:
        result = await self._db.execute(
            select(Admin).where(Admin.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def list_admins(
        self, *, offset: int = 0, limit: int = 20
    ) -> Sequence[Admin]:
        stmt = (
            select(Admin)
            .order_by(Admin.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        result = await self._db.execute(stmt)
        return result.scalars().all()

    async def count_admins(self) -> int:
        result = await self._db.execute(
            select(func.count()).select_from(Admin)
        )
        return result.scalar_one()

    async def create(
        self,
        *,
        user_id: uuid.UUID,
        role: str,
        permissions: list[str] | None = None,
        notes: str | None = None,
    ) -> Admin:
        admin = Admin(
            id=uuid.uuid4(),
            user_id=user_id,
            role=role,
            permissions=permissions,
            notes=notes,
        )
        self._db.add(admin)
        await self._db.flush()
        await self._db.refresh(admin)
        return admin

    async def update(self, admin: Admin, **kwargs) -> Admin:
        for field, value in kwargs.items():
            if value is not None:
                setattr(admin, field, value)
        await self._db.flush()
        await self._db.refresh(admin)
        return admin

    async def delete(self, admin: Admin) -> None:
        await self._db.delete(admin)
        await self._db.flush()
