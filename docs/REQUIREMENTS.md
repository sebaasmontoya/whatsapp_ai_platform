# Requerimientos v1 — alcance acordado
Estado: diseño aprobado conversacionalmente; implementación pendiente. IDs estables para tareas y pruebas.

## Producto
Primera implementación en la óptica familiar (Óptica Montoya/Megaópticas: confirmar si son tenants independientes). Un número WhatsApp Business por sede. Reutilizable para otros negocios, con instalaciones y credenciales aisladas por cliente al comenzar. Atención y ventas, no ERP. Idioma es-CO, COP, America/Bogota para Colombia.

| ID | Requisito | Aceptación mínima |
|---|---|---|
| F01 | Atención 24/7, natural, memoria por empresa/sede/contacto | Conversación de varios turnos conserva contexto sin mezclar tenants |
| F02 | Texto, audio, imágenes comerciales; agrupar mensajes consecutivos | Un lote produce una respuesta; audio se transcribe; adjuntos sensibles se derivan sin análisis clínico |
| F03 | Horarios, sedes, ubicación, servicios, convenios, medios de pago y garantías | Datos aprobados por sede; falta de dato provoca transferencia, no invención |
| F04 | Enviar fotos/documentos/catálogos autorizados | Solo activos vigentes y permitidos; nunca stock implícito |
| F05 | Precios fijos de consulta, montura, lentes | Busca referencia/tarifa exacta y vigente; sin valor confirmado no cotiza |
| F06 | Cotización automática con consulta gratuita al comprar | Desglose reproducible, snapshot, ID, vigencia, beneficio condicionado y reglas BR; no depende de LLM |
| F07 | Promociones y venta cruzada | Solo beneficios aprobados aplicables, no acumular sin regla; recomendaciones comerciales no clínicas |
| F08 | Transferencia por descuento extra, negociación, falta de dato, cita, stock, pedido, queja o solicitud humana | Crea/actualiza asignación, nota interna, pausa bot y evita doble respuesta |
| F09 | Registro automático de lead e intención | Idempotencia, evidencia conversacional, prioridad comercial no clínica |
| F10 | CRM ligero y embudo | Estados editables por asesor; venta se confirma manualmente |
| F11 | Seguimiento de cotizaciones | Programable, con límites, cancela ante respuesta/compra/rechazo/baja; plantillas y permisos |
| F12 | Campañas de promociones, lanzamientos, reactivación y convenios | Borrador, audiencia, aprobación humana, versión, programación, envío controlado y registro por destinatario |
| F13 | Segmentación de clientes y consentimiento | Solo datos autorizados; baja inmediata; exclusiones y elegibilidad revalidadas al enviar |
| F14 | Origen publicitario | Persiste metadata disponible del anuncio, sin atribución inventada |
| F15 | Asignación inteligente y alertas por clientes no atendidos | Respeta sede/horario/carga; fallback a cola; alertas internas deduplicadas |
| F16 | Quejas y reclamaciones, seguimiento posventa | Registra motivo mínimo, transfiere responsable; seguimiento autorizado |
| F17 | Notificación manual de pedidos | Solo empleado autorizado confirma estado; envío idempotente; sin Softop |
| F18 | Configuración comercial administrable en Sheets | Validación y publicación atómica/versionada a Postgres; no guardar chats o clínica en Sheets |
| F19 | Multisede, multiempresa y módulos configurables | Identidad derivada de canal confiable; segregación y configuración por sede |
| F20 | Auditoría técnica, errores, métricas operativas y recuperación | Logs sanitizados, correlación, reintentos acotados, alertas; sin dashboard comercial excluido |

## No funcionales
- N01: seguridad por diseño, roles de menor privilegio, autenticación webhooks, cifrado en tránsito, secretos fuera de Git, controles de acceso y aislamiento entre tenants. Nada de SQL arbitrario por IA.
- N02: resiliencia con deduplicación, serialización por conversación, reintentos acotados, estados persistentes y recuperación de resultados inciertos sin reenviar a ciegas.
- N03: mantenibilidad: flujos n8n importables versionados, contratos explícitos, configuraciones sin hardcodear clientes, migraciones revisables, fixtures sintéticos y pruebas automatizadas.
- N04: privacidad: minimización, retención configurable aprobada, acceso/borrado, auditoría, no datos clínicos ni fórmulas enviados al modelo. Cumplimiento colombiano y políticas Meta antes de activar funciones reales.
- N05: eficiencia: ventana de contexto acotada, agrupar mensajes, IA solo donde aporta, límites de tamaño/tokens y presupuesto configurables, medir latencia y gasto en piloto sin inventar SLA.
- N06: despliegue local reproducible con Compose; HTTPS y backups restaurables en producción, activación gradual por sede, rollback. No números reales ni gastos sin autorización.
- N07: compatibilidad de versiones y licencias de n8n/Chatwoot según modelo comercial; no asumir derechos de SaaS. Verificar en fase de lanzamiento.

## Standby (no implementar ni simular Softop)
Softop sin API accesible, inventario en tiempo real, agendar/cancelar/reprogramar citas, recordatorios de citas, consulta automática de pedidos. Derivar a humano. Facturación e historias clínicas fuera del alcance. No scraping ni acceso directo a BD del proveedor.

## Excluidos expresamente
Encuestas de satisfacción, reseñas Google, reportes comerciales semanales/mensuales, estadísticas individuales por asesor, puntos/fidelización, cumpleaños, referidos, generación automática de contenido publicitario y análisis de motivos de ventas perdidas. No frontend React ni backend FastAPI propio inicialmente. No pagos, checkout, ERP ni panel SaaS propio.

## Implementación objetivo vinculante
Construir directamente la solución funcional de la óptica familiar (multisede, una bandeja/número por sede), con precios, monturas, lentes, consulta gratuita condicionada a compra, promociones, convenios, CRM y posventa ya definidos. El núcleo reutilizable se construye al implementar estas funciones, no como producto genérico separado. No crear verticales, onboarding autoservicio, facturación SaaS ni UI de administración adicional. La prueba de segundo tenant es sintética y solo valida aislamiento; no es una segunda implementación comercial. Notion solo seguimiento del desarrollo.
