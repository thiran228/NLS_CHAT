"""
Shared SQLAlchemy DeclarativeBase.

Each microservice imports this Base for its ORM models. Using one shared
Base does NOT mean the services share a DB — they each call
create_engine_and_session() with their own DATABASE_URL.  The Base is
only shared so Alembic in each service can call Base.metadata.create_all()
after registering its models.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """
    Root declarative base for all NLS ORM models.

    Import this in every ORM model module so SQLAlchemy can discover
    all tables via Base.metadata (used by Alembic and test setup).
    """
