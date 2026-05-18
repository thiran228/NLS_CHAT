"""
API Gateway — WebSocket Proxy Handler (stub)

Proxies WebSocket connections from clients to the conversation-service.
This is a placeholder; full implementation comes in the conversation-service phase.
"""
from __future__ import annotations

from fastapi import WebSocket, WebSocketDisconnect
import structlog

log = structlog.get_logger()


async def websocket_proxy(websocket: WebSocket, conversation_id: str) -> None:
    """
    Placeholder WebSocket handler.

    In production, this will:
      1. Authenticate the connection via JWT in query params or first message.
      2. Open a reverse WebSocket to conversation-service.
      3. Bidirectionally pipe messages between client and upstream.
    """
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back with a placeholder response
            await websocket.send_json({
                "type": "system",
                "payload": {
                    "message": "WebSocket proxy is not yet connected to conversation-service.",
                    "conversation_id": conversation_id,
                    "echo": data,
                },
            })
    except WebSocketDisconnect:
        log.info("websocket_disconnected", conversation_id=conversation_id)
