from typing import Optional

from pydantic import BaseModel, EmailStr, field_validator

from app.schemas.user import UserPublic, _PASSWORD_RE


class LoginRequest(BaseModel):
    correo:   EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserPublic


class ProfileUpdate(BaseModel):
    nombre:          Optional[str]      = None
    correo:          Optional[EmailStr] = None
    password_actual: Optional[str]      = None
    password_nuevo:  Optional[str]      = None

    @field_validator("nombre")
    @classmethod
    def nombre_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("El nombre no puede estar vacío.")
        return v

    @field_validator("password_nuevo")
    @classmethod
    def password_policy(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not _PASSWORD_RE.match(v):
            raise ValueError(
                "La contraseña debe tener al menos 8 caracteres, "
                "una mayúscula, una minúscula, un dígito y un carácter especial."
            )
        return v
