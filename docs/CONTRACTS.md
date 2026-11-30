# Contratos v0.1 — línea base congelada en T001
El coordinador es único escritor durante una ola. Contratos se validarán como JSON Schema/fixtures durante el desarrollo. Campos en snake_case. Todos los IDs internos opacos; timestamps UTC ISO-8601, zona horaria de negocio separada. Ningún campo de tenant procede de la elección del LLM.

## C01 — evento entrante normalizado
`event_id` (idempotencia, proveedor+inbox+id), `source`, `event_type`, `external_account_id`, `external_inbox_id`, `external_conversation_id`, `external_message_id`, `direction`, `private`, `occurred_at`, `contact_ref`, `message_type` (text/audio/image/unsupported), `text?`, `media_ref?`, `ad_metadata?`, `trace_id`. Gateway autentica, descarta eventos no inbound o internos y resuelve binding. No incluir URL arbitraria para descargar ni credenciales. `context`: `company_id`, `branch_id`, `conversation_id`, `contact_id`, `mode_revision`, `locale`, `timezone`, `trace_id`, `config_version`; generado por core y transmitido por canal interno, no por usuario/modelo.

## C02 — herramientas internas
Input `context` confiable + `request_id` + `args` validados por herramienta. Output `status` (ok/not_found/invalid/forbidden/conflict/retryable/needs_human), `data` permitido, `error_code?`, `safe_message?`, `trace_id`, `source_version?`. Sin SQL libre, sin URLs arbitrarias, sin secretos. Repetir el mismo request no duplica efectos.
- `get_business_info`, `get_branch_info`, `search_knowledge`, `get_catalog`, `get_promotions`: filtros allowlist y resultados vigentes.
- `search_products`, `get_price`: referencia/variante; devolver precio, moneda, vigencia, versión, restricciones de canal; no stock.
- `create_quote`: items (reference, variant, quantity), include_consultation, eligible_promotion_ids; reglas derivadas de servidor. Devuelve quote_id, line snapshots, subtotal, tax, approved_discounts, consultation_normal_fee, conditional_benefit, payable_if_purchase, consultation_fee_if_no_purchase, currency, valid_until, condition_text, policy_version; no recibe precio/discount libre. Si la política no permite determinar total, needs_human.
- `register_lead`, `classify_intent`, `request_followup`: no inferencias clínicas, estado validado, dedupe.
- `transfer_to_human`: razón enumerada (discount/negotiation/appointment/stock/order/complaint/unknown/human_request/clinical/policy), quote_id opcional, resumen comercial. Resultado assignment_state y mode_revision; si falla, bloquear autoenvío y alertar.
- `send_document`, `send_location`: asset_id o branch_id permitido, salida por outbox; `update_consent`: acción explícita, propósito/canal, evidencia y fuente.

## C03 — respuesta y transporte
`outbound_job_id`, `company_id`, `branch_id`, `conversation_id`, `recipient_ref`, `channel`, `purpose` (service/marketing/utility), `content_kind` (text/media/template), `approved_asset_or_template_ref?`, `validated_parameters`, `idempotency_key`, `scheduled_at`, `expected_mode_revision`, `trace_id`. Transporte revalida permisos, ventana de atención, plantilla/categoría, baja, estado humano, horarios aplicables, cuota y kill switch. Respuesta al usuario nunca refleja excepciones internas. Estados queued/sending/sent/failed/unknown/cancelled; reconciliar unknown antes de reintentar.

## C04 — máquina de estados
Conversación: AI_ACTIVE → HANDOFF_PENDING (pausa inmediata) → HUMAN_ACTIVE → AI_ACTIVE solo por acción autorizada registrada; si error, mantener pausa y alerta. Lock/revision evita carreras con mensajes de asesor.
Lead: new/interested/quoted/negotiating/followup/won/lost; clasificación puede promover con evidencia, nunca marcar won sin empleado; permitir correcciones humanas auditadas. No análisis de motivos de pérdida.
Cotización: issued/accepted/expired/superseded; aceptación no significa venta confirmada; snapshot inmutable, cambio = nueva versión.
Campaña: draft → approved (versión + audiencia) → scheduled → sending → completed/paused/cancelled/failed. Edición relevante invalida aprobación. Cada destinatario valida de nuevo. Dedupe por campaign_version + contact + canal; no doble envío en sedes.
Consentimiento: unknown/granted/revoked por propósito, canal, empresa; revocado tiene precedencia salvo nueva autorización válida documentada. No inferir opt-in de consulta entrante.

## C05 — sincronización y operaciones manuales
Sheets staging: dataset_id, version, checksum, effective_at, validated_rows, errors; publish transaccional solo versión completa aprobada; precios/condiciones pasados quedan en snapshots.
Acciones de asesor: actor_ref autenticado, company_id/branch_id validados, action_id, target_ref, action_type (confirm_purchase, set_stage, resume_ai, confirm_order_status, approve_campaign), payload allowlist y timestamp. Verificar rol/estado y auditar; idempotencia por action_id. No confiar en texto de chat como orden administrativa.

## Invariantes de integración v0.1
- C01 admite solo mensajes públicos entrantes después de autenticar y resolver un binding activo por (source, external_account_id, external_inbox_id). IDs externos son cadenas; event_id es la representación JSON compacta del arreglo [source, external_account_id, external_inbox_id, external_message_id], sin ambigüedad por delimitadores. El mismo mensaje repetido conserva su event_id. El receptor persiste el recibo antes del ACK; si no puede persistirlo, no confirma recepción. Binding desconocido o ambiguo no genera contexto ni envío.
- T003 fija relaciones por empresa y sede: claves compuestas para sucursal y conversación, contacto por empresa y FK de conversación al contacto de su empresa. Un binding externo identifica una sola sede activa. La unicidad de recibos impide duplicados. mode_revision empieza en 0 y crece en cada transición aceptada, de manera atómica.
- C02 conserva trace_id en el resultado y obliga a validar contexto y args antes de cualquier efecto. Un request_id repetido dentro de la misma empresa, sede y herramienta no repite efectos; reutilizarlo con otra entrada da conflict.
- C03 aplica la revisión esperada bajo control de concurrencia antes del despacho; revisiones obsoletas o modo humano cancelan autoenvío. Los mocks devuelven un estado del contrato con trace_id; un resultado incierto queda unknown hasta reconciliar. Chatwoot es el único escritor previsto. Meta se prueba con fixtures independientes y su ruta de envío queda sin habilitar.
- C04 y C05 mantienen los estados y acciones anteriores. T003 implementará únicamente el subconjunto de conversación y recibos de la base. Sheets API v4 lee rangos autorizados con datos comerciales sintéticos para el mock; no publica en PostgreSQL durante T004. OpenAI Responses usa un modelo de runtime configurable y fixtures, independiente de Codex.

## Cambios
Si un agente necesita modificar campo, estado o regla: detiene la parte afectada, comunica ID/impacto, coordinador modifica versión y actualiza consumidores antes de integrar. No publicar contratos incompatibles en paralelo.
