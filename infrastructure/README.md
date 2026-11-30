# Entorno local de la óptica

Desde la raíz, con Docker Desktop en modo contenedores Linux, prepara un archivo local con claves independientes. Omite el primer bloque si ya existe un entorno local que quieras conservar.

```powershell
if (Test-Path .env) { throw 'Ya existe .env' }
Get-Content .env.example | ForEach-Object {
    if ($_ -match '^([A-Z_]+)=replace_local_') {
        $buffer = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $rng.GetBytes($buffer) } finally { $rng.Dispose() }
        $hex = [BitConverter]::ToString($buffer).Replace('-', '').ToLowerInvariant()
        "$($Matches[1])=$hex"
    } else { $_ }
} | Set-Content -Encoding ascii .env

docker compose --env-file .env config --quiet
docker compose --env-file .env up -d --wait --wait-timeout 300
docker compose --env-file .env ps -a
```

n8n está en http://localhost:5678 y Chatwoot en http://localhost:3000. La preparación de Chatwoot debe terminar con código 0 antes de levantar Rails y Sidekiq. El chequeo de Sidekiq comprueba el proceso. La ejecución de trabajos queda para la prueba de integración. PostgreSQL y Redis están disponibles dentro de la red Compose y carecen de puertos publicados en el host. Los puertos publicados se enlazan a loopback.

Caddy es opcional para comprobar el proxy local por HTTP. Para usarlo como entrada del navegador, añade estos valores a tu archivo local y arranca con el perfil:

```dotenv
N8N_LOCAL_URL=http://localhost:8080
N8N_LOCAL_PROXY_HOPS=1
CHATWOOT_FRONTEND_URL=http://localhost:8081
```

```powershell
docker compose --env-file .env --profile proxy up -d --wait --wait-timeout 300
```

Las bases se preparan en el primer arranque de un volumen vacío. El script crea roles independientes para n8n, Chatwoot, el propietario de la base de la aplicación y el usuario de ejecución. El bootstrap instala pgvector, pg_stat_statements, pg_trgm y pgcrypto en la base de Chatwoot antes de preparar su esquema. Las migraciones de la óptica se ejecutan por separado con el rol whatsapp_ai_owner. El rol whatsapp_ai_app requiere los permisos mínimos que defina la migración correspondiente. Cambiar contraseñas en .env no rota las de bases ya inicializadas. Conserva la clave de cifrado de n8n para recuperar credenciales.

Para detener, usa `docker compose stop` (incluye `--profile proxy` si lo utilizaste). Conserva los volúmenes. Antes de cambiar versiones, respalda bases con pg_dump y los volúmenes de datos de ambos servicios, y conserva las claves por separado. Valida la restauración en otro proyecto Compose antes de cambiar el entorno que quieras conservar. Los procedimientos de restauración y el proxy público HTTPS se prueban en T020.

Referencias: [Chatwoot Compose 4.20.1](https://raw.githubusercontent.com/chatwoot/chatwoot/v4.20.1/docker-compose.production.yaml), [ruta de salud de Chatwoot](https://raw.githubusercontent.com/chatwoot/chatwoot/v4.20.1/config/routes.rb), [PostgreSQL en n8n](https://docs.n8n.io/hosting/configuration/supported-databases-settings/).
