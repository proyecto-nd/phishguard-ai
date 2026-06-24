# UNIVERSIDAD POLITÉCNICA SALESIANA ECUADOR[cite: 1]
## SISTEMA DE DETECCIÓN DE CORREOS PHISHING MEDIANTE INTELIGENCIA ARTIFICIAL
**Fecha:** 01-Junio - 2026

**Información General**
* **Tema:** Sistema de detección de correos phishing mediante inteligencia artificial.
* **Institución:** Universidad Politecnica Salesiana.
* **Docente:** Ing. Ruben Sanchez.
* **Fecha de entrega:** 01-Junio 2026.
* **Integrantes:** Calle Fierro Carla Alejandra, Navarrete Angelo, Pacheco Nato Juan Andrés, Pinza Micaela Salome, Toaquiza Cedeño Grabriel.

---

## INTRODUCCIÓN
El presente documento tiene como finalidad describir el funcionamiento general del sistema denominado PhishGuard Al, una herramienta diseñada para apoyar la identificación y análisis de correos electrónicos potencialmente fraudulentos mediante el uso de inteligencia artificial, el sistema permite a los usuarios ingresar información de un correo electrónico, como remitente, asunto y contenido, para realizar una evaluación automática que determine el nivel de riesgo asociado a posibles ataques de phishing.

La creciente dependencia de los servicios digitales y del correo electrónico en instituciones ha incrementado la exposición a amenazas informáticas, especialmente aquellas relacionadas con el robo de información mediante técnicas de ingeniería social, ante esta problemática, el sistema propuesto busca contribuir a la seguridad informática mediante un mecanismo de análisis preventivo que ayude a identificar correos sospechosos antes de que representen un riesgo para los usuarios.

Este documento describe los procesos operativos, funcionalidades principales, actores involucrados, requerimientos funcionales y controles de seguridad considerados en el desarrollo del sistema, siguiendo lineamientos generales basados en estándares ISO aplicables a auditoría informática y gestión de la seguridad de la información.

---

## 1. OBJETIVO DEL DOCUMENTO
Definir de manera clara y estructurada las características funcionales del sistema PhishGuard Al, estableciendo los procesos de negocio, requerimientos funcionales, actores participantes y mecanismos de control necesarios para garantizar su correcto funcionamiento.

Asimismo, este documento servirá como referencia para las actividades de desarrollo, implementación y auditoría informática, permitiendo verificar que el sistema cumple con los requisitos de seguridad, integridad y confiabilidad necesarios para apoyar la detección temprana de correos electrónicos fraudulentos dentro de una institución.

El documento también busca facilitar la evaluación de riesgos asociados al uso del correo electrónico y proporcionar una base documental que contribuya al fortalecimiento de las prácticas de ciberseguridad y protección de la información institucional.

---

## 2. ALCANCE DEL SISTEMA
El sistema PhishGuard Al contempla los procesos relacionados con el análisis y evaluación de correos electrónicos potencialmente fraudulentos dentro de una institución, la herramienta permitirá a los usuarios ingresar información de un correo electrónico, incluyendo remitente, asunto y contenido, para que sea analizada mediante inteligencia artificial, el sistema incluirá funcionalidades de gestión de usuarios, registro de análisis realizados, generación de reportes de resultados, clasificación de correos según su nivel de riesgo y almacenamiento de evidencias para fines de auditoría y seguimiento. Asimismo, incorporará controles de seguridad que garanticen la integridad, confidencialidad y trazabilidad de la información procesada.

---

## 3. DESCRIPCIÓN GENERAL DEL NEGOCIO
Las instituciones utilizan diariamente el correo electrónico como medio principal de comunicación entre estudiantes, docentes y personal administrativo, sin embargo, esta dependencia tecnológica incrementa la exposición a amenazas cibernéticas como el phishing, cuyo objetivo es obtener información confidencial mediante mensajes fraudulentos.

La organización requiere un sistema informático que permita identificar y evaluar posibles correos electrónicos maliciosos mediante técnicas de inteligencia artificial, fortaleciendo los mecanismos de seguridad informática y reduciendo el riesgo de robo de credenciales, pérdida de información o acceso no autorizado a recursos institucionales.

El sistema contribuirá a mejorar la gestión de incidentes de seguridad, facilitar la generación de reportes y proporcionar información confiable para la toma de decisiones relacionadas con la protección de los activos digitales de la institución.

---

