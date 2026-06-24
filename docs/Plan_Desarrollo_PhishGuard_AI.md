# Plan de Desarrollo — PhishGuard AI
### Sistema de Detección de Correos Phishing mediante Inteligencia Artificial

---

## 0. Resumen ejecutivo y decisiones base

Este plan se construyó a partir del documento de auditoría/especificación entregado (19 páginas), tomando en cuenta los mockups de interfaz, el diagrama de procesos, la matriz de roles, los requerimientos funcionales/no funcionales y las reglas de negocio definidas.

**Decisiones confirmadas contigo:**

| Decisión | Elección |
|---|---|
| Esquema de roles inicial | 3 roles (Administrador, Analista, Usuario) — los 5 roles de la sección 10 quedan como ampliación futura |
| Frontend | HTML5 + CSS3 + JavaScript (vanilla), tu stack actual, organizado de forma modular |
| Backend | Python + FastAPI |
| Prioridad | Interfaces y funcionamiento primero, backend/IA real después |

**Nota sobre roles:** el documento original tiene una inconsistencia (sección 10 define 5 roles, el anexo de matriz define 3). Empezamos con los 3 del anexo porque son los que tienen permisos explícitos definidos, y dejamos preparada la arquitectura para escalar a 5 sin refactorizar (ver Fase 10).

---

## 1. Stack tecnológico recomendado

### Frontend (lo que ya manejas, sin añadir curva de aprendizaje)
- **HTML5 + CSS3 + JavaScript ES6+ (módulos nativos, sin framework)**
- Organización por componentes manuales: cada vista en su propio HTML/CSS/JS, con un `app.js` que maneja ruteo simple (SPA ligera con `history.pushState` o multi-página clásica — lo definimos en Fase 1).
- Librerías ligeras vía CDN, **solo si aportan valor real**:
  - `Chart.js` → gráficos de estadísticas en reportes/historial.
  - `jsPDF` o `SheetJS` → exportar reportes a PDF/Excel desde el navegador (RF-08, salida "Reportes en PDF/Excel").
  - Ninguna librería de UI pesada (Bootstrap/Tailwind) es obligatoria; el mockup tiene un diseño dark/custom que se replica mejor con CSS propio (variables CSS, grid/flexbox).

> Razonamiento: como ya dominas HTML/CSS/JS, evitamos el costo de aprender un framework nuevo en paralelo a entregar el proyecto. Si más adelante el equipo crece o la complejidad de estado lo justifica, migrar a una SPA con framework es un paso natural sin perder el diseño ya construido.

### Backend
- **Python 3.11+ con FastAPI** (confirmado)
- `Pydantic` → validación de esquemas (entrada/salida), clave para RN-01 y sanitización de inputs.
- `SQLAlchemy` (ORM) + `Alembic` (migraciones)
- `PostgreSQL` → base de datos relacional (transacciones, integridad referencial entre usuarios, análisis, bitácoras)
- `python-jose` o `PyJWT` → tokens JWT
- `passlib[bcrypt]` → hash de contraseñas (BCrypt, según el documento)
- `slowapi` o middleware propio → Rate Limiting (mitigación DDoS, sección 14)
- `python-dotenv` → variables de entorno (API keys, nunca hardcodeadas)

### Motor de IA
- Integración vía API externa configurable (igual que el mockup de "Ajustes → Endpoint de la API / API Key"), por ejemplo OpenAI, Anthropic (Claude) o un modelo propio.
- Diseñar el backend con un **adaptador/interfaz desacoplada** (`AnalysisEngine`), para poder cambiar de proveedor sin tocar el resto del sistema (mitiga el riesgo "Dependencia de Proveedor" del documento).

### Infraestructura / otros
- `Docker` + `docker-compose` (Postgres + API + frontend servido estático) → facilita despliegue y pruebas reproducibles.
- `Redis` (opcional, fase de endurecimiento) → control de intentos fallidos y rate limiting distribuido.

---

## 2. Arquitectura general

