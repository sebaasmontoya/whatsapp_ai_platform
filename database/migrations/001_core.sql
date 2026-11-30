BEGIN;

CREATE TABLE companies (
    company_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
    display_name text NOT NULL CHECK (length(trim(display_name)) > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE branches (
    company_id uuid NOT NULL REFERENCES companies(company_id),
    branch_id uuid NOT NULL DEFAULT gen_random_uuid(),
    slug text NOT NULL CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
    display_name text NOT NULL CHECK (length(trim(display_name)) > 0),
    timezone text NOT NULL DEFAULT 'America/Bogota',
    active boolean NOT NULL DEFAULT true,
    PRIMARY KEY (company_id, branch_id),
    UNIQUE (company_id, slug)
);

CREATE TABLE channel_bindings (
    company_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    source text NOT NULL CHECK (source IN ('chatwoot', 'meta')),
    external_account_id text NOT NULL CHECK (length(external_account_id) > 0),
    external_inbox_id text NOT NULL CHECK (length(external_inbox_id) > 0),
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (company_id, branch_id, source, external_account_id, external_inbox_id),
    FOREIGN KEY (company_id, branch_id) REFERENCES branches(company_id, branch_id),
    UNIQUE (source, external_account_id, external_inbox_id)
);

CREATE TABLE contacts (
    company_id uuid NOT NULL REFERENCES companies(company_id),
    contact_id uuid NOT NULL DEFAULT gen_random_uuid(),
    external_ref text NOT NULL CHECK (length(external_ref) > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (company_id, contact_id),
    UNIQUE (company_id, external_ref)
);

CREATE TABLE conversations (
    company_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    conversation_id uuid NOT NULL DEFAULT gen_random_uuid(),
    contact_id uuid NOT NULL,
    external_conversation_id text NOT NULL CHECK (length(external_conversation_id) > 0),
    mode text NOT NULL DEFAULT 'AI_ACTIVE'
        CHECK (mode IN ('AI_ACTIVE', 'HANDOFF_PENDING', 'HUMAN_ACTIVE')),
    mode_revision bigint NOT NULL DEFAULT 0 CHECK (mode_revision >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (company_id, branch_id, conversation_id),
    FOREIGN KEY (company_id, branch_id) REFERENCES branches(company_id, branch_id),
    FOREIGN KEY (company_id, contact_id) REFERENCES contacts(company_id, contact_id),
    UNIQUE (company_id, branch_id, external_conversation_id)
);

CREATE TABLE event_receipts (
    company_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    event_id text NOT NULL CHECK (length(event_id) > 0),
    source text NOT NULL CHECK (source IN ('chatwoot', 'meta')),
    external_account_id text NOT NULL,
    external_inbox_id text NOT NULL,
    external_message_id text NOT NULL,
    conversation_id uuid NOT NULL,
    trace_id text NOT NULL CHECK (length(trace_id) > 0),
    occurred_at timestamptz NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (company_id, branch_id, event_id),
    FOREIGN KEY (company_id, branch_id, conversation_id)
        REFERENCES conversations(company_id, branch_id, conversation_id),
    FOREIGN KEY (company_id, branch_id, source, external_account_id, external_inbox_id)
        REFERENCES channel_bindings(company_id, branch_id, source, external_account_id, external_inbox_id),
    UNIQUE (company_id, branch_id, source, external_account_id, external_inbox_id, external_message_id)
);

CREATE TABLE schema_migrations (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO schema_migrations (version) VALUES (1);

COMMIT;
