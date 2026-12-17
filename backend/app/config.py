from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./data/chemlab.db"
    jwt_secret_key: str = "chemlab-dev-secret-change-in-production-min-32-chars"
    jwt_algorithm: str = "HS256"
    jwt_access_token_minutes: int = 30
    jwt_refresh_token_days: int = 7

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    gemini_fallback_model: str = "gemini-2.5-flash-lite"
    gemini_timeout_seconds: float = 25.0

    cors_origins: str = "http://localhost:8081,http://localhost:19006,http://10.0.2.2:8081"
    external_http_timeout_seconds: float = 12.0
    pubchem_base_url: str = "https://pubchem.ncbi.nlm.nih.gov/rest/pug"
    crossref_base_url: str = "https://api.crossref.org"
    europepmc_base_url: str = "https://www.ebi.ac.uk/europepmc/webservices/rest"
    chem_news_rss_url: str = "https://www.sciencedaily.com/rss/matter_energy/chemistry.xml"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
