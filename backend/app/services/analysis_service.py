import io
from datetime import date, datetime, time, timezone

from sqlalchemy.orm import Session

from app.models.email_analysis import EmailAnalysis


def _parse_boundary(value: str | None, *, end_of_day: bool) -> datetime | None:
    """Convierte un filtro de fecha a datetime tz-aware (UTC) para comparar
    contra la columna `fecha` (timestamptz, almacenada en UTC).

    Acepta:
      - ISO datetime con offset/UTC ("2026-06-23T05:00:00.000Z") → enviado por el frontend.
      - Fecha suelta ("2026-06-23") → se combina con inicio/fin del día (UTC).
    """
    if not value:
        return None
    s = value.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    # Fecha suelta (sin componente de hora) → combinar con inicio/fin del día.
    # Nota: datetime.fromisoformat acepta "YYYY-MM-DD" desde Python 3.11 y la
    # interpreta como medianoche, lo que ignoraría end_of_day; por eso se detecta aquí.
    if "T" not in s and " " not in s:
        d = date.fromisoformat(s)
        dt = datetime.combine(d, time.max if end_of_day else time.min)
    else:
        dt = datetime.fromisoformat(s)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


def get_history(
    db: Session,
    *,
    desde: str | None = None,
    hasta: str | None = None,
    nivel_riesgo: str | None = None,
    remitente: str | None = None,
    skip: int = 0,
    limit: int = 50,
    user_id: str | None = None,
) -> list[EmailAnalysis]:
    query = db.query(EmailAnalysis)

    desde_dt = _parse_boundary(desde, end_of_day=False)
    hasta_dt = _parse_boundary(hasta, end_of_day=True)

    if user_id:
        query = query.filter(EmailAnalysis.user_id == user_id)
    if desde_dt:
        query = query.filter(EmailAnalysis.fecha >= desde_dt)
    if hasta_dt:
        query = query.filter(EmailAnalysis.fecha <= hasta_dt)
    if nivel_riesgo and nivel_riesgo in ("alto", "medio", "bajo"):
        query = query.filter(EmailAnalysis.nivel_riesgo == nivel_riesgo)
    if remitente:
        query = query.filter(EmailAnalysis.remitente.ilike(f"%{remitente}%"))

    return query.order_by(EmailAnalysis.fecha.desc()).offset(skip).limit(limit).all()


def export_to_excel(
    db: Session,
    *,
    desde: str | None = None,
    hasta: str | None = None,
    nivel_riesgo: str | None = None,
    remitente: str | None = None,
    user_id: str | None = None,
) -> io.BytesIO:
    import openpyxl
    from openpyxl.styles import Alignment, Font, PatternFill

    records = get_history(
        db, desde=desde, hasta=hasta,
        nivel_riesgo=nivel_riesgo, remitente=remitente,
        skip=0, limit=5000, user_id=user_id,
    )

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Historial de Análisis"

    HEADER_FILL = PatternFill("solid", fgColor="0B1320")
    HEADER_FONT = Font(color="FFFFFF", bold=True)
    CENTER      = Alignment(horizontal="center")
    RISK_COLORS = {"alto": "EF4444", "medio": "EAB308", "bajo": "22C55E"}

    headers    = ["ID", "Fecha", "Remitente", "Asunto",
                  "Nivel de Riesgo", "% Amenaza", "Indicadores", "Recomendación"]
    col_widths = [36, 19, 34, 40, 16, 11, 60, 60]

    for col, (h, w) in enumerate(zip(headers, col_widths), 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = CENTER
        ws.column_dimensions[cell.column_letter].width = w

    for row_i, r in enumerate(records, 2):
        ws.cell(row=row_i, column=1, value=str(r.id))
        ws.cell(row=row_i, column=2, value=r.fecha.strftime("%Y-%m-%d %H:%M") if r.fecha else "")
        ws.cell(row=row_i, column=3, value=r.remitente)
        ws.cell(row=row_i, column=4, value=r.asunto)

        nivel = r.nivel_riesgo or ""
        c = ws.cell(row=row_i, column=5, value=nivel.upper())
        if nivel in RISK_COLORS:
            c.fill = PatternFill("solid", fgColor=RISK_COLORS[nivel])
            c.font = Font(color="FFFFFF", bold=True)
        c.alignment = CENTER

        ws.cell(row=row_i, column=6, value=r.porcentaje)
        ws.cell(row=row_i, column=7, value="; ".join(r.indicadores) if r.indicadores else "")
        ws.cell(row=row_i, column=8, value=r.recomendacion)

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf
