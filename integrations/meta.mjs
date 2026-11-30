import { authorize_ingress, failure, inbound_event, is_id, is_text } from './common.mjs';

function normalize_message(message, gateway, account, inbox) {
  const trace_id = gateway.trace_id;
  const contact = message?.from_user_id ?? message?.from;
  const timestamp = message?.timestamp;
  if (!is_id(contact) || !is_id(message?.id) || typeof timestamp !== 'string' || !/^[0-9]{1,10}$/.test(timestamp)
    || !is_id(message.type)) return failure(trace_id, 'invalid', 'META_MESSAGE_INVALID');

  // Cloud API messages do not carry the Chatwoot conversation ID.
  const contacts = Array.isArray(gateway.contacts) ? gateway.contacts : [];
  const matches = contacts.filter((entry) => entry?.contact_ref === contact);
  if (matches.length !== 1 || !is_id(matches[0].external_conversation_id)) {
    return failure(trace_id, 'forbidden', 'META_CONVERSATION_UNBOUND');
  }

  let body = { message_type: 'unsupported' };
  if (message.type === 'text') {
    if (!is_text(message.text?.body, 4096)) return failure(trace_id, 'invalid', 'META_TEXT_INVALID');
    body = { message_type: 'text', text: message.text.body };
  } else if (['audio', 'image'].includes(message.type) && is_id(message[message.type]?.id)) {
    body = { message_type: message.type, media_ref: message[message.type].id };
  }

  return {
    status: 'ok',
    data: inbound_event({
      source: 'meta', event_type: 'messages', account, inbox, conversation: matches[0].external_conversation_id,
      message: message.id, contact, occurred_at: new Date(Number(timestamp) * 1000).toISOString(), body, trace_id,
    }),
    trace_id,
  };
}

export function normalize_meta(payload, gateway) {
  const trace_id = gateway?.trace_id;
  if (gateway?.authenticated !== true || gateway.source !== 'meta' || !is_id(trace_id)) {
    return failure(trace_id, 'forbidden', 'INGRESS_NOT_AUTHENTICATED');
  }
  if (payload?.object !== 'whatsapp_business_account' || !Array.isArray(payload.entry)) {
    return failure(trace_id, 'invalid', 'META_ENVELOPE_INVALID');
  }

  const events = [];
  for (const entry of payload.entry) {
    if (!Array.isArray(entry?.changes)) return failure(trace_id, 'invalid', 'META_CHANGES_INVALID');
    for (const change of entry.changes) {
      if (change?.field !== 'messages') continue;
      const value = change.value;
      if (value?.messaging_product !== 'whatsapp' || !is_id(entry.id) || !is_id(value.metadata?.phone_number_id)) {
        return failure(trace_id, 'invalid', 'META_VALUE_INVALID');
      }
      const inbox = value.metadata.phone_number_id;
      const denied = authorize_ingress(gateway, 'meta', entry.id, inbox);
      if (denied) return denied;
      if (value.messages === undefined && Array.isArray(value.statuses)) continue;
      if (!Array.isArray(value.messages)) return failure(trace_id, 'invalid', 'META_MESSAGES_INVALID');

      for (const message of value.messages) {
        const normalized = normalize_message(message, gateway, entry.id, inbox);
        if (normalized.status !== 'ok') return normalized;
        events.push(normalized.data);
      }
    }
  }
  return events.length ? { status: 'ok', data: events, trace_id } : { status: 'ignored', trace_id };
}
