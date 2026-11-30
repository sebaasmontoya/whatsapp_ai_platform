# Model routing y presupuesto — 2026-11-29
Modelos de desarrollo, independientes del modelo de producción. Confirmar disponibilidad por `/model`. Standard siempre. No activar Fast, Ultra, Max, xhigh, créditos adicionales, reset pagado o auto-recarga sin permiso explícito.

| Rol | Modelo | Effort | Uso |
|---|---|---|---|
| root | gpt-6.2-sol | medium | Plan y coordinación |
| platform_data | gpt-6.2-sol | medium | Infra y migraciones complejas |
| ai_commerce | gpt-6.2-sol | medium | Contratos y reglas comerciales |
| automation_integrations | gpt-6.2-sol | medium | Integraciones complejas |
| qa_security | gpt-6.2-sol | medium | Gates y riesgos |
| reviewer | gpt-6.2-sol | medium | Revisión focalizada |
| focused_worker | gpt-6-luna | medium | Implementación acotada, fixtures, pruebas rutinarias |
| research_docs | gpt-6-luna | low | Documentación, extracción y búsqueda focalizada |

Luna es la primera opción para trabajo mecánico o bien especificado en cualquier módulo, delegado con paths exactos. OpenAI recomienda High como inicio general para Luna; aquí se ensaya Medium/Low por presupuesto, subir a High si falla la calidad y el cliente lo admite. Sol high solo cuando sea necesario (seguridad, aislamiento, dinero, carreras, fallos persistentes); solicitar al usuario si la cuota no está clara. Un perfil TOML fija su esfuerzo: cambiar de manera explícita y reiniciar si es necesario, o usar /model para el orquestador. No inventar overrides en spawn. Si Sol 6.2 no está disponible, usar 6.1 Sol verificado; si Luna no está disponible, reducir paralelismo y elegir modelo compatible.

## Presupuesto operativo
- Una ola autorizada por ejecución; por defecto una tarea. Normalmente 1–2 subagentes; máximo 3 si hay independencia y cuota suficiente. No usar Sol para tres escritores por defecto. Preferir 2 Luna + 1 Sol solo cuando se justifique.
- Una sola investigación por tema; leer secciones relevantes, diffs pequeños, pruebas selectivas; pasar resúmenes de 5–10 líneas, no logs completos. Ejecutar pruebas completas al gate. No recortar seguridad para ahorrar tokens.
- Revisar Usage antes/después de cada ola si el cliente lo expone; si no, pedir al usuario porcentajes y reinicio sin bloquear trabajo local pequeño. Registrar únicamente mediciones reales, modelo/esfuerzo, duración, tareas, % de cuota 5h/semanal inicial/final y resets. No estimar cuota desde tokens ni créditos como si fueran equivalentes.
- Umbrales de operación elegidos (no límites oficiales): con 5h restante <=25% o semanal <=30%, no abrir otra tarea; cerrar cambios/pruebas críticas/checkpoint. Con menos de 15% en cualquiera, no iniciar desarrollo nuevo; solo persistir contexto y pendientes. Sin lectura, primera ola de una tarea; detenerse al cierre. El usuario puede modificar estos umbrales.
- Fuente oficial: https://learn.chatgpt.com/docs/pricing y https://learn.chatgpt.com/docs/models. Luna cuesta 20x menos por entrada sin caché/salida en créditos Standard que Sol; esto no es una conversión de la cuota incluida. El tiempo real depende de contexto, esfuerzo, caché, llamadas y concurrencia.
