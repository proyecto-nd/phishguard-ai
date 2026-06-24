import uuid

from sqlalchemy import JSON, Column, DateTime, ForeignKey, String, func

from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id         = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id    = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    ip_address = Column(String(45), nullable=False)   # soporte IPv6
    accion     = Column(String(60), nullable=False)   # e.g. AUTH_LOGIN_SUCCESS
    resultado  = Column(String(10), nullable=False)   # success | failure
    detalle    = Column(JSON, nullable=True)           # contexto adicional (correo intentado, etc.)
    timestamp  = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), index=True)

