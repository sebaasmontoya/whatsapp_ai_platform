# Registro de decisiones (ADR compacto)
| ID | Estado | Decisión / motivo |
|---|---|---|
| D001 | Acordada | n8n como orquestación; Chatwoot para humanos; no React/FastAPI en v1. Menos desarrollo propio. |
| D002 | Acordada | Softop no accesible vía API; nada de scraping, agenda o stock real; humano para esas solicitudes. |
| D003 | Acordada | Precio fijo y cotización automática; solo negociación/descuento adicional deriva. Sustituye la antigua transferencia de todo precio. |
| D004 | Acordada | Consulta gratuita al concretar compra; elegibilidad exacta pendiente; parametrizar sin inventar condiciones. |
| D005 | Acordada | Un número por sede, configuración reutilizable; despliegues aislados por cliente inicialmente. |
| D006 | Acordada | Campañas aprobadas por humano, opt-in/bajas; notificaciones pedidos manuales; CRM ligero. Exclusiones en REQUIREMENTS. |
| D007 | Propuesta técnica | Chatwoot como transporte único preferido; verificar capacidades de versión, plantillas y coexistencia. |
| D008 | Propuesta técnica | Sheets staging/publicación a Postgres; snapshots, claves compuestas, outbox, control revisión de conversación y mocks. |
| D009 | Propuesta técnica | Tres subagentes máximo, roles TOML, Luna/Sol; permisos heredados, propiedad por tarea, worktrees opcionales. |
| D010 | Aceptada en T001 | C01–C05 v0.1 congelados para la óptica. Compatibilidad documental registrada en VALIDATION; pruebas ejecutables en T002–T005. |
| D011 | Propuesta técnica | Primer despliegue local sin gastos ni números reales; controles de lanzamiento obligatorios. |
| D012 | Aceptada en T002–T003 | Un PostgreSQL local con bases y roles separados. El bootstrap administrador instala las extensiones que Chatwoot necesita antes de correr su preparación con el rol de servicio. El rol de ejecución de la óptica puede pausar/asignar mediante revisión atómica. La reactivación requiere la acción autorizada de T009. |

Las decisiones comerciales acordadas no se cambian sin usuario. Las propuestas técnicas pueden refinarse si no alteran alcance/stack; registrar motivo, alternativas e impacto. Nuevos ADR: ID, fecha, estado (propuesta/aceptada/sustituida), contexto, decisión, consecuencias, tareas y evidencia. Si sustituye otra, enlazar ID previo. No copiar todo el diseño.

## Actualización v2 (decisiones del usuario y políticas propuestas)
- D-v2-01: implementación directa de la óptica con núcleo reutilizable; sin verticales adicionales ni plataforma genérica separada.
- D-v2-02: una ola autorizada por ejecución; T001 sola; detenerse al checkpoint. Notion como seguimiento y Git como evidencia.
- D-v2-03: Sol medium y Luna medium/low por defecto; escalar por necesidad. Umbrales de cuota definidos en MODEL_ROUTING como política operativa, ajustables por usuario.
