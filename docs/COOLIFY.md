# Despliegue en Coolify

## Opción A: aplicación Dockerfile

Crear un repositorio con el contenido de `NoGaysFightClub` como raíz. Crear una aplicación desde ese repositorio, seleccionar build pack **Dockerfile**, Base Directory `/`, Dockerfile Location `/Dockerfile`, puerto expuesto **8791**. La aplicación escucha en `0.0.0.0`.

Configurar dominio HTTPS y estas variables de ejecución:

| Variable | Valor |
|---|---|
| `WEB_URL` | El origen HTTPS real, sin slash final |
| `PORT` | `8791` |
| `NODE_ENV` | `production` |
| `TRUST_PROXY` | `1` detrás del proxy Coolify |
| `EVENT_ID` | `posada-no-gays-02` |
| `VOTING_OPEN` | `true`; cambiar a `false` para cerrar |
| `DATA_DIR` | `/app/data` |

Sin Supabase: agregar **Persistent Storage → Volume Mount**, destino `/app/data`. Una sola instancia; impedir que dos despliegues escriban simultáneamente al archivo. No usar múltiples servidores o réplicas con este modo. La cuenta `node` del contenedor necesita permisos de escritura en ese volumen (UID 1000). Programar respaldo de la carpeta desde Coolify. No incluir `data/` en el repositorio.

Healthcheck: GET `http://127.0.0.1:8791/health`. Usar explícitamente `127.0.0.1`: `localhost` puede resolver por IPv6, mientras la aplicación escucha en IPv4. Dockerfile incluye healthcheck y usuario sin privilegios. No necesita variables de build ni un segundo dominio para la API.

## Opción B: Docker Compose

Crear recurso Docker Compose desde Git, archivo `compose.coolify.yaml`. Configurar `WEB_URL` y asignar el dominio al servicio `fight-club`, puerto interno `8791`. El volumen `fight-club-data` ya está declarado. Coolify gestiona HTTPS y el proxy; no es necesario publicar puertos al host.

## Supabase

En un proyecto propio de Supabase ejecutar `supabase/schema.sql`. Configurar `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` como variables de ejecución del servidor. Deben configurarse ambas. El modo Supabase permite múltiples instancias.

RLS habilitado. `anon` y `authenticated` no reciben permisos; únicamente `service_role` puede leer/insertar/actualizar. Nunca usar prefijo `VITE_` para claves privadas. La clave no forma parte del bundle React ni del Dockerfile.

Antes de producción verificar: página e imágenes, `/health`, guardar y editar una quiniela, recargar, consultar el pulso y verificar que el total no aumente al editar. Verificar persistencia después de redeploy y revisar el cierre con `VOTING_OPEN=false`.

## Estado de validación

**Confirmado localmente:** build React/API, pruebas de API, flujo de quiniela y revisión responsive según `docs/VALIDATION_V2.md`. La revisión de diez peleas usa `EVENT_ID=posada-no-gays-02`; configurar ese valor al actualizar una aplicación existente.

**Verificado en producción el 15 de diciembre de 2026:** build Docker en Coolify, aplicación saludable, DNS/TLS, endpoints de salud/evento/resultados/quiniela, los veinte archivos de campaña (diez pósters y diez WebM), reproducción de una intro de siete segundos sin errores y cookie HttpOnly/Secure/SameSite=Lax. La cartelera devuelve diez peleadores, diez peleas, tres estelares y dos apariciones por persona. El flujo de guardar/editar quinielas tiene pruebas locales; la comprobación pública no insertó votos ficticios.

**Almacenamiento confirmado:** el usuario `node` pudo escribir mediante `FileStore` en una carpeta de comprobación separada (`/app/data/deployment-check`); ese registro sobrevivió a un redeploy. La quiniela pública conserva sus datos en `/app/data/ballots.json`, separada de esa prueba. Supabase no está configurado ni verificado en este despliegue.

## Despliegue publicado

- Sitio: **https://mmangs.blueberrieslab.com**.
- Repositorio: **https://github.com/Bmo411/MMANGS**, rama `main`.
- Panel: **https://coolify.blueberrieslab.com**, proyecto `MMANGS`, entorno `production`, aplicación `mmangs-posada-fight-club`.
- Lanzamiento inicial: `faec1142b85a384307adbc81a0c658e1d62d7ffb`. Las revisiones posteriores se consultan en el historial de `main` y en Deployment Logs de Coolify.
- Build pack Dockerfile, raíz `/`, archivo `/Dockerfile`, puerto `8791`.
- `WEB_URL=https://mmangs.blueberrieslab.com`; las demás variables siguen la tabla anterior. Sin variables de build.
- Volumen Docker `tufglm3tp1qtyig7o1y8crpz-mmangs-votes` montado en `/app/data`.
- Nombre de contenedor consistente, sin rolling updates; una sola instancia que escribe votos.
- Healthcheck de Coolify habilitado: HTTP GET, host `127.0.0.1`, puerto `8791`, ruta `/health`, estado `200`.

La IP automática `sslip.io` no era accesible desde fuera. El dominio definitivo usa el Cloudflare Tunnel existente del servidor, con una ruta dedicada para MMANGS. El tramo al proxy usa HTTPS con validación del certificado y nombre de servidor `mmangs.blueberrieslab.com`; la ruta `/.well-known/acme-challenge/` llega al puerto HTTP local para la emisión y renovación del certificado. Las rutas anteriores del túnel se conservaron y se respaldó su configuración antes del cambio. No desactivar la validación TLS para resolver fallos de certificado.

Para actualizar: subir cambios a `main` y usar **Redeploy** en la aplicación de Coolify. No se configuró un webhook de GitHub. Mantener el volumen y el `EVENT_ID` al actualizar; programar respaldos del volumen según la operación del servidor.

Revisión de fecha: 18 de diciembre de 2026 a las 20:00, hora de Guadalajara (`2026-12-18T20:00:00-06:00`). El contador usa ese instante absoluto, muestra días/horas/minutos/segundos y queda en cero al llegar la fecha; no modifica el cierre manual de la quiniela. Las diez intros se regeneraron con la fecha corregida y usan una versión en su URL para actualizar la caché de los visitantes.

Fuentes consultadas: [Dockerfile en Coolify](https://coolify.io/docs/applications/builds/dockerfile), [volúmenes persistentes](https://coolify.io/docs/core/persistent-storage/storage-mounts/volume-mounts), [upsert de Supabase](https://supabase.com/docs/reference/javascript/upsert).
