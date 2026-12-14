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

Healthcheck: GET `/health`, puerto `8791`, intervalo 30 segundos. Dockerfile incluye healthcheck y usuario sin privilegios. No necesita variables de build ni un segundo dominio para la API.

## Opción B: Docker Compose

Crear recurso Docker Compose desde Git, archivo `compose.coolify.yaml`. Configurar `WEB_URL` y asignar el dominio al servicio `fight-club`, puerto interno `8791`. El volumen `fight-club-data` ya está declarado. Coolify gestiona HTTPS y el proxy; no es necesario publicar puertos al host.

## Supabase

En un proyecto propio de Supabase ejecutar `supabase/schema.sql`. Configurar `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` como variables de ejecución del servidor. Deben configurarse ambas. El modo Supabase permite múltiples instancias.

RLS habilitado. `anon` y `authenticated` no reciben permisos; únicamente `service_role` puede leer/insertar/actualizar. Nunca usar prefijo `VITE_` para claves privadas. La clave no forma parte del bundle React ni del Dockerfile.

Antes de producción verificar: página e imágenes, `/health`, guardar y editar una quiniela, recargar, consultar el pulso y verificar que el total no aumente al editar. Verificar persistencia después de redeploy y revisar el cierre con `VOTING_OPEN=false`.

## Estado de validación

**Confirmado localmente:** build React/API, pruebas de API, flujo de quiniela y revisión responsive según `docs/VALIDATION_V2.md`. La revisión de diez peleas usa `EVENT_ID=posada-no-gays-02`; configurar ese valor al actualizar una aplicación existente.

**Pendiente de verificar en infraestructura:** build de Docker y despliegue real en Coolify (Docker no está instalado en este equipo), conexión real con un proyecto Supabase, DNS/TLS y persistencia tras redeploy. Ningún secreto existente fue leído o reutilizado.

Fuentes consultadas: [Dockerfile en Coolify](https://coolify.io/docs/applications/builds/dockerfile), [volúmenes persistentes](https://coolify.io/docs/core/persistent-storage/storage-mounts/volume-mounts), [upsert de Supabase](https://supabase.com/docs/reference/javascript/upsert).
