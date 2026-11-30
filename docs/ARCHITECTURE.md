# Arquitectura técnica — diseño base v1
Estado: Compose, migraciones base y mocks offline implementados y probados en T002–T004. Los componentes posteriores de este documento describen el diseño previsto. Contratos C01–C05 v0.1 congelados en T001.

## Componentes y autoridad
Cliente WhatsApp por sede → Cloud API → Chatwoot (bandeja y asesor) → webhook/AgentBot → n8n → herramientas/BD/OpenAI → Chatwoot → WhatsApp. Preferir Chatwoot como único transportista de conversación, incluido envío de plantillas si la versión lo soporta; comprobar API y capacidades de coexistencia antes del piloto. Si se requiere adaptador oficial Meta para alguna función, resolver explícitamente sincronización/historial y escritor único antes de habilitarlo. No conectar dos respondedores independientes. Google Sheets → staging/validación → PostgreSQL (fuente operativa); Chatwoot es autoridad de asignación/conversación humana; Postgres de CRM, cotizaciones, configuración y outbox. Redis para Chatwoot y buffers/colas cuando sean necesarios. Caddy HTTPS; Compose local con perfiles/servicios compatibles, entornos separados. OpenAI modelo conversacional y transcripción según disponibilidad/validación; no fijados por el model routing de Codex.

## Límites del sistema
Sin Softop, sin agenda, sin stock real. No duplicar historiales clínicos. Chatwoot para empleados; Sheets para edición de información, catálogos, tarifas y administración sencilla de campañas aprobadas (acceso restringido); no datos personales en hojas. Para controles CRM y posventa usar etiquetas/atributos/notas privadas y acciones soportadas de Chatwoot, con reconciliación. Si no hay acción UI compatible, proponer mecanismo interno autenticado n8n con aprobación; no crear frontend propio unilateralmente.

## Árbol previsto
`infrastructure/` Compose/proxy/config de servicios; `database/` migrations/seeds; `workflows/` JSON importables; `integrations/` adaptadores; `prompts/` instrucciones de ejecución de la IA (no Codex); `tenants/` configuración sintética y template; `tests/` suites; `scripts/` setup/importación/backup; `docs/` contexto persistente. Raíz docker-compose.yml, .env.example, .gitignore y README; se crearán durante desarrollo si no existen (no se entregan como aplicación en este harness).

## Workflows (IDs lógicos, no obligan 28 archivos físicos)
| ID | Ruta / operación |
|---|---|
| WF01–04 | core: incoming, tenant resolver, message processor/orquestación multimedia, buffer |
| WF05 | agent: AI Agent y herramientas |
| WF06 | knowledge: búsqueda información |
| WF07–10 | commerce: productos, precios, cotizador, promoción/gratuidad |
| WF11 | media: envío autorizado |
| WF12–14 | crm: leads, clasificación, pipeline |
| WF15–17 | human-handoff: transferencia, asignación, control IA |
| WF18 | crm: scheduler de seguimientos |
| WF19–22 | marketing: campañas, envío, segmentación, consentimientos |
| WF23–24 | after-sales: reclamaciones/posventa, notificación manual |
| WF25 | crm: atribución publicidad |
| WF26 | knowledge: sync Sheets |
| WF27–28 | monitoring: alertas pendientes, error handler |

Mapear WF a archivo real en cada implementación; IDs de entorno/credenciales no hardcodeados. Importar subworkflows primero, resolver referencias, validar nodos/typeVersion de versión n8n fijada y activar solo tras pruebas. Preferir nodos nativos, JS determinista en Code node cuando necesario; no community nodes sin revisión.

## Datos conceptuales
- companies, branches, agent_settings, integrations/channel_bindings: tenant, sede, channel/inbox IDs, feature flags, versiones, credencial por referencia.
- contacts, conversations, messages/event_receipts, chat_memory: minimizar duplicación con Chatwoot, IDs externos únicos por tenant; control AI/HUMAN y revision de estado.
- knowledge_base, services, agreements, products, price_lists, catalogs, promotions, purchase_benefit_rules: vigencias, sede, referencia/variante, aprobaciones, versión y restricciones de canal.
- quotes, quote_items: snapshots inmutables; leads, pipeline_stages, followups, lead_sources/ad_attributions; complaints, order_notifications.
- campaigns, campaign_recipients, segments, consents, outbound_jobs/outbox: aprobación de versión/audiencia, idempotencia, fecha programada, estado, intentos y proveedor.
- execution_logs, audit_logs: trazabilidad sanitizada, sin secretos ni texto clínico.
Todas las entidades de negocio con company_id y branch_id donde aplica; claves compuestas y FKs que impidan cruce; consultas parametrizadas y filtros obligatorios, roles limitados. RLS como defensa adicional si la conexión soporta contexto transaccional seguro (no fingir aislamiento solo por prompt). Bases/usuarios de servicios separados, despliegue aislado por cliente al inicio.

## Consistencia y seguridad
Webhook autenticado según mecanismo oficialmente soportado para versión; si no hay firma, canal privado/autenticación de gateway y origen controlado; nunca inventar cabecera. Persistir ID de evento antes de responder, ACK rápido, procesamiento asíncrono o buffer acotado. Ignorar mensajes salientes/privados propios y estados no conversacionales. Resolver tenant del canal registrado, no payload de usuario. Serializar por conversación, control de versión/lock al hacer handoff y antes de enviar; revalidar estado humano, consentimiento y política. Outbox persistente con claves únicas y reconciliación de envíos inciertos; no reintentos ciegos. Backoff con jitter, máximo configurable, cola fallida y alerta. Transacciones de cambios críticos. Cifrado en tránsito; secretos rotables; logs minimizados, red privada, backups y restauración probados. Separar fixtures, test y producción; kill switch para IA/campañas/tenant.

## Configuración de negocio
Tenant template sin valores reales; sede: inbox/channel, horarios, dirección, reglas, timezone, plantillas, asesores, permisos. Sheets únicamente datos comerciales no sensibles, staging y validación, publicación atómica de snapshot válido; rollback a última versión aprobada con aviso de antigüedad. CRM estados y permisos en BD + proyección Chatwoot. Sincronización idempotente. Monturas/lentes listados no implican stock. Cotización determinista por BR. Confirmaciones de compra/pedido manuales.

## Lanzamiento
Local con servicios/fixtures y mocks de APIs, luego número de prueba, piloto de una sede, resto de sedes. Versiones y recursos se medirán y documentarán; sin tarifas, credenciales, aprobación legal y elegibilidad de categorías/números no activar producción. Licencias y modelo de servicio gestionado se verifican con fuentes actuales antes de comercializar.

## Implementación prioritaria
El núcleo reutilizable y el perfil de la óptica se implementan en el mismo incremento funcional. Separar configuración, catálogo, reglas comerciales y prompts específicos en el área de tenants/perfil óptico; no hardcodear gratuidad en el motor general. Una segunda empresa sintética solo para aislamiento. No desarrollar funcionalidades hipotéticas de otros sectores. Notion es herramienta de coordinación Codex fuera del sistema desplegado.
