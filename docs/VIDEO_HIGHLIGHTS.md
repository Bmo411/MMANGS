# Highlight ficticio de la posada

Petición: un montaje con movimiento de combate generado con IA, con los diez amigos reconocibles. La galería humorística es otro entregable y no sustituye este video.

## Acceso verificado

Runway conectado al espacio personal del usuario. Consulta del 15 de diciembre de 2026: plan Free, sin modelos de generación de video habilitados. `Gen-4.5` admite texto e imagen de inicio, pero su operación `generate` devuelve disponibilidad `plan_required`. No se solicitó un render ni se gastaron créditos de video. La tarjeta de acceso se mostró en el chat.

Para continuar con esta conexión, el espacio de Runway debe tener habilitada la generación de video. Una vez disponible, volver a comprobar `whoami`; elegir un modelo y ajustes que la cuenta realmente permita. No solicitar contraseñas ni claves en el chat. No cambiar de medio ni presentar las intros de póster como movimiento de combate.

## Montaje preparado

Objetivo editorial: 28–32 segundos, horizontal 16:9. Cinco clips independientes de combate deportivo coreografiado, aproximadamente cinco segundos cada uno, para conservar identidades y evitar que diez caras cambien en una misma toma. Entrada y cierre se montan en edición. Cada persona aparece una vez. Ningún resultado se anuncia como real.

| Orden | Cruce | Acción ficticia | Referencia de campaña existente |
|---|---|---|---|
| 01 | Pepechuy / Paul | Jab esquivado, contragolpe bloqueado, acercamiento a la guardia | `web/public/images/posters/pepechuy-paul.webp` |
| 02 | David / Bmo | Amague y patada al cuerpo bloqueada; acento azul en la luz de Bmo | `web/public/images/posters/david-bmo.webp` |
| 03 | Alan / Sergio | Intercambio corto de boxeo, desplazamiento lateral de ambos | `web/public/images/posters/alan-sergio.webp` |
| 04 | San / Bruno | Cambio de nivel y defensa de derribo controlada | `web/public/images/posters/san-bruno.webp` |
| 05 | Eduardo / Mateo | Bloqueo de patada y salida de guardia; cierre mirando a cámara | `web/public/images/posters/eduardo-mateo.webp` |

Primero generar un fotograma de acción nuevo por cruce usando las referencias originales privadas de `assets/source/` solo para identidad. Para Alan usar únicamente al hombre de la izquierda en `alan.png`; para Mateo únicamente al hombre de la izquierda en `mateo.jpg`. Mantener proporciones corporales plausibles, rostros reconocibles, equipo de entrenamiento, guantes y la misma ropa a lo largo del clip. Los pósters existentes ayudan a mantener luz y vestuario, pero no contienen poses de combate apropiadas para todos los movimientos.

Subir cada fotograma a Runway mediante `init_upload` y reutilizar `assetUrl`/`assetId`. Generar un clip por cruce, revisar estabilidad de caras, manos, anatomía y continuidad antes de montar. No copiar footage de UFC ni música de la referencia. No exportar un intento fallido como resultado final.

## Prompt de cada clip

Base, sustituyendo los dos sujetos y la acción concreta de la tabla:

> Cinematic sports highlight of a clearly fictional choreographed MMA exhibition between the two adult friends in the reference frame. Preserve both distinct faces, hair, complexion and outfits consistently throughout the shot; no identity swaps. [ACTION]. Red gloves on the left fighter and blue gloves on the right. Faces stay visible in a medium-wide three-quarter view. Smooth ringside tracking camera, brief slow motion at the defensive exchange, energetic but physically plausible movement. Dark cage gym, overhead warm arena light, subtle red rim lighting, slight natural grain. Controlled sports sparring, clean equipment, no blood, injury or unconsciousness. No text, logos, extra fighters or changes of identity. Single continuous action with a stable composition.

## Edición y publicación

- Entrada de 1–2 s: `PFC / NO GAYS SAPI`.
- Cinco cruces con cortes al ritmo, sonido de guantes y público original o autorizado; no sonidos de fracturas.
- Cierre: `18 DIC 2026 / 8:00 P. M. / GUADALAJARA` y `HIGHLIGHT FICTICIO · GENERADO CON IA`.
- Versión web MP4 H.264 con faststart y póster, reproducción iniciada por el usuario y controles; descarga del master aparte.
- Verificar contenido completo antes de publicarlo. El costo y acceso deben comprobarse en la sesión real; no se guardaron aquí tarifas que puedan cambiar.
