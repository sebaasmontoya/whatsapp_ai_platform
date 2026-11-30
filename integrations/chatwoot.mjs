import { createHash } from 'node:crypto';
import {
  authorize_ingress, failure, inbound_event, is_id, is_record, is_text, provider_id, utc_timestamp,
} from './common.mjs';

export function normalize_chatwoot(payload, gateway) {
  const trace_id = gateway?.trace_id;
  const account = provider_id(payload?.account?.id);
  const inbox = provider_id(payload?.inbox?.id);
  const denied = authorize_ingress(gateway, 'chatwoot', account, inbox);
  if (denied) return denied;
  if (payload.event !== 'message_created' || payload.message_type !== 'incoming' || payload.private !== false) {
    return { status: 'ignored', trace_id };
  }

  const conversation = provider_id(payload.conversation?.id);
  const message = provider_id(payload.id);
  const contact = provider_id(payload.sender?.id);
  const occurred_at = utc_timestamp(payload.created_at);
  const attachments = payload.attachments ?? [];
  if (!account || !inbox || !conversation || !message || !contact || !occurred_at || !Array.isArray(attachments)
    || (payload.sender.type != null && payload.sender.type !== 'contact')
    || (payload.conversation.inbox_id != null && provider_id(payload.conversation.inbox_id) !== inbox)) {
    return failure(trace_id, 'invalid', 'CHATWOOT_PAYLOAD_INVALID');
  }
  if (payload.content != null && (typeof payload.content !== 'string' || payload.content.length > 16000)) {
    return failure(trace_id, 'invalid', 'CHATWOOT_CONTENT_INVALID');
  }

  let body = { message_type: 'unsupported' };
  if (attachments.length === 0 && is_text(payload.content, 16000) && payload.content_type === 'text') {
    body = { message_type: 'text', text: payload.content };
  }
  const attachment = attachments[0];
  if (attachments.length === 1 && ['audio', 'image'].includes(attachment?.file_type)
    && provider_id(attachment.id) && provider_id(attachment.account_id) === account
    && provider_id(attachment.message_id) === message) {
    body = { message_type: attachment.file_type, media_ref: provider_id(attachment.id) };
  }

  return {
    status: 'ok',
    data: inbound_event({
      source: 'chatwoot', event_type: payload.event, account, inbox, conversation, message, contact,
      occurred_at, body, trace_id,
    }),
    trace_id,
  };
}

function chatwoot_request(job, state) {
  const params = job.validated_parameters;
  const body = { message_type: 'outgoing', private: false };
  if (params.text != null) body.content = params.text;
  let attachment_ref;
  if (job.content_kind === 'template') {
    const template = state.approved_template;
    const category = { marketing: 'MARKETING', utility: 'UTILITY' }[job.purpose];
    const values = Array.isArray(params.body) ? params.body : null;
    if (!category || !template || template.ref !== job.approved_asset_or_template_ref
      || template.category !== category || !is_text(template.name, 128) || !/^[a-z0-9_]{1,128}$/.test(template.name)
      || !is_text(template.language, 6) || !/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(template.language)
      || !values || values.length > 20 || template.body_count !== values.length
      || !values.every((value) => is_text(value, 512))) return null;
    body.template_params = {
      name: template.name,
      category,
      language: template.language,
      processed_params: { body: Object.fromEntries(values.map((value, index) => [index + 1, value])) },
    };
  } else {
    if (state.customer_window_open !== true || job.purpose === 'marketing') return null;
    if (job.content_kind === 'text') {
      body.content_type = 'text';
    } else {
      const asset = state.approved_asset;
      if (!asset || asset.ref !== job.approved_asset_or_template_ref || !is_id(asset.blob_ref)
        || !['image/jpeg', 'image/png', 'application/pdf'].includes(asset.mime_type)) return null;
      attachment_ref = { field: 'attachments[]', blob_ref: asset.blob_ref, mime_type: asset.mime_type };
    }
  }

  return {
    method: 'POST',
    path: '/api/v1/accounts/' + provider_id(state.external_account_id)
      + '/conversations/' + provider_id(state.external_conversation_id) + '/messages',
    body,
    ...(attachment_ref && { content_type: 'multipart/form-data', attachment_ref }),
  };
}

const scope = ['company_id', 'branch_id', 'conversation_id', 'recipient_ref'];
const identifiers = [...scope, 'outbound_job_id', 'idempotency_key', 'trace_id'];
const purposes = ['service', 'utility', 'marketing'];
const content_kinds = ['text', 'template', 'media'];

