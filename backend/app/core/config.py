from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="CLUTCHCUT_")

    storage_dir: Path = Path("storage")
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    sample_rate: int = 22050
    analysis_stride_seconds: float = 0.5
    chunk_seconds: int = 420

    def ensure_storage(self) -> None:
        self.storage_dir.mkdir(parents=True, exist_ok=True)
        (self.storage_dir / "uploads").mkdir(exist_ok=True)
        (self.storage_dir / "exports").mkdir(exist_ok=True)


settings = Settings()
