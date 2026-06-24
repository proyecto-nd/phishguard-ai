"""
Configuración central de la aplicación.
Lee variables de entorno desde backend/.env (ver .env.example).
"""
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/.env, resuelto relativo a este archivo independientemente del cwd
_ENV_FILE = Path(__file__).parent.parent.parent / ".env"


class Settings(BaseSettings):
    # Base de datos
    database_url: str = "postgresql://phishguard_user:CHANGE_ME@localhost:5432/phishguard_db"

    # Seguridad / JWT
    jwt_secret_key: str = "CHANGE_ME_USE_UNA_CADENA_LARGA_Y_ALEATORIA"
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 15  # alineado a RN: cierre de sesión por inactividad

    # Bloqueo de cuenta (RN-01)
    account_lockout_attempts: int = 3
    account_lockout_minutes: int = 30

    # Motor de IA — Gemini SDK oficial
    gemini_api_key: str = "CHANGE_ME"
    ai_model: str = "gemini-2.5-flash"
    ai_request_timeout: float = 30.0

    # CORS
    frontend_origin: str = "http://localhost:5500"

    # Entorno
    environment: str = "development"

    model_config = SettingsConfigDict(env_file=str(_ENV_FILE), extra="ignore")


settings = Settings()
