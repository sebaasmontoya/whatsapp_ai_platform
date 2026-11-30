import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { create_chatwoot_mock, normalize_chatwoot } from '../../integrations/chatwoot.mjs';
import { normalize_meta } from '../../integrations/meta.mjs';
import { mock_openai_responses } from '../../integrations/openai.mjs';
import { mock_sheets_staging } from '../../integrations/sheets.mjs';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/providers.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const trace_id = 'trace_optica_local';
const scope = { company_id: 'optica_sintetica', branch_id: 'centro' };
const gateway = {
  source: 'chatwoot', authenticated: true, trace_id,
  binding: { source: 'chatwoot', active: true, external_account_id: '101', external_inbox_id: '502', ...scope },
};
const job = {
  ...scope, outbound_job_id: 'job_1', conversation_id: 'conv_centro', recipient_ref: 'contact_1',
  channel: 'whatsapp', purpose: 'service', content_kind: 'text', validated_parameters: { text: 'Horario de la sede.' },
  idempotency_key: 'key_1', scheduled_at: '2026-11-29T19:00:00Z', expected_mode_revision: 0, trace_id,
};
const state = {
  ...scope, conversation_id: job.conversation_id, recipient_ref: job.recipient_ref, external_account_id: '101',
  external_conversation_id: '301', external_inbox_id: '502', mode: 'AI_ACTIVE', mode_revision: 0, kill_switch: false,
  recipient_allowed: true, quota_available: true, schedule_allowed: true, allowed_purposes: ['service', 'utility'],
  customer_window_open: true, now: '2026-11-29T19:01:00Z',
};

test('T004 C01 Chatwoot normaliza el evento y conserva ID estable sin tenant del payload', () => {
  const payload = { ...fixtures.chatwoot_webhook, company_id: 'ajeno', branch_id: 'ajena', source_id: 'wa_sintetico' };
  const first = normalize_chatwoot(payload, gateway);
  assert.deepEqual(first, {
    status: 'ok',
    data: {
      event_id: '["chatwoot","101","502","703"]', source: 'chatwoot', event_type: 'message_created',
      external_account_id: '101', external_inbox_id: '502', external_conversation_id: '301',
      external_message_id: '703', direction: 'inbound', private: false, occurred_at: '2026-11-29T19:00:00.000Z',
      contact_ref: '601', message_type: 'text', text: payload.content, trace_id,
    },
    trace_id,
  });
  assert.equal(normalize_chatwoot(payload, { ...gateway, trace_id: 'trace_replay' }).data.event_id, first.data.event_id);
});

test('T004 C01 rechaza origen no autenticado, inbox ajeno, IDs ambiguos y tipos incompatibles', () => {
  const payload = fixtures.chatwoot_webhook;
  assert.equal(normalize_chatwoot(payload, { ...gateway, authenticated: false }).status, 'forbidden');
  assert.equal(normalize_chatwoot({ ...payload, inbox: { id: 503 } }, gateway).error_code, 'CHANNEL_UNBOUND');
  assert.equal(normalize_chatwoot({ ...payload, id: Number.MAX_SAFE_INTEGER + 1 }, gateway).status, 'invalid');
  assert.equal(normalize_chatwoot({ ...payload, conversation: { id: 301, inbox_id: 999 } }, gateway).status, 'invalid');
  for (const patch of [{ private: true }, { message_type: 'outgoing' }, { event: 'message_updated' }]) {
    assert.equal(normalize_chatwoot({ ...payload, ...patch }, gateway).status, 'ignored');
  }
});

test('T004 C01 adjuntos conservan solo referencias y descartan datos ambiguos', () => {
  const attachment = { id: 705, account_id: 101, message_id: 703, file_type: 'image', data_url: 'http://fixture.invalid' };
  const payload = { ...fixtures.chatwoot_webhook, attachments: [attachment] };
  const { data } = normalize_chatwoot(payload, gateway);
  assert.equal(data.media_ref, '705');
  assert.equal(data.message_type, 'image');
  assert.equal(data.text, undefined);
  assert.doesNotMatch(JSON.stringify(data), /fixture\.invalid/);
  assert.equal(normalize_chatwoot({ ...payload, attachments: [attachment, attachment] }, gateway).data.message_type, 'unsupported');
  assert.equal(normalize_chatwoot({ ...payload, attachments: [{ ...attachment, account_id: 999 }] }, gateway).data.message_type, 'unsupported');
});

