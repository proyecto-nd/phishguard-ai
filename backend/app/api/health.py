"""
Endpoint de salud (health check).
Útil para verificar que el backend está corriendo y, más adelante,
para monitoreo de disponibilidad (RNF-05 — 99% de disponibilidad).
"""
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check():
    return {"status": "ok", "service": "PhishGuard AI API"}
