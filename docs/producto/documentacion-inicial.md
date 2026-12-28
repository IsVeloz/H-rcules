# Hércules: documentación inicial del prototipo

> Versión del 2 de diciembre de 2026, ajustada al estado del repositorio: el backend se construyó en NestJS y no en Kotlin ([ADR 0002](../adr/0002-backend-nestjs.md)), y el CI corre en GitHub Actions. Las pantallas citadas están en [`design/ux`](../../design/ux/README.md).

## Visión y alcance

Hércules es una app de entrenamiento de fuerza que evalúa el cuerpo con la cámara del teléfono y ajusta el plan bajo supervisión de profesionales de salud. El prototipo debe demostrar tres cosas: que el consentimiento controla cada dato, que la evaluación por cámara entrega métricas útiles y que un profesional puede revisar los casos marcados y fijar límites al plan.

**Usuarios del prototipo**

- **Usuario que entrena:** adulto de 18 años o más que quiere ganar masa muscular o preparar una prueba física.
- **Profesional de salud:** médico, nutricionista o kinesiólogo que revisa casos y ajusta límites clínicos.
- **Entrenador:** sigue el avance y propone ajustes dentro de los límites clínicos.
- **Administrador:** gestiona cuentas, roles y auditoría.

**Meta de resultado.** La meta de +15% se expresa como masa muscular, se personaliza por sexo, edad y experiencia, y la valida un profesional. Para principiantes se plantea a 12 meses; para personas entrenadas se fijan metas menores.

**Fuera del alcance del prototipo:** diagnóstico clínico, usuarios menores de 18 años, planes de alimentación detallados, venta a instituciones, integración con wearables y modelo propio de composición corporal. Todo esto pasa a fases posteriores.

## Requisitos del MVP

El MVP tiene 10 requisitos funcionales obligatorios; ninguno puede saltarse el consentimiento.

| ID | Requisito funcional | Prioridad |
| --- | --- | --- |
| RF-01 | Registro con verificación de correo y de mayoría de edad | Obligatorio |
| RF-02 | Consentimiento granular por propósito, con versión, fecha y revocación en un toque | Obligatorio |
| RF-03 | Cuestionario de salud tipo PAR-Q; una respuesta de riesgo bloquea el plan hasta revisión profesional | Obligatorio |
| RF-04 | Evaluación por cámara: pose, conteo de repeticiones y perímetros estimados, calculados en el teléfono | Obligatorio |
| RF-05 | Generación de plan de fuerza según objetivo, experiencia y límites clínicos | Obligatorio |
| RF-06 | Registro de sesiones: series, repeticiones, carga, esfuerzo percibido y dolor | Obligatorio |
| RF-07 | Motor de reglas que marca casos y los envía a la cola clínica | Obligatorio |
| RF-08 | Portal profesional: ver casos asignados, responder y fijar límites al plan | Obligatorio |
| RF-09 | Panel de progreso con tendencias suavizadas, no lecturas aisladas | Obligatorio |
| RF-10 | Exportar y eliminar todos los datos propios | Obligatorio |
| RF-11 | Mensajería entre usuario y profesional | Deseable |
| RF-12 | Simulador de pruebas físicas de Carabineros y PDI | Deseable |

| ID | Requisito no funcional | Meta |
| --- | --- | --- |
| RNF-01 | Inferencia de pose en un Android de gama media | 20 cuadros/s o más |
| RNF-02 | Latencia de la API, percentil 95 | Menos de 300 ms |
| RNF-03 | Disponibilidad del backend | 99,5% mensual |
| RNF-04 | Cifrado | TLS 1.3 en tránsito; AES-256 en reposo |
| RNF-05 | Auditoría de acceso a datos de salud | 100% de lecturas y escrituras registradas |
| RNF-06 | Recuperación ante desastre | RPO 15 min; RTO 4 h |
| RNF-07 | Cobertura de pruebas del dominio | 80% o más |
| RNF-08 | Accesibilidad de la app | WCAG 2.2 nivel AA |
| RNF-09 | Idioma | Español de Chile; preparado para traducir |

