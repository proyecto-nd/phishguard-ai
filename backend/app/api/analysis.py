from fastapi import APIRouter, HTTPException, Query, Request, status
from fastapi.responses import StreamingResponse

from app.api.deps import CurrentUser, DbSession
from app.core.utils import get_ip
from app.middleware.rate_limit import limiter
from app.models.audit_log import AuditLog
from app.models.email_analysis import EmailAnalysis
from app.schemas.analysis import AnalysisResponse, AnalyzeRequest
from app.services import analysis_service
from app.services.analysis_engine import get_analysis_engine

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/analyze", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("20/minute")
def analyze_email(
    request: Request,
    body: AnalyzeRequest,
    current_user: CurrentUser,
    db: DbSession,
) -> AnalysisResponse:
    engine = get_analysis_engine()

    try:
        result = engine.analyze(
            remitente=str(body.remitente),
            asunto=body.asunto,
            contenido=body.contenido,
        )
    except TimeoutError as exc:
        _write_audit(db, current_user.id, request, "ANALYSIS_TIMEOUT", "failure",
                     {"error": str(exc)})
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        )
    except (ValueError, RuntimeError) as exc:
        _write_audit(db, current_user.id, request, "ANALYSIS_ERROR", "failure",
                     {"error": str(exc)})
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        )

    # Persistir resultado
    record = EmailAnalysis(
        user_id=current_user.id,
        remitente=str(body.remitente),
        asunto=body.asunto,
        contenido=body.contenido,
        nivel_riesgo=result.nivel_riesgo,
        porcentaje=result.porcentaje,
        indicadores=result.indicadores,
        descripcion=result.descripcion,
        recomendacion=result.recomendacion,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    _write_audit(db, current_user.id, request, "ANALYSIS_COMPLETE", "success", {
        "analysis_id": record.id,
        "nivel_riesgo": result.nivel_riesgo,
        "porcentaje": result.porcentaje,
    })

    return AnalysisResponse.model_validate(record)


# ── GET /history ───────────────────────────────────────────────────────────────

@router.get("/history", response_model=list[AnalysisResponse])
def get_history(
    current_user: CurrentUser,
    db: DbSession,
    desde: str | None = Query(None),
    hasta: str | None = Query(None),
    nivel_riesgo: str | None = Query(None),
    remitente: str | None = Query(None),
    filtro_usuario: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[AnalysisResponse]:
    if current_user.rol == "usuario":
        user_id = current_user.id          # siempre solo sus propios análisis
    else:
        user_id = filtro_usuario           # None = todos, o user_id específico
    records = analysis_service.get_history(
        db,
        desde=desde, hasta=hasta,
        nivel_riesgo=nivel_riesgo, remitente=remitente,
        skip=skip, limit=limit, user_id=user_id,
    )
    return [AnalysisResponse.model_validate(r) for r in records]


@router.get("/export/excel")
def export_excel(
    current_user: CurrentUser,
    db: DbSession,
    desde: str | None = Query(None),
    hasta: str | None = Query(None),
    nivel_riesgo: str | None = Query(None),
    remitente: str | None = Query(None),
    filtro_usuario: str | None = Query(None),
) -> StreamingResponse:
    if current_user.rol == "usuario":
        user_id = current_user.id
    else:
        user_id = filtro_usuario
    buf = analysis_service.export_to_excel(
        db,
        desde=desde, hasta=hasta,
        nivel_riesgo=nivel_riesgo, remitente=remitente, user_id=user_id,
    )
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=PhishGuard_Historial.xlsx"},
    )


# ── Helper privado ─────────────────────────────────────────────────────────────

def _write_audit(db, user_id: str, request: Request, accion: str, resultado: str,
                 detalle: dict | None = None) -> None:
    log = AuditLog(user_id=user_id, ip_address=get_ip(request),
                   accion=accion, resultado=resultado, detalle=detalle)
    db.add(log)
    db.commit()
