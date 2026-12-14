# Repositorio y distribución

Repositorio de publicación: https://github.com/Bmo411/MMANGS

El repositorio incluye el código, configuración de despliegue, los diez pósters WebP, las diez intros WebM y el manifiesto de prompts. No incluye votos, secretos, archivos `.env`, fotos originales ni másters PNG. Los originales y los másters permanecen en el workspace local; el contenedor de producción sirve únicamente los activos de campaña generados de `web/public/`.

Los scripts `prepare-assets.mjs` y `optimize-generated.mjs` requieren los másters locales si se necesita regenerar las versiones WebP. No son necesarios para construir o desplegar la aplicación, que utiliza los activos optimizados versionados.

El evento de esta revisión es `posada-no-gays-02`. La ruta interna es `/health`, puerto `8791`, y los votos requieren almacenamiento persistente en `/app/data` o Supabase.
