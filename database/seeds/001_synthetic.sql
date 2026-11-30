BEGIN;

INSERT INTO companies (company_id, slug, display_name) VALUES
    ('10000000-0000-4000-8000-000000000001', 'optica-familiar-demo', 'Óptica familiar (sintético)'),
    ('20000000-0000-4000-8000-000000000001', 'tenant-aislamiento-demo', 'Tenant de aislamiento (sintético)')
ON CONFLICT (company_id) DO NOTHING;

INSERT INTO branches (company_id, branch_id, slug, display_name) VALUES
    ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'sede-demo', 'Sede de prueba'),
    ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'sede-demo', 'Sede de aislamiento')
ON CONFLICT (company_id, branch_id) DO NOTHING;

INSERT INTO channel_bindings (company_id, branch_id, source, external_account_id, external_inbox_id) VALUES
    ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'chatwoot', '101', '502'),
    ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'chatwoot', 'acct-demo-aislamiento', 'inbox-demo-aislamiento')
ON CONFLICT (company_id, branch_id, source, external_account_id, external_inbox_id) DO NOTHING;

INSERT INTO contacts (company_id, contact_id, external_ref) VALUES
    ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', '601'),
    ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 'contact-demo-aislamiento')
ON CONFLICT (company_id, contact_id) DO NOTHING;

INSERT INTO conversations (company_id, branch_id, conversation_id, contact_id, external_conversation_id) VALUES
    ('10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', '301'),
    ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000003', 'conversation-demo-aislamiento')
ON CONFLICT (company_id, branch_id, conversation_id) DO NOTHING;

COMMIT;
