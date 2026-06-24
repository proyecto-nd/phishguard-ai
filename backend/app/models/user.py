import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String, func

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id             = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    nombre         = Column(String(100), nullable=False)
    correo         = Column(String(254), unique=True, nullable=False, index=True)
    password_hash  = Column(String(60), nullable=False)   # BCrypt output is always 60 chars
    rol            = Column(String(20), nullable=False, default="usuario")  # admin | analista | usuario
    activo         = Column(Boolean, nullable=False, default=True)

    # Bloqueo de cuenta (RN-01)
    failed_attempts = Column(Integer, nullable=False, default=0)
    locked_until    = Column(DateTime(timezone=True), nullable=True)

    # Auditoría de fila
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())

    @property
    def is_locked(self) -> bool:
        if self.locked_until is None:
            return False
        lu = self.locked_until
        # SQLite devuelve datetimes sin tzinfo; PostgreSQL los devuelve con tzinfo.
        # Normalizamos siempre a UTC para comparar correctamente en ambos entornos.
        if lu.tzinfo is None:
            lu = lu.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) < lu
