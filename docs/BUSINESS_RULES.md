# Reglas comerciales — fuente normativa del proyecto
Todas las tarifas y condiciones provienen de datos aprobados, no de este documento. Los ejemplos son sintéticos.

| ID | Regla |
|---|---|
| BR01 | La consulta de optometría tiene tarifa fija cuando no se concreta una compra que califique. |
| BR02 | Cuando el cliente compra y la compra califica según la política de la óptica, la consulta es GRATIS. Es un beneficio automático de negocio, no una rebaja discrecional. |
| BR03 | Monturas y lentes tienen precios fijos según referencia/variante y sede cuando corresponda. IA puede consultar e informar precios y emitir cotizaciones. Esto sustituye la antigua regla de transferir todas las consultas de precios. |
| BR04 | Cualquier petición de descuento adicional, regateo o precio especial transfiere al asesor; la IA no puede autorizarlo ni prometerlo. Una promoción oficial vigente no es negociación. |
| BR05 | Solo cotizar referencias identificadas y precios aprobados, vigentes y aplicables; pedir aclaración o derivar si falta información. No confirmar stock, fecha de cita ni pedido desde catálogo. |
| BR06 | Cotizar con cálculos deterministas y precios snapshot; registrar ID, moneda, líneas, cantidades, impuestos según tarifa aprobada, vigencia, versión de reglas y promociones, sede y estado. |
| BR07 | Validar fechas, sedes, categorías, elegibilidad y compatibilidad de promociones/convenios. Si no existe regla explícita de acumulación, no acumular; nunca inventar descuento. |
| BR08 | Una cotización no confirma venta, existencia ni reserva. Compra confirmada exclusivamente por empleado autorizado. Nunca factura ni procesa pagos. |
| BR09 | Transferir también ante cita, inventario, pedido, reclamación, solicitud humana, dato desconocido o caso clínico. Generar nota interna breve y pausar IA; solo reactivar por acción autorizada. |
| BR10 | Seguimientos comerciales cancelados por respuesta, compra, rechazo o baja según estado; no enviar si asesor activo o sin permisos. Intervalos propuestos 2 y 5 días, configurables y sujetos a aprobación. |
| BR11 | Campañas solo iniciadas/aprobadas por empleado autorizado. Revalidar consentimiento, bajas, RNE/horarios/frecuencia aplicables, plantilla, categoría y audiencia al enviar. Sin evidencia suficiente, no enviar. |
| BR12 | Notificación de pedido únicamente por confirmación manual del empleado, con referencia y destinatario verificados. Nunca consultar Softop. |
| BR13 | Recomendar categorías y servicios autorizados, sin diagnóstico, interpretar fórmulas, tratamientos ni inferir condiciones de salud. |
| BR14 | Registrar lead e intención a partir de interacción real, no de atributos sensibles. Clasificación y atribución inciertas se conservan como desconocidas. |

## Cotización y consulta gratis: algoritmo contractual
1. Resuelve tenant/sede y lista de precios vigente. Valida cantidades, moneda, variantes y permisos de comercialización.
2. Calcula líneas usando importes exactos (enteros COP para ejemplos; precisión decimal según reglas fiscales aprobadas). Distingue precio base, promoción oficial, impuestos y beneficio de consulta.
3. Si se incluye consulta, muestra tarifa normal. Si la cesta satisface una política de gratuidad aprobada, muestra descuento equivalente a la tarifa aplicable de consulta y total condicionado a concretar la compra; no descontar dos veces. El beneficio es provisional hasta confirmación manual de compra.
4. Si no se conoce si la compra califica, no prometas el beneficio para esa cesta: comunica la regla general y deriva la excepción a asesor. No inventes umbrales. Si no hay compra, cobra tarifa normal; el proyecto no recauda ni liquida pagos.
5. La cotización conserva snapshot de precios, versión de política, total sin/ con beneficio cuando procede y condición. La IA presenta exactamente la respuesta de la herramienta. Si solicita rebaja, adjunta cotización a handoff y pausa.

### Ejemplos de prueba (COP ficticios; sin impuestos adicionales en fixture)
| Caso | Resultado |
|---|---|
| Solo consulta 50.000 | 50.000 |
| Compra calificante confirmada, montura 150.000 + lentes 220.000 + consulta 50.000 | 370.000; consulta 0 |
| Misma cesta antes de comprar | 370.000 condicionado; tarifa consulta 50.000 si no compra; cotización no es venta |
| Compra con promoción aprobada 25% en montura/lentes, sin acumulación conflictiva | 277.500 si política de consulta aplica y promoción permite combinación; si no, revisar regla |
| Pide total 350.000 | Transferir a asesor, no cambiar total |
| Referencia o elegibilidad no definida | No garantizar total/beneficio; pedir datos o derivar |

## Pendientes comerciales (bloquean activación real, no desarrollo con fixtures)
- Qué compra califica: cualquier producto, gafas completas, mínimo, condiciones por sede, devoluciones, consulta realizada previamente y combinación con convenio/promoción. No se ha autorizado ningún umbral ni exclusión.
- Tarifas, impuestos (si incluidos o adicionales), vigencias, política de redondeo, responsables y permisos; catálogo y condiciones reales.
- Horarios/SLAs de asesores y seguimiento, contactos autorizados, plantillas de mensajes y cumplimiento Meta/Colombia. Validar Ley 2300/2023, RNE y Ley 1581/2012 con responsables antes de producción; no asumir todos los contactos elegibles. Si no hay mecanismo de validación RNE, usar evidencia autorizada/manual y bloquear envío ante duda.
- Confirmar categorías ópticas admitidas por políticas WhatsApp Business/Commerce; los flujos deben contar con allowlist aprobada por canal/categoría y fallback no transaccional. Sin aprobación no enviar cotizaciones/catálogos/promociones de productos restringidos.
