\set ON_ERROR_STOP on
BEGIN;

DO $$
DECLARE
    optica uuid := '10000000-0000-4000-8000-000000000001';
    optica_branch uuid := '10000000-0000-4000-8000-000000000002';
    optica_conversation uuid := '10000000-0000-4000-8000-000000000004';
    other_contact uuid := '20000000-0000-4000-8000-000000000003';
    duplicate_rejected boolean := false;
    cross_tenant_rejected boolean := false;
    current_revision bigint;
BEGIN
    IF (SELECT count(*) FROM schema_migrations WHERE version = 1) <> 1 THEN
        RAISE EXCEPTION 'migration version 1 must be recorded exactly once';
    END IF;

    BEGIN
        INSERT INTO conversations(company_id, branch_id, contact_id, external_conversation_id)
        VALUES (optica, optica_branch, other_contact, 'cross-tenant-rejected');
    EXCEPTION WHEN foreign_key_violation THEN
        cross_tenant_rejected := true;
    END;
    IF NOT cross_tenant_rejected THEN
        RAISE EXCEPTION 'conversation accepted another company contact';
    END IF;

    INSERT INTO event_receipts(company_id, branch_id, event_id, source, external_account_id,
        external_inbox_id, external_message_id, conversation_id, trace_id, occurred_at)
    VALUES (optica, optica_branch, '["chatwoot","101","502","703"]',
        'chatwoot', '101', '502', '703', optica_conversation,
        'trace-demo-001', now());
    BEGIN
        INSERT INTO event_receipts(company_id, branch_id, event_id, source, external_account_id,
            external_inbox_id, external_message_id, conversation_id, trace_id, occurred_at)
        VALUES (optica, optica_branch, '["chatwoot","101","502","703"]',
            'chatwoot', '101', '502', '703', optica_conversation,
            'trace-demo-duplicate', now());
    EXCEPTION WHEN unique_violation THEN
        duplicate_rejected := true;
    END;
    IF NOT duplicate_rejected OR (SELECT count(*) FROM event_receipts WHERE external_message_id = '703') <> 1 THEN
        RAISE EXCEPTION 'duplicate event receipt was not rejected';
    END IF;

    SELECT mode_revision INTO current_revision FROM conversations
    WHERE company_id = optica AND branch_id = optica_branch AND conversation_id = optica_conversation
    FOR UPDATE;
    UPDATE conversations SET mode = 'HANDOFF_PENDING', mode_revision = mode_revision + 1
    WHERE company_id = optica AND branch_id = optica_branch AND conversation_id = optica_conversation
      AND mode = 'AI_ACTIVE' AND mode_revision = current_revision;
    IF NOT FOUND OR (SELECT mode_revision FROM conversations WHERE company_id = optica
        AND branch_id = optica_branch AND conversation_id = optica_conversation) <> current_revision + 1 THEN
        RAISE EXCEPTION 'revision guarded handoff transition failed';
    END IF;
END $$;

ROLLBACK;
\echo 'T003 core constraints, event deduplication and revision transition passed'
