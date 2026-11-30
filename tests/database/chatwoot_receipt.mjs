import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { normalize_chatwoot } from '../../integrations/chatwoot.mjs';

const { chatwoot_webhook } = JSON.parse(readFileSync(
  new URL('../integrations/fixtures/providers.json', import.meta.url),
  'utf8',
));
const company_id = '10000000-0000-4000-8000-000000000001';
const branch_id = '10000000-0000-4000-8000-000000000002';
const trace_id = 'trace-cross-module';
const normalized = normalize_chatwoot(chatwoot_webhook, {
  authenticated: true,
  source: 'chatwoot',
  trace_id,
  binding: {
    active: true,
    source: 'chatwoot',
    external_account_id: '101',
    external_inbox_id: '502',
    company_id,
    branch_id,
  },
});
assert.equal(normalized.status, 'ok');

// psql quotes its variable as a SQL string literal via :'normalized_event'.
const load_receipt = `
  INSERT INTO event_receipts (
    company_id, branch_id, conversation_id, event_id, source, external_account_id,
    external_inbox_id, external_message_id, trace_id, occurred_at
  )
  SELECT b.company_id, b.branch_id, c.conversation_id, e.event_id, e.source, e.external_account_id,
    e.external_inbox_id, e.external_message_id, e.trace_id, e.occurred_at
  FROM jsonb_to_record(:'normalized_event'::jsonb) AS e (
    event_id text, source text, external_account_id text, external_inbox_id text,
    external_message_id text, external_conversation_id text, contact_ref text,
    trace_id text, occurred_at timestamptz
  )
  JOIN channel_bindings b USING (source, external_account_id, external_inbox_id)
  JOIN conversations c USING (company_id, branch_id, external_conversation_id)
  JOIN contacts ct USING (company_id, contact_id)
  WHERE b.active AND ct.external_ref = e.contact_ref
  ON CONFLICT DO NOTHING;
`;
const sql = `
  BEGIN;
  ${load_receipt}
  ${load_receipt}
  DO $assertion$
  BEGIN
    IF (SELECT count(*) FROM event_receipts WHERE trace_id = 'trace-cross-module'
      AND company_id = '${company_id}' AND branch_id = '${branch_id}'
      AND event_id = '["chatwoot","101","502","703"]') <> 1
      OR (SELECT count(*) FROM event_receipts WHERE trace_id = 'trace-cross-module') <> 1 THEN
      RAISE EXCEPTION 'expected one normalized receipt in the optical tenant';
    END IF;
  END
  $assertion$;
  ROLLBACK;
`;

const project = process.argv[2];
const args = [
  'compose', '--env-file', process.env.WA_COMPOSE_ENV_FILE ?? '.env',
  ...(project ? ['-p', project] : []),
  'exec', '-T', 'postgres', 'psql', '-X', '-v', 'ON_ERROR_STOP=1',
  '-v', 'normalized_event=' + JSON.stringify(normalized.data),
  '-U', 'whatsapp_ai_app', '-d', 'whatsapp_ai',
];
const result = spawnSync('docker', args, { input: sql, encoding: 'utf8' });
if (result.error) throw result.error;
assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /INSERT 0 1\s+INSERT 0 0/);
console.log('C01: adapter → PostgreSQL, scoped receipt and deduplication passed');
