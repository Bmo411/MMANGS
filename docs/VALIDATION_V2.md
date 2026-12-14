# Validación de campaña v2 — 14 diciembre 2026

## Confirmado localmente

- Diez peleadores y diez peleas: cada persona tiene exactamente dos rivales distintos. Tres main events: Pepechuy–Paul, David–Bmo y Alan–Sergio.
- Diez pósters nuevos generados con `image_gen`. Prompts completos y rutas en `assets/generated/manifest.json`. Se revisó visualmente cada resultado en la hoja de contacto de `artifacts/campaign-contact-sheet.jpg`.
- El sitio y los perfiles usan solo imágenes de `web/public/images/posters/`. Las versiones públicas de las fotos originales se retiraron; los originales permanecen como referencias privadas fuera del contenedor. El alias Open Graph `main-event.webp` también es generado.
- Diez intros WebM VP9 de 7 segundos, 1280×720, renderizadas únicamente con los nuevos pósters. Cada archivo carga, se reproduce y tiene enlace de descarga. No contienen audio ni escenas de pelea sintetizadas.
- Insights es un apartado independiente con selector de diez personas, sus dos rivales, ficha editorial y métricas reales agregadas de sus dos combates. Se identifica la ficción editorial y no se inventan récords o mediciones deportivas.
- La quiniela admite diez selecciones, persiste al recargar y reemplaza un voto al editar. El evento v2 usa `posada-no-gays-02`; los votos de la cartelera anterior no se borran ni se mezclan con la nueva.
- `npm run build`: compilación web/API correcta.
- `npm test`: **5 pruebas aprobadas**, incluyendo integridad de la nueva cartelera, validación de picks, persistencia, concurrencia, aislamiento de eventos, privacidad, sesión, origen y cierre.
- `npm run test:e2e`: **4 pruebas aprobadas**, escritorio y emulación iPhone 13 en Chromium. Cubren guardar/editar diez picks, conteos reales en Insights, tres estelares, diez pósters generados, diez videos servidos, reproducción, expedientes, reglas, pulso, menú móvil y ausencia de overflow horizontal.
- Revisión visual de portada y expedientes en capturas de escritorio y móvil. Vista previa en `http://localhost:8791`.

## Runway

Se siguió la skill de setup y se verificó la conexión autenticada. Runway confirmó que el plan Free de la cuenta no incluye generación de video; se mostró su estado de cuenta. No se inició un render de combate, no se subieron fotos a Runway y no se gastaron créditos. La solicitud de video de personas peleando queda bloqueada por esa disponibilidad de la cuenta. Las intros autorizadas sí se completaron por separado con el arte generado.

## Pendiente de infraestructura

Docker no está instalado en este equipo; la imagen Docker y el despliegue Coolify no se han ejecutado. Supabase está implementado, pero no se ha conectado a un proyecto real. La vista previa usa almacenamiento JSON. Falta validar volumen persistente, DNS/TLS y proxy en el servidor de destino. Para desplegar la revisión sobre un recurso anterior cambiar `EVENT_ID` a `posada-no-gays-02`.

Una quiniela por cookie/navegador no verifica identidad personal. JSON requiere un único proceso escritor; usar Supabase para varias instancias. La prueba móvil usa emulación Chromium, no Safari físico.
