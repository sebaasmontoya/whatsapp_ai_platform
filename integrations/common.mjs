export const is_record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export const is_text = (value, limit) => typeof value === 'string' && value.length <= limit && value.trim().length > 0;
export const is_id = (value) => is_text(value, 256) && !/[\s\p{Cc}]/u.test(value);
export const is_positive_id = (value) => is_id(value) && /^[1-9][0-9]{0,29}$/.test(value);

export function provider_id(value) {
  if (Number.isSafeInteger(value) && value > 0) return String(value);
  return is_positive_id(value) ? value : null;
}

export function utc_timestamp(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/.test(value)) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 19) === value.slice(0, 19)
    ? parsed.toISOString()
    : null;
}

export function failure(trace_id, status, error_code) {
  return { status, error_code, trace_id };
}

export function authorize_ingress(gateway, source, account, inbox) {
  if (gateway?.authenticated !== true || gateway?.source !== source || !is_id(gateway?.trace_id)) {
    return failure(gateway?.trace_id, 'forbidden', 'INGRESS_NOT_AUTHENTICATED');
  }
  const binding = gateway.binding;
  if (binding?.active !== true || binding.source !== source || binding.external_account_id !== account
    || binding.external_inbox_id !== inbox || !is_id(binding.company_id) || !is_id(binding.branch_id)) {
    return failure(gateway.trace_id, 'forbidden', 'CHANNEL_UNBOUND');
  }
  return null;
}

export function inbound_event({
  source, event_type, account, inbox, conversation, message, contact, occurred_at, body, trace_id,
}) {
  return {
    event_id: JSON.stringify([source, account, inbox, message]),
    source,
    event_type,
    external_account_id: account,
    external_inbox_id: inbox,
    external_conversation_id: conversation,
    external_message_id: message,
    direction: 'inbound',
    private: false,
    occurred_at,
    contact_ref: contact,
    ...body,
    trace_id,
  };
}
