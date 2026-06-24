"""
Rutas de autenticación.

POST /api/v1/auth/login  → valida credenciales, devuelve JWT
GET  /api/v1/auth/me     → perfil del usuario autenticado
"""
from fastapi import APIRouter, HTTPException, Request, status

from app.api.deps import CurrentUser, DbSession
from app.core.security import hash_password, verify_password
from app.middleware.rate_limit import limiter
from app.models.user import User
from app.schemas.auth import LoginRequest, ProfileUpdate, TokenResponse
from app.schemas.user import UserPublic
from app.services.auth_service import authenticate_user, build_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse, status_code=status.HTTP_200_OK)
@limiter.limit("5/minute")
def login(body: LoginRequest, request: Request, db: DbSession):
    """
    Autentica al usuario con correo y contraseña.
    Aplica bloqueo de cuenta tras 3 intentos fallidos (RN-01).
    Registra el intento en la bitácora de auditoría (RN-03).
    """
    try:
        user = authenticate_user(db, correo=body.correo, password=body.password, request=request)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = build_token(user)
    return TokenResponse(access_token=token, user=UserPublic.model_validate(user))


@router.get("/me", response_model=UserPublic)
def get_me(current_user: CurrentUser):
    return UserPublic.model_validate(current_user)


@router.put("/me", response_model=UserPublic)
def update_profile(body: ProfileUpdate, current_user: CurrentUser, db: DbSession):
    if body.correo and str(body.correo) != current_user.correo:
        exists = db.query(User).filter(
            User.correo == str(body.correo), User.id != current_user.id
        ).first()
        if exists:
            raise HTTPException(status.HTTP_409_CONFLICT, "Ya existe un usuario con ese correo.")

    if body.password_nuevo:
        if not body.password_actual:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Ingrese su contraseña actual para cambiarla.")
        if not verify_password(body.password_actual, current_user.password_hash):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "La contraseña actual es incorrecta.")
        current_user.password_hash = hash_password(body.password_nuevo)

    if body.nombre is not None:
        current_user.nombre = body.nombre.strip()
    if body.correo is not None:
        current_user.correo = str(body.correo)

    db.commit()
    db.refresh(current_user)
    return UserPublic.model_validate(current_user)
