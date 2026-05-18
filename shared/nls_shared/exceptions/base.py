"""
NLS base exception hierarchy and FastAPI exception handler.

Every NLS microservice raises subclasses of NLSBaseError.
The generic handler maps them to consistent JSON responses.

Usage in a service
──────────────────
    # Keep service-specific errors here; common ones come from nls_shared.
    class UserNotFoundError(NotFoundError):
        default_detail = "User not found."

Service main.py registration:
    from nls_shared.exceptions import NLSBaseError, nls_exception_handler
    app.add_exception_handler(NLSBaseError, nls_exception_handler)
"""

from __future__ import annotations

from fastapi import Request, status
from fastapi.responses import JSONResponse


# ── Base ──────────────────────────────────────────────────────────────────────


class NLSBaseError(Exception):
    """Root error for all NLS microservice domain exceptions."""

    http_status: int = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_detail: str = "An unexpected error occurred."

    def __init__(self, detail: str | None = None) -> None:
        self.detail = detail or self.__class__.default_detail
        super().__init__(self.detail)


# ── Common subclasses ────────────────────────────────────────────────────────


class UnauthorizedError(NLSBaseError):
    http_status = status.HTTP_401_UNAUTHORIZED
    default_detail = "Authentication credentials are missing or invalid."


class ForbiddenError(NLSBaseError):
    http_status = status.HTTP_403_FORBIDDEN
    default_detail = "You do not have permission to perform this action."


class NotFoundError(NLSBaseError):
    http_status = status.HTTP_404_NOT_FOUND
    default_detail = "The requested resource was not found."


class ConflictError(NLSBaseError):
    http_status = status.HTTP_409_CONFLICT
    default_detail = "A resource with this identifier already exists."


class GoneError(NLSBaseError):
    http_status = status.HTTP_410_GONE
    default_detail = "This resource has been permanently removed."


class UnprocessableError(NLSBaseError):
    http_status = status.HTTP_422_UNPROCESSABLE_ENTITY
    default_detail = "The request payload could not be processed."


class BadGatewayError(NLSBaseError):
    http_status = status.HTTP_502_BAD_GATEWAY
    default_detail = "An upstream service returned an unexpected response."


# ── FastAPI exception handler ─────────────────────────────────────────────────


async def nls_exception_handler(
    _request: Request,
    exc: NLSBaseError,
) -> JSONResponse:
    """Converts any NLSBaseError subclass into the appropriate HTTP response."""
    return JSONResponse(
        status_code=exc.http_status,
        content={"detail": exc.detail},
    )
