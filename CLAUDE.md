# Matxura Simulator

Web de prácticas de averías («matxurak») para el CFGM SMR de Harrobia Ikastola. Hay tres portales: **Taldea** (grupos t1–t5: resuelven las averías y las entregan), **Bezeroa** (cualquiera da parte de una avería) e **Irakaslea** (crea las matxurak, las asigna, corrige y pone nota).

**Antes de nada, lee `bitacora.md` (el historial), `GRAN PETICIÓN.md` (la petición grande y su estado) y `hobekuntzak.md` (las ideas que el usuario ha marcado).** Mapa del código: `graphify-out/GRAPH_REPORT.md` y `graph.html` (regenerar con `/graphify . --update`).

## Arquitectura
- Web estática en GitHub Pages: https://igorhermoso1.github.io/matxura-simulator/ (repo público `igorhermoso1/matxura-simulator`, rama `main`).
- Supabase, proyecto `isruuzdsaverhuxpvqmw`: tablas `profilak`, `matxurak`, `ebazpenak` (solo el profesor), `esleipenak`, con RLS mediante `irakaslea_da()`. Bucket privado `entregak`.
- MCP de Supabase en `.mcp.json`, solo lectura, con OAuth: `/mcp` → supabase → Authenticate.

## Ficheros clave
- `index.html`, `app.js` (los tres portales), `style.css` (diseño nuevo según `DESIGN.md`), `style-zaharra.css` (diseño anterior: para volver, cambiar `style.css` por `style-zaharra.css` en `index.html`), `config.js` (clave pública *publishable*).
- `supabase/schema.sql`, `supabase/baimenak.sql`, `supabase/migrazioa-01.sql`, `supabase/migrazioa-02.sql`, `supabase/migrazioa-03.sql`, `supabase/migrazioa-04.sql`, `supabase/migrazioa-05.sql`, `supabase/migrazioa-06.sql`, `supabase/migrazioa-07.sql` (en este orden): esquema, RLS y triggers. La 04 borra lo de la 03 (incidencias reales, descartadas) y añade la mesa de ayuda de los grupos: prioridad, responsable, caritas de calidad, prestigio y empresa (`enpresak`). La 06 añade Nestro real (`nestro_askatu()`, solo profesor: −12 h o requisito extra) y mete `esleipenak` en Realtime. La 07 añade el PIN de 4 cifras por miembro (`kide_pinak`, ilegible; `pin_jarri`, `pin_egiaztatu`, `kidea_aldatu`, `entregatu`): miembro con PIN solo se cambia con su PIN, la entrega la firma un miembro (`esleipenak.entregatzailea`) y en el taller cada PC mueve solo su avatar; y las frases por profesor (`irakasle_esaldiak`, cada uno solo las suyas).
- `tresnak/`: herramientas nativas que se cargan con `import()`:
  - `sarea.js`: simulador de red estilo draw.io;
  - `pc.js`: PC muntaia;
  - `praktika.js`: práctica de averías;
  - `laguntzailea.js`: el cubo de ayuda (preguntas frecuentes, sin IA).
  - `tailerra.js`: el taller isométrico (lobby): avatares, muebles, cámara, visitas de profesores, Nestro, lorpenak, día/noche.
- Iconos pixel art en `irudiak/ikonoak/` (tras añadir iconos nuevos: `python zentratu.py` en esa carpeta los centra con el mismo margen; los de sonido salen de `soinu-ikonoak.py`) (en `app.js`, `ik('nombre')`; el prompt para generar más está en `irudiak/ikonoak/PROMPT.md`). Las hojas `*-hoja.png` no se suben.
- Cambiar una vista: `await pantaila(html)` (View Transitions), nunca `app.innerHTML =` directo; las tarjetas/filas que deben «deslizarse» llevan `view-transition-name` único.
- Avatares del lobby: catálogo `AVATARRAK` (10 claves) en `app.js`; hojas de juego `irudiak/avatarrak/jokoa/<clave>.png` (celdas 64×112) generadas con `normalizatu.py` desde las imágenes de ChatGPT (`irudiak/avatarrak/PROMPT.md`). La 05 impide repetir avatar dentro de un grupo.
- `proba/`: `npm test` (RLS de todas las migraciones, sarea + planoa + DHCP/DNS, pc + faktura, laguntzailea). `proba/tailerra.html`: banco local del taller con miembros inventados (`python -m http.server 8765` desde la raíz).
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
- Sonido: efectos en `sounds/`, música en `music/` (lista `MUSIKA` en `app.js`); ambos apagados por defecto.
- Identidad dentro de un grupo: todos entran con la cuenta del grupo (t1…); cada miembro tiene un PIN (migrazioa-07). Con PIN: cambiar/borrar ese miembro, entregar (firma) y mover su avatar en el taller.
- **Publicar ≠ commit:** si un cambio espera una migración, queda en un commit local y la web sigue con la versión anterior. Decirlo siempre de forma explícita al usuario.
