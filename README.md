# WhatsApp AI Platform

Implementación para la óptica familiar, con n8n, Chatwoot y PostgreSQL. El entorno de desarrollo incluye Compose local, migraciones base y adaptadores simulados con datos sintéticos.

- [Arranque local y comprobaciones de Compose](infrastructure/README.md)
- [Migraciones y pruebas PostgreSQL](database/README.md)
- [Adaptadores y pruebas sin conexión](integrations/README.md)
- [Estado de implementación y siguientes tareas](docs/PROGRESS.md)

## Arranque (Windows / CLI o app Codex)
1. Crea o abre el repositorio local. Si está vacío, `git init` (con Git instalado). Extrae ZIP en esa raíz; comprueba `.codex/config.toml` y `.codex/agents/`. Conserva cambios anteriores; opcionalmente haz commit local de las instrucciones tras revisar diff.
2. Abre Codex en esa carpeta. Preferencia: CLI o app de escritorio, porque Sol 6.2 está documentado allí. CLI: `codex --version`, después `codex` desde la raíz. Usa versión actual y autenticación de tu cuenta; confía en el proyecto solo después de revisar archivos. No uses modo de acceso total ni `--yolo`. Verifica modelos disponibles mediante `/model` en CLI y que roles se puedan seleccionar/lanzar; si Sol 6.2 no está disponible en tu cliente, revisa MODEL_ROUTING para fallback. Config de proyecto puede ignorarse si no es confiable o hay políticas superiores. Reinicia sesión si cambias config/AGENTS.
3. Indica a Codex qué ola debe ejecutar. El contexto de arranque histórico está en `PROMPT.md`. Autoriza cada ola en un mensaje nuevo. No pegues secretos. Si se requiere instalación de Docker/descarga de imágenes o acceso a red, concede únicamente permiso pertinente después de revisar acción. No se garantiza disponibilidad de Docker, agentes o modelos en tu cuenta.
4. En sesiones posteriores: abre la raíz y pide continuar con AGENTS.md y docs/PROGRESS.md/TASKS.md; no repitas el proyecto. Consulta KNOWN_ISSUES para pendientes. No se debe marcar progreso sin pruebas.

## Notion y presupuesto
Consulta `docs/NOTION.md` para conectar la sesión local con el tablero existente. Solo el orquestador sincroniza. Usa Standard, Sol medium y Luna para tareas acotadas. Consulta `docs/MODEL_ROUTING.md` para umbrales y escalamiento.

## Índice de contexto (lectura selectiva)
| Archivo | Uso | Quién actualiza y cuándo |
|---|---|---|
| AGENTS.md | Coordinación y reglas comunes | Orquestador, al cambiar protocolo |
| .codex/config.toml / agents/*.toml | Ajustes Codex y perfiles oficiales | Orquestador, tras verificar compatibilidad |
| AGENTS.md anidados | Reglas del módulo/propietario | Coordinador integra cambios del responsable |
| docs/REQUIREMENTS.md | Alcance, exclusiones y aceptación | Coordinador solo con decisión del usuario |
| docs/BUSINESS_RULES.md | Política comercial, gratis y descuentos | Coordinador solo con decisión del usuario |
| docs/ARCHITECTURE.md / CONTRACTS.md | Diseño y interfaces compartidas | Coordinador, antes de ola y al cambiar contrato |
| docs/ROADMAP.md | Fases y gates | Coordinador al replanificar |
| docs/PROGRESS.md / TASKS.md | Estado actual, tareas y propietarios | Coordinador al inicio/cierre de ola y sesión |
| docs/DECISIONS.md | ADR compactos | Coordinador al tomar/cambiar decisión |
| docs/CONVENTIONS.md | Estándares | Coordinador al cambiar convención |
| docs/KNOWN_ISSUES.md / CHANGELOG.md | Bloqueos y cambios relevantes | Coordinador al descubrir/resolver/integrar |
| docs/ORCHESTRATION.md / MODEL_ROUTING.md | Delegación, aislamiento y eficiencia | Coordinador al cambiar protocolo/modelos |
| docs/SOURCES.md / VALIDATION.md | Fuentes y comprobación inicial | Coordinador/research_docs por asignación |
| PROMPT.md | Encargo inicial | Coordinador si cambia objetivo de arranque |

## Cómo interactúan
El root coordina; los TOML definen perfiles y modelos, no permisos independientes; los AGENTS locales complementan reglas del root para rutas concretas. Codex descubre la cadena de instrucciones desde raíz a cwd al iniciar; los agentes deben leer explícitamente los AGENTS de destinos cuando trabajan desde otra carpeta. REQUIREMENTS/BUSINESS_RULES son autoridad del producto, CONTRACTS evita solapes, TASKS controla propiedad, PROGRESS guarda checkpoint. Los agentes especializados informan al coordinador; este integra y valida. Model routing es selección de perfil según tarea, no un motor de routing inventado. Las instrucciones de propiedad no son aislamiento de seguridad; worktrees ayudan a evitar conflictos, no sustituyen sandbox.

## Árbol y estado

[TREE.md](TREE.md) describe la estructura inicial. Consulta [la evidencia de validación](docs/VALIDATION.md) y [los bloqueos abiertos](docs/KNOWN_ISSUES.md) para conocer el estado actual.