## 4. PROBLEMA O NECESIDAD DEL NEGOCIO
Actualmente, los usuarios de las instituciones reciben correos electrónicos provenientes de diversas fuentes, lo que dificulta identificar de manera rápida y precisa aquellos mensajes que pueden representar una amenaza de phishing, la ausencia de herramientas de análisis especializadas incrementa el riesgo de que sean víctimas de ataques de ingeniería social.

Además, existe una limitada capacidad para registrar y analizar incidentes relacionados con correos sospechosos, lo que dificulta la generación de reportes, el seguimiento de eventos y la implementación de medidas preventivas oportunas.

Ante esta situación, surge la necesidad de implementar un sistema que permita evaluar automáticamente correos electrónicos mediante inteligencia artificial, proporcionando resultados claros sobre el nivel de riesgo detectado, los indicadores identificados y las recomendaciones de seguridad correspondientes.

---

## 5. OBJETIVOS DEL SISTEMA

### Objetivo General
Desarrollar un sistema de análisis de correos electrónicos usando inteligencia artificial que permita identificar posibles intentos de phishing, fortaleciendo la seguridad informática dentro de la institución.

### Objetivos Específicos
* Automatizar el proceso de evaluación de correos electrónicos sospechosos.
* Reducir el riesgo de ataques de phishing mediante la detección temprana de amenazas.
* Mejorar la trazabilidad de los análisis realizados mediante el registro de actividades.
* Facilitar la generación de reportes para actividades de seguimiento y auditoría informática.
* Proporcionar recomendaciones de seguridad basadas en los resultados del análisis realizado por la inteligencia artificial.

---

## 6. DESCRIPCIÓN FUNCIONAL DEL SISTEMA
El sistema PhishGuard Al permitirá a los usuarios ingresar información relacionada con correos electrónicos potencialmente sospechosos, incluyendo remitente, asunto y contenido del mensaje, una vez ingresada la información, el sistema enviará los datos a un motor de inteligencia artificial para realizar un análisis automatizado, como resultado del proceso, el sistema mostrará un nivel de riesgo (Bajo, Medio o Alto), una estimación porcentual de amenaza, los indicadores detectados y recomendaciones para el usuario.

Adicionalmente, el sistema permitirá gestionar usuarios autorizados, generar reportes de actividad y mantener registros de auditoría que permitan rastrear todas las operaciones efectuadas dentro de la plataforma, la solución incorporará controles de seguridad para proteger la confidencialidad, integridad y disponibilidad de la información almacenada.

---

## 7. PROCESOS DEL NEGOCIO
* **a. Registro de Información:** El usuario ingresa los datos del correo electrónico que desea analizar, incluyendo remitente, asunto y contenido del mensaje.
* **b. Validación de Datos:** El sistema verifica que la información requerida haya sido ingresada correctamente antes de iniciar el análisis.
* **c. Análisis de Correo Electrónico:** La información es enviada a la API de inteligencia artificial para identificar posibles indicadores de phishing, fraude o ingeniería social.
* **d. Consulta de Resultados:** El usuario visualiza el resultado del análisis, incluyendo el nivel de riesgo, porcentaje de amenaza, indicadores encontrados y recomendaciones de seguridad.
* **e. Generación de Reportes:** El sistema genera reportes históricos de los análisis realizados para actividades de monitoreo, seguimiento y auditoría.

---

## 8. REQUERIMIENTOS FUNCIONALES

| Código | Requerimiento Funcional |
| :--- | :--- |
| **RF-01** | El sistema deberá permitir la autenticación de usuarios mediante credenciales de acceso. |
| **RF-02** | El sistema deberá permitir registrar el remitente, asunto y contenido de un correo electrónico. |
| **RF-03** | El sistema deberá enviar la información ingresada a un servicio de inteligencia artificial para su análisis. |
| **RF-04** | El sistema deberá mostrar el nivel de riesgo detectado (Bajo, Medio o Alto). |
| **RF-05** | El sistema deberá presentar el porcentaje estimado de riesgo asociado al correo analizado. |
| **RF-06** | El sistema deberá mostrar los indicadores de phishing identificados durante el análisis. |
| **RF-07** | El sistema deberá almacenar el historial de análisis realizados. |
| **RF-08** | El sistema deberá generar reportes de actividades y resultados obtenidos. |
| **RF-09** | El sistema deberá controlar permisos de acceso según el tipo de usuario. |
| **RF-10** | El sistema deberá registrar todas las operaciones en una bitácora de auditoria. |

