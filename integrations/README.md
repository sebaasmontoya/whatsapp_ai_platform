# Adaptadores locales de la óptica

T004 usa Node.js 24 y fixtures sintéticos. Desde la raíz del proyecto:

```powershell
node --test tests/integrations/providers.test.mjs
```

## Contratos

| Módulo | Entrada y salida |
|---|---|
| `chatwoot.mjs` | `normalize_chatwoot(payload, gateway)` devuelve el evento C01 o un estado de rechazo. `create_chatwoot_mock().dispatch(job, state, fixture)` devuelve el estado C03 y el descriptor del request simulado en el primer intento. Modela texto, referencia a adjunto aprobado y plantillas de cuerpo con parámetros posicionales. |
| `meta.mjs` | `normalize_meta(payload, gateway)` devuelve el lote C01 del binding autenticado, usando el identificador de usuario de negocio cuando está presente y la conversación del mapa confiable. Los estados salientes y ecos se ignoran. |
| `openai.mjs` | `mock_openai_responses({ input, trace_id }, config, fixture)` usa el modelo de runtime configurado, recibe texto autorizado por el llamador y devuelve texto de asistente completado o un estado tipado. |
| `sheets.mjs` | `mock_sheets_staging(input, dataset, fixture)` lee un rango permitido por empresa y sede. Valida el `ValueRange` de servicios `[service_ref, name]` y calcula el checksum C05. Las filas inválidas impiden el estado `ok`. |

El gateway, el binding único, el mapa de conversaciones Meta, el estado del destinatario y el registro de activos, plantillas y datasets son entradas confiables de prueba. El payload externo nunca determina el ámbito del tenant. La normalización no descarga adjuntos y conserva referencias de proveedor. El texto de respuestas del modelo no concede permisos de envío. El descriptor Chatwoot se genera solo después de comprobar revisión, modo humano, momento, alcance y permisos de despacho. El estado `sent` representa la aceptación simulada de Chatwoot. No acredita entrega de WhatsApp.

No hay rutas de red, credenciales, publicación de Sheets, importación n8n ni envío de Meta en esta ola. El registro de idempotencia vive dentro de una instancia del mock. Un resultado `unknown` no genera otro descriptor con la misma clave. La persistencia de recibos, verificación real de firmas, concurrencia entre procesos y reconciliación de resultados inciertos pertenecen al gateway/core y a los gates posteriores. Los adjuntos de entrada requieren clasificación y control de contenido antes de cualquier procesamiento por la IA.

## Fuentes verificadas

- Chatwoot 4.20.1, Application API v1. Campos y direcciones del webhook, identidad de conversación y shape de la respuesta saliente. [Modelo en 4.20.1](https://github.com/chatwoot/chatwoot/blob/v4.20.1/app/models/message.rb), [presentador de conversaciones](https://github.com/chatwoot/chatwoot/blob/v4.20.1/app/presenters/conversations/event_data_presenter.rb), [serialización de mensaje](https://github.com/chatwoot/chatwoot/blob/v4.20.1/app/views/api/v1/models/_message.json.jbuilder) y [creación de mensajes y plantillas](https://developers.chatwoot.com/api-reference/messages/create-new-message).
- Meta Cloud API, formato de webhook `messages` vigente en la referencia consultada. Graph API v25.0 es la referencia documental para esta ola, sin cliente Graph en ejecución. Confirmar la versión efectiva de suscripción en el piloto. [Referencia del webhook](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/) y [versionado de Graph API](https://developers.facebook.com/docs/graph-api/overview/).
- OpenAI Responses v1. `POST /v1/responses`, `store: false`, tipo `output_text` en mensajes del asistente y posibilidad de rechazo. [API Responses](https://developers.openai.com/api/reference/resources/responses/methods/create).
- Google Sheets API v4. `spreadsheets.values.get`, rango, `ROWS` y `FORMULA` para detectar fórmulas en la importación sintética. [Lectura de rangos](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get).
