\getenv chatwoot_db_password CHATWOOT_DB_PASSWORD
\getenv n8n_db_password N8N_DB_PASSWORD
\getenv app_owner_password APP_OWNER_PASSWORD
\getenv app_db_password APP_DB_PASSWORD

CREATE ROLE chatwoot LOGIN PASSWORD :'chatwoot_db_password';
CREATE ROLE n8n LOGIN PASSWORD :'n8n_db_password';
CREATE ROLE whatsapp_ai_owner LOGIN PASSWORD :'app_owner_password';
CREATE ROLE whatsapp_ai_app LOGIN PASSWORD :'app_db_password';

CREATE DATABASE chatwoot OWNER chatwoot;
CREATE DATABASE n8n OWNER n8n;
CREATE DATABASE whatsapp_ai OWNER whatsapp_ai_owner;

REVOKE CONNECT, TEMPORARY ON DATABASE postgres, chatwoot, n8n, whatsapp_ai FROM PUBLIC;
GRANT CONNECT ON DATABASE whatsapp_ai TO whatsapp_ai_app;

\connect chatwoot
-- Chatwoot's schema expects extensions before its unprivileged prepare job.
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;