## Arquitectura

Hércules es un monolito modular en NestJS (TypeScript) que se despliega con Docker Compose en el piloto y en Kubernetes liviano (k3s) sobre Ubuntu Server en producción; los módulos se comunican por eventos y todos consultan al módulo de consentimiento antes de tocar un dato.

```mermaid
flowchart TB
  subgraph Clientes
    app["App del usuario<br/>Flutter: la pose se calcula en el teléfono"]
    portal["Portal profesional<br/>React: casos, notas y límites clínicos"]
  end
  subgraph Borde["Borde: entrada segura"]
    ingress["Ingress NGINX<br/>TLS 1.3, límites de tasa"]
    keycloak["Keycloak<br/>OIDC, MFA y roles por profesión"]
  end
  subgraph Backend["Backend: NestJS"]
    consent["Consentimiento<br/>puerta de cada dato"]
    eval["Evaluación<br/>recibe solo métricas"]
    prog["Programación<br/>plan con límites"]
    superv["Supervisión<br/>reglas y cola clínica"]
    bus[["Bus de eventos: NATS JetStream"]]
  end
  subgraph Datos["Datos: PostgreSQL 16"]
    id[("identity")]
    health[("health")]
    audit[("audit · solo agregar")]
  end
  app --> ingress
  portal --> ingress
  ingress --> keycloak
  ingress --> consent
  consent --> eval & prog & superv
  eval & prog & superv --- bus
  Backend --> Datos
  classDef puerta fill:#E1EDE7,stroke:#2E6B5E,stroke-width:2px
  class consent puerta
```

Plataforma: Ubuntu Server 24.04 LTS; Docker Compose en el piloto y k3s con ArgoCD, Prometheus, Grafana y pgBackRest en producción.

Las peticiones entran por NGINX, se autentican en Keycloak y llegan al backend, donde el consentimiento decide si la operación sigue. Cada evaluación publica un evento en NATS; el módulo de supervisión lo revisa y, si corresponde, abre un caso clínico.

- **Por qué un monolito modular:** un solo despliegue es más fácil de probar y auditar en el MVP. Los límites entre módulos se verifican en las pruebas, así que cada uno puede separarse en un servicio propio cuando la carga lo justifique.
- **Despliegue:** el piloto corre en un solo servidor k3s; producción en tres nodos para alta disponibilidad. PostgreSQL usa una réplica y respaldos cifrados en otra región.
- **Fuera del servidor:** la visión por computador corre en el teléfono. Eso reduce el riesgo legal y el costo de cómputo.

El tablero Hércules: arquitectura sobre Linux muestra la misma estructura para trabajarla en equipo.

## Stack tecnológico

Todo el stack es de código abierto y corre sobre Linux, salvo las tiendas de apps y el proveedor de nube.

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| App móvil | Flutter 3 (Dart), Riverpod, go_router | Un código para Android e iOS; Android de gama media domina en Chile |
| Visión en el teléfono | MediaPipe Pose Landmarker (BlazePose) vía plugin nativo; TensorFlow Lite | 33 puntos corporales en tiempo real sin enviar imágenes |
| Almacenamiento local | Drift (SQLite) cifrado con SQLCipher | Uso sin conexión; datos protegidos en el teléfono |
| Portal profesional | React 19, TypeScript, Vite, TanStack Query, Tailwind | Ecosistema maduro para paneles con muchos datos |
| Backend | NestJS 11 y TypeScript estricto, Kysely | Un solo lenguaje con el portal; límites de módulo verificados por pruebas ([ADR 0002](../adr/0002-backend-nestjs.md)) |
| API | REST con OpenAPI 3.1; clientes generados para Dart y TypeScript | Contrato único, documentado y versionado |
| Identidad | Keycloak (OIDC, PKCE, MFA para profesionales) | Roles por profesión sin construir autenticación propia |
| Eventos | NATS JetStream | Liviano, persistente y simple de operar en Linux |
| Base de datos | PostgreSQL 16 con esquemas separados y triggers de solo agregar; migraciones SQL versionadas en el backend | Fiable, auditable y con cifrado por columna (pgcrypto) |
| Objetos | MinIO compatible con S3 | Archivos solo si el usuario autoriza guardarlos |
| Secretos y claves | HashiCorp Vault (o OpenBao) | Rotación de claves y cifrado por servicio |
| Contenedores | Docker para construir; containerd en ejecución | Estándar de la industria |
| Orquestación | k3s en Ubuntu Server 24.04 LTS | Kubernetes liviano; escala de 1 a N nodos |
| Entrada | Ingress NGINX, cert-manager con Let's Encrypt | TLS automático y límites de tasa |
| CI/CD | GitHub Actions, Dependabot, ArgoCD (GitOps), Trivy, Cosign | Despliegue reproducible con imágenes escaneadas y firmadas |
| Observabilidad | OpenTelemetry, Prometheus, Grafana, Loki, Tempo | Métricas, logs y trazas en un solo lugar |
| Respaldos | pgBackRest cifrado, en otra región | Restauración probada cada mes |
| Notificaciones | Firebase Cloud Messaging; correo con Postmark o Amazon SES | Avisos de casos y recordatorios |

