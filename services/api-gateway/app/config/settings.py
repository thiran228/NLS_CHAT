from functools import lru_cache
from nls_shared.config.base_settings import BaseServiceSettings


class Settings(BaseServiceSettings):
    service_name: str = "api-gateway"
    service_port: int = 8080
    rate_limit_per_minute: int = 100

    # Upstream service base URLs
    # All identity, user, admin, developer endpoints live in identity-account-service.
    identity_service_url: str = "http://identity-account-service:8001"
    provider_service_url: str = "http://provider-service:8002"
    firms_service_url: str = "http://firms-service:8009"
    agent_service_url: str = "http://ai-agents-service:8005"


@lru_cache
def get_settings() -> Settings:
    return Settings()