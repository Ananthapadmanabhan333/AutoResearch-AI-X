import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AUTORESEARCH AI X"
    TAGLINE: str = "A self-improving autonomous multi-agent scientific research laboratory"
    
    # API Keys (Optional, fallback to simulation if not set)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # Database
    SQLITE_DB_PATH: str = os.getenv("SQLITE_DB_PATH", "autoresearch.db")
    
    # Server configs
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    class Config:
        env_file = ".env"

settings = Settings()
