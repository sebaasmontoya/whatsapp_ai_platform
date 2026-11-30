# Protocolo multiagente y propiedad de archivos

## Antes de cada ola
El coordinador inspecciona repo, requisitos, tareas y estado; escoge hasta tres tareas independientes según DAG de TASKS. Un cambio de contrato bloquea escritores consumidores hasta congelarlo. Una asignación contiene: TASK_ID, resultado, contexto mínimo, dependencias DONE, versión de contrato, archivos exclusivos de escritura (rutas concretas o subárbol sin solape), rutas de lectura, límites, comandos de prueba y criterios de aceptación. Si una tarea es sencilla, ejecutarla en la raíz; no crear agentes por cuota. Si un rol no está disponible, usar otro compatible explícitamente o secuencial, registrar el fallback.

## Ola de ejemplo para el arranque
T001 coordinador congela contratos mínimos, plan y nombres; luego T002 platform_data (infraestructura y docker-compose.yml), T003 platform_data en otro hilo o focused_worker si tarea SQL acotada (database/, únicamente tras contrato DB congelado), T004 automation_integrations (integrations/ y fixtures propios de integración asignados). Si T003 necesita runtime T002, preparar migraciones y validación estática en paralelo; prueba con BD después. Un mismo perfil puede instanciarse dos veces con tareas y archivos distintos si Codex lo permite; si no, serializar. Coordinador integra; T005 QA/reviewer independiente. Siguientes olas según dependencias reales. Tres subagentes máximo abiertos, no tres obligatorios. Cerrar hilos terminados antes de abrir nuevos. No delegación recursiva.

## Exclusión mutua
- Mantener tabla de propietarios en TASKS para tareas ACTIVE. Solo coordinador edita estado global, contratos, root config, lockfiles compartidos y archivos canónicos. Archivos comunes se cambian en pasos seriales. Nunca editar un directorio padre si otro posee un subdirectorio salvo lista explícita disjunta.
- No usar stash/reset/clean/checkout destructivo ni modificar trabajo previo. En workspace compartido, cada agente registra `git status` inicial y revisa su diff; no asumir que cambios ajenos son propios. Reportar conflicto inmediatamente y detener escritura afectada.
- Preferir worktrees para escrituras paralelas si cliente/CLI, Git y permisos permiten. Coordinador crea worktrees desde un mismo commit base y asigna una rama única `agent/<task-id>-<slug>`; no inventar un parámetro de spawn para cwd/worktree. Si no se puede dirigir inequívocamente a esa carpeta, usar workspace compartido con rutas disjuntas o ejecución secuencial. Las worktrees no son aislamiento de seguridad ni de servicios Docker.
- Ejemplo de preparación (solo repositorio limpio en paths involucrados y autorización de sandbox): `git worktree add -b agent/t002-infra ../wa-t002 HEAD`. En Windows usar rutas absolutas compatibles, y comprobar `git worktree list`. No compartir puertos, bases o volúmenes de pruebas entre workers; usar nombres de proyecto Compose únicos. Nunca copiar secretos a worktrees.
- Los agentes devuelven diff o commit local solo si se autorizó; coordinador inspecciona y cherry-pick/integra uno por vez en rama de desarrollo si corresponde. En workspace compartido no cherry-pick duplicado. No push, merge a main remoto ni borrar worktrees con cambios sin autorización. Revisar diff final y ejecutar pruebas cruzadas.

## Mensaje de tarea (formato)
TASK_ID / objetivo / contexto y contratos / dependencias / ALLOW_WRITE / READ / NO_TOUCH / aceptación / pruebas / modo de trabajo / entrega. No enviar conversación completa ni secretos. No duplicar exploraciones; delegar una investigación común y compartir resultado breve.

## Retorno
TASK_ID | DONE/PARTIAL/BLOCKED | archivos | resumen y decisiones propuestas | pruebas exactas + resultados | riesgos/bloqueos | próximo paso. Si falta acceso, no fingir. El orquestador decide DONE después de integración; el DONE del worker es una propuesta.

## Integración y checkpoints
1. Confirmar propiedad, archivos y versiones; revisar diff, migraciones, secretos y requisitos.
2. Integrar dependencias primero y resolver conflictos con dueño; si cambia contrato, revalidar todos los consumidores. No aceptar fallos ocultos.
3. Ejecutar lint/parse/validación, pruebas de módulo, contratos, integración y regresión según riesgo. Revisión independiente para seguridad, precios, handoff, consentimiento y envíos.
4. Actualizar TASKS/PROGRESS/DECISIONS/KNOWN_ISSUES/CHANGELOG solo con datos relevantes. Si sesión termina a mitad, liberar propietarios inactivos, conservar cambios no integrados descritos y siguiente comando. Las tareas bloqueadas no impiden avanzar las independientes.

## Límite de ejecución y checkpoints
Una ejecución = una ola autorizada. T001 se ejecuta sola al inicio. T002–T004 son una propuesta para una ejecución posterior, no se lanzan en la primera. Con cuota desconocida o baja, una sola tarea; si se autoriza una ola múltiple, máximo tres tareas independientes, según MODEL_ROUTING. No tomar otra tarea tras finalizar aunque quede cuota. Sincronizar Notion al inicio y cierre siguiendo NOTION.md; no marcar DONE con pruebas pendientes. El usuario autoriza la siguiente ola mediante un mensaje nuevo. Si una tarea es demasiado grande, dividir en subtareas verificables y registrar su dependencia; el ID padre sigue abierto hasta completarlas.
