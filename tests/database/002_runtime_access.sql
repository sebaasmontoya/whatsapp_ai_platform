\set ON_ERROR_STOP on
BEGIN;

DO $$
BEGIN
    IF (SELECT array_agg(version ORDER BY version) FROM schema_migrations) IS DISTINCT FROM ARRAY[1, 2] THEN
        RAISE EXCEPTION 'migration history must contain versions 1 and 2';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM companies WHERE slug = 'optica-familiar-demo') THEN
        RAISE EXCEPTION 'upgrade did not preserve the optical tenant';
    END IF;
END $$;

ROLLBACK;
\connect - whatsapp_ai_app
BEGIN;
DO $$
DECLARE
    tenant uuid := '10000000-0000-4000-8000-000000000001';
    branch uuid := '10000000-0000-4000-8000-000000000002';
    conversation uuid := '10000000-0000-4000-8000-000000000004';
    other_branch uuid := '20000000-0000-4000-8000-000000000002';
BEGIN
    IF pause_or_assign_conversation(tenant, other_branch, conversation, 0, 'HANDOFF_PENDING') IS NOT NULL THEN
        RAISE EXCEPTION 'cross-tenant branch accepted';
    END IF;
    IF pause_or_assign_conversation(tenant, branch, conversation, 0, 'HUMAN_ACTIVE') IS NOT NULL THEN
        RAISE EXCEPTION 'transition skipped handoff';
    END IF;
    IF pause_or_assign_conversation(tenant, branch, conversation, 0, 'HANDOFF_PENDING') IS DISTINCT FROM 1::bigint THEN
        RAISE EXCEPTION 'handoff did not atomically increment revision';
    END IF;
    IF pause_or_assign_conversation(tenant, branch, conversation, 0, 'HUMAN_ACTIVE') IS NOT NULL THEN
        RAISE EXCEPTION 'stale revision accepted';
    END IF;
    IF pause_or_assign_conversation(tenant, branch, conversation, 1, 'HUMAN_ACTIVE') IS DISTINCT FROM 2::bigint THEN
        RAISE EXCEPTION 'assignment did not atomically increment revision';
    END IF;
    IF pause_or_assign_conversation(tenant, branch, conversation, 2, 'AI_ACTIVE') IS NOT NULL THEN
        RAISE EXCEPTION 'unaudited reactivation accepted';
    END IF;
    BEGIN
        UPDATE conversations SET mode = 'AI_ACTIVE' WHERE conversation_id = conversation;
        RAISE EXCEPTION 'runtime role has direct write access to mode';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;
END $$;

ROLLBACK;
\echo 'T003 upgrade y permisos de ejecución correctos'
