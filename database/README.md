# Migraciones de la óptica

Con el Compose local iniciado y una base de prueba nueva, ejecuta desde la raíz en PowerShell. Si arrancaste Compose con `-p`, pasa el mismo proyecto a `docker compose exec`. La conexión usa el rol propietario a través del socket interno del contenedor. Las claves reales se suministran fuera del código para conexiones de red.

```powershell
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
foreach ($file in @(
    'database/migrations/001_core.sql',
    'database/seeds/001_synthetic.sql',
    'tests/database/001_core.sql',
    'database/migrations/002_runtime_access.sql',
    'tests/database/002_runtime_access.sql'
)) {
    Get-Content -Raw -Encoding UTF8 $file |
        docker compose exec -T postgres psql -X -v ON_ERROR_STOP=1 -U whatsapp_ai_owner -d whatsapp_ai
    if ($LASTEXITCODE -ne 0) { throw "Falló $file" }
}
```

La prueba cruzada entre el adaptador y la base se ejecuta con `node tests/database/chatwoot_receipt.mjs` tras aplicar las dos migraciones y el seed. Usa el nombre del proyecto como argumento si arrancaste con `-p`. Si usaste otro archivo de entorno, configura `WA_COMPOSE_ENV_FILE` con su ruta.

Las migraciones se aplican una vez, en orden. Consulta `schema_migrations` para determinar la versión en una base existente. Las fixtures son solo para desarrollo y se pueden volver a cargar. Las pruebas revierten sus datos de trabajo. El orden anterior valida la transición de versión 1 a 2 sobre datos existentes y el rol limitado de ejecución.

`whatsapp_ai_owner` aplica el DDL. `whatsapp_ai_app` registra contactos, conversaciones y recibos con permisos limitados. El código consumidor debe aplicar filtros de empresa y sede a todas las consultas del rol compartido. La función `pause_or_assign_conversation` exige empresa, sede, conversación y revisión actuales, y devuelve la nueva revisión o NULL. La capa que la invoque debe autenticar y autorizar la operación. La reactivación queda para T009 con acción autenticada y auditada.
