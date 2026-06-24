"""initial schema — users, email_analyses, audit_logs

Revision ID: 0001
Revises:
Create Date: 2026-06-20
"""
from typing import Sequence, Union

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── users ──────────────────────────────────────────────────────────────────
    op.create_table(
        "users",
        sa.Column("id",              sa.String(36),  primary_key=True),
        sa.Column("nombre",          sa.String(100), nullable=False),
        sa.Column("correo",          sa.String(254), nullable=False),
        sa.Column("password_hash",   sa.String(60),  nullable=False),
        sa.Column("rol",             sa.String(20),  nullable=False, server_default="usuario"),
        sa.Column("activo",          sa.Boolean(),   nullable=False, server_default=sa.true()),
        sa.Column("failed_attempts", sa.Integer(),   nullable=False, server_default="0"),
        sa.Column("locked_until",    sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at",      sa.DateTime(timezone=True), nullable=False,
                  server_default=sa.func.now()),
        sa.Column("updated_at",      sa.DateTime(timezone=True), nullable=False,
                  server_default=sa.func.now()),
    )
    op.create_index("ix_users_correo", "users", ["correo"], unique=True)

    # ── email_analyses ─────────────────────────────────────────────────────────
    op.create_table(
        "email_analyses",
        sa.Column("id",           sa.String(36),  primary_key=True),
        sa.Column("user_id",      sa.String(36),  sa.ForeignKey("users.id", ondelete="CASCADE"),
                  nullable=False),
        sa.Column("remitente",    sa.String(254), nullable=False),
        sa.Column("asunto",       sa.String(998), nullable=False),
        sa.Column("contenido",    sa.Text(),      nullable=False),
        sa.Column("nivel_riesgo", sa.String(10),  nullable=False),
        sa.Column("porcentaje",   sa.Integer(),   nullable=False),
        # JSONB en PostgreSQL para mejor rendimiento en consultas JSON
        sa.Column("indicadores",  postgresql.JSONB(astext_type=sa.Text()), nullable=False,
                  server_default="[]"),
        sa.Column("descripcion",  sa.Text(),      nullable=True),
        sa.Column("recomendacion", sa.Text(),     nullable=False),
        sa.Column("fecha",        sa.DateTime(timezone=True), nullable=False,
                  server_default=sa.func.now()),
    )
    op.create_index("ix_email_analyses_user_id", "email_analyses", ["user_id"])

    # ── audit_logs ─────────────────────────────────────────────────────────────
    op.create_table(
        "audit_logs",
        sa.Column("id",         sa.String(36),  primary_key=True),
        sa.Column("user_id",    sa.String(36),  sa.ForeignKey("users.id", ondelete="SET NULL"),
                  nullable=True),
        sa.Column("ip_address", sa.String(45),  nullable=False),
        sa.Column("accion",     sa.String(60),  nullable=False),
        sa.Column("resultado",  sa.String(10),  nullable=False),
        sa.Column("detalle",    postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("timestamp",  sa.DateTime(timezone=True), nullable=False,
                  server_default=sa.func.now()),
    )
    op.create_index("ix_audit_logs_user_id",  "audit_logs", ["user_id"])
    op.create_index("ix_audit_logs_timestamp", "audit_logs", ["timestamp"])


def downgrade() -> None:
    op.drop_table("audit_logs")
    op.drop_table("email_analyses")
    op.drop_table("users")
