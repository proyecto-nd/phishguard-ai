"""
Dependencias FastAPI reutilizables.
Implementa autenticación JWT y RBAC (Fase 3).
"""
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User

_bearer = HTTPBearer(auto_error=True)


# ── Autenticación base ─────────────────────────────────────────────────────────

def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """
    Decodifica el JWT del header Authorization: Bearer <token>
    y devuelve el User activo correspondiente.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido o expirado.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(credentials.credentials)
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None or not user.activo:
        raise credentials_exception
    return user


# ── RBAC ───────────────────────────────────────────────────────────────────────

def require_admin(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Solo el rol 'admin' puede acceder al endpoint decorado con esta dependencia."""
    if current_user.rol != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acción reservada para Administradores.",
        )
    return current_user


def require_analista_or_above(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    """Permite acceso a roles 'admin' y 'analista'; deniega a 'usuario'."""
    if current_user.rol not in ("admin", "analista"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acción reservada para Analistas y Administradores.",
        )
    return current_user


# ── Anotaciones reutilizables ──────────────────────────────────────────────────

CurrentUser    = Annotated[User, Depends(get_current_user)]
CurrentAdmin   = Annotated[User, Depends(require_admin)]
CurrentAnalista = Annotated[User, Depends(require_analista_or_above)]
DbSession      = Annotated[Session, Depends(get_db)]
