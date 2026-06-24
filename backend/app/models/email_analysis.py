import uuid

from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, Text, func

from app.core.database import Base


class EmailAnalysis(Base):
    __tablename__ = "email_analyses"

    id             = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id        = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Datos del correo analizado (RF-02)
    remitente      = Column(String(254), nullable=False)
    asunto         = Column(String(998), nullable=False)   # RFC 5322 max subject length
    contenido      = Column(Text, nullable=False)

    # Resultado del análisis de IA (RF-03, RF-04, RF-05, RF-06)
    nivel_riesgo   = Column(String(10), nullable=False)    # alto | medio | bajo
    porcentaje     = Column(Integer, nullable=False)        # 0-100
    indicadores    = Column(JSON, nullable=False, default=list)   # lista de strings
    descripcion    = Column(Text, nullable=True)            # resumen corto del nivel de riesgo
    recomendacion  = Column(Text, nullable=False)

    # Timestamp inmutable (la fecha de análisis nunca se edita)
    fecha          = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