```
┌─────────────────────────────┐
│   FRONTEND (HTML/CSS/JS)    │
│  Login | Inicio | Historial │
│  | Ajustes                  │
└──────────────┬──────────────┘
               │ fetch() / REST JSON (HTTPS)
┌──────────────▼──────────────┐
│        BACKEND (FastAPI)     │
│ ┌───────────┬──────────────┐ │
│ │   Auth/    │   Servicios  │ │
│ │   RBAC     │   de Negocio │ │
│ └───────────┴──────────────┘ │
│   Middleware: logging,       │
│   rate limiting, validación  │
└──────┬────────────────┬─────┘
       │                │
┌──────▼─────┐   ┌──────▼───────────┐
│ PostgreSQL  │   │ AnalysisEngine    │
│ (usuarios,  │   │ (adaptador a API  │
│ análisis,   │   │ de IA externa)    │
│ bitácora)   │   └───────────────────┘
└─────────────┘
```

Capas dentro del backend: **rutas (API) → servicios (lógica de negocio) → repositorios (acceso a datos)**, con un middleware transversal de auditoría que registra cada acción crítica (RN-03).

---

## 3. Roles y permisos (fase 1)

| Funcionalidad | Administrador | Analista | Usuario |
|---|:---:|:---:|:---:|
| Iniciar sesión | ✅ | ✅ | ✅ |
| Analizar correo | ✅ | ✅ | ✅ |
| Ver resultado | ✅ | ✅ | ✅ |
| Consultar historial | ✅ | ✅ | ❌ |
| Generar reportes | ✅ | ✅ | ❌ |
| Gestionar usuarios | ✅ | ❌ | ❌ |
| Eliminar registros | ✅ | ❌ | ❌ |
| Ver bitácoras de auditoría | ✅ | ✅ | ❌ |
| Configurar sistema | ✅ | ❌ | ❌ |

Esta tabla se implementa como una matriz de permisos en backend (decorador/dependencia de FastAPI por rol), **no solo se oculta en el frontend** — el frontend oculta botones por UX, pero el backend siempre vuelve a validar (defensa en profundidad).

---

## 4. Estructura de carpetas propuesta

```
phishguard-ai/
├── frontend/
│   ├── index.html              (login)
│   ├── pages/
│   │   ├── inicio.html         (analizador)
│   │   ├── historial.html
│   │   └── ajustes.html
│   ├── css/
│   │   ├── variables.css       (paleta dark, tipografía)
│   │   ├── base.css
│   │   └── components.css      (cards, badges, modales)
│   ├── js/
│   │   ├── api.js              (capa de llamadas fetch al backend)
│   │   ├── auth.js
│   │   ├── inicio.js
│   │   ├── historial.js
│   │   ├── ajustes.js
│   │   └── mocks.js            (datos simulados, fase 1-2)
│   └── assets/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── core/                (config, seguridad, jwt)
│   │   ├── models/               (SQLAlchemy)
│   │   ├── schemas/              (Pydantic)
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── analysis.py
│   │   │   ├── history.py
│   │   │   ├── users.py
│   │   │   └── audit.py
│   │   ├── services/
│   │   │   ├── analysis_engine.py   (adaptador IA)
│   │   │   ├── auth_service.py
│   │   │   └── report_service.py
│   │   └── middleware/
│   │       ├── audit_logger.py
│   │       └── rate_limit.py
│   ├── alembic/
│   ├── requirements.txt
│   └── tests/
├── docker-compose.yml
└── docs/
```

---

## 5. Plan de fases (prioridad: interfaces y funcionamiento primero)

### **Fase 0 — Preparación (2-3 días)**
Objetivo: dejar todo listo para empezar a construir sin fricción.
- [ ] Crear repositorio Git (con `.gitignore`, ramas `main`/`develop`)
- [ ] Definir estructura de carpetas (sección 4)
- [ ] Definir guía de estilo visual a partir del mockup: paleta de colores (dark navy `#0d1b2a`-ish, acentos azul/rojo/verde/amarillo para riesgo), tipografía, espaciados → documentarlo en `variables.css`
- [ ] Configurar entorno Python (venv, FastAPI, requirements.txt base)
- [ ] Acordar convención de nombres de API (`/api/v1/...`) y formato de respuesta JSON estándar

