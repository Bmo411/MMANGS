# Validación — 14 diciembre 2026

**Historial de la primera versión. La validación vigente está en [VALIDATION_V2.md](VALIDATION_V2.md).**

## Confirmado

- `npm ci` / instalación: sin vulnerabilidades reportadas por npm.
- `npm run build`: React/Vite y API TypeScript compilan correctamente.
- `npm run lint`: validación de tipos web y API correcta.
- `npm test`: 4 pruebas API/dominio aprobadas: validación de cartelera/apodo, conteos sin datos ficticios, persistencia/reinicio/escritura concurrente, sesión/privacidad/reemplazo/origen/cierre de votación.
- `npm run test:e2e`: 4 pruebas aprobadas, cubriendo escritorio y emulación iPhone 13 en Chromium. Flujo completo de cinco picks, apodo, guardar, recargar, editar sin duplicar, resultados agregados sin identidad, modal de reglas, modal del pulso, carga del video, menú móvil, nueve perfiles y ausencia de overflow horizontal.
- Vista previa local: `http://localhost:8791`, datos de prueba aislados en otro servidor (`8792`).
- Fotos y fuentes locales; las ocho fotos originales se conservaron en `assets/source/`.
- Póster estelar generado por `image_gen`, máster en `assets/source/main-event-generated.png`, versión web en `web/public/images/main-event.webp`.
- Cinco teasers exportados, **7 segundos, 1280×720, WebM VP9**, en `web/public/videos/`; reproducción en navegador y enlace de descarga. Motion graphics de fotografías, sin movimiento facial sintético y sin audio en el archivo.
- La generación adicional de Bmo no devolvió un resultado y se detuvo después de una espera prolongada. Se conserva su foto original con tratamiento cian mediante CSS. No se ha sustituido con otro modelo ni CLI.
- Fecha confirmada por usuario: **01 DIC**, sin año. Pelea corregida: **Bruno vs David**. David todavía no tiene foto y aparece con placeholder deliberado.

## Pendiente de verificar en infraestructura

- No hay Docker instalado en el equipo: no se ha ejecutado la construcción de la imagen Docker ni Docker Compose. Se verificaron la configuración y las rutas de build/start contra el proceso Node local.
- No se ha publicado un repositorio remoto ni desplegado en Coolify.
- El adaptador Supabase y su esquema están implementados; faltan proyecto, credenciales y prueba real. La vista previa usa el almacén JSON persistente.
- Persistencia del volumen después de un redeploy, DNS/TLS y ajuste del proxy se verifican en Coolify según `COOLIFY.md`.

## Límites conocidos

Una quiniela por cookie/navegador; no equivale a una identidad personal verificada. El almacén de archivos requiere un único proceso escritor. Para varios contenedores se debe usar Supabase. No hay transacciones monetarias, cobros, cuotas ni premios en dinero. La fecha no cierra automáticamente la quiniela; `VOTING_OPEN=false` lo hace en servidor.

El navegador de pruebas es Chromium, con emulación móvil: no sustituye una prueba en Safari físico. Los teasers WebM tienen una intro CSS alternativa si el navegador reporta error de reproducción. Una foto de mayor resolución individual de Mateo mejoraría su retrato respecto de la foto de pareja original.
