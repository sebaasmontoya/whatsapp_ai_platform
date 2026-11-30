# Estado actual — 2026-11-29

- Ola T002–T004 cerrada. Notion verificado al cierre: las tres tareas figuran Completada con evidencias; T005 Pendiente.
- T002: Compose base/proxy válidos. Arranque limpio con Docker 29.1.3, seis servicios saludables y preparación Chatwoot exit 0. Respuestas HTTP 200 directas y por Caddy. Los proyectos de prueba quedaron detenidos con sus volúmenes conservados.
- T003: PostgreSQL 16.14 validó instalación, actualización, seed repetible, aislamiento por claves compuestas, deduplicación y permisos. El evento normalizado de Chatwoot se persistió una sola vez en la sede sintética correcta.
- T004: Node 24, 12/12 pruebas offline, sin omisiones. Integraciones con proveedores siguen simuladas. Comandos y límites en VALIDATION.md.
- Árbol sin .git. Dos agentes en rutas disjuntas: Luna Medium para SQL inicial y automation_integrations (Sol Medium) para mocks. El orquestador integró sobre el árbol disponible.
- Cuota compartida Codex medida al inicio → cierre: 96% → 80% restante de 5 h; 90% → 87% semanal. Sin compras ni reinicios. Próximo paso tras autorización: T005. Siguen pendientes gates de producción y datos reales.