---

## 9. REQUERIMIENTOS NO FUNCIONALES

| Código | Requerimiento No Funcional |
| :--- | :--- |
| **RNF-01** | El sistema deberá contar con una interfaz gráfica amigable e intuitiva para facilitar su uso por parte de la institución. |
| **RNF-02** | El tiempo de respuesta para mostrar el resultado del análisis no deberá superar los 20 segundos, dependiendo de la disponibilidad de la API de inteligencia artificial. |
| **RNF-03** | El sistema deberá garantizar la confidencialidad de la información ingresada por los usuarios mediante mecanismos de autenticación y control de acceso. |
| **RNF-05** | El sistema deberá estar disponible para los usuarios autorizados durante el horario operativo de la institución. |
| **RNF-06** | El sistema deberá proteger la integridad de la información almacenada evitando modificaciones no autorizadas. |
| **RNF-07** | El sistema deberá generar mensajes claros de error cuando ocurra una falla durante el análisis o el ingreso de información. |
| **RNF-08** | El sistema deberá mantener un historial de análisis realizados para fines de seguimiento y auditoria informática. |
| **RNF-09** | El sistema deberá permitir la escalabilidad para incorporar nuevas funcionalidades de análisis de amenazas en futuras versiones. |
| **RNF-12** | El sistema deberá cumplir principios básicos de seguridad de la información relacionados con confidencialidad, integridad y disponibilidad. |

---

## 10. ROLES Y RESPONSABILIDADES
Para garantizar la correcta segregación de funciones (un control clave en auditoría informática) y asegurar la confidencialidad, integridad y disponibilidad de la información, se definen los siguientes roles dentro del sistema:

| Rol | Descripción Funcional | Responsabilidades Clave |
| :--- | :--- | :--- |
| **Administrador** | Responsable de la gestión global de la plataforma a nivel de configuración. | Gestión de usuarios (altas, bajas y modificaciones de cuentas). Configuración de parámetros generales del sistema y conectividad con la API de IA. Mantenimiento de las políticas de seguridad del software. |
| **Usuario Operativo** | Personal institucional que interactúa de manera directa con la herramienta para mitigar riesgos. | Ingreso de datos de correos sospechosos (remitente, asunto, contenido). Consulta y visualización de los resultados y recomendaciones de la IA. Reporte de falsos positivos o falsos negativos si fuera necesario. |
| **Supervisor** | Encargado del monitoreo de incidentes y de la gestión operativa del equipo. | Monitoreo del flujo de análisis realizados por los usuarios operativos. Revisión y exportación de históricos y reportes estadísticos de amenazas detectadas. Escalamiento de incidentes críticos de phishing al área de seguridad de la información. |
| **Auditor Informático** | Perfil con acceso estrictamente de solo lectura a los registros históricos del sistema. | Inspección visual y extracción de bitácoras de auditoría (logs) sin capacidad de alteración. Verificación del cumplimiento de los controles de seguridad y normativas ISO aplicadas. Evaluación de la trazabilidad de las consultas realizadas. |
| **Personal de Soporte Técnico** | Perfil técnico encargado de la continuidad operativa de la plataforma. | Resolución de incidencias técnicas y fallas de conectividad con el motor de IA. Ejecución y verificación del plan de respaldos diarios de la base de datos. Aplicación de parches de software y actualizaciones de seguridad. |

---

## 11. REGLAS DEL NEGOCIO
Las reglas de negocio establecen las restricciones operativas y de control que el sistema PhishGuard Al debe validar de forma obligatoria para asegurar un comportamiento íntegro y seguro:

* **RN-01: Validación de Usuarios y Autenticación**
    * **Acceso Restringido:** Solo los usuarios debidamente registrados y activos en la base de datos institucional pueden iniciar sesión en la plataforma.
    * **Política de Contraseñas:** El sistema exigirá contraseñas robustas (mínimo 8 caracteres, mayúsculas, minúsculas, números y caracteres especiales).
    * **Bloqueo de Cuenta:** La cuenta de cualquier usuario se bloqueará temporalmente tras tres (3) intentos fallidos de inicio de sesión consecutivos para mitigar ataques de fuerza bruta.
* **RN-02: Control de Permisos (Segregación de Funciones)**
    * **Principio de Menor Privilegio:** Cada rol tendrá acceso únicamente a los módulos e interfaces estrictamente necesarios para cumplir sus funciones (definidos en la tabla de roles).
    * **Inmutabilidad de Roles:** Un usuario no puede auto-asignarse privilegios ni modificar los permisos de su propio rol.