**Entregable:** repositorio inicial + paleta/tipografía definida.

---

### **Fase 1 — Interfaces (UI) con datos estáticos (1.5-2 semanas)** 🎯 *Prioridad #1*
Objetivo: construir **todas las pantallas tal como están en el mockup**, navegables, responsivas, sin lógica real (datos quemados/estáticos).

Pantallas a construir (basadas en el documento):
- [ ] **Login** (no estaba en el mockup explícito pero es obligatorio por RN-01: usuario/correo + contraseña, mensaje de error, bloqueo tras 3 intentos — visual únicamente en esta fase)
- [ ] **Inicio / Analizador de correo**
  - Panel izquierdo: formulario (Remitente, Asunto, Contenido del correo)
  - Botones: "Analizar Correo", "Limpiar Campos", "Cargar Ejemplo"
  - Panel derecho: resultado (nivel de riesgo con color, % de amenaza con barra, indicadores detectados con íconos, recomendación, botón "Exportar Reporte PDF")
  - Barra superior: navegación Inicio / Historial / Ajustes + estado del sistema
- [ ] **Historial**
  - Filtros: rango de fechas, nivel de riesgo (Todos/Alto/Medio/Bajo), búsqueda por remitente
  - Tabla: Fecha y Hora, Remitente, Nivel de Riesgo (badge de color), % de Amenaza, Acciones (ver/descargar)
- [ ] **Ajustes**
  - Conexión del motor de IA: Endpoint de la API, API Key/Token, botón "Probar Conexión"
  - Sensibilidad de riesgo: sliders Bajo/Medio/Alto
- [ ] Componentes reutilizables: navbar, badge de riesgo (rojo/amarillo/verde), card, modal de confirmación, toast de notificación
- [ ] Estados visuales: loading (analizando…), vacío (sin historial), error
- [ ] Responsive básico (escritorio + tablet, ya que es uso institucional)

**Entregable:** sitio navegable completo, visualmente fiel al mockup, sin backend.

---

### **Fase 2 — Funcionalidad frontend con datos simulados (1 semana)**
Objetivo: que la interfaz "funcione" de extremo a extremo usando JS puro y un mock de datos (`mocks.js`), antes de tener backend real. Esto te permite validar la experiencia de usuario rápido.
- [ ] Validación de formulario (campos requeridos, formato de email) — RF-02, RNF-07 (mensajes de error claros)
- [ ] Simulación de análisis: al dar clic en "Analizar Correo", mostrar loading y luego un resultado simulado (aleatorio o basado en reglas simples tipo "contiene 'urgente' o un link sospechoso → riesgo alto")
- [ ] "Cargar Ejemplo" rellena el formulario con el caso del mockup (banco Pichincha)
- [ ] Historial: filtrar/buscar sobre un arreglo de datos mock en memoria
- [ ] Ajustes: guardar configuración en `localStorage` (temporal, solo para esta fase de maqueta)
- [ ] Exportar reporte PDF con `jsPDF` (con datos simulados)

**Entregable:** prototipo funcional navegable, demostrable a tu docente/cliente, sin depender del backend.

> En este punto ya tienes algo presentable para mostrar avance del proyecto, cumpliendo tu prioridad de "interfaces y funcionamiento" antes de meterte a la complejidad del backend.

---

### **Fase 3 — Backend base: autenticación y estructura (1-1.5 semanas)**
Objetivo: FastAPI funcionando con base de datos real y seguridad de acceso.
- [ ] Modelos de datos: `User` (id, nombre, correo, password_hash, rol, activo), `EmailAnalysis` (id, user_id, remitente, asunto, contenido, nivel_riesgo, porcentaje, indicadores, recomendacion, fecha), `AuditLog` (id, user_id, ip, accion, resultado, timestamp)
- [ ] Migraciones con Alembic
- [ ] Endpoint `/auth/login` → valida credenciales, devuelve JWT
- [ ] Hash de contraseñas con BCrypt (RN-01)
- [ ] Política de contraseñas robusta (validación en backend) (RN-01)
- [ ] Bloqueo de cuenta tras 3 intentos fallidos (RN-01)
- [ ] Middleware de autorización por rol (RBAC) reutilizando la matriz de la sección 3
- [ ] CRUD de usuarios (`/users`) — solo Administrador

**Entregable:** API de autenticación y gestión de usuarios funcionando, probada con Postman/Swagger (FastAPI trae `/docs` automático).

---

### **Fase 4 — Motor de análisis (IA) (1 semana)**
Objetivo: reemplazar la simulación del frontend por un análisis real.
- [ ] Diseñar `AnalysisEngine` como interfaz/adaptador (permite cambiar de proveedor de IA sin romper el resto)
- [ ] Definir el prompt/instrucción para el modelo de IA: debe devolver nivel de riesgo (Bajo/Medio/Alto), % de amenaza, lista de indicadores, recomendación — en formato JSON estructurado
- [ ] Endpoint `/analysis/analyze` (POST): recibe remitente/asunto/contenido, llama al motor de IA, guarda el resultado en BD, responde al frontend
- [ ] Manejo de errores: timeout de la API de IA, respuesta inválida → mensajes claros (RNF-07)
- [ ] Tiempo de respuesta objetivo: < 10-20 segundos (criterio de aceptación / RNF-02)

**Entregable:** endpoint de análisis real, probado con casos de phishing reales y correos legítimos.

---

### **Fase 5 — Integración Frontend ↔ Backend real (3-5 días)**
Objetivo: conectar la UI ya construida (Fase 1-2) con la API real (Fase 3-4), reemplazando los mocks.
- [ ] `api.js`: capa centralizada de `fetch` con manejo de JWT (header `Authorization`), manejo de errores HTTP
- [ ] Login real contra `/auth/login`, guardar token de forma segura (memoria + cookie httpOnly idealmente, no `localStorage` para el token si se puede evitar)
- [ ] Analizador conectado a `/analysis/analyze`
- [ ] Historial conectado a `/analysis/history` con filtros reales (query params: fecha, riesgo, remitente)
- [ ] Ajustes conectados a endpoint de configuración (`/settings`), solo Administrador
- [ ] Control de sesión: expiración por 15 minutos de inactividad (RN — sección 14, "Gestión de Inactividad")
- [ ] Ocultar/deshabilitar opciones de UI según rol (complementa el RBAC del backend)

**Entregable:** sistema end-to-end funcionando con datos reales.

---

### **Fase 6 — Historial, reportes y bitácora de auditoría (1 semana)**
- [ ] Endpoint `/audit/logs` (solo Administrador/Auditor) — RN-03: fecha/hora, user_id, IP, acción, resultado
- [ ] Logs inmutables (sin endpoint de edición/borrado, ni para Administrador) — RN-03
- [ ] Generación de reportes PDF/Excel desde el backend (o reutilizar la versión frontend de Fase 2, mejorada con datos reales) — RF-08, salida "Reportes en PDF/Excel"
- [ ] Vista de bitácora en el frontend para rol Auditor (de cara a la ampliación de roles en Fase 10)

**Entregable:** trazabilidad completa, reportes descargables reales.

---

### **Fase 7 — Seguridad y endurecimiento (1-1.5 semanas)**
Mapeado directo a la sección 14/15 del documento:
- [ ] Sanitización y validación estricta de todos los inputs (Pydantic + escapado) → mitiga inyección de código
- [ ] HTTPS/TLS en despliegue (certificado, configuración del servidor)
- [ ] Rate limiting en endpoints sensibles (login, análisis) → mitiga fuerza bruta y DDoS
- [ ] Variables de entorno para API Keys (nunca en código ni en logs)
- [ ] Cifrado en tránsito (TLS) y en reposo (campos sensibles / backups con AES-256)
- [ ] Política de backups diarios automatizados (23:59) con retención de 30 días — RN-04
- [ ] Revisión de dependencias (escaneo de vulnerabilidades, ej. `pip-audit`)

