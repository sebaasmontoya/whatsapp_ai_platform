# Referencias y comprobación de compatibilidad Codex
Consultadas 2026-11-29 (documentación oficial; URLs antiguas Codex redirigen a ChatGPT Learn).
- https://developers.openai.com/codex/multi-agent — perfiles independientes `.codex/agents/*.toml`, name/description/developer_instructions, model y model_reasoning_effort, configuración de concurrencia y herencia de permisos.
- https://developers.openai.com/codex/config-reference — claves `agents.enabled`, `agents.max_concurrent_threads_per_session` (excluye raíz), default_subagent_model/effort, sandbox_mode, approval_policy, project_doc_max_bytes; max_threads es alias legado. No se añade max_depth no confirmado; prohibición de subdelegar es instrucción.
- https://developers.openai.com/codex/guides/agents-md — búsqueda raíz→cwd, override y límite por defecto 32 KiB; no asumir que se cargan automáticamente instrucciones de carpetas hermanas.
- https://developers.openai.com/codex/models — CLI `gpt-6.2-sol`, `gpt-6-luna`, selección de esfuerzo y fallback `gpt-6.1-sol` si disponible; disponibilidad varía por cliente y cuenta. High para Luna recomendado.
- https://developers.openai.com/api/docs/models/gpt-6.2-sol y https://developers.openai.com/api/docs/models/gpt-6-luna — IDs oficiales y capacidades API; no equivalen a acceso en Codex.

## Fuentes que Codex deberá verificar antes de implementación/lanzamiento
- https://docs.n8n.io/ (nodos, versiones, licencia); https://docs.n8n.io/sustainable-use-license/
- https://developers.chatwoot.com/ y https://www.chatwoot.com/docs/ (AgentBot/webhooks/plantillas y edición elegida).
- https://developers.facebook.com/docs/whatsapp/ y https://business.whatsapp.com/policy (Cloud API, plantillas, coexistencia, comercio).
- https://developers.google.com/sheets/api y https://developers.openai.com/api/docs (APIs de ejecución).
- https://www.crcom.gov.co/ y https://www.sic.gov.co/ (RNE, protección consumidor/datos). Validar normas y políticas vigentes con responsables. Estas fuentes de runtime son pistas para investigación, no afirmación de verificación técnica/ legal integral en este harness.

- Tarifas y rangos de uso: https://learn.chatgpt.com/docs/pricing
- Modelos y esfuerzos: https://learn.chatgpt.com/docs/models
- MCP: https://learn.chatgpt.com/docs/extend/mcp ; https://developers.notion.com/guides/mcp/overview
- Reset y cuotas: https://help.openai.com/en/articles/20001498-how-resets-work-in-codex