**Componentes y modelo 3D.** La interfaz usa una biblioteca de 12 componentes con la misma API en dos formas: React en el [sistema de marca](../../design/README.md) (para el portal) y el paquete Flutter `hercules_ui` (para la app). El explorador muscular usa la anatomía de BodyParts3D (© Database Center for Life Science, CC BY 4.0, uso comercial permitido con atribución), simplificada a unos 160.000 vértices y agrupada en 14 grupos musculares; el recto abdominal y el dorsal ancho vienen de la versión 3.0 porque faltan en la 4.0.

**Decisión tomada:** NestJS (TypeScript) en lugar de Kotlin, porque el entorno de construcción solo llega al registro de npm ([ADR 0002](../adr/0002-backend-nestjs.md)). Docker Compose en un solo servidor hasta el piloto; k3s desde la Fase 5.

## Consentimiento y supervisión clínica

Ningún módulo lee ni escribe un dato de salud sin preguntarle antes al módulo de consentimiento; si no hay consentimiento vigente para ese propósito, la operación se rechaza y queda registrada.

**Propósitos de consentimiento.** Cada uno se acepta por separado, tiene versión y se revoca sin afectar a los demás.

| Propósito | Qué autoriza | Requerido para usar la app |
| --- | --- | --- |
| Cuenta | Nombre, correo y fecha de nacimiento | Sí |
| Salud | Cuestionario PAR-Q, dolor y esfuerzo reportados | Sí |
| Evaluación corporal | Métricas calculadas por la cámara (no las fotos) | Sí |
| Guardar fotos | Subir fotos cifradas para comparar el progreso | No |
| Supervisión profesional | Que el profesional asignado vea el caso y ajuste el plan | Sí |
| Investigación | Uso de datos anonimizados para mejorar los modelos | No |

**Cómo funciona la verificación.** El backend llama a `ConsentService.assertAllowed(subjectId, purpose, actorId)` antes de cada operación ([ADR 0003](../adr/0003-consentimiento-como-puerta.md)). El resultado se guarda 60 segundos en memoria y se invalida al instante cuando el usuario revoca. El modelo se basa en el recurso `Consent` de FHIR R4 para facilitar integraciones futuras.

**Reglas que abren un caso clínico.** Los umbrales iniciales los define el equipo médico; estos son los disparadores del MVP.

| Regla | Disparador | Prioridad |
| --- | --- | --- |
| R1 | Alguna respuesta "sí" en el PAR-Q | Alta: bloquea el plan |
| R2 | Dolor reportado de 6 o más sobre 10, o dolor en dos sesiones seguidas | Alta |
| R3 | Meta de masa por sobre lo esperable para el perfil | Media |
| R4 | Caída de rendimiento mayor al 15% en dos semanas | Media |
| R5 | Cambio de peso mayor a 1% por semana durante tres semanas | Media |
| R6 | El usuario pide revisión | Baja |

