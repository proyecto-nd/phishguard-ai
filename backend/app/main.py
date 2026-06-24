from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.middleware.rate_limit import limiter
from app.api import health, auth, users, analysis, audit, settings as settings_routes

app = FastAPI(
    title="PhishGuard AI API",
    description="Sistema de detección de correos phishing mediante IA",
    version="0.5.0",
)

# ── Rate limiting ──────────────────────────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Security headers ───────────────────────────────────────────────────────────
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    if settings.environment == "production":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# ── Rutas ──────────────────────────────────────────────────────────────────────
app.include_router(health.router,    prefix="/api/v1")
app.include_router(auth.router,      prefix="/api/v1")    # POST /api/v1/auth/login
app.include_router(users.router,     prefix="/api/v1")    # CRUD /api/v1/users
app.include_router(analysis.router,  prefix="/api/v1")    # POST /api/v1/analysis/analyze | GET /history | GET /export/excel
app.include_router(audit.router,     prefix="/api/v1")    # GET /api/v1/audit/logs | GET /api/v1/audit/export/excel
app.include_router(settings_routes.router, prefix="/api/v1")  # GET/PUT /api/v1/settings/ai
