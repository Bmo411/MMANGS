# Dirección de arte — campaña v2

Generación mediante la herramienta integrada **image_gen**. Se crearon diez fotografías promocionales nuevas, una por pelea, con dos referencias de identidad. Arena negra, luz roja y crema, ropa de entrada al ring basada en cada persona, humo y textura cinematográfica. No se conservaron las escenas originales. Sin logos UFC.

Archivos finales: `web/public/images/posters/<pelea>.webp`. Másters: `assets/generated/<pelea>.png`.

Los diez prompts finales completos y las rutas de cada imagen están en [manifest.json](../assets/generated/manifest.json). Los retratos del roster y de Insights encuadran únicamente estos pósters generados. Las fotos originales solo viven en `assets/source/`, fuera del directorio público y del contenedor.

Los tres main events son Pepechuy vs Paul, David vs Bmo y Alan vs Sergio. Bmo conserva su peluca azul con aura eléctrica deliberadamente exagerada; Pepechuy conserva las orejas doradas. Mateo toma como referencia al hombre de la foto de pareja; Alan toma al hombre de la izquierda de su foto.

Cada intro usa el póster correspondiente, zoom progresivo, partículas, títulos y una barra de reproducción. Archivos WebM VP9, 7 segundos, 1280×720. No contienen audio ni movimiento facial o combate sintetizado. El video de combate solicitado no se generó: Runway confirmó que la cuenta conectada está en un plan que no incluye esa capacidad.

Las fichas editoriales son creativas y se etiquetan como tales. No se inventan pesos, alcance, récords, historial, edad o habilidades deportivas verificadas. El porcentaje de apoyo y los votos a favor son datos reales agregados entre las dos peleas de cada persona.

La dirección de arte de la primera versión se conserva solo como historial en `ART_DIRECTION_V1.md`.
