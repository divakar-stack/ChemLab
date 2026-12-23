from functools import lru_cache
from pathlib import Path

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./data/chemlab.db"
    jwt_secret_key: str = "chemlab-dev-secret-change-in-production-min-32-chars"
    jwt_algorithm: str = "HS256"
    jwt_access_token_minutes: int = 30
    jwt_refresh_token_days: int = 7

    gemini_api_key: str = Field(
        default="",
        validation_alias=AliasChoices("GEMINI_API_KEY", "EXPO_PUBLIC_GEMINI_API_KEY"),
    )
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_fallback_model: str = "gemini-3.8-flash"
    gemini_timeout_seconds: float = 10.0

    cors_origins: str = "http://localhost:8081,http://localhost:19006,http://10.0.2.2:8081"
    external_http_timeout_seconds: float = 12.0
    pubchem_base_url: str = "https://pubchem.ncbi.nlm.nih.gov/rest/pug"
    crossref_base_url: str = "https://api.crossref.org"
    europepmc_base_url: str = "https://www.ebi.ac.uk/europepmc/webservices/rest"
    chem_news_rss_url: str = "https://www.sciencedaily.com/rss/matter_energy/chemistry.xml"

    model_config = SettingsConfigDict(
        # Resolve backend/.env relative to this file, not the process working directory.
        env_file=Path(__file__).resolve().parents[1] / ".env",
        env_file_encoding="utf-8",
        populate_by_name=True,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