* **RN-03: Bitácoras de Auditoría (Logs)**
    * **Registro Automatizado:** Toda acción crítica realizada en el sistema (inicio de sesión, registro de consulta, modificación de usuarios, exportación de reportes) debe generar un asiento automático e imborrable en la bitácora.
    * **Estructura del Log:** Cada registro de la bitácora debe contener obligatoriamente: Fecha y hora exacta, ID de usuario, dirección IP, tipo de acción realizada y estado de la operación (Éxito/Fallo).
    * **Inalterabilidad:** Los registros de auditoría no podrán ser modificados ni eliminados por ningún usuario, incluido el Administrador (control de integridad).
* **RN-04: Respaldos Diarios (Backups)**
    * **Automatización:** Se programará un respaldo automático diario de la base de datos (información de usuarios, registros de análisis e historial) a las 23:59 PM.
    * **Almacenamiento Seguro:** Los respaldos deben guardarse en un entorno de almacenamiento aislado o en la nube institucional con cifrado en reposo.
    * **Tolerancia:** Se mantendrá un histórico de respaldos de al menos 30 días para garantizar la recuperación en caso de desastres o corrupción de datos.

---

## 12. ENTRADAS Y SALIDAS DEL SISTEMA
Esta sección define el flujo de datos que interactúa con PhishGuard Al, permitiendo entender cómo se transforma la información desde la captura hasta la entrega de resultados:

### 12.1. Entradas de Datos
Son los datos provistos por los usuarios u otros sistemas para alimentar el motor de análisis:
* **Datos de Autenticación:** Credenciales de acceso (Usuario/Correo institucional y Contraseña).
* **Remitente del Correo:** Dirección de correo electrónico de origen que se desea investigar (ej. usuario@desconocido.com).
* **Asunto del Correo:** Línea de texto que describe el encabezado del mensaje bajo análisis.
* **Contenido del Mensaje:** Texto plano o HTML completo del cuerpo del correo electrónico, incluyendo enlaces sospechosos o texto persuasivo.
* **Parámetros de Filtrado:** Fechas, estados o roles seleccionados para la búsqueda y filtrado en el historial de reportes.

### 12.2. Salidas del Sistema (Outputs)
Son los productos informativos, visuales o documentales generados por la plataforma tras el procesamiento de datos:
* **Indicadores de Riesgo:**
    * **Nivel de Riesgo:** Clasificación categórica determinada por la IA (Bajo, Medio o Alto).
    * **Porcentaje de Amenaza:** Estimación métrica (de 0% a 100%) sobre la probabilidad de que el correo sea phishing.
* **Recomendaciones de Seguridad:** Mensajes emergentes con guías dinámicas basadas en el análisis (ej. "No haga clic en los enlaces", "Reporte este dominio ante TI").
* **Reportes en PDF / Excel:** Documentos descargables que contienen estadísticas, métricas de correos analizados, tipos de amenazas recurrentes e historial consolidado para la toma de decisiones institucionales.
* **Reportes de Bitácora para Auditoría:** Archivos planos o vistas estructuradas con el historial cronológico de todas las interacciones de los usuarios dentro de la plataforma.

---

## 13. INTERFACES DEL SISTEMA
*(Información obtenida a partir de las descripciones visuales e interfaces gráficas provistas en el documento)*

* **Pantalla de Login:** Interfaz con campos para el Usuario (`usuario@ups.edu.ec`), Contraseña, botón para `INICIAR SESIÓN` y la opción `Olvido su contraseña?`.
* **Detector Inteligente de Correos Phishing:**
    * **Ingresar Correo:** Permite cargar `Remitente` (ej: `soporte.bancopichincha@gmail.com`), `Asunto` (ej: `Actualización urgente de su cuenta`) y `Contenido del correo` (ej: advertencias sobre suspensión de cuentas pidiendo ingreso en enlaces sospechosos).
    * **Resultado del Análisis:** Presenta de manera visual si existe un `RIESGO DETECTADO` que sea `ALTO` (o distinto nivel) y si el correo presenta características de phishing.
    * **Probabilidad de Phishing:** Muestra de manera porcentual la amenaza, por ejemplo, `95%`.
    * **Indicadores Detectados:** Enlista hallazgos como "Dominio sospechoso en el remitente", "Uso de sentido de urgencia", "Enlace a sitio web no oficial", "Solicita venficación de información sensible" y "Posible suplantación de identidad".
    * **Recomendación:** Brinda lineamientos de respuesta como: "No haga cic en enlaces, no proporcione información personal y reporte este correa a su departamento de Ti".
    * **Controles adicionales:** Botones para `ANALIZAR CORREO`, `LIMPIAR CAMPOS`, `CARGAR EJEMPLO` y `EXPORTAR REPORTE POF`.
