"""
Clerk Backend API client wrapper.

Uses httpx to call the Clerk Management API (not the frontend SDK).
Used for admin actions: ban users, update metadata, etc.

Clerk API base: https://api.clerk.com/v1
Auth: Authorization: Bearer <CLERK_SECRET_KEY>
"""

from __future__ import annotations

import logging

import httpx

logger = logging.getLogger(__name__)

CLERK_API_BASE = "https://api.clerk.com/v1"


class ClerkClient:
    """
    Thin async wrapper around the Clerk Management REST API.

    All methods raise httpx.HTTPStatusError on non-2xx responses.
    Callers should catch and map to domain exceptions as needed.
    """

    def __init__(self, clerk_secret_key: str) -> None:
        self._headers = {
            "Authorization": f"Bearer {clerk_secret_key}",
            "Content-Type": "application/json",
        }

    async def get_user(self, clerk_user_id: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"{CLERK_API_BASE}/users/{clerk_user_id}",
                headers=self._headers,
            )
            resp.raise_for_status()
            return resp.json()

    async def update_user_public_metadata(
        self, clerk_user_id: str, public_metadata: dict
    ) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.patch(
                f"{CLERK_API_BASE}/users/{clerk_user_id}/metadata",
                headers=self._headers,
                json={"public_metadata": public_metadata},
            )
            resp.raise_for_status()
            return resp.json()

    async def ban_user(self, clerk_user_id: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                f"{CLERK_API_BASE}/users/{clerk_user_id}/ban",
                headers=self._headers,
            )
            resp.raise_for_status()
            return resp.json()

    async def unban_user(self, clerk_user_id: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                f"{CLERK_API_BASE}/users/{clerk_user_id}/unban",
                headers=self._headers,
            )
            resp.raise_for_status()
            return resp.json()

    async def delete_user(self, clerk_user_id: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.delete(
                f"{CLERK_API_BASE}/users/{clerk_user_id}",
                headers=self._headers,
            )
            resp.raise_for_status()
            return resp.json()
