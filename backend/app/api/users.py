"""
Rutas de gestión de usuarios — exclusivo para rol 'admin'.

GET    /api/v1/users         → lista todos los usuarios
POST   /api/v1/users         → crea un usuario
GET    /api/v1/users/{id}    → detalle de un usuario
PUT    /api/v1/users/{id}    → actualiza nombre/correo/rol/activo/contraseña
DELETE /api/v1/users/{id}    → soft-delete (activo=False)
POST   /api/v1/users/{id}/unlock → desbloquea cuenta bloqueada
"""
from fastapi import APIRouter, Request, status

from app.api.deps import CurrentAdmin, CurrentAnalista, DbSession
from app.schemas.user import UserCreate, UserDetail, UserUpdate
from app.services import user_service

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserDetail])
def list_users(current_user: CurrentAnalista, db: DbSession):
    return user_service.get_all_users(db)


@router.post("", response_model=UserDetail, status_code=status.HTTP_201_CREATED)
def create_user(body: UserCreate, request: Request, current_user: CurrentAdmin, db: DbSession):
    return user_service.create_user(db, data=body, actor_id=current_user.id, request=request)


@router.get("/{user_id}", response_model=UserDetail)
def get_user(user_id: str, current_user: CurrentAdmin, db: DbSession):
    return user_service.get_user_by_id(db, user_id)


@router.put("/{user_id}", response_model=UserDetail)
def update_user(
    user_id: str, body: UserUpdate, request: Request,
    current_user: CurrentAdmin, db: DbSession,
):
    return user_service.update_user(db, user_id=user_id, data=body,
                                    actor_id=current_user.id, request=request)


@router.delete("/{user_id}", response_model=UserDetail)
def deactivate_user(user_id: str, request: Request, current_user: CurrentAdmin, db: DbSession):
    return user_service.deactivate_user(db, user_id=user_id,
                                        actor_id=current_user.id, request=request)


@router.post("/{user_id}/unlock", response_model=UserDetail)
def unlock_user(user_id: str, request: Request, current_user: CurrentAdmin, db: DbSession):
    return user_service.unlock_user(db, user_id=user_id,
                                    actor_id=current_user.id, request=request)