**Ciclo de un caso**

1. El motor de reglas publica el evento y crea el caso en estado *abierto*, asignado al profesional según el tipo de regla.
2. El profesional lo toma (*en revisión*) y ve solo los datos que el consentimiento permite.
3. Responde con una nota al usuario y, si corresponde, fija **límites clínicos**: volumen semanal máximo, intensidad máxima, ejercicios excluidos y meta de masa ajustada.
4. El módulo de programación recalcula el plan; nunca puede superar esos límites.
5. El caso queda *cerrado*, con autor, fecha y cambios en la auditoría. Un caso de prioridad alta sin respuesta en 48 horas escala al médico de turno.

## Modelo de datos inicial

La identidad y la salud viven en bases separadas, unidas solo por un `subject_id` seudónimo; quien acceda a una base no puede saber a quién pertenecen los datos de la otra.

| Entidad | Base | Campos clave | Notas |
| --- | --- | --- | --- |
| `user_account` | Identidad | id, email, nombre, fecha_nacimiento, rol, subject_id | El único lugar con datos que identifican |
| `professional` | Identidad | id, user_id, profesión, número de registro de prestador | Se verifica contra el registro de la Superintendencia de Salud |
| `consent` | Salud | id, subject_id, propósito, versión_texto, estado, otorgado_en, revocado_en | Solo se agregan filas; nunca se edita |
| `health_screening` | Salud | id, subject_id, respuestas (cifradas), resultado, fecha | PAR-Q y sus actualizaciones |
| `body_assessment` | Salud | id, subject_id, tipo, métricas (JSON), versión_modelo, confianza, fecha | Sin imágenes; guarda qué modelo midió |
| `goal` | Salud | id, subject_id, tipo, valor_objetivo, plazo, estado, validada_por | La meta de masa requiere validación profesional |
| `training_plan` | Salud | id, subject_id, versión, bloques (JSON), generado_por, vigente_desde | Cada cambio crea una versión nueva |
| `clinical_limit` | Salud | id, subject_id, tipo, valor, razón, fijado_por, vigente_hasta | El planificador lo trata como restricción dura |
| `workout_session` | Salud | id, subject_id, plan_id, ejercicios, carga, repeticiones, esfuerzo, dolor | Se sincroniza desde el teléfono |
| `clinical_case` | Salud | id, subject_id, regla, prioridad, estado, asignado_a, abierto_en, cerrado_en | Cola clínica |
| `case_note` | Salud | id, case_id, autor, texto (cifrado), visible_para_usuario | Nota del profesional |
| `audit_event` | Auditoría | id, actor, acción, recurso, subject_id, propósito, resultado, hash_anterior | Cadena de hashes; detecta cualquier alteración |

Todas las tablas llevan `created_at`, `updated_at` y `tenant_id`, este último para separar gimnasios o instituciones cuando el producto se venda B2B.

## Seguridad y cumplimiento

Hércules se diseña para cumplir la Ley 21.719 desde el primer día, cualquiera sea la fecha final en que entre en vigencia. Este capítulo no reemplaza una revisión legal: debe validarse con un abogado antes del piloto.