* **Historial de Análisis:** Muestra los últimos registros generados.

| Fecha y Hora | Remitente Analizado | Nivel de Riesgo | % de Amenaza | Acciones |
| :--- | :--- | :--- | :--- | :--- |
| 01-Jun-2026, 14:22 | soporte.bancopichincha@gmail.com | ALTO | 95% | |
| 01-Jun-2026, 14:22 | soporte.bancopichincha@gmail.com | ALTO | 95% | |
| 01-Jun-2026, 14:22 | soporte.bancopichincha@gmail.com | ALTO | 95% | |
| 01-Jun-2026, 14:22 | soporte.bancopichincha@ggmail.com | BAJD | 915 | |

* **Ajustes / Conexión del Motor de IA:** Permite configurar y probar la conectividad indicando el `Endpoint de la API` (`https://api.ia-detection.ups.edu.ec/v1/analyze`) y la `API Key/Token de Access`. Además, define la sensibilidad (Bajo: 0%-39%, Medio: 40%-74%, Alto: 75%-100%).
* **Reporte de Auditoría Informática (PDF):** Estructura que detalla información de emisión (fecha, usuario y código único de integridad o Hash) sumado a la copia analizada del correo con el desglose del riesgo final.

---

## 14. SEGURIDAD Y CONTROL

| Riesgo Identificado | Descripción del Evento | Probabilidad | Impacto | Estrategia de Mitigación y Control |
| :--- | :--- | :--- | :--- | :--- |
| **Accesos No Autorizados** | Suplantación de identidad o escalamiento de privilegios. | Media | Alto | Uso de autenticación BCrypt + JWT, con bloqueo tras 3 intentos fallidos. |
| **Pérdida de Información** | Corrupción o eliminación accidental de la base de datos de auditoría. | Baja | Muy Alto | Política 3-2-1 de respaldo, cifrado AES-256 y pruebas de restauración mensuales. |
| **Errores Operativos** | Clasificación errónea de correos (falsos positivos/negativos). | Media | Medio-Alto | Re-entrenamiento periódico del modelo IA y ajuste de umbrales de sensibilidad. |
| **Fallas del Sistema** | Interrupción por ataques DDoS o caída del endpoint de la API. | Media | Medio | Implementación de Rate Limiting, monitoreo y redundancia de servidores. |
| **Inyección de Código** | Vulnerabilidades en inputs permitiendo ejecución de scripts. | Baja | Alto | Sanitización y validación estricta de todas las entradas de datos en el servidor. |
| **Fuga de Configuración** | Exposición involuntaria de API Keys en logs o archivos. | Baja | Muy Alto | Uso de variables de entorno cifradas y rotación automática de claves cada 90 días. |
| **Obsolescencia del Modelo** | Pérdida de eficacia ante nuevas técnicas de phishing. | Media | Alto | Ciclos de actualización semestrales y suscripción a feeds de amenazas. |
| **Dependencia de Proveedor** | Interrupción por parte del proveedor de la API de análisis. | Baja | Alto | Arquitectura multi-cloud o fallback a un motor local. |
| **Vulnerabilidad de Dependencias** | Uso de librerías de terceros con vulnerabilidades conocidas. | Media | Alto | Escaneo automático de dependencias y parches mensuales. |
| **Exfiltración de Datos** | Fuga de correos sensibles analizados desde la base de datos. | Muy Baja | Crítico | Cifrado en reposo AES-256 y en tránsito TLS 1.3, anonimización en logs. |
| **Incumplimiento Privacidad** | Procesamiento de datos sin cumplir regulaciones locales. | Baja | Alto | Políticas de retención y borrado automático de datos sensibles. |
| **Error Humano** | Cambios accidentales en ajustes que degradan la detección. | Media | Medio | Implementación de doble autorización para cambios críticos. |

---

## 15. RIESGOS IDENTIFICADOS

