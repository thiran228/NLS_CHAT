"""
nls_shared — cross-cutting connective tissue for all NLS microservices.

Provides: Clerk JWT auth, BaseSettings, DB session factory, exception
hierarchy, structured logging, pagination schema, RabbitMQ publisher,
and the FastAPI app factory.

Per gemini-architecture.md §2: "Every service shares the same middleware
to mathematically verify the Clerk JWT locally."
"""

__version__ = "0.1.0"
