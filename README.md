# Posada Fight Club — No Gays SAPI

Página de la posada del **18 de diciembre de 2026 a las 8:00 p. m., hora de Guadalajara**. Quiniela de favoritos, sin pagos: diez peleas, tres main events, dos combates por persona, boleto personal, resultados agregados reales, perfiles e intros animadas de cara a cara. Diseño editorial negro, rojo y crema; tipografías y arte generado servidos localmente.

## Abrir localmente

```powershell
npm ci
npm run build
npm start
```

Abrir **http://localhost:8791**. Para desarrollo con recarga: `npm run dev:api` y, en otra terminal, `npm run dev:web` (http://localhost:5178).

## Arquitectura

Se revisó `ChewyLab/UjiStandar`: mismo monorepo npm con `web/` React + Vite + TypeScript y `api/` Express + TypeScript, proxy `/api` en desarrollo y Supabase exclusivamente desde servidor. Este proyecto es independiente: no modifica UjiStandar ni reutiliza sus credenciales. No incorpora Stripe o Clerk porque la experiencia es una quiniela social sin pagos ni cuentas.

Producción: un contenedor Node 22 sirve el frontend compilado y la API en el mismo origen. Supabase es opcional. Sin claves, se usa un archivo JSON con escrituras serializadas y reemplazo atómico; con Supabase se usa `supabase/schema.sql` y upsert por evento/sesión.

## Publicar en Coolify

Guía completa: [docs/COOLIFY.md](docs/COOLIFY.md). Dockerfile y Compose están incluidos.

1. Subir **esta carpeta** a un repositorio y crear aplicación Dockerfile en Coolify.
2. Puerto interno `8791`, healthcheck `/health`, dominio HTTPS.
3. Establecer `WEB_URL=https://tu-dominio`, `TRUST_PROXY=1`, `DATA_DIR=/app/data`, `VOTING_OPEN=true`.
4. Si se usa archivo local, montar almacenamiento persistente en `/app/data`. Mantener una sola instancia y desactivar despliegues concurrentes/rolling que escriban al mismo archivo. Para varias instancias usar Supabase.
5. Para Supabase: ejecutar el esquema y configurar `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` solo en servidor.

Publicado en **[mmangs.blueberrieslab.com](https://mmangs.blueberrieslab.com)** desde **[Bmo411/MMANGS](https://github.com/Bmo411/MMANGS)**. Despliegue verificado el 15 de diciembre de 2026: HTTPS, API, diez pósters, diez intros y almacenamiento persistente tras redeploy. El panel es [coolify.blueberrieslab.com](https://coolify.blueberrieslab.com).

## Editar cartelera y fotos

Fuente única de cartelera y perfiles: [api/src/campaign.ts](api/src/campaign.ts). Tipos y evento: `api/src/event.ts`. Cartelera actual:

- **Pepechuy vs Paul — MAIN EVENT**
- **David vs Bmo — MAIN EVENT**
- **Alan vs Sergio — MAIN EVENT**
- San vs Bmo
- Pepechuy vs Eduardo
- Mateo vs Sergio
- Bruno vs David
- Paul vs Alan
- San vs Bruno
- Eduardo vs Mateo

Todo el arte público es generado: diez pósters en `web/public/images/posters/`. Los perfiles se presentan con encuadres de ese mismo arte nuevo. Másters y prompts exactos en `assets/generated/manifest.json`; referencias originales privadas en `assets/source/`, excluidas del contenedor por `.dockerignore`. No se sirven las fotos originales. David y Alan ya están incorporados.

El apartado independiente **Insights** (`#insights`) incluye los dos rivales de cada persona, estilo y claves editoriales, frase de campaña y apoyo real agregado entre sus dos peleas. La ficción editorial se identifica explícitamente; los conteos vienen de `/api/results`.

La fecha confirmada es el 18 de diciembre de 2026 a las 20:00, zona `America/Mexico_City` (UTC−06:00). La cuenta regresiva usa el instante absoluto `2026-12-18T20:00:00-06:00`, se actualiza cada segundo y se detiene visualmente en cero con “La noche ha llegado”; no cierra los votos automáticamente. Fecha y hora se editan en `api/src/event.ts`. `EVENT_ID` separa los votos de ediciones distintas. La nueva cartelera usa `posada-no-gays-02` para mantener aparte las quinielas anteriores de cinco peleas, sin borrarlas. En un despliegue existente, cambiar explícitamente `EVENT_ID` a ese valor y reiniciar.

## Votos y privacidad

La selección prepara un borrador; **solo guardar la quiniela completa suma votos**. Una cookie HttpOnly y SameSite recuerda una sesión aleatoria, cuyo hash se guarda con apodo, picks y fecha. Un cambio reemplaza esa quiniela. El pulso publica solo conteos, no apodos ni identificadores. No se publican votos simulados.

Límite deliberado: una participación por navegador, no identidad verificada por persona. Borrar cookies o cambiar de dispositivo permite volver a participar. Para cerrar la quiniela, usar `VOTING_OPEN=false` y reiniciar/redeployar; la API rechaza cambios. El cierre es manual, sin fecha automática inventada.

## Medios

**Fuera del ring** (`#fuera-del-ring`): diez escenas humorísticas nuevas generadas con IA, una por peleador, con carrusel, vista ampliada y descarga. Los originales de referencia no se sirven. Archivos optimizados: `web/public/images/offring/`; prompts y procedencia: [assets/generated/offring-manifest.json](assets/generated/offring-manifest.json). Los másters privados permanecen en `assets/generated/offring-*.png` (ignorados por Git). Para volver a optimizar, ejecutar `node scripts/prepare-offring.mjs` con esos másters disponibles.

El highlight con movimiento de combate continúa pendiente del acceso a generación de video del espacio Runway conectado. [Guion y producción preparada](docs/VIDEO_HIGHLIGHTS.md): cinco cruces para incluir a los diez. No se generó ni se publicó un video de combate, y no se presentan las intros de póster como tal.

Los diez pósters usan generación de imágenes; [dirección de arte y prompts](docs/ART_DIRECTION.md). Cada pelea tiene un teaser **WebM de 7 segundos, 1280×720**, reproducible y descargable en su modal, en `web/public/videos/`. Son imágenes generadas animadas con cámara, partículas y títulos; no contienen movimiento facial generado. El archivo no incluye pista de audio. Si el navegador no puede reproducirlo, se muestra la intro en CSS. Las animaciones CSS respetan `prefers-reduced-motion`.

Regenerar los teasers (requiere FFmpeg con MJPEG y VP9): `npm run build` y `node scripts/render-teasers.mjs`; se puede indicar la ruta mediante `FFMPEG_PATH`.

## Validación

Resultado de la revisión actual: [docs/VALIDATION_V2.md](docs/VALIDATION_V2.md).

```powershell
npm run build
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

Las pruebas de API usan directorios temporales. Las E2E levantan un servidor separado en `8792`, con datos de prueba en `test-results/ballots`, sin contaminar los votos de la vista previa en `8791`.

## Runway

Cuenta conectada y verificada mediante la skill de setup. El plan Free de la cuenta no incluye generación de video. No se solicitó ningún render de combate ni se gastaron créditos. Las diez intros exportadas son motion graphics de los pósters nuevos; no se presentan como video de combate generado.
