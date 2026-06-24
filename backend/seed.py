"""
Script de siembra inicial (Phase 3).
Crea los tres usuarios de prueba si la tabla 'users' está vacía.

Uso:
    cd backend
    python seed.py
"""
import sys
import os

# Añadir backend/ al path
sys.path.insert(0, os.path.dirname(__file__))

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


SEED_USERS = [
    {
        "nombre":   "Administrador PhishGuard",
        "correo":   "admin@phishguard.edu.ec",
        "password": "Admin123!",
        "rol":      "admin",
    },
    {
        "nombre":   "Analista de Seguridad",
        "correo":   "analista@phishguard.edu.ec",
        "password": "Analista123!",
        "rol":      "analista",
    },
    {
        "nombre":   "Usuario Institucional",
        "correo":   "usuario@phishguard.edu.ec",
        "password": "Usuario123!",
        "rol":      "usuario",
    },
]


def seed() -> None:
    db = SessionLocal()
    try:
        existing = db.query(User).count()
        if existing > 0:
            print(f"[seed] Ya existen {existing} usuario(s). No se realizaron cambios.")
            return

        for data in SEED_USERS:
            user = User(
                nombre=data["nombre"],
                correo=data["correo"],
                password_hash=hash_password(data["password"]),
                rol=data["rol"],
            )
            db.add(user)
            print(f"[seed] Creando usuario: {data['correo']} [{data['rol']}]")

        db.commit()
        print("[seed] ✓ Usuarios de prueba creados exitosamente.")
        print()
        print("  Credenciales de prueba:")
        for u in SEED_USERS:
            print(f"    {u['correo']}  /  {u['password']}")
    except Exception as exc:
        db.rollback()
        print(f"[seed] ERROR: {exc}")
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    seed()
