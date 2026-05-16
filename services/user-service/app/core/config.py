import os

from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()

class Config(BaseSettings):
    """Configuration for the application."""

    app_name: str = "User Service"
    debug: bool = False
    app_version: str = "0.1.0"
    
    db_user: str = "postgres"
    db_password: str = "password"
    db_name: str = "user_service_db"
    
    @property
    def database_url(self) -> str:
        """Construct the database URL."""
        return os.getenv(
            "DATABASE_URL",
            f"postgresql+psycopg://{self.db_user}:{self.db_password}@localhost:5432/{self.db_name}",
        )
    
config = Config()