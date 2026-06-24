# PhishGuard AI — Informe de Desarrollo del Sistema

---

## Portada

**Título del proyecto:** PhishGuard AI — Sistema Inteligente de Detección de Correos de Phishing

**Institución:** Universidad Politécnica Salesiana — Ecuador

**Asignatura:** _[completar nombre de la asignatura]_

**Docente:** _[completar nombre del docente]_

**Equipo de desarrollo:**
- Calle Fierro Carla
- Navarrete Angelo
- Pacheco Nato Juan Andrés
- Pinza Micaela
- Toaquiza Gabriel

**Fecha:** 23 de junio de 2026

---

## Resumen (Abstract)

El phishing es una de las amenazas más frecuentes en entornos institucionales: correos que suplantan a entidades de confianza para robar credenciales o datos financieros. El problema es que muchos usuarios no cuentan con criterios claros para distinguir un correo legítimo de uno fraudulento. PhishGuard AI responde a esa necesidad con una aplicación web que analiza correos electrónicos y estima su nivel de riesgo de forma automática.

El sistema permite al usuario ingresar el remitente, el asunto y el contenido de un correo; con esa información, un motor de inteligencia artificial (Google Gemini) evalúa el mensaje y devuelve un nivel de riesgo (alto, medio o bajo), un porcentaje de probabilidad de phishing, los indicadores detectados y una recomendación de acción. La solución se construyó con una arquitectura cliente-servidor: un backend en FastAPI conectado a una base de datos PostgreSQL en la nube (Supabase) y una interfaz web ligera en HTML, CSS y JavaScript.

La metodología fue incremental por fases, desde la estructura inicial hasta la integración real con la IA, el historial de análisis, la bitácora de auditoría y la gestión de usuarios por roles. El resultado es un sistema funcional que detecta correos sospechosos en pocos segundos, conserva un historial consultable y exportable, y aplica controles de seguridad como autenticación, bloqueo de cuentas y registro de auditoría. PhishGuard AI demuestra cómo la inteligencia artificial puede integrarse en una herramienta accesible para fortalecer la cultura de ciberseguridad institucional.

---

## Índice

1. Introducción
2. Marco Teórico o Estado del Arte
3. Desarrollo y Diseño del Sistema
4. Funcionamiento del Sistema (recorrido por páginas y roles)
5. Implementación y Pruebas
6. Conclusiones y Trabajo Futuro
7. Anexos

> _Nota: los números de página se ajustarán al exportar el documento a Word/PDF._

---

## 1. Introducción

### 1.1 Planteamiento del Problema

El correo electrónico sigue siendo el principal canal de comunicación formal en universidades y empresas, y también la puerta de entrada favorita de los atacantes. El **phishing** consiste en enviar correos que aparentan provenir de una fuente confiable (un banco, una universidad, un servicio conocido) para engañar a la víctima y conseguir que entregue información sensible o haga clic en enlaces maliciosos.

El reto es que estos correos son cada vez más convincentes, y la mayoría de usuarios no tiene conocimientos técnicos para identificarlos. Una decisión equivocada —abrir un enlace o ingresar una contraseña— puede comprometer cuentas personales o sistemas completos de la institución. Hace falta una herramienta sencilla que ayude a evaluar, antes de actuar, qué tan peligroso es un correo.

### 1.2 Justificación

Resolver este problema es importante porque la prevención es mucho más barata que la recuperación tras un ataque. PhishGuard AI ofrece una segunda opinión automática y rápida que reduce el factor humano del riesgo.

Los principales beneficiarios son:
- **Usuarios finales**, que obtienen una valoración clara y entendible de un correo sospechoso.
- **Analistas de seguridad**, que pueden revisar el historial de análisis y detectar patrones.
- **La institución**, que gana trazabilidad mediante la bitácora de auditoría y promueve una cultura de ciberseguridad.

### 1.3 Objetivos

**Objetivo General**

Desarrollar un sistema web que, apoyado en inteligencia artificial, analice correos electrónicos y determine su nivel de riesgo de phishing, brindando indicadores y recomendaciones comprensibles para el usuario.

**Objetivos Específicos**
- Diseñar una interfaz clara donde el usuario ingrese los datos del correo y reciba un resultado visual e intuitivo.
- Integrar un motor de inteligencia artificial que clasifique cada correo en alto, medio o bajo riesgo con su respectivo porcentaje.
- Implementar autenticación y control de acceso por roles (Administrador, Analista y Usuario).
- Registrar y conservar un historial de análisis consultable, filtrable y exportable.
- Garantizar la trazabilidad y seguridad mediante una bitácora de auditoría inmutable y mecanismos de protección de cuentas.

---

## 2. Marco Teórico o Estado del Arte

### 2.1 Conceptos Clave

- **Phishing:** técnica de ingeniería social que suplanta identidades confiables para robar información. Sus señales típicas son la urgencia artificial, dominios sospechosos, enlaces acortados, errores de redacción y solicitudes de datos sensibles.
- **Inteligencia Artificial Generativa (LLM):** modelos de lenguaje capaces de "comprender" un texto y razonar sobre él. En este proyecto se usan para interpretar el contenido del correo y emitir un juicio sobre su riesgo, en lugar de depender solo de reglas fijas.
- **Arquitectura cliente-servidor:** separación entre la interfaz que ve el usuario (cliente) y la lógica y los datos (servidor), comunicadas mediante una API.
- **API REST:** conjunto de rutas web a través de las cuales el cliente solicita acciones al servidor (por ejemplo, "analiza este correo" o "dame el historial").
- **RBAC (Control de Acceso Basado en Roles):** modelo de seguridad en el que los permisos dependen del rol del usuario.
- **Autenticación con JWT:** método para mantener la sesión iniciada mediante un "token" firmado que el servidor valida en cada petición.

### 2.2 Tecnologías Utilizadas

| Componente | Tecnología | ¿Por qué se eligió? |
|---|---|---|
| Lógica del servidor (Backend) | **FastAPI (Python)** | Framework moderno, rápido y fácil de documentar; ideal para construir APIs claras. |
| Base de datos | **PostgreSQL en Supabase (nube)** | Base de datos robusta y accesible en línea, sin necesidad de instalar un servidor local; permite trabajo en equipo. |
| Motor de IA | **Google Gemini 2.5 Flash** | Modelo de lenguaje veloz y económico, con disponibilidad gratuita, adecuado para clasificar texto en segundos. |
| Interfaz (Frontend) | **HTML, CSS y JavaScript (sin framework)** | Mantiene el proyecto ligero, comprensible y fácil de desplegar en cualquier navegador. |
| Seguridad | **JWT, hashing de contraseñas, límite de peticiones** | Protegen el acceso, las credenciales y evitan el abuso del sistema. |
| Reportes | **Excel y PDF** | Permiten exportar el historial y los análisis para documentación institucional. |

---

## 3. Desarrollo y Diseño del Sistema

### 3.1 Requerimientos del Sistema

**Requerimientos Funcionales (lo que el sistema debe hacer):**
- Permitir el inicio de sesión con correo y contraseña.
- Analizar un correo a partir de su remitente, asunto y contenido.
- Mostrar el resultado: nivel de riesgo, porcentaje, indicadores y recomendación.
- Guardar cada análisis en un historial asociado al usuario.
- Filtrar el historial por fecha, nivel de riesgo, remitente y usuario.
- Exportar el historial a Excel y cada análisis individual a PDF.
- Gestionar usuarios (crear, editar, activar/desactivar) según el rol.
- Registrar todas las acciones críticas en una bitácora de auditoría.
- Permitir al administrador configurar el modelo de IA y su clave de acceso.

**Requerimientos No Funcionales (cómo debe comportarse):**
- **Rendimiento:** cada análisis debe responder en menos de 20 segundos (idealmente menos de 10).
- **Seguridad:** cierre de sesión por inactividad a los 15 minutos; bloqueo de cuenta tras 3 intentos fallidos durante 30 minutos.
- **Integridad:** los registros de auditoría son inmutables (no se pueden editar ni borrar).
- **Usabilidad:** interfaz clara, con resultados visuales y mensajes comprensibles.
- **Disponibilidad:** base de datos en la nube accesible para todo el equipo.

### 3.2 Arquitectura del Sistema

PhishGuard AI sigue una arquitectura cliente-servidor de tres capas, donde la interfaz, la lógica de negocio y los datos están claramente separados. El motor de IA se consume como un servicio externo.

```
        ┌──────────────────────────┐
        │        NAVEGADOR         │   (Usuario)
        │  Interfaz web HTML/CSS/JS│
        └────────────┬─────────────┘
                     │  Peticiones HTTP (API REST /api/v1/...)
                     ▼
        ┌──────────────────────────┐
        │      BACKEND (FastAPI)    │
        │  • Autenticación y roles  │
        │  • Lógica de análisis     │
        │  • Historial y auditoría  │
        └──────┬───────────────┬────┘
               │               │
   Consultas   │               │  Solicitud de análisis
   y registros ▼               ▼
   ┌────────────────────┐   ┌────────────────────────┐
   │  BASE DE DATOS      │   │   MOTOR DE IA           │
   │  PostgreSQL/Supabase│   │   Google Gemini 2.5     │
   │  (usuarios, análisis│   │   (clasifica el correo) │
   │   y auditoría)      │   └────────────────────────┘
   └────────────────────┘
```

**Flujo general de un análisis:**
1. El usuario ingresa el correo en la interfaz y presiona "Analizar".
2. El frontend envía los datos al backend mediante la API.
3. El backend solicita la evaluación al motor de IA (Gemini).
4. La IA devuelve el nivel de riesgo, el porcentaje, los indicadores y la recomendación.
5. El backend guarda el resultado en la base de datos y registra la acción en la auditoría.
6. El frontend muestra el resultado de forma visual y permite exportarlo.

### 3.3 Diseño Detallado

**Modelo de datos (entidades principales):**

El sistema gira en torno a tres entidades:

- **Usuario (`users`):** representa a quien usa el sistema. Guarda nombre, correo, contraseña cifrada, rol y estado (activo, bloqueado). Un usuario puede tener muchos análisis.
- **Análisis de Correo (`email_analyses`):** representa cada evaluación realizada. Guarda el remitente, asunto y contenido del correo, junto con el resultado de la IA (nivel de riesgo, porcentaje, indicadores, recomendación) y la fecha. Cada análisis pertenece a un usuario.
- **Registro de Auditoría (`audit_logs`):** representa cada acción crítica del sistema. Guarda el usuario, la dirección IP, el tipo de acción, el resultado (éxito o fallo) y la fecha. Es inmutable.

```
USUARIO (1) ───────< (N) ANÁLISIS DE CORREO
   │
   └──────────< (N) REGISTRO DE AUDITORÍA
```

**Roles y permisos (RBAC):**

| Acción | Usuario | Analista | Administrador |
|---|:---:|:---:|:---:|
| Analizar correos | ✓ | ✓ | ✓ |
| Ver su propio historial | ✓ | ✓ | ✓ |
| Ver historial de todos | — | ✓ | ✓ |
| Exportar reportes | — | ✓ | ✓ |
| Ver bitácora de auditoría | — | ✓ | ✓ |
| Gestionar usuarios | — | — | ✓ |
| Configurar el motor de IA | — | — | ✓ |

**Principales casos de uso:**
- *Iniciar sesión* — el usuario accede al sistema con sus credenciales.
- *Analizar correo* — el usuario evalúa un correo sospechoso.
- *Consultar historial* — el usuario revisa y filtra análisis previos.
- *Exportar reporte* — el analista descarga el historial en Excel o un análisis en PDF.
- *Administrar usuarios* — el administrador crea y gestiona cuentas.
- *Configurar IA* — el administrador define el modelo y la clave de la IA.
- *Auditar* — el analista o administrador revisa la bitácora de acciones.

---

## 4. Funcionamiento del Sistema (recorrido por páginas y roles)

Esta sección describe, pantalla por pantalla y sección por sección, cómo funciona PhishGuard AI en la práctica, indicando qué ve y qué puede hacer cada rol. El sistema reconoce tres roles —**Usuario**, **Analista** y **Administrador**— y adapta tanto la interfaz como los permisos del servidor en función de quién haya iniciado sesión.

### 4.0 Resumen de acceso por rol

| Página | Usuario | Analista | Administrador |
|---|:---:|:---:|:---:|
| Inicio de sesión | ✓ | ✓ | ✓ |
| Inicio / Analizador | ✓ | ✓ | ✓ |
| Historial | Solo los suyos | Todos | Todos |
| Ajustes | No accede | Solo Bitácora | Acceso completo |
| Mi Cuenta | ✓ | ✓ | ✓ |

> Importante: la interfaz oculta o muestra opciones según el rol por comodidad visual, pero **el servidor vuelve a validar cada permiso** en toda petición. Aunque alguien intentara forzar el acceso, el backend lo rechazaría.

### 4.1 Página de Inicio de Sesión

Es la puerta de entrada y la única pantalla pública (sin sesión). Su función es autenticar al usuario antes de permitir cualquier acción.

- **Encabezado:** logotipo e identidad de PhishGuard AI.
- **Formulario:** campo de *correo institucional* y campo de *contraseña*.
- **Validación inmediata:** antes de enviar, verifica que el correo tenga un formato válido y que la contraseña no esté vacía, mostrando mensajes claros si algo falta.
- **Ingreso:** al enviar credenciales correctas, el sistema genera una sesión segura (token) y redirige automáticamente al Analizador. Si el usuario ya tenía sesión activa, lo lleva directo al inicio sin pedir datos de nuevo.
- **Manejo de errores y seguridad:**
  - Si las credenciales son incorrectas, muestra un aviso indicando los intentos restantes.
  - Tras **3 intentos fallidos**, la cuenta se **bloquea por 30 minutos** y el formulario se deshabilita con el mensaje correspondiente.
  - Un pie de página recuerda que la sesión se cierra automáticamente tras **15 minutos de inactividad**.

*Comportamiento por rol:* es idéntico para los tres roles; la diferenciación ocurre después, una vez identificado el usuario.

### 4.2 Barra de Navegación (común a todas las páginas internas)

Tras iniciar sesión, todas las pantallas comparten una barra superior que funciona como menú y como control de sesión.

- **Enlaces de navegación:** Inicio, Historial, Ajustes y Mi Cuenta.
- **Identificación:** muestra el nombre del usuario en sesión y un botón "Salir" para cerrar sesión manualmente.
- **Protección de acceso:** si alguien intenta abrir una página interna sin sesión válida, es redirigido a la pantalla de inicio de sesión.

*Comportamiento por rol:*
- **Usuario:** el enlace "Ajustes" se oculta, porque no tiene acceso a esa sección.
- **Analista y Administrador:** ven todos los enlaces.

### 4.3 Página de Inicio / Analizador de Correos

Es el corazón del sistema y está disponible para los tres roles. Se organiza en dos paneles.

**Panel izquierdo — "Ingresar Correo":**
- Campos para el *remitente*, el *asunto* y el *contenido* del correo sospechoso.
- Una nota aclara que el contenido no se almacena sin la confirmación del usuario.
- Botones: **Analizar Correo**, **Limpiar Campos** y **Cargar Ejemplo** (este último rellena un correo de phishing de muestra para probar el sistema).
- **Validaciones:** el remitente debe tener formato de correo, el asunto no puede estar vacío y el contenido debe tener una longitud mínima para poder analizarse.

**Panel derecho — "Resultado del Análisis":** cambia entre tres estados:
1. *Inicial:* invita a ingresar un correo y analizarlo.
2. *Analizando:* muestra una animación de carga; si la respuesta tarda, el mensaje informa que el motor está bajo demanda y que se está reintentando.
3. *Resultado:* presenta de forma visual el **nivel de riesgo** (Alto, Medio o Bajo) con un color distintivo (rojo, amarillo o verde), una **barra con el porcentaje** de probabilidad de phishing, la **lista de indicadores** detectados y una **recomendación** de acción.

**Pie de la página:** indica el estado del sistema y ofrece el botón **Exportar Reporte PDF**, que genera un documento con el correo analizado y su resultado.

*Comportamiento por rol:* todos los roles pueden analizar correos y exportar el PDF del análisis recién realizado; no hay diferencias funcionales en esta pantalla.

### 4.4 Página de Historial

Permite consultar los análisis ya realizados. Es donde más se nota la diferencia entre roles.

- **Barra de exportación:** botón **Exportar Excel** para descargar el historial filtrado.
- **Filtros:** rango de fechas (*desde* / *hasta*), nivel de riesgo, búsqueda por remitente y —para perfiles autorizados— filtro por usuario. Los resultados se actualizan a medida que se ajustan los filtros.
- **Tabla de resultados:** muestra fecha y hora, remitente analizado, nivel de riesgo (con etiqueta de color), porcentaje de amenaza y acciones.
- **Acciones por fila:** *Ver detalle* (abre una ventana con toda la información del análisis: asunto, indicadores, recomendación y contenido) y *Descargar PDF* del análisis específico.
- **Estados:** indicador de carga mientras se consultan los datos y un mensaje claro cuando los filtros no arrojan resultados.

*Comportamiento por rol:*
- **Usuario:** accede únicamente a **sus propios análisis**. No ve el filtro por usuario ni el botón de exportar a Excel.
- **Analista:** consulta los análisis de **todos** los usuarios, usa el filtro por usuario y puede exportar a Excel.
- **Administrador:** mismas capacidades que el analista sobre todo el historial.

### 4.5 Página de Ajustes

Concentra la configuración y la supervisión del sistema. El contenido visible depende fuertemente del rol.

- **Usuario:** no tiene acceso; si intenta entrar, es redirigido al Analizador.
- **Analista:** solo visualiza la **Bitácora de Auditoría**.
- **Administrador:** accede a todas las secciones.

**Secciones disponibles:**

1. **Conexión del Motor de IA (solo Administrador):** muestra el **modelo en uso** y la **clave de acceso enmascarada** (por seguridad nunca se revela completa). Permite seleccionar el modelo de IA y, si se desea, reemplazar la clave; el cambio se aplica de inmediato. Esta es una de las mejoras de la última actualización, ya que antes la configuración estaba fija en el código.
2. **Sensibilidad de Riesgo (solo Administrador):** controles para ajustar los umbrales entre los niveles de riesgo.
3. **Gestión de Usuarios (solo Administrador):** tabla con todos los usuarios (nombre, correo, rol y estado). Permite **crear**, **editar**, **activar/desactivar** y **desbloquear** cuentas. Como medida de seguridad, el administrador no puede desactivar su propia cuenta.
4. **Bitácora de Auditoría (Analista y Administrador):** registro cronológico de las acciones críticas del sistema (inicios de sesión, análisis, gestión de usuarios, exportaciones, cambios de configuración). Incluye filtros por usuario, resultado (éxito/fallo) y tipo de acción, además de la opción de exportar a Excel. Estos registros son **inmutables**: no se pueden modificar ni eliminar.

### 4.6 Página Mi Cuenta

Disponible para los tres roles, permite a cada usuario gestionar su propia información.

- **Datos personales:** muestra y permite editar el *nombre* y el *correo*; presenta el *rol* (no editable) y la *fecha de registro*.
- **Cambio de contraseña:** formulario independiente que solicita la contraseña actual, la nueva y su confirmación. Verifica que las contraseñas nuevas coincidan antes de aplicar el cambio.

*Comportamiento por rol:* es el mismo para todos; cada usuario solo puede ver y modificar sus propios datos, nunca los de otra persona.

---

## 5. Implementación y Pruebas

### 5.1 Detalles de Implementación

El desarrollo se organizó de forma incremental por fases: primero la estructura y las pantallas, luego la seguridad y la base de datos, después la integración real con la IA, y finalmente el historial, la auditoría y la gestión de usuarios. A continuación se describen los retos más relevantes y cómo se resolvieron.

- **Conexión con el motor de IA.** Inicialmente se configuró el modelo `gemini-2.0-flash`, pero la clave gratuita no disponía de cuota para ese modelo, lo que provocaba errores al analizar. Se migró a **`gemini-2.5-flash`**, que sí cuenta con disponibilidad gratuita, y el análisis quedó operativo.

- **Respuestas incompletas de la IA.** El modelo `gemini-2.5-flash` razona internamente antes de responder, y ese "pensamiento" consumía el espacio reservado para la respuesta, devolviendo resultados truncados. Se desactivó esa función de razonamiento para que todo el espacio se dedique al resultado, logrando respuestas completas y estables en formato estructurado.

- **Filtros de fecha en el historial.** Las fechas se guardan en horario universal (UTC), mientras que los usuarios trabajan en horario de Ecuador (UTC-5). Esto causaba que algunos análisis aparecieran en el día equivocado al filtrar. Se corrigió convirtiendo correctamente las fechas a la zona horaria local, de modo que los filtros coincidan con el día real del usuario.

- **Configuración flexible de la IA.** Se incorporó una sección en *Ajustes* donde el administrador puede ver el modelo y la clave en uso (la clave se muestra enmascarada por seguridad) y cambiarlos sin tocar el código, aplicándose el cambio de inmediato.

### 5.2 Plan de Pruebas

La verificación del sistema combinó distintos tipos de prueba:

- **Pruebas funcionales:** se comprobó cada acción principal (iniciar sesión, analizar, consultar historial, exportar, gestionar usuarios) confirmando que el resultado fuera el esperado.
- **Pruebas de integración con la IA:** se enviaron correos de prueba (phishing evidente y correos legítimos) verificando que la clasificación y el porcentaje fueran coherentes.
- **Pruebas de seguridad:** se validó el bloqueo de cuenta tras varios intentos fallidos, el cierre de sesión por inactividad y la restricción de funciones según el rol.
- **Pruebas de borde:** se probaron casos límite, como filtros de fecha en horarios nocturnos y entradas vacías o demasiado cortas.

### 5.3 Casos de Uso y Resultados

**Caso 1 — Correo de phishing evidente**

- *Entrada:* remitente `soporte.bancopichincha@gmail.com`, asunto "URGENTE: Actualización de seguridad de su cuenta", contenido que solicita ingresar contraseña y tarjeta mediante un enlace sospechoso.
- *Resultado del sistema:* **Nivel ALTO — 95%**, con indicadores como "dominio gratuito para un banco", "urgencia artificial", "solicitud de datos sensibles" y "suplantación de marca". Recomendación: no hacer clic ni ingresar datos y eliminar el correo.

**Caso 2 — Filtro de historial por fecha**

- *Entrada:* el usuario filtra los análisis del día actual.
- *Resultado del sistema:* se listan únicamente los análisis correspondientes al día local, respetando la zona horaria de Ecuador.

**Caso 3 — Configuración del motor de IA (administrador)**

- *Entrada:* el administrador cambia el modelo en uso desde la sección *Ajustes*.
- *Resultado del sistema:* el sistema muestra el modelo y la clave actuales, aplica el nuevo modelo de inmediato y registra el cambio en la bitácora.

> _Espacio para capturas de pantalla:_
> - Figura 1: Pantalla de inicio de sesión.
> - Figura 2: Analizador de correos con un resultado de riesgo alto.
> - Figura 3: Historial con filtros aplicados.
> - Figura 4: Sección de Ajustes — Conexión del Motor de IA.
> - Figura 5: Bitácora de auditoría.

---

## 6. Conclusiones y Trabajo Futuro

### 6.1 Conclusiones

- Se cumplió el objetivo general: PhishGuard AI analiza correos y entrega un nivel de riesgo claro, con indicadores y recomendaciones comprensibles para cualquier usuario.
- La integración con un modelo de inteligencia artificial demostró ser más flexible que un sistema de reglas fijas, ya que interpreta el contexto del correo y detecta señales variadas de phishing.
- El control de acceso por roles, el historial y la bitácora de auditoría aportan seguridad y trazabilidad, acercando el proyecto a un estándar de uso institucional.
- El uso de una base de datos en la nube facilitó el trabajo colaborativo del equipo y la disponibilidad del sistema.
- El proyecto fortaleció competencias en desarrollo web, seguridad informática e integración de servicios de IA, además de la resolución de problemas reales surgidos durante la implementación.

### 6.2 Trabajo Futuro

- **Análisis automático de archivos adjuntos y enlaces**, verificando la reputación real de los dominios.
- **Carga directa de correos** (por ejemplo, archivos `.eml`) para evitar copiar y pegar manualmente.
- **Panel de estadísticas** con gráficos de tendencias de ataques por fecha y tipo.
- **Notificaciones y alertas** cuando se detecten campañas de phishing recurrentes.
- **Aplicación móvil** o extensión para navegador que analice correos en el momento.
- **Escalabilidad:** despliegue en un servidor con HTTPS, copias de seguridad automáticas y soporte para más usuarios concurrentes.

---

## 7. Anexos

- **Anexo A — Manual de Usuario:** guía paso a paso para iniciar sesión, analizar un correo, consultar el historial y exportar reportes.
- **Anexo B — Manual Técnico de Instalación:** requisitos, configuración del entorno, variables de conexión a la base de datos y a la IA, y comandos para ejecutar el sistema.
- **Anexo C — Credenciales y entorno de prueba:** roles disponibles (Administrador, Analista, Usuario) y datos de acceso del entorno de demostración.
- **Anexo D — Repositorio del código fuente:** enlace al repositorio (por ejemplo, GitHub) con el código completo del backend y el frontend. _[completar enlace]_
- **Anexo E — Capturas de pantalla:** colección de imágenes de la interfaz funcionando.

---

_Documento elaborado como entregable académico del proyecto PhishGuard AI — Universidad Politécnica Salesiana, 2026._