test('T004 C01 Meta lee el sobre oficial e ignora estados salientes y ecos', () => {
  const binding = {
    ...scope, source: 'meta', active: true, external_account_id: '910000000000001', external_inbox_id: '920000000000002',
  };
  const context = {
    source: 'meta', authenticated: true, trace_id, binding,
    contacts: [{ contact_ref: 'CO.930000000000003', external_conversation_id: '301' }],
  };
  const payload = fixtures.meta_webhook;
  const result = normalize_meta(payload, context);
  assert.equal(result.status, 'ok');
  assert.equal(result.data[0].event_id, '["meta","910000000000001","920000000000002","wamid.SINTETICO"]');
  assert.equal(result.data[0].contact_ref, 'CO.930000000000003');
  assert.equal(result.data[0].external_conversation_id, '301');
  assert.equal(result.data[0].occurred_at, '2026-11-29T19:00:00.000Z');
  assert.equal(normalize_meta(payload, { ...context, binding: { ...binding, external_inbox_id: 'otro' } }).status, 'forbidden');
  assert.equal(normalize_meta(payload, { ...context, contacts: [] }).error_code, 'META_CONVERSATION_UNBOUND');

  const statuses = structuredClone(payload);
  const change = statuses.entry[0].changes[0];
  delete change.value.messages;
  change.value.statuses = [{ id: 'wamid.SINTETICO', status: 'sent' }];
  assert.equal(normalize_meta(statuses, context).status, 'ignored');
  change.field = 'smb_message_echoes';
  assert.equal(normalize_meta(statuses, context).status, 'ignored');
});

test('T004 C03 Chatwoot crea el request de texto una vez por clave, con respuesta del proveedor sintética', () => {
  const mock = create_chatwoot_mock();
  const result = mock.dispatch(job, state, fixtures.chatwoot_response);
  assert.deepEqual(result, {
    status: 'sent', provider_message_id: '704', trace_id,
    request: {
      method: 'POST', path: '/api/v1/accounts/101/conversations/301/messages',
      body: { content: 'Horario de la sede.', private: false, message_type: 'outgoing', content_type: 'text' },
    },
  });
  assert.deepEqual(mock.dispatch(job, state, fixtures.chatwoot_response), { status: 'sent', provider_message_id: '704', trace_id });
});

test('T004 C03 entrega incierta no se reenvía y se detectan cambios bajo la misma clave', () => {
  const mock = create_chatwoot_mock();
  assert.equal(mock.dispatch(job, state, { kind: 'timeout' }).status, 'unknown');
  assert.deepEqual(mock.dispatch(job, state, fixtures.chatwoot_response), {
    status: 'unknown', error_code: 'DELIVERY_UNCERTAIN', trace_id,
  });
  const changed = { ...job, validated_parameters: { text: 'Otro contenido.' } };
  assert.equal(mock.dispatch(changed, state, fixtures.chatwoot_response).error_code, 'IDEMPOTENCY_CONFLICT');
  const foreign_response = structuredClone(fixtures.chatwoot_response);
  foreign_response.body.inbox_id = 503;
  assert.equal(create_chatwoot_mock().dispatch(job, state, foreign_response).status, 'unknown');
});

test('T004 C03 pausa, cambio de revisión, bajas y ventanas cierran el despacho', () => {
  const mock = create_chatwoot_mock();
  for (const patch of [
    { company_id: 'ajena' }, { branch_id: 'ajena' }, { mode: 'HANDOFF_PENDING' }, { mode_revision: 1 },
    { kill_switch: true }, { recipient_allowed: false }, { quota_available: false },
    { customer_window_open: false }, { allowed_purposes: null },
  ]) {
    const result = mock.dispatch(job, { ...state, ...patch }, fixtures.chatwoot_response);
    assert.equal(result.status, 'cancelled');
    assert.equal(result.request, undefined);
  }
  assert.equal(mock.dispatch(job, { ...state, now: '2026-11-29T18:59:59Z' }, fixtures.chatwoot_response).status, 'queued');
});

test('T004 C03 plantilla requiere referencia aprobada, propósito y consentimiento', () => {
  const mock = create_chatwoot_mock();
  const template_job = {
    ...job, purpose: 'utility', content_kind: 'template', approved_asset_or_template_ref: 'tpl_centro',
    validated_parameters: { text: 'Solicitud 42 recibida.', body: ['42'] },
  };
  const template_state = {
    ...state, customer_window_open: false, consent_granted: true,
    approved_template: { ref: 'tpl_centro', name: 'confirmacion_solicitud', language: 'es_CO', category: 'UTILITY', body_count: 1 },
  };
  assert.equal(mock.dispatch(template_job, { ...template_state, consent_granted: false }, fixtures.chatwoot_response).status, 'cancelled');
  assert.equal(mock.dispatch({ ...template_job, approved_asset_or_template_ref: 'otra' }, template_state, fixtures.chatwoot_response).status, 'cancelled');
  assert.deepEqual(mock.dispatch(template_job, template_state, fixtures.chatwoot_response).request.body.template_params, {
    name: 'confirmacion_solicitud', language: 'es_CO', category: 'UTILITY', processed_params: { body: { 1: '42' } },
  });
});