**Entregable:** sistema endurecido, checklist de seguridad cumplido.

---

### **Fase 8 — Pruebas y validación de criterios de aceptación (1 semana)**
- [ ] Pruebas funcionales por cada RF-01 a RF-10
- [ ] Pruebas de los criterios de aceptación del documento (sección 16): tiempo de respuesta < 10s, disponibilidad, seguridad activa, trazabilidad, integridad de backups
- [ ] Pruebas de roles/permisos (que un Usuario no pueda acceder a endpoints de Administrador, por ejemplo)
- [ ] Pruebas de carga básicas (login + análisis simultáneos)
- [ ] Corrección de bugs

**Entregable:** evidencias de pruebas (capturas, reporte de resultados) — requerido en el criterio "f. Documentación".

---

### **Fase 9 — Documentación y despliegue**
- [ ] Manual de usuario (por rol)
- [ ] Documentación técnica (arquitectura, diagrama de procesos actualizado, diccionario de datos)
- [ ] Dockerización completa (`docker-compose up` debe levantar todo)
- [ ] Despliegue (servidor institucional o cloud, según defina la universidad/proyecto)

---

### **Fase 10 — Ampliación futura (post-entrega)**
- [ ] Migrar de 3 a 5 roles (Usuario Operativo, Supervisor, Auditor Informático, Soporte Técnico) reutilizando el sistema de permisos ya construido
- [ ] Dashboard de Supervisor (estadísticas, escalamiento de incidentes críticos)
- [ ] Reentrenamiento/ajuste periódico del modelo de IA, feeds de amenazas
- [ ] Arquitectura multi-cloud / fallback a motor local (mitigar dependencia de proveedor)

---

## 6. Trazabilidad de requerimientos → fases

| Requerimiento | Fase donde se cubre |
|---|---|
| RF-01 Autenticación | Fase 3, 5 |
| RF-02 Registrar correo (remitente/asunto/contenido) | Fase 1, 2, 5 |
| RF-03 Enviar a IA | Fase 4 |
| RF-04 / RF-05 / RF-06 Mostrar riesgo, % y indicadores | Fase 1, 2, 4, 5 |
| RF-07 Historial | Fase 1, 2, 5, 6 |
| RF-08 Reportes | Fase 2, 6 |
| RF-09 Permisos por tipo de usuario | Fase 3, 5 |
| RF-10 Bitácora de auditoría | Fase 6, 7 |
| RNF-01 UI amigable | Fase 1 |
| RNF-02 Respuesta < 20s | Fase 4, 8 |
| RNF-03 Confidencialidad | Fase 3, 7 |
| RNF-05 Disponibilidad | Fase 7, 9 |
| RNF-06 Integridad | Fase 6, 7 |
| RNF-07 Mensajes de error claros | Fase 1, 2, 5 |
| RNF-08 Historial para auditoría | Fase 6 |
| RNF-09 Escalabilidad | Fase 3 (arquitectura por capas) |
| RNF-12 Confidencialidad/integridad/disponibilidad | Transversal, Fase 7 |

---

## 7. Próximos pasos inmediatos (esta semana)

1. Crear el repositorio y la estructura de carpetas (Fase 0).
2. Definir la paleta de colores y tipografía exacta a partir del mockup (puedo ayudarte a extraerla).
3. Empezar por el **HTML/CSS de la pantalla "Inicio / Analizador"**, que es la pantalla principal del sistema — es el mejor punto de partida porque concentra el formulario, el resultado y los componentes reutilizables (badges, cards) que luego usarás en Historial y Ajustes.

¿Quieres que empecemos ya construyendo el HTML/CSS de la pantalla de Inicio (analizador), siguiendo el diseño del mockup?
