from datetime import datetime, timedelta, timezone

from fastapi import Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.core.utils import get_ip
from app.models.audit_log import AuditLog
from app.models.user import User


def authenticate_user(db: Session, correo: str, password: str, request: Request) -> User:
    ip = get_ip(request)
    user = db.query(User).filter(User.correo == correo).first()

    if user is None:
        _write_audit(db, user_id=None, ip=ip, accion="AUTH_LOGIN_FAILURE",
                     detalle={"correo_intentado": correo, "razon": "usuario no encontrado"})
        raise ValueError("Credenciales incorrectas.")

    if not user.activo:
        _write_audit(db, user_id=user.id, ip=ip, accion="AUTH_LOGIN_FAILURE",
                     detalle={"razon": "cuenta desactivada"})
        raise ValueError("La cuenta está desactivada. Contacte a su administrador.")

    if user.is_locked:
        _write_audit(db, user_id=user.id, ip=ip, accion="AUTH_LOGIN_FAILURE",
                     detalle={"razon": "cuenta bloqueada"})
        raise ValueError(
            "La cuenta está bloqueada temporalmente por exceso de intentos fallidos. "
            "Intente de nuevo más tarde o contacte a su administrador."
        )

    if not verify_password(password, user.password_hash):
        _increment_failed(db, user)
        if user.is_locked:
            _write_audit(db, user_id=user.id, ip=ip, accion="AUTH_ACCOUNT_LOCKED",
                         detalle={"intentos": user.failed_attempts})
            raise ValueError(
                "Cuenta bloqueada por exceso de intentos fallidos. "
                f"Intente de nuevo en {settings.account_lockout_minutes} minutos."
            )
        remaining = settings.account_lockout_attempts - user.failed_attempts
        _write_audit(db, user_id=user.id, ip=ip, accion="AUTH_LOGIN_FAILURE",
                     detalle={"intentos_fallidos": user.failed_attempts})
        raise ValueError(
            f"Credenciales incorrectas. Le quedan {remaining} intento(s) antes del bloqueo."
        )

    # Éxito
    _reset_failed(db, user)
    _write_audit(db, user_id=user.id, ip=ip, accion="AUTH_LOGIN_SUCCESS")
    return user


def build_token(user: User) -> str:
    return create_access_token({"sub": user.id, "rol": user.rol})


# ── Helpers privados ───────────────────────────────────────────────────────────

def _increment_failed(db: Session, user: User) -> None:
    user.failed_attempts += 1
    if user.failed_attempts >= settings.account_lockout_attempts:
        user.locked_until = datetime.now(timezone.utc) + timedelta(
            minutes=settings.account_lockout_minutes
        )
    db.commit()
    db.refresh(user)


def _reset_failed(db: Session, user: User) -> None:
    if user.failed_attempts > 0 or user.locked_until is not None:
        user.failed_attempts = 0
        user.locked_until = None
        db.commit()


def _write_audit(
    db: Session,
    *,
    user_id: str | None,
    ip: str,
    accion: str,
    resultado: str = "success",
    detalle: dict | None = None,
) -> None:
    if accion.endswith("FAILURE") or accion.endswith("LOCKED"):
        resultado = "failure"
    log = AuditLog(user_id=user_id, ip_address=ip, accion=accion,
                   resultado=resultado, detalle=detalle)
    db.add(log)
    db.commit()


