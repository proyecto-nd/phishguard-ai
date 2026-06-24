"""
Schemas Pydantic para usuarios.
"""
import re
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

# Política de contraseñas robusta (RN-01)
_PASSWORD_RE = re.compile(
    r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+\[\]{}|;:',.<>?/`~]).{8,}$"
)

VALID_ROLES = {"admin", "analista", "usuario"}


# ── Base y lectura ─────────────────────────────────────────────────────────────

class UserPublic(BaseModel):
    """Datos del usuario que pueden exponerse al cliente (sin contraseña ni hash)."""
    model_config = ConfigDict(from_attributes=True)

    id:         str
    nombre:     str
    correo:     EmailStr
    rol:        str
    activo:     bool
    created_at: datetime


class UserDetail(UserPublic):
    """Datos extendidos (solo para Administrador)."""
    failed_attempts: int
    locked_until:    Optional[datetime]
    updated_at:      datetime


# ── Creación ───────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    nombre:   str
    correo:   EmailStr
    password: str
    rol:      str = "usuario"

    @field_validator("nombre")
    @classmethod
    def nombre_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("El nombre no puede estar vacío.")
        if len(v) > 100:
            raise ValueError("El nombre no puede exceder 100 caracteres.")
        return v

    @field_validator("password")
    @classmethod
    def password_policy(cls, v: str) -> str:
        if not _PASSWORD_RE.match(v):
            raise ValueError(
                "La contraseña debe tener al menos 8 caracteres, "
                "una mayúscula, una minúscula, un dígito y un carácter especial."
            )
        return v

    @field_validator("rol")
    @classmethod
    def rol_valid(cls, v: str) -> str:
        if v not in VALID_ROLES:
            raise ValueError(f"Rol inválido. Valores permitidos: {', '.join(VALID_ROLES)}")
        return v


# ── Actualización ──────────────────────────────────────────────────────────────

class UserUpdate(BaseModel):
    nombre:   Optional[str]   = None
    correo:   Optional[EmailStr] = None
    rol:      Optional[str]   = None
    activo:   Optional[bool]  = None
    password: Optional[str]   = None

    @field_validator("nombre")
    @classmethod
    def nombre_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("El nombre no puede estar vacío.")
        return v

    @field_validator("password")
    @classmethod
    def password_policy(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not _PASSWORD_RE.match(v):
            raise ValueError(
                "La contraseña debe tener al menos 8 caracteres, "
                "una mayúscula, una minúscula, un dígito y un carácter especial."
            )
        return v

    @field_validator("rol")
    @classmethod
    def rol_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_ROLES:
            raise ValueError(f"Rol inválido. Valores permitidos: {', '.join(VALID_ROLES)}")
        return v
