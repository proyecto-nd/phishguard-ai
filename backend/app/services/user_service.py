from fastapi import HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.core.utils import get_ip
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate


def get_all_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.created_at.desc()).all()


def get_user_by_id(db: Session, user_id: str) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado.")
    return user


def create_user(db: Session, data: UserCreate, actor_id: str, request: Request) -> User:
    if db.query(User).filter(User.correo == data.correo).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese correo electrónico.",
        )
    user = User(
        nombre=data.nombre,
        correo=data.correo,
        password_hash=hash_password(data.password),
        rol=data.rol,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    _audit(db, actor_id=actor_id, ip=get_ip(request), accion="USER_CREATE",
           detalle={"nuevo_usuario_id": user.id, "correo": user.correo, "rol": user.rol})
    return user


def update_user(db: Session, user_id: str, data: UserUpdate, actor_id: str, request: Request) -> User:
    user = get_user_by_id(db, user_id)

    if data.correo and data.correo != user.correo:
        if db.query(User).filter(User.correo == data.correo, User.id != user_id).first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe un usuario con ese correo electrónico.",
            )

    changes: dict = {}
    if data.nombre  is not None: user.nombre  = data.nombre;  changes["nombre"]  = data.nombre
    if data.correo  is not None: user.correo  = data.correo;  changes["correo"]  = data.correo
    if data.rol     is not None: user.rol     = data.rol;     changes["rol"]     = data.rol
    if data.activo  is not None: user.activo  = data.activo;  changes["activo"]  = data.activo
    if data.password is not None:
        user.password_hash = hash_password(data.password)
        changes["password"] = "actualizada"

    db.commit()
    db.refresh(user)
    _audit(db, actor_id=actor_id, ip=get_ip(request), accion="USER_UPDATE",
           detalle={"usuario_id": user_id, "cambios": changes})
    return user


def deactivate_user(db: Session, user_id: str, actor_id: str, request: Request) -> User:
    """Soft-delete: marca activo=False en lugar de eliminar el registro."""
    if user_id == actor_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puede desactivar su propia cuenta.",
        )
    user = get_user_by_id(db, user_id)
    user.activo = False
    db.commit()
    db.refresh(user)
    _audit(db, actor_id=actor_id, ip=get_ip(request), accion="USER_DEACTIVATE",
           detalle={"usuario_id": user_id, "correo": user.correo})
    return user


def unlock_user(db: Session, user_id: str, actor_id: str, request: Request) -> User:
    """Desbloquea manualmente una cuenta bloqueada por exceso de intentos."""
    user = get_user_by_id(db, user_id)
    user.failed_attempts = 0
    user.locked_until = None
    db.commit()
    db.refresh(user)
    _audit(db, actor_id=actor_id, ip=get_ip(request), accion="USER_UNLOCK",
           detalle={"usuario_id": user_id})
    return user


# ── Helpers ────────────────────────────────────────────────────────────────────

def _audit(db: Session, *, actor_id: str, ip: str, accion: str, detalle: dict | None = None) -> None:
    log = AuditLog(user_id=actor_id, ip_address=ip, accion=accion,
                   resultado="success", detalle=detalle)
    db.add(log)
    db.commit()


