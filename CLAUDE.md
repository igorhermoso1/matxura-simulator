# Matxura Simulator

Web de prácticas de averías («matxurak») para el CFGM SMR de Harrobia Ikastola. Hay tres portales: **Taldea** (grupos t1–t5: resuelven las averías y las entregan), **Bezeroa** (cualquiera da parte de una avería) e **Irakaslea** (crea las matxurak, las asigna, corrige y pone nota).

**Antes de nada, lee `bitacora.md` (el historial), `GRAN PETICIÓN.md` (la petición grande y su estado) y `hobekuntzak.md` (las ideas que el usuario ha marcado).** Mapa del código: `graphify-out/GRAPH_REPORT.md` y `graph.html` (regenerar con `/graphify . --update`).

## Arquitectura
- Web estática en GitHub Pages: https://igorhermoso1.github.io/matxura-simulator/ (repo público `igorhermoso1/matxura-simulator`, rama `main`).
- Supabase, proyecto `isruuzdsaverhuxpvqmw`: tablas `profilak`, `matxurak`, `ebazpenak` (solo el profesor), `esleipenak`, con RLS mediante `irakaslea_da()`. Bucket privado `entregak`.
- MCP de Supabase en `.mcp.json`, solo lectura, con OAuth: `/mcp` → supabase → Authenticate.

## Ficheros clave
- `index.html`, `app.js` (los tres portales), `style.css` (diseño nuevo según `DESIGN.md`), `style-zaharra.css` (diseño anterior: para volver, cambiar `style.css` por `style-zaharra.css` en `index.html`), `config.js` (clave pública *publishable*).
- `supabase/schema.sql`, `supabase/baimenak.sql`, `supabase/migrazioa-01.sql`, `supabase/migrazioa-02.sql`, `supabase/migrazioa-03.sql`, `supabase/migrazioa-04.sql`, `supabase/migrazioa-05.sql` (en este orden): esquema, RLS y triggers. La 04 borra lo de la 03 (incidencias reales, descartadas) y añade la mesa de ayuda de los grupos: prioridad, responsable, caritas de calidad, prestigio y empresa (`enpresak`).
- `tresnak/`: herramientas nativas que se cargan con `import()`:
  - `sarea.js`: simulador de red estilo draw.io;
  - `pc.js`: PC muntaia;
  - `praktika.js`: práctica de averías;
  - `laguntzailea.js`: el cubo de ayuda (preguntas frecuentes, sin IA).
- Iconos pixel art en `irudiak/ikonoak/` (en `app.js`, `ik('nombre')`; el prompt para generar más está en `irudiak/ikonoak/PROMPT.md`). Las hojas `*-hoja.png` no se suben.
- Cambiar una vista: `await pantaila(html)` (View Transitions), nunca `app.innerHTML =` directo; las tarjetas/filas que deben «deslizarse» llevan `view-transition-name` único.
- Avatares del lobby: catálogo `AVATARRAK` (10 claves) en `app.js`; hojas de juego `irudiak/avatarrak/jokoa/<clave>.png` (celdas 64×112) generadas con `normalizatu.py` desde las imágenes de ChatGPT (`irudiak/avatarrak/PROMPT.md`). La 05 impide repetir avatar dentro de un grupo.
- `proba/`: `npm test` (RLS, sarea + planoa, pc + faktura, laguntzailea).
- `katalogoa.json`: **local, en .gitignore** (contiene las soluciones). El profesor lo importa desde «Matxurak».

## Normas
- **No publicar nunca** `katalogoa.json`, `ebazpen_eredua` ni ninguna clave `service_role`/secreta. Revisar `git status` antes de cada push. No subir `.mcp.json`.
- Interfaz en **euskera**. La bitácora y las respuestas al usuario, en **castellano**.
- Colores Harrobia: navy #003082, sky #98D8E8, rojo #E8183A, blanco. La mascota es el cubo rojo (`irudiak/img/asistente-sprite.webp`, 6×3). El cubo del login no se toca.
- Herramientas nativas dentro de la web: nada de iframes ni enlaces externos.
- Modo ponytail **ultra**: el cambio más pequeño que resuelva la tarea entera, y terminar siempre diciendo qué se ha omitido y qué riesgos hay.
- Commits terminados en `Co-Authored-By: Claude …`.
- En cada despliegue, subir el `?v=` de `app.js` y `style.css` en `index.html` (si no, GitHub Pages sirve el código viejo hasta 10 min).

## Skills del proyecto
- `bitacora` (global, `~/.claude/skills/bitacora`): entrada detallada en `bitacora.md` al acabar cada tarea.
- `donde-estamos` (global): repaso del estado. Al abrir sesión, el hook `~/.claude/hooks/egoera.mjs` ya muestra las últimas entradas.
- `design-md` (global): sacar el sistema de diseño de una web de referencia a `DESIGN.md` y adaptarlo a Harrobia.
- `matxura-berria`: añadir una matxura a `katalogoa.json`.
- `migrazioa-berria`: cambio de base de datos (SQL + test PGlite + el usuario lo ejecuta + comprobar con el MCP).
- `argitaratu`: publicar (tests, `?v=`, revisar secretos, push, comprobar la web).
