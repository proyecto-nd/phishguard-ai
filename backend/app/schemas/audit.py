from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AuditLogResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    user_id: str | None
    ip_address: str
    accion: str
    resultado: str
    detalle: dict | None
    timestamp: datetime
    usuario_nombre: Optional[str] = None
    usuario_correo: Optional[str] = None
