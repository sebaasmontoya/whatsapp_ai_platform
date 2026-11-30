# Roadmap incremental (sin fechas prometidas)
| Fase | Trabajo | Gate de aceptación |
|---|---|---|
| 0 Harness | AGENTS, config, docs, contratos iniciales | Codex descubre roles, modelos accesibles, contratos congelados; T001 |
| 1 Infraestructura | Docker/DB/Redis/Chatwoot/n8n, mocks, importación | Arranque reproducible, migraciones, health y prueba de entrega mock; T002–005 |
| 2 Atención | core, memoria, conocimiento, multimedia y handoff | Conversaciones de texto/audio, multi-sede, pausa humana, no duplicados; T006–009 |
| 3 Comercio | catálogo, tarifas, cotizador y promos | BR01–08, gratuidad condicionada y descuentos a asesor, fixtures; T010–012 |
| 4 CRM | leads, embudo, seguimientos, asignación y alertas | Estados coherentes, confirmación manual, seguimiento seguro; T013–015 |
| 5 Marketing/posventa | campañas, consentimientos, segmentación, atribución y pedidos manuales | Aprobación humana, simulación de envíos, bajas, restricciones, posventa; T016–019 |
| 6 Producción | hardening, recuperación, elegibilidad, piloto una sede | Gates legales y técnicos aprobados, credenciales seguras, pruebas reales autorizadas, rollback; T020–022 |
| 7 Comercialización | documentación de onboarding y despliegue aislado | Licencias verificadas, segundo tenant sintético aislado y procedimiento reusable; T023 |

Las fases son dependencias, no un cronograma rígido. El coordinador puede avanzar tareas independientes con contratos congelados. No saltar gates ni activar producción con fixtures. El usuario autorizó desarrollo local, no mensajes/gastos externos ni migración de números.
