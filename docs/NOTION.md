# Notion: seguimiento de desarrollo
Tablero existente: https://app.notion.com/p/42831dc4d89481988525cc477a13d529?pvs=204
Database page ID: 42831dc4-d894-8198-8525-cc477a13d529
Data source: collection://42831dc4-d894-81ad-b27f-000bf34eb3db
El tablero contiene las 23 tareas T001–T023. Consulta PROGRESS.md para el último estado verificado.

## Conexión local
El proyecto incluye la configuración del servidor MCP oficial `https://mcp.notion.com/mcp` como opcional. El usuario debe autenticar su propia sesión Codex (`codex mcp login notion`, `codex mcp list`, `/mcp`) y dar acceso solo al tablero necesario si el flujo de OAuth lo permite. Si el cliente no carga la configuración del proyecto, usar `codex mcp add notion --url https://mcp.notion.com/mcp`, luego login. No guardar tokens ni introducir contraseñas en el repo. No modificar el sandbox para otorgar acceso general a red.
Fuentes: https://learn.chatgpt.com/docs/extend/mcp y https://developers.notion.com/guides/mcp/overview.

## Sincronización por ID
Solo orquestador, no workers. Git y TASKS/PROGRESS son evidencia técnica; Notion es vista humana. Al inicio, consultar únicamente filas relevantes por ID y estado; detectar duplicados y discrepancias. No sobrescribir una modificación manual de alcance sin resolver con el usuario. Antes de ejecutar, marcar En curso solo IDs asignados; En revisión tras implementación pendiente de integración; Completada solo tras criterios y pruebas; Bloqueada con motivo; Pendiente cuando no iniciada. Propiedades: ID (texto estable), Tarea (título), Estado, Fase, Rol Codex, Depende de, Evidencia. Usar nombres/IDs de esquema que el MCP realmente devuelve; no inventar métodos. Evidencia breve: commit/diff, comando de prueba, resultado, bloqueo, siguiente acción. Guardar pruebas técnicas en Git, no copiar logs extensos. Actualizar al cierre y verificar resultado. No recrear base ni duplicar páginas; si falta un ID, comprobar primero y crear solo ese ID con criterio y dependencia. Los subtickets derivados se identifican Txxx.a, solo si realmente necesarios y autorizados dentro de la misma ola.

Si no hay acceso, registrar en PROGRESS IDs y estados pendientes de sincronizar, y avisar al usuario. Reintentar al recuperar acceso; no falsear sincronización ni bloquear el desarrollo por Notion. Nunca enviar datos de clientes, conversaciones, credenciales ni datos clínicos a Notion. No editar otras páginas, ni borrar, mover o compartir el tablero. Notion no es CRM operativo ni dependencia de n8n; no construir código de integración Notion en el producto.
