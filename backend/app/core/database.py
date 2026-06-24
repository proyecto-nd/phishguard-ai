"""
Configuración de SQLAlchemy: engine, sesión y Base declarativa.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


engine = create_engine(
    settings.database_url,
    # Forzar UTF-8 en la conexión (necesario en Windows con PostgreSQL en español)
    connect_args={"client_encoding": "utf8"},
    # Pool ajustado para entorno de desarrollo; en producción (Fase 9) aumentar
    pool_pre_ping=True,   # verifica la conexión antes de usarla
    pool_recycle=300,     # recicla conexiones cada 5 min para evitar timeouts
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base declarativa compartida por todos los modelos."""
    pass


def get_db():
    """Dependencia FastAPI: entrega una sesión de BD y la cierra al terminar."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
