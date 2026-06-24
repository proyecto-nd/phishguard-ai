from pydantic import BaseModel, Field


class AIConfigResponse(BaseModel):
    """Configuración actual del motor de IA (la API key se devuelve enmascarada)."""
    model: str
    api_key_masked: str
    api_key_set: bool


class AIConfigUpdate(BaseModel):
    """Actualización de la configuración del motor de IA.

    Ambos campos son opcionales: enviar solo lo que se desea cambiar.
    Una `api_key` vacía o ausente NO modifica la key existente.
    """
    model: str | None = Field(default=None, max_length=100)
    api_key: str | None = Field(default=None, max_length=300)
