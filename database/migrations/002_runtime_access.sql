BEGIN;

GRANT USAGE ON SCHEMA public TO whatsapp_ai_app;
GRANT SELECT ON companies, branches, channel_bindings, contacts, conversations, event_receipts
    TO whatsapp_ai_app;
GRANT INSERT (company_id, contact_id, external_ref) ON contacts TO whatsapp_ai_app;
GRANT INSERT (company_id, branch_id, conversation_id, contact_id, external_conversation_id)
    ON conversations TO whatsapp_ai_app;
GRANT INSERT (company_id, branch_id, event_id, source, external_account_id,
    external_inbox_id, external_message_id, conversation_id, trace_id, occurred_at)
    ON event_receipts TO whatsapp_ai_app;

-- Reactivation requires the authenticated and audited action from T009.
CREATE FUNCTION pause_or_assign_conversation(
    p_company_id uuid,
    p_branch_id uuid,
    p_conversation_id uuid,
    p_expected_revision bigint,
    p_next_mode text
) RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
    UPDATE public.conversations
    SET mode = p_next_mode, mode_revision = mode_revision + 1
    WHERE company_id = p_company_id
      AND branch_id = p_branch_id
      AND conversation_id = p_conversation_id
      AND mode_revision = p_expected_revision
      AND (
          (mode = 'AI_ACTIVE' AND p_next_mode = 'HANDOFF_PENDING')
          OR (mode = 'HANDOFF_PENDING' AND p_next_mode = 'HUMAN_ACTIVE')
      )
    RETURNING mode_revision
$function$;
REVOKE ALL ON FUNCTION pause_or_assign_conversation(uuid, uuid, uuid, bigint, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION pause_or_assign_conversation(uuid, uuid, uuid, bigint, text)
    TO whatsapp_ai_app;

INSERT INTO schema_migrations (version) VALUES (2);

COMMIT;
