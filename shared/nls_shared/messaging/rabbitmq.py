"""
Async RabbitMQ publisher using aio-pika.

Architecture doc (gemini-architecture.md §4): Services publish domain
events to RabbitMQ so other BCs can react without synchronous coupling.

Pattern used: Transactional Outbox → RabbitMQ topic exchange.
This module provides the RabbitMQ transport layer. Each service
wires it up in its lifespan and injects it via FastAPI DI.

Exchange topology
─────────────────
  nls.events   — topic exchange; all domain events go here.
  Routing keys: "<service>.<entity>.<action>"
  Examples:
    identity.user.created
    identity.user.deleted
    provider.provider.verified
    core_engine.case.matched

Usage
─────
    publisher = RabbitMQPublisher(rabbitmq_url)
    await publisher.connect()
    await publisher.publish("identity.user.created", {"clerk_id": "...", ...})
    await publisher.close()
"""

from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

import aio_pika

logger = logging.getLogger(__name__)

_EXCHANGE_NAME = "nls.events"
_EXCHANGE_TYPE = aio_pika.ExchangeType.TOPIC


class RabbitMQPublisher:
    """
    Async publisher that maintains a single connection + channel to RabbitMQ.

    Lifecycle
    ─────────
    Call connect() at app startup (in lifespan), close() at shutdown.
    The publisher is safe to call from any async context after connect().
    """

    def __init__(self, rabbitmq_url: str) -> None:
        self._url = rabbitmq_url
        self._connection: aio_pika.abc.AbstractRobustConnection | None = None
        self._channel: aio_pika.abc.AbstractChannel | None = None
        self._exchange: aio_pika.abc.AbstractExchange | None = None

    async def connect(self, *, retries: int = 5, base_delay: float = 2.0) -> None:
        """Establish connection and declare the topic exchange.

        Retries with exponential backoff so that a slow RabbitMQ startup
        (healthcheck passes before AMQP port is ready) doesn't cause a
        permanent failure. Delays: 2 s, 4 s, 8 s, 16 s (max 30 s total).
        """
        _aiormq = logging.getLogger("aiormq.connection")
        last_exc: Exception | None = None

        for attempt in range(1, retries + 1):
            # Mute aiormq's internal ERROR logs on retry attempts — we handle them.
            prev_level = _aiormq.level
            if attempt > 1:
                _aiormq.setLevel(logging.CRITICAL)

            try:
                logger.info(
                    "Connecting to RabbitMQ at %s (attempt %d/%d)",
                    self._url.split("@")[-1], attempt, retries,
                )
                self._connection = await aio_pika.connect_robust(self._url)
                self._channel = await self._connection.channel()
                self._exchange = await self._channel.declare_exchange(
                    _EXCHANGE_NAME,
                    type=_EXCHANGE_TYPE,
                    durable=True,
                )
                logger.info("RabbitMQ publisher connected. Exchange: %s", _EXCHANGE_NAME)
                return
            except Exception as exc:
                last_exc = exc
                if attempt < retries:
                    delay = base_delay * (2 ** (attempt - 1))
                    logger.warning(
                        "RabbitMQ not ready (attempt %d/%d) — retrying in %.0fs  err=%s",
                        attempt, retries, delay, exc,
                    )
                    await asyncio.sleep(delay)
                else:
                    logger.error(
                        "RabbitMQ connection failed after %d attempts: %s",
                        retries, exc,
                    )
            finally:
                _aiormq.setLevel(prev_level)

        raise last_exc  # type: ignore[misc]

    async def publish(
        self,
        routing_key: str,
        payload: dict[str, Any],
        *,
        persistent: bool = True,
    ) -> None:
        """
        Publish a JSON event to the nls.events topic exchange.

        Parameters
        ----------
        routing_key : str   e.g. "identity.user.created"
        payload     : dict  JSON-serialisable event body
        persistent  : bool  True → message survives RabbitMQ restart
        """
        if self._exchange is None:
            raise RuntimeError("RabbitMQPublisher.connect() must be called before publish().")

        body = json.dumps(payload, default=str).encode()
        message = aio_pika.Message(
            body=body,
            delivery_mode=(
                aio_pika.DeliveryMode.PERSISTENT if persistent
                else aio_pika.DeliveryMode.NOT_PERSISTENT
            ),
            content_type="application/json",
        )
        await self._exchange.publish(message, routing_key=routing_key)
        logger.debug("Published event [%s] (%d bytes)", routing_key, len(body))

    async def close(self) -> None:
        """Gracefully close the connection on service shutdown."""
        if self._connection and not self._connection.is_closed:
            await self._connection.close()
            logger.info("RabbitMQ connection closed.")
