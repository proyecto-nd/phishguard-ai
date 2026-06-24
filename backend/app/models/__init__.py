# Importar todos los modelos aquí para que Alembic los detecte en autogenerate
from app.models.user import User
from app.models.email_analysis import EmailAnalysis
from app.models.audit_log import AuditLog

__all__ = ["User", "EmailAnalysis", "AuditLog"]