| Categoría | Mecanismo de Control | Especificación Técnica Completa | Objetivo de Auditoría |
| :--- | :--- | :--- | :--- |
| **Control de Accesos** | Autenticación | RBAC (Role Based Access Control). Asignación estricta de roles: Administrador, Auditor y Analista. Gestión de Identidades: Credenciales únicas, contraseñas cifradas con BCrypt y tokens JWT. | Garantizar el principio del menor privilegio y evitar manipulaciones no autorizadas. Prevenir la suplantación de identidad. |
| **Sesión** | Gestión de Inactividad | Bloqueo automático y destrucción del token tras 15 minutos de inactividad. | Evitar accesos no autorizados. |
| **Disponibilidad** | Respaldos Automáticos | Backups diarios cifrados con AES-256. | Asegurar continuidad operativa y recuperación. |
| **Trazabilidad** | Logs de Auditoría Forense | Registro de usuario, IP, fecha, operación y resultado. | Proveer evidencia para auditorías. |
| **Seguridad de Red** | Protección de API y Endpoint | Rate Limiting y filtrado de IP. | Mitigar ataques DDoS. |
| **Integridad** | Monitoreo de Seguridad | Alertas por intentos fallidos y cambios de configuración. | Detectar ataques y anomalías. |

---

## 16. CRITERIOS DE ACEPTACIÓN
* **a. Funcionalidad:** El sistema debe ejecutar correctamente el proceso de recepción de datos, análisis por inteligencia artificial y visualización de resultados en menos de 10 segundos.
* **b. Estabilidad:** El sistema debe garantizar una disponibilidad mínima del 99% durante el horario de operación institucional.
* **c. Seguridad:** Deben estar activos y operativos los protocolos de cifrado HTTPS/TLS, los mecanismos de protección contra inyección de código y la estructura de roles (administrador, operativo, supervisor y auditor).
* **d. Trazabilidad:** La bitácora debe registrar automáticamente todas las actividades, incluyendo la dirección IP, usuario y marca de tiempo, sin posibilidad de alteración por parte de los usuarios.
* **e. Integridad de Datos:** Los respaldos automáticos diarios deben ser funcionales y permitir la recuperación íntegra de la información ante fallos.
* **f. Documentación:** Debe entregarse la documentación técnica completa, incluyendo diagramas de procesos, manuales de usuario y las evidencias de las pruebas funcionales exitosas.

---

## 17. CONCLUSIONES
* **a.** El presente documento define de manera estructurada el funcionamiento de PhishGuard Al, estableciendo una base sólida para el desarrollo, implementación y futura auditoría del sistema.
* **b.** La implementación de esta herramienta fortalecerá la seguridad informática institucional al automatizar la identificación de amenazas de phishing, reduciendo así el riesgo de robo de información y acceso no autorizado.
* **c.** El diseño del sistema, al integrar controles de seguridad robustos y mecanismos de trazabilidad, facilita significativamente las labores de auditoría informática, permitiendo un seguimiento claro de los incidentes y actividades del sistema.
* **d.** El cumplimiento de los estándares establecidos en este documento asegura que el sistema sea confiable, escalable y capaz de proporcionar recomendaciones de seguridad precisas basadas en inteligencia artificial para la toma de decisiones institucionales.

---

## 18. APROBACIONES

| Cargo | Nombre | Firma | Fecha |
| :--- | :--- | :--- | :--- |
| **Responsable de Proyecto** | | | |
| **Responsable de Seguridad Informática** | | | |
| **Auditor Informático** | | | |

---

## ANEXOS

### a. Diagrama de procesos
1.  Inicio
2.  Ingresar correo remitente, asunto y contenido
3.  Validar datos
4.  Enviar información a la IA
5.  Analizar correo
6.  Mostrar resultado riesgo y alertas
7.  Guardar historial
8.  Fin

### b. Matriz y roles de permisos

| Funcionalidad | Administrador | Analista | Usuario |
| :--- | :---: | :---: | :---: |
| **Iniciar sesión** | ☑ | ☑ | ☑ |
| **Analizar correo** | ☑ | ☑ | ☑ |
| **Ver resultado** | ☑ | ☑ | ☑ |
| **Consultar historial** | ☑ | ☑ V | ☑ |
| **Generar reportes** | ☑ | ☑ | ☑ |
| **Gestionar usuarios** | ☑ | ☑ | ☑ |
| **Eliminar registros** | ☑ | ☑ | ☑ |
| **Ver bitácoras de auditorias** | ☑ | ☑ | ☑ |
| **Configurar sistema** | ☑ | ☑ | ☑ |