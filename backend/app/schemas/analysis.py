"""
Esquemas Pydantic para el endpoint de análisis de correos (Fase 4/5).
"""
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class AnalyzeRequest(BaseModel):
    remitente: EmailStr = Field(..., description="Dirección de correo del remitente")
    asunto: str = Field(..., min_length=1, max_length=998, description="Asunto del correo")
    contenido: str = Field(..., min_length=10, description="Cuerpo completo del correo")

    @field_validator("asunto", "contenido")
    @classmethod
    def strip_whitespace(cls, v: str) -> str:
        return v.strip()


class AnalysisResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    user_id: str
    remitente: str
    asunto: str
    contenido: str
    nivel_riesgo: str
    porcentaje: int
    indicadores: list[str]
    descripcion: str | None
    recomendacion: str
    fecha: datetime
