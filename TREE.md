# Estructura del ZIP

Extraer en la raíz del repositorio, sin carpeta envolvente.

```text
./
├── .codex/
│   ├── agents/
│   │   ├── ai_commerce.toml
│   │   ├── automation_integrations.toml
│   │   ├── focused_worker.toml
│   │   ├── platform_data.toml
│   │   ├── qa_security.toml
│   │   ├── research_docs.toml
│   │   └── reviewer.toml
│   └── config.toml
├── AGENTS.md
├── PROMPT.md
├── README.md
├── TREE.md
├── database/
│   └── AGENTS.md
├── docs/
│   ├── AGENTS.md
│   ├── ARCHITECTURE.md
│   ├── BUSINESS_RULES.md
│   ├── CHANGELOG.md
│   ├── CONTRACTS.md
│   ├── CONVENTIONS.md
│   ├── DECISIONS.md
│   ├── KNOWN_ISSUES.md
│   ├── MODEL_ROUTING.md
│   ├── ORCHESTRATION.md
│   ├── PROGRESS.md
│   ├── REQUIREMENTS.md
│   ├── ROADMAP.md
│   ├── SOURCES.md
│   ├── TASKS.md
│   └── VALIDATION.md
├── infrastructure/
│   └── AGENTS.md
├── integrations/
│   └── AGENTS.md
├── prompts/
│   └── AGENTS.md
├── scripts/
│   └── AGENTS.md
├── tenants/
│   └── AGENTS.md
├── tests/
│   └── AGENTS.md
└── workflows/
    ├── AGENTS.md
    ├── after-sales/
    │   └── AGENTS.md
    ├── agent/
    │   └── AGENTS.md
    ├── commerce/
    │   └── AGENTS.md
    ├── core/
    │   └── AGENTS.md
    ├── crm/
    │   └── AGENTS.md
    ├── human-handoff/
    │   └── AGENTS.md
    ├── knowledge/
    │   └── AGENTS.md
    ├── marketing/
    │   └── AGENTS.md
    ├── media/
    │   └── AGENTS.md
    └── monitoring/
        └── AGENTS.md
```

Los subdirectorios de implementación previstos (p. ej. database/migrations, integrations/chatwoot, scripts/import-workflows) se crearán al ejecutar las tareas; heredan las instrucciones de su padre. No hay código de aplicación en este ZIP.

Archivo adicional v2: `docs/NOTION.md` (MCP y seguimiento).
