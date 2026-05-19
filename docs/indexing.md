# Indexing checklist

Pasos para indexar Cero Fallos en buscadores y preparar IndexNow cuando haya más actualizaciones de contenido.

1. Añadir el sitio en [Google Search Console](https://search.google.com/search-console).
2. Enviar el sitemap: https://www.cerofallos.es/sitemap.xml
3. Añadir el sitio en [Bing Webmaster Tools](https://www.bing.com/webmasters).
4. Enviar el mismo sitemap en Bing.
5. Revisar `/robots.txt` y confirmar que permite crawlers relevantes y bloquea `/mistakes` y `/dev`.
6. Revisar `/llms.txt` y `/llms-full.txt` para comprobar que describen el producto con precisión.
7. Opcionalmente configurar [IndexNow](https://www.indexnow.org/) más adelante usando `getIndexableUrls()` en `lib/indexnow/urls.ts` cuando el contenido se actualice con frecuencia.

IndexNow puede integrarse después; por ahora basta con tener la lista de URLs indexables preparada.
