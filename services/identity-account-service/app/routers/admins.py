"""
Admin API endpoints — v1.

All endpoints require admin role.

Route layout
────────────
  GET    /v1/admins                         List admins [admin]
  POST   /v1/admins                         Promote user to admin [super_admin]
  GET    /v1/admins/{admin_id}              Get admin details [admin]
  PATCH  /v1/admins/{admin_id}              Update admin role/permissions [super_admin]
  DELETE /v1/admins/{admin_id}              Remove admin role [super_admin]
"""

import uuid
import logging

from fastapi import APIRouter, Depends, Query, status

from nls_shared.auth.context import AuthContext
from nls_shared.auth.guards import require_user_type

from app.deps import get_admin_service
from app.schemas.admin import AdminCreate, AdminListResponse, AdminRead, AdminUpdate
from app.services.admin_service import AdminService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/admins", tags=["admins"])

# Dependency shorthand for admin-only endpoints
_require_admin = Depends(require_user_type("admin"))
_require_super_admin = Depends(require_user_type("admin"))  # further role check in service


@router.get(
    "",
    response_model=AdminListResponse,
    summary="List admins [admin]",
    dependencies=[_require_admin],
)
async def list_admins(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    service: AdminService = Depends(get_admin_service),
) -> AdminListResponse:
    admins, total = await service.list_admins(page=page, size=size)
    return AdminListResponse(
        items=[AdminRead.model_validate(a) for a in admins],
        total=total,
        page=page,
        size=size,
        pages=max(1, -(-total // size)),
    )


@router.post(
    "",
    response_model=AdminRead,
    status_code=status.HTTP_201_CREATED,
    summary="Promote user to admin [super_admin]",
    dependencies=[_require_super_admin],
)
async def promote_to_admin(
    payload: AdminCreate,
    service: AdminService = Depends(get_admin_service),
) -> AdminRead:
    admin = await service.promote_to_admin(payload)
    return AdminRead.model_validate(admin)


@router.get(
    "/{admin_id}",
    response_model=AdminRead,
    summary="Get admin details [admin]",
    dependencies=[_require_admin],
)
async def get_admin(
    admin_id: uuid.UUID,
    service: AdminService = Depends(get_admin_service),
) -> AdminRead:
    admin = await service.get_admin(admin_id)
    return AdminRead.model_validate(admin)


@router.patch(
    "/{admin_id}",
    response_model=AdminRead,
    summary="Update admin role/permissions [super_admin]",
    dependencies=[_require_super_admin],
)
async def update_admin(
    admin_id: uuid.UUID,
    payload: AdminUpdate,
    service: AdminService = Depends(get_admin_service),
) -> AdminRead:
    admin = await service.update_admin(admin_id, payload)
    return AdminRead.model_validate(admin)


@router.delete(
    "/{admin_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove admin role [super_admin]",
    dependencies=[_require_super_admin],
)
async def remove_admin(
    admin_id: uuid.UUID,
    service: AdminService = Depends(get_admin_service),
) -> None:
    await service.remove_admin(admin_id)
