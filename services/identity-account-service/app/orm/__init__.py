"""
ORM models package.

Importing this package registers all ORM models on Base.metadata so that
Alembic's env.py and test setup can discover every table via one import:
    import app.orm  # noqa: F401
"""

from app.orm.identity import Identity
from app.orm.user import User
from app.orm.admin import Admin
from app.orm.developer import Developer
from app.orm.api_key import ApiKey
from app.orm.webhook import Webhook, WebhookDelivery
from app.orm.embed_widget import EmbedWidget

__all__ = [
    "Identity",
    "User",
    "Admin",
    "Developer",
    "ApiKey",
    "Webhook",
    "WebhookDelivery",
    "EmbedWidget",
]
