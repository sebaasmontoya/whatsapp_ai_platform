# Backlog vivo
Estado: TODO / ACTIVE / BLOCKED / DONE. Solo el coordinador modifica este archivo. DONE exige evidencia de todos los criterios y revisión de integración. Los IDs no se reciclan. Dependencias se refinan en T001 según repositorio real. Una ola autorizada por ejecución. T001 sola; ver NOTION.md para sincronización.

| ID | Estado | Depende | Rol | Tarea y aceptación |
|---|---|---|---|---|
| T001 | DONE | — | root | Inspeccionar repo/Codex, congelar C01–C05 mínimos, versiones y mapa de rutas; plan de ola y evidencia de compatibilidad |
| T002 | DONE | T001 | platform_data | Compose local, secretos placeholder, .gitignore, health y documentación de arranque; validar config y arranque si Docker disponible |
| T003 | DONE | T001; T002 para prueba PostgreSQL | platform_data | Migraciones base tenant/contacto/conversación/eventos, fixtures sintéticos; constraints, upgrade y prueba de aislamiento tras T002 |
| T004 | DONE | T001 | automation_integrations | Adaptadores/mock Chatwoot, Meta, OpenAI y Sheets según contrato; fixtures entrantes/salientes sin red real; validar payloads documentados |
| T005 | TODO | T002,T003,T004 | qa_security | Gate de infraestructura: validar compose, migraciones, mock y seguridad básica; evidencia y revisión |
| T006 | TODO | T005 | automation_integrations | Core recepción, tenant resolver, buffer, idempotencia y outbox; pruebas duplicados/orden/canal desconocido |
| T007 | TODO | T005 | ai_commerce | Agente, memoria, base de conocimiento/Sheets y datos por sede; respuesta fundada, fallback, no cruces |
| T008 | TODO | T005 | ai_commerce | Texto/audio/imagen permitida y catálogo media; límites, MIME y casos sensibles sin IA |
| T009 | TODO | T006,T007,T008 | automation_integrations | Handoff, pausa, resumen y reactivación autorizada; carrera con humano y transporte |
| T010 | TODO | T005 | platform_data | Esquema catálogo, tarifas, promos, reglas y snapshots; migraciones y constraints |
| T011 | TODO | T007,T010 | ai_commerce | Herramientas catálogo/precio/cotizador/promos/gratuidad; pruebas BR01–08 con fixtures y política desconocida |
| T012 | TODO | T009,T011 | qa_security | Gate comercial: exactitud, negociaciones, política, vigencia, inyección y condiciones de compra |
| T013 | TODO | T009,T011 | automation_integrations | Lead, intención, embudo y confirmación manual; estados idempotentes y permisos |
| T014 | TODO | T013 | automation_integrations | Seguimientos cotización, alertas y asignación; cancelación, límites y modo humano |
| T015 | TODO | T013,T014 | qa_security | Gate CRM, carreras, cancelación y permisos de asesor |
| T016 | TODO | T005 | platform_data | Migraciones campañas, consentimientos, segmentos, outbox, posventa; aislamiento y constraints |
| T017 | TODO | T015,T016 | automation_integrations | Campañas, segmentación, aprobación, consentimientos, plantillas y revalidación; dry-run sin envío |
| T018 | TODO | T015,T016 | automation_integrations | Posventa, quejas, aviso manual y atribución publicidad; actor verificado y origen desconocido |
| T019 | TODO | T017,T018 | qa_security | Gate marketing/posventa: bajas, RNE/horario simulado, plantilla, edición, duplicados, actor y kill switch |
| T020 | TODO | T019 | platform_data | Hardening, backup/restore, Caddy, monitoreo y rollback; evidencia local |
| T021 | BLOCKED | T020 + aprobación usuario/proveedor | root | Gate real: datos, políticas Meta, licencias, privacidad, número de prueba, coexistencia y credenciales; no enviar sin autorización |
| T022 | BLOCKED | T021 | root | Piloto sede única autorizado y luego expansión; checklist de rollback y aceptación del negocio |
| T023 | TODO | T020 | research_docs | Manual de operación de la óptica, reutilización documentada y segundo tenant sintético solo para aislamiento; no implementar otros sectores |

## Propiedad activa
Ninguna. Ola integrada por el orquestador en el árbol compartido. T002: orquestador. T003: Luna Medium para el SQL inicial e integración de permisos por el orquestador. T004: automation_integrations, Sol Medium.

## Evidencia de completados
T001 (2026-11-29). Inventario local y catálogo de Codex inspeccionados, 8 TOML parseados, C01–C05 v0.1 congelados, versiones base contrastadas documentalmente y ola propuesta en VALIDATION.md. Sin pruebas de runtime en esta tarea.

- T002. Compose base y proxy validados. Arranque limpio de seis servicios saludables, preparación de Chatwoot exit 0 y cuatro comprobaciones HTTP 200.
- T003. PostgreSQL 16.14: instalación, upgrade 001 → 002, seed repetible, deduplicación, aislamiento y permisos. Prueba cruzada del adaptador C01 a PostgreSQL aprobada.
- T004. 12 pruebas offline de los cuatro proveedores, sin fallos ni omisiones.

Siguiente tarea desbloqueada: T005, gate de infraestructura independiente. Requiere nueva autorización. Ver comandos y límites en VALIDATION.md.