test('T004 OpenAI Responses genera un request sin persistencia y clasifica timeout y rechazo', () => {
  const input = { input: 'Consulta por horarios de una sede sintética.', trace_id };
  const config = { runtime_model: 'modelo_runtime_fixture' };
  const result = mock_openai_responses(input, config, fixtures.openai_response);
  assert.equal(result.status, 'ok');
  assert.equal(result.data.output_text, 'Consultar horario de la sede.');
  assert.deepEqual(result.request, {
    method: 'POST', path: '/v1/responses', body: { input: input.input, model: config.runtime_model, store: false },
  });
  assert.equal(mock_openai_responses(input, config, { kind: 'timeout' }).status, 'retryable');
  assert.equal(mock_openai_responses(input, config, { status: 401 }).status, 'forbidden');
  const refusal = structuredClone(fixtures.openai_response);
  refusal.body.output[0].content = [{ type: 'refusal', refusal: 'Delegar.' }];
  assert.equal(mock_openai_responses(input, config, refusal).status, 'needs_human');
});

test('T004 C05 Sheets valida alcance, checksum y filas inválidas sin publicar', () => {
  const input = { ...scope, dataset_id: 'servicios_centro', trace_id };
  const dataset = {
    ...input, enabled: true, spreadsheet_id: 'hoja_sintetica', range: 'Servicios!A1:B3',
    version: 'v1', effective_at: '2026-11-29T19:00:00Z',
  };
  const first = mock_sheets_staging(input, dataset, fixtures.sheets_response);
  assert.equal(first.status, 'ok');
  assert.equal(first.data.validated_rows.length, 2);
  assert.match(first.data.checksum, /^[a-f0-9]{64}$/);
  assert.equal(mock_sheets_staging(input, dataset, fixtures.sheets_response).data.checksum, first.data.checksum);
  assert.deepEqual(first.request, {
    method: 'GET', path: '/v4/spreadsheets/hoja_sintetica/values/Servicios!A1%3AB3',
    query: { majorDimension: 'ROWS', valueRenderOption: 'FORMULA' },
  });
  assert.equal(mock_sheets_staging({ ...input, company_id: 'ajena' }, dataset, fixtures.sheets_response).status, 'forbidden');
  assert.equal(mock_sheets_staging(input, dataset, { status: 429 }).status, 'retryable');
  const broken = structuredClone(fixtures.sheets_response);
  broken.body.values[2] = ['orientacion', '=HYPERLINK("http://fixture.invalid")'];
  const rejected = mock_sheets_staging(input, dataset, broken);
  assert.equal(rejected.status, 'invalid');
  assert.deepEqual(rejected.data.errors, [{ row: 3, error_code: 'SHEETS_ROW_INVALID' }]);
  assert.notEqual(rejected.data.checksum, first.data.checksum);
  broken.body.values[2] = ['consulta', 'Servicio duplicado'];
  assert.equal(mock_sheets_staging(input, dataset, broken).data.errors[0].error_code, 'SHEETS_REFERENCE_DUPLICATE');
});

test('T004 C03 adjuntos aprobados producen una referencia multipart sin URL ni archivos reales', () => {
  const mock = create_chatwoot_mock();
  const media_job = { ...job, content_kind: 'media', approved_asset_or_template_ref: 'asset_centro', validated_parameters: {} };
  const asset = { ref: 'asset_centro', blob_ref: 'blob_fixture', mime_type: 'application/pdf' };
  assert.equal(mock.dispatch(media_job, state, fixtures.chatwoot_response).status, 'cancelled');
  const result = mock.dispatch(media_job, { ...state, approved_asset: asset }, fixtures.chatwoot_response);
  assert.equal(result.status, 'sent');
  assert.equal(result.request.content_type, 'multipart/form-data');
  assert.deepEqual(result.request.attachment_ref, { field: 'attachments[]', blob_ref: 'blob_fixture', mime_type: 'application/pdf' });
});

test('T004 C01/C03 conserva correlacion desde un evento Chatwoot hasta un envio simulado tras interpretacion', () => {
  const { data: event } = normalize_chatwoot(fixtures.chatwoot_webhook, gateway);
  const interpreted = mock_openai_responses(
    { input: event.text, trace_id: event.trace_id }, { runtime_model: 'modelo_runtime_fixture' }, fixtures.openai_response,
  );
  assert.equal(interpreted.trace_id, event.trace_id);
  assert.equal(interpreted.status, 'ok');

  const reply = create_chatwoot_mock().dispatch(job, state, fixtures.chatwoot_response);
  assert.equal(reply.trace_id, event.trace_id);
  assert.equal(reply.status, 'sent');
});
