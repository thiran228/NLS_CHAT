"""Generic paginated response wrapper used by all list endpoints."""

from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    """
    Standard paginated envelope returned by any NLS list endpoint.

    Example response shape::

        {
          "items": [...],
          "total": 150,
          "page": 1,
          "size": 20,
          "pages": 8
        }
    """

    items: list[T]
    total: int = Field(..., description="Total number of records matching the filter.")
    page: int = Field(..., description="Current page number (1-indexed).")
    size: int = Field(..., description="Maximum items per page.")
    pages: int = Field(..., description="Total number of pages (ceiling division).")
