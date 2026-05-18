"""
User API endpoints — v1.

Route layout
────────────
  ── Self-service (requires valid Clerk JWT) ──
  GET    /v1/users/me                     Get caller's own profile
  PATCH  /v1/users/me                     Update caller's own profile
  DELETE /v1/users/me                     Soft-delete caller's account

  ── Admin / internal (require X-Service-Secret header) ──
  GET    /v1/users                         List users (paginated + filterable)
  GET    /v1/users/{user_id}               Get any user by ID
  PATCH  /v1/users/{user_id}/status        Suspend or reactivate an account
"""

import uuid
import logging

from fastapi import APIRouter, Depends, Query, status

from nls_shared.auth.context import AuthContext
from nls_shared.auth.guards import get_auth, require_internal_secret

from app.deps import get_user_service
from app.schemas.user import UserListResponse, UserRead, UserStatusUpdate, UserUpdate
from app.services.user_service import UserService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/users", tags=["users"])


# ── Self-service ─────────────────────────────────────────────────────────────


@router.get(
    "/me",
    response_model=UserRead,
    summary="Get current user profile",
)
async def get_me(
    auth: AuthContext = Depends(get_auth),
    service: UserService = Depends(get_user_service),
) -> UserRead:
    user = await service.get_user_by_clerk_id(auth.clerk_user_id)
    return UserRead.model_validate(user)


@router.patch(
    "/me",
    response_model=UserRead,
    summary="Update current user profile",
)
async def update_me(
    payload: UserUpdate,
    auth: AuthContext = Depends(get_auth),
    service: UserService = Depends(get_user_service),
) -> UserRead:
    user = await service.get_user_by_clerk_id(auth.clerk_user_id)
    updated = await service.update_user(user.id, payload)
    return UserRead.model_validate(updated)


@router.delete(
    "/me",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Soft-delete current user account",
)
async def delete_me(
    auth: AuthContext = Depends(get_auth),
    service: UserService = Depends(get_user_service),
) -> None:
    user = await service.get_user_by_clerk_id(auth.clerk_user_id)
    await service.deactivate_user(user.id)


# ── Internal / admin ──────────────────────────────────────────────────────────


@router.get(
    "",
    response_model=UserListResponse,
    summary="List users [internal]",
    dependencies=[Depends(require_internal_secret)],
)
async def list_users(
    status_filter: str | None = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    service: UserService = Depends(get_user_service),
) -> UserListResponse:
    users, total = await service.list_users(status=status_filter, page=page, size=size)
    return UserListResponse(
        items=[UserRead.model_validate(u) for u in users],
        total=total,
        page=page,
        size=size,
        pages=max(1, -(-total // size)),
    )


@router.get(
    "/{user_id}",
    response_model=UserRead,
    summary="Get user by ID [internal]",
    dependencies=[Depends(require_internal_secret)],
)
async def get_user_by_id(
    user_id: uuid.UUID,
    service: UserService = Depends(get_user_service),
) -> UserRead:
    user = await service.get_user(user_id)
    return UserRead.model_validate(user)


@router.patch(
    "/{user_id}/status",
    response_model=UserRead,
    summary="Suspend or reactivate an account [internal]",
    dependencies=[Depends(require_internal_secret)],
)
async def update_user_status(
    user_id: uuid.UUID,
    payload: UserStatusUpdate,
    service: UserService = Depends(get_user_service),
) -> UserRead:
    if payload.action == "suspend":
        user = await service.suspend_user(user_id)
    else:
        user = await service.reactivate_user(user_id)
    return UserRead.model_validate(user)
