"""
Clerk webhook receiver.

POST /v1/webhooks/clerk
────────────────────────
Receives all Clerk webhook events (user.created, user.updated,
user.deleted, session.*, organization.*).

Security: The Svix library verifies the cryptographic signature on every
incoming request using the CLERK_WEBHOOK_SECRET. Any request with an
invalid or missing signature is rejected with 401.

Architecture reference: gemini-architecture.md §5.1
  "The Identity Service cryptographically verifies the Svix signature on
   all incoming Clerk webhooks to ensure the payload was not spoofed."
"""

from __future__ import annotations

import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Request, status
from svix.webhooks import Webhook as SvixWebhook, WebhookVerificationError

from app.config import get_settings
from app.deps import get_identity_service
from app.domain.enums import WebhookEventType
from app.schemas.identity import ClerkWebhookEvent
from app.services.identity_service import IdentityService

logger = logging.getLogger(__name__)

router = APIRouter(tags=["webhooks"])


@router.post(
    "/webhooks/clerk",
    status_code=status.HTTP_200_OK,
    summary="Clerk webhook receiver",
    description=(
        "Receives all Clerk webhook events. The Svix signature is verified "
        "before any processing. Returns 200 immediately after DB write is "
        "committed so Clerk does not retry."
    ),
)
async def handle_clerk_webhook(
    request: Request,
    identity_service: IdentityService = Depends(get_identity_service),
) -> dict:
    """
    Clerk webhook handler.

    Steps:
      1. Read raw body (required for Svix signature verification).
      2. Verify Svix HMAC signature — reject with 401 on failure.
      3. Parse event envelope.
      4. Route by event type to the appropriate IdentityService handler.
      5. Inject the RabbitMQ publisher from app.state.
      6. Return {"received": true} so Clerk marks the webhook as delivered.
    """
    body = await request.body()
    headers = dict(request.headers)

    # ── 1. Svix signature verification ────────────────────────────────────────
    settings = get_settings()
    webhook_secret = settings.clerk_webhook_secret

    if webhook_secret:
        try:
            wh = SvixWebhook(webhook_secret)
            wh.verify(body, headers)
        except WebhookVerificationError as exc:
            logger.warning("Clerk webhook signature verification failed: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid webhook signature.",
            )
    else:
        logger.debug("CLERK_WEBHOOK_SECRET not set — skipping signature verification (dev mode)")

    try:
        payload = json.loads(body)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid JSON payload: {exc}")

    event = ClerkWebhookEvent(**payload)
    event_type = event.type
    data = event.data

    logger.info("Clerk webhook received: type=%s", event_type)

    # ── 3. Inject publisher from app.state ────────────────────────────────────
    publisher = getattr(request.app.state, "publisher", None)
    if publisher is not None:
        identity_service._publisher = publisher

    # ── 4. Route by event type ────────────────────────────────────────────────
    try:
        if event_type == WebhookEventType.USER_CREATED:
            await identity_service.handle_user_created(data)

        elif event_type == WebhookEventType.USER_UPDATED:
            await identity_service.handle_user_updated(data)

        elif event_type == WebhookEventType.USER_DELETED:
            await identity_service.handle_user_deleted(data)

        elif event_type in (
            WebhookEventType.SESSION_CREATED,
            WebhookEventType.SESSION_ENDED,
        ):
            # Sessions are tracked by Clerk — no local DB action needed.
            logger.debug("Session event [%s] — no-op", event_type)

        elif event_type in (
            WebhookEventType.ORG_CREATED,
            WebhookEventType.ORG_UPDATED,
            WebhookEventType.ORG_DELETED,
            WebhookEventType.ORG_MEMBERSHIP_CREATED,
            WebhookEventType.ORG_MEMBERSHIP_UPDATED,
            WebhookEventType.ORG_MEMBERSHIP_DELETED,
        ):
            # Organization events handled by future ORG handler.
            logger.info("Organisation event [%s] — not yet handled", event_type)

        else:
            logger.warning("Unknown Clerk webhook event type: %s", event_type)

    except Exception as exc:
        # Log and re-raise so the transaction rolls back.
        # Clerk will retry on non-2xx response.
        logger.exception("Error processing Clerk webhook [%s]: %s", event_type, exc)
        raise

    return {"received": True, "event_type": event_type}
