# PhishGuard AI

Sistema de detección de correos phishing mediante inteligencia artificial.

Este repositorio sigue el plan de desarrollo por fases (ver `docs/Plan_Desarrollo_PhishGuard_AI.md`).
Estado actual: **Fase 0 completada — estructura base y entorno listos.**

## Estructura del proyecto

```
phishguard-ai/
├── frontend/        # HTML + CSS + JS (sin framework)
├── backend/          # API en Python + FastAPI
├── docs/              # Documentación del proyecto
├── .env.example       # Plantilla de variables de entorno
└── docker-compose.yml # (se añade en fases posteriores)
```

## Cómo levantar el backend (desarrollo)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # En Windows: venv\Scripts\activate
pip install -r requirements.txt

# Copiar variables de entorno
cp ../.env.example .env
# Editar backend/.env con tus valores reales (DB, JWT secret, API key de IA)

# Levantar el servidor
uvicorn app.main:app --reload
```

La API quedará disponible en `http://localhost:8000`.
Documentación interactiva automática (Swagger): `http://localhost:8000/docs`.

Verifica que todo funciona:
```bash
curl http://localhost:8000/api/v1/health
# {"status": "ok", "service": "PhishGuard AI API"}
```

Ejecutar pruebas:
```bash
cd backend
pytest
```

## Cómo levantar el frontend (desarrollo)

No requiere build ni instalación. Basta con servir la carpeta `frontend/` con cualquier
servidor estático, por ejemplo:

- Extensión "Live Server" de VS Code, o
- `python -m http.server 5500` desde la carpeta `frontend/`

Abre `http://localhost:5500` en el navegador.

> Importante: el puerto/origen que uses aquí debe coincidir con `FRONTEND_ORIGIN`
> en `backend/.env` para que el CORS del backend lo permita.

## Convenciones del proyecto

- **API**: todas las rutas bajo el prefijo `/api/v1/...`, respuestas en JSON.
- **Commits**: se recomienda Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- **Ramas**: `main` (estable) y `develop` (integración); ramas de feature desde `develop`.
- **Roles fase 1**: Administrador, Analista, Usuario (ver matriz de permisos en `docs/`).

## Próximos pasos

Ver Fase 1 del plan de desarrollo: construcción de las interfaces (Login, Inicio/Analizador,
Historial, Ajustes) con datos estáticos, fiel al mockup del documento de especificaciones.