function valid_parameters(job) {
  const params = job.validated_parameters;
  if (!is_record(params)) return false;
  if (job.content_kind !== 'text' && !is_id(job.approved_asset_or_template_ref)) return false;
  if (job.content_kind === 'media' && params.text == null) return true;
  if (!is_text(params.text, 4096)) return false;
  if (job.content_kind !== 'template') return true;
  return Array.isArray(params.body) && params.body.length <= 20
    && params.body.every((value) => is_text(value, 512));
}

function job_fingerprint(job) {
  const { text } = job.validated_parameters;
  const body = job.content_kind === 'template' ? job.validated_parameters.body : null;
  return createHash('sha256').update(JSON.stringify([
    job.outbound_job_id, job.conversation_id, job.recipient_ref, job.purpose, job.content_kind,
    job.approved_asset_or_template_ref, text, body, job.expected_mode_revision, job.scheduled_at,
  ])).digest('hex');
}

// Simulates policy check and dispatch synchronously against one trusted conversation snapshot.
export function create_chatwoot_mock() {
  const receipts = new Map();
  function dispatch(job, state, fixture) {
    const result = (status, error_code, extra) => ({
      status, trace_id: job?.trace_id, ...(error_code && { error_code }), ...extra,
    });
    if (!is_record(job) || !identifiers.every((key) => is_id(job[key])) || job.channel !== 'whatsapp'
      || !purposes.includes(job.purpose) || !content_kinds.includes(job.content_kind)
      || !Number.isSafeInteger(job.expected_mode_revision) || job.expected_mode_revision < 0
      || !utc_timestamp(job.scheduled_at) || !valid_parameters(job)) {
      return result('failed', 'OUTBOUND_JOB_INVALID');
    }
    if (!scope.every((key) => job[key] === state?.[key]) || !provider_id(state.external_account_id)
      || !provider_id(state.external_conversation_id) || !provider_id(state.external_inbox_id)) return result('cancelled', 'CONVERSATION_SCOPE_MISMATCH');

    const key = JSON.stringify([job.company_id, job.branch_id, job.idempotency_key]);
    const digest = job_fingerprint(job);
    const previous = receipts.get(key);
    if (previous) {
      if (previous.digest !== digest) return result('cancelled', 'IDEMPOTENCY_CONFLICT');
      return result(previous.status, previous.error_code, previous.provider_message_id
        ? { provider_message_id: previous.provider_message_id } : {});
    }
    if (state.mode !== 'AI_ACTIVE' || state.mode_revision !== job.expected_mode_revision
      || state.kill_switch !== false || state.recipient_allowed !== true || state.quota_available !== true
      || state.schedule_allowed !== true || !Array.isArray(state.allowed_purposes) || !state.allowed_purposes.includes(job.purpose)
      || (job.purpose !== 'service' && state.consent_granted !== true)) {
      return result('cancelled', 'OUTBOUND_POLICY_REJECTED');
    }
    const now = utc_timestamp(state.now);
    if (!now) return result('cancelled', 'CLOCK_UNAVAILABLE');
    if (Date.parse(job.scheduled_at) > Date.parse(now)) return result('queued', 'NOT_DUE');

    const request = chatwoot_request(job, state);
    if (!request) return result('cancelled', 'CONTENT_NOT_ALLOWED');
    const provider_message_id = fixture?.kind === 'response' && fixture.status === 200
      ? provider_id(fixture.body?.id) : null;
    if (provider_message_id && fixture.body.message_type === 1 && fixture.body.private === false
      && provider_id(fixture.body.inbox_id) === provider_id(state.external_inbox_id)
      && provider_id(fixture.body.conversation_id) === provider_id(state.external_conversation_id)) {
      if (['sent', 'delivered', 'read'].includes(fixture.body.status)) {
        receipts.set(key, { digest, status: 'sent', provider_message_id });
        return result('sent', null, { provider_message_id, request });
      }
      if (fixture.body.status === 'failed') {
        receipts.set(key, { digest, status: 'failed', provider_message_id, error_code: 'PROVIDER_REJECTED' });
        return result('failed', 'PROVIDER_REJECTED', { provider_message_id, request });
      }
    }
    if (fixture?.kind === 'response' && [400, 401, 403, 404, 422].includes(fixture.status)) {
      receipts.set(key, { digest, status: 'failed', error_code: 'PROVIDER_REJECTED' });
      return result('failed', 'PROVIDER_REJECTED', { request });
    }
    receipts.set(key, { digest, status: 'unknown', error_code: 'DELIVERY_UNCERTAIN' });
    return result('unknown', 'DELIVERY_UNCERTAIN', { request });
  }
  return { dispatch };
}
