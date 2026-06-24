import io
import json
from datetime import date, datetime, time

from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse

from app.api.deps import CurrentAnalista, DbSession
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.audit import AuditLogResponse

router = APIRouter(prefix="/audit", tags=["audit"])


def _base_query(db, desde, hasta, accion, resultado, user_id=None):
    q = db.query(AuditLog)
    if user_id:
        q = q.filter(AuditLog.user_id == user_id)
    if desde:
        q = q.filter(AuditLog.timestamp >= datetime.combine(date.fromisoformat(desde), time.min))
    if hasta:
        q = q.filter(AuditLog.timestamp <= datetime.combine(date.fromisoformat(hasta), time.max))
    if accion:
        q = q.filter(AuditLog.accion.ilike(f"%{accion}%"))
    if resultado and resultado in ("success", "failure"):
        q = q.filter(AuditLog.resultado == resultado)
    return q.order_by(AuditLog.timestamp.desc())


def _build_user_map(db, logs: list) -> dict:
    uid_set = {log.user_id for log in logs if log.user_id}
    if not uid_set:
        return {}
    rows = db.query(User.id, User.nombre, User.correo).filter(User.id.in_(uid_set)).all()
    return {r.id: (r.nombre, r.correo) for r in rows}


def _to_response(log, user_map: dict) -> AuditLogResponse:
    nombre, correo = user_map.get(log.user_id, (None, None)) if log.user_id else (None, None)
    return AuditLogResponse(
        id=log.id,
        user_id=log.user_id,
        ip_address=log.ip_address,
        accion=log.accion,
        resultado=log.resultado,
        detalle=log.detalle,
        timestamp=log.timestamp,
        usuario_nombre=nombre,
        usuario_correo=correo,
    )


@router.get("/logs", response_model=list[AuditLogResponse])
def list_audit_logs(
    _current_user: CurrentAnalista,
    db: DbSession,
    desde: str | None = Query(None),
    hasta: str | None = Query(None),
    accion: str | None = Query(None),
    resultado: str | None = Query(None),
    user_id: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
) -> list[AuditLogResponse]:
    logs = _base_query(db, desde, hasta, accion, resultado, user_id).offset(skip).limit(limit).all()
    user_map = _build_user_map(db, logs)
    return [_to_response(log, user_map) for log in logs]


@router.get("/export/excel")
def export_audit_excel(
    _current_user: CurrentAnalista,
    db: DbSession,
    desde: str | None = Query(None),
    hasta: str | None = Query(None),
    accion: str | None = Query(None),
    resultado: str | None = Query(None),
    user_id: str | None = Query(None),
) -> StreamingResponse:
    import openpyxl
    from openpyxl.styles import Alignment, Font, PatternFill

    logs = _base_query(db, desde, hasta, accion, resultado, user_id).limit(5000).all()
    user_map = _build_user_map(db, logs)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Bitácora de Auditoría"

    HEADER_FILL = PatternFill("solid", fgColor="0B1320")
    HEADER_FONT = Font(color="FFFFFF", bold=True)
    CENTER      = Alignment(horizontal="center")

    headers    = ["Timestamp", "Usuario", "Correo", "Acción", "Resultado", "IP", "Detalle"]
    col_widths = [22, 28, 34, 28, 12, 18, 55]

    for col, (h, w) in enumerate(zip(headers, col_widths), 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = CENTER
        ws.column_dimensions[cell.column_letter].width = w

    for row_i, log in enumerate(logs, 2):
        nombre, correo = user_map.get(log.user_id, ("—", "—")) if log.user_id else ("—", "—")
        ts          = log.timestamp.strftime("%Y-%m-%d %H:%M:%S") if log.timestamp else ""
        detalle_str = json.dumps(log.detalle, ensure_ascii=False) if log.detalle else ""

        ws.cell(row=row_i, column=1, value=ts)
        ws.cell(row=row_i, column=2, value=nombre)
        ws.cell(row=row_i, column=3, value=correo)
        ws.cell(row=row_i, column=4, value=log.accion)

        res_cell = ws.cell(row=row_i, column=5, value=log.resultado)
        if log.resultado == "success":
            res_cell.fill = PatternFill("solid", fgColor="22C55E")
            res_cell.font = Font(color="FFFFFF", bold=True)
        elif log.resultado == "failure":
            res_cell.fill = PatternFill("solid", fgColor="EF4444")
            res_cell.font = Font(color="FFFFFF", bold=True)
        res_cell.alignment = CENTER

        ws.cell(row=row_i, column=6, value=log.ip_address)
        ws.cell(row=row_i, column=7, value=detalle_str)

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=PhishGuard_Auditoria.xlsx"},
    )
