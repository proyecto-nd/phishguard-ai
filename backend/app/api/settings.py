"""
Rutas de configuración del sistema — exclusivo para rol 'admin'.

GET /api/v1/settings/ai  → modelo actual + API key enmascarada
PUT /api/v1/settings/ai  → actualiza modelo y/o API key del motor de IA
"""
from fastapi import APIRouter, Request

from app.api.deps import CurrentAdmin, DbSession
from app.core.utils import get_ip
from app.models.audit_log import AuditLog
from app.schemas.settings import AIConfigResponse, AIConfigUpdate
from app.services import config_service

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/ai", response_model=AIConfigResponse)
def get_ai_config(current_user: CurrentAdmin, db: DbSession) -> AIConfigResponse:
    return AIConfigResponse(**config_service.get_ai_config())


@router.put("/ai", response_model=AIConfigResponse)
def update_ai_config(
    body: AIConfigUpdate,
    request: Request,
    current_user: CurrentAdmin,
    db: DbSession,
) -> AIConfigResponse:
    result = config_service.update_ai_config(model=body.model, api_key=body.api_key)

    # Auditoría: nunca se registra la API key, solo qué se cambió.
    db.add(AuditLog(
        user_id=current_user.id,
        ip_address=get_ip(request),
        accion="AI_CONFIG_UPDATE",
        resultado="success",
        detalle={
            "model": result["model"],
            "api_key_changed": bool(body.api_key and body.api_key.strip()),
        },
    ))
    db.commit()

    return AIConfigResponse(**result)