| Norma | Qué exige a Hércules | Cómo se cumple |
| --- | --- | --- |
| [Ley 21.719](https://www.camara.cl/cms/2026/11/05/proteccion-de-datos-comision-aprobo-postergar-entrada-en-vigencia-de-la-ley/), datos personales | Consentimiento explícito para datos de salud y biométricos; derechos de acceso, rectificación, supresión, oposición y portabilidad | Consentimiento por propósito; exportar y borrar desde la app; evaluación de impacto y registro de actividades de tratamiento |
| Ley 20.584, derechos del paciente | Confidencialidad de la ficha clínica y conservación por años | Las notas de casos se tratan como ficha clínica; retención separada del borrado de la cuenta |
| ISP, dispositivos médicos | Registro si el software diagnostica o trata | El MVP no diagnostica; los textos evitan afirmaciones clínicas; revisión regulatoria antes de cualquier función clínica |
| Ley 19.496, consumidor (SERNAC) | Publicidad veraz | La meta de masa se muestra como rango personalizado, con condiciones |

La vigencia de la Ley 21.719 estaba fijada para el 1 de diciembre de 2026. En noviembre de 2026, la Comisión de Constitución de la Cámara aprobó postergarla al 15 de octubre de 2027; hay que confirmar la fecha final en el Diario Oficial.

**Controles técnicos**

- **Minimización:** las fotos se procesan en el teléfono y se descartan; al servidor solo llegan métricas.
- **Cifrado:** TLS 1.3 en tránsito; disco cifrado con LUKS; columnas sensibles cifradas con claves de Vault; SQLCipher en el teléfono.
- **Acceso:** mínimo privilegio por rol y por consentimiento; MFA obligatoria para profesionales y administradores; sesiones de 15 minutos en el portal.
- **Auditoría:** cada lectura o escritura de datos de salud genera un `audit_event` encadenado por hash.
- **Servidores Linux:** Ubuntu Server 24.04 LTS con parches automáticos, AppArmor, SSH solo con llaves, firewall nftables y CIS Benchmark nivel 1.
- **Cadena de suministro:** dependencias escaneadas con Trivy, imágenes firmadas con Cosign e inventario SBOM por versión.
- **Pruebas:** análisis estático en cada cambio, OWASP ASVS nivel 2 como checklist y pentest externo antes del piloto.

## Flujos de usuario y pantallas

El MVP tiene seis pantallas en la app y una en el portal; todas están en [Hércules: mockups de usuario](../../design/ux/README.md), donde las pantallas de la app se pueden recorrer como prototipo.

**Flujo del usuario**

1. [Consentimiento](../../design/ux/capturas/01-consentimiento.png): cuatro permisos requeridos y dos opcionales, cada uno con su interruptor.
2. [Cuestionario de salud](../../design/ux/capturas/02-cuestionario-salud.png): PAR-Q en bloques de tres preguntas; un «sí» abre un caso y bloquea el plan.
3. [Evaluación por cámara](../../design/ux/capturas/03-evaluacion-camara.png): puntos corporales en vivo, conteo de repeticiones válidas y corrección de técnica.
4. [Plan de hoy](../../design/ux/capturas/04-plan-de-hoy.png): ejercicios del día con los límites clínicos visibles arriba.
5. [Progreso](../../design/ux/capturas/05-progreso.png): meta validada como rango, tendencia con margen de error y fuerza.
6. [Respuesta del profesional](../../design/ux/capturas/06-respuesta-profesional.png): por qué se abrió el caso, la nota y los cambios al plan.

**Flujo del profesional**

7. [Cola clínica](../../design/ux/capturas/08-portal-cola-clinica.png): casos por prioridad; al abrir uno se ven solo los datos autorizados, se fijan límites y se notifica al usuario.

Los valores que aparecen en las pantallas son ejemplos para el diseño, no datos reales.

## Estándares de ingeniería

Un cambio entra a la rama principal solo si pasa revisión de otra persona y todo el pipeline en verde; nadie despliega a mano.

**Repositorio (monorepo)**

```
hercules/
  apps/mobile/          Flutter
  apps/portal/          React
  services/api/         NestJS: consentimiento, auditoría, identidad
    consent/ assessment/ programming/ supervision/ identity/ audit/
  packages/api-contract/  OpenAPI 3.1 y clientes generados
  ml/pose-rules/        clasificadores de repeticiones y sus datos de validación
  infra/k8s/            manifiestos y Helm
  infra/ansible/        preparación de servidores Linux
  docs/adr/             decisiones de arquitectura
```

**Prácticas**

- **Flujo:** trunk-based con ramas cortas; Conventional Commits; versiones semánticas.
- **Decisiones:** cada decisión importante se registra como ADR en `docs/adr`.
- **Límites de módulo:** una prueba del backend verifica que ningún módulo use el interior de otro (`test/module-boundaries.spec.ts`).
- **Pruebas:** unitarias en el dominio; integración contra PostgreSQL real en el CI; contrato de API; pruebas de widgets y de integración en Flutter; Playwright para el portal.
- **Visión por computador:** cada versión de un clasificador de repeticiones se mide contra videos etiquetados por jueces humanos; no se publica si baja la concordancia.
- **Calidad estática:** ESLint y TypeScript estricto, dart analyze y dart format; el CI bloquea si la cobertura del backend baja de 80 % en líneas.
- **Pipeline:** compilar → pruebas → análisis de seguridad → imagen firmada → despliegue en staging con ArgoCD → pruebas de humo → aprobación → producción.
- **Entornos:** desarrollo local con Docker Compose, staging y producción en k3s; los datos de staging son sintéticos, nunca reales.
- **Operación:** alertas en Grafana; un runbook por alerta; restauración de respaldos probada cada mes.

## Hoja de ruta del MVP

El MVP toma unas 44 semanas, desde el 3 de diciembre de 2026 hasta el 8 de octubre de 2027, con una persona a medio tiempo (20 horas por semana); no se pasa de fase sin cumplir su puerta.

| Fase | Fechas | Entregables |
| --- | --- | --- |
| 0 · Marca y base | 3 dic 2026 a 1 ene 2027 | Logo y landing · repositorio y CI · Keycloak y roles |
| 1 · Consentimiento | 4 ene a 12 feb | Consentimiento · registro y PAR-Q · auditoría |
| 2 · Cámara | 15 feb a 9 abr | MediaPipe Pose · conteo de repeticiones · 90 % de acuerdo con jueces |
| 3 · Plan | 12 abr a 21 may | Generador de plan · sesiones sin conexión · progreso |
| 4 · Supervisión | 24 may a 16 jul | Reglas y cola clínica · portal profesional · profesional confirmado |
| 5 · Seguridad y legal | 19 jul a 13 ago | k3s y respaldos · pentest · revisión legal |
| 6 · Piloto | 16 ago a 8 oct 2027 | 30 a 50 usuarios · 1 o 2 profesionales · medir retención |
| Decisión | 8 oct 2027 | Escalar si la retención a 30 días supera el 10 % |

Las fases, las puertas y dos bloques semanales están en Google Calendar: desarrollo de lunes a jueves de 9:00 a 13:00, y marketing y revisión los viernes en el mismo horario. Al ser un proyecto individual, se recomienda Docker Compose en un solo servidor hasta la Fase 5, cuando se migra a k3s. Los feriados no están descontados de los bloques.

## Riesgos y decisiones abiertas

El mayor riesgo no es técnico: es que el costo de la supervisión profesional crezca más rápido que los ingresos.

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Costo de revisión profesional por usuario | Alto | Solo se revisan casos marcados por reglas; medir minutos por caso desde el piloto |
| Error de la composición corporal por foto (±5 puntos de % de grasa) | Alto | Mostrar tendencias de varias capturas; combinar con peso, perímetros y fuerza |
| Clasificación como dispositivo médico | Alto | Sin afirmaciones diagnósticas; revisión regulatoria antes del piloto |
| Baja retención de usuarios | Alto | Metas intermedias visibles, recordatorios y vínculo con un profesional |
| Sesgo del modelo de pose (ropa, luz, tono de piel, IMC alto) | Medio | Conjunto de validación chileno y métricas por subgrupo |
| Rendimiento en Android de gama baja | Medio | Modelo "lite" de MediaPipe y prueba en tres equipos de referencia |

**Decisiones que dependen del equipo**

- [ ] ¿Quién es el profesional de salud del piloto y bajo qué contrato?
- [ ] ¿Nube nacional o internacional con región en Sudamérica (São Paulo o Santiago)?
- [x] ¿El equipo prefiere Kotlin o TypeScript para el backend? TypeScript (NestJS).
- [ ] ¿Se licencia un modelo de composición corporal o se usa solo pose y perímetros en el MVP?
- [ ] ¿El piloto parte con postulantes a Carabineros y PDI o con un gimnasio?
