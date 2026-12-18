# Lobby (gela-tailerra) · objetos pixel art con ChatGPT

Objetos («props») del taller isométrico donde viven los avatares. El método es el mismo que funcionó con los avatares: un prompt maestro, una conversación por hoja, una referencia adjunta y, al final, un script que normaliza todo a la misma escala.

## Decisiones (y por qué)
| Decisión | Por qué |
|---|---|
| **Suelo, paredes, sombras, bocadillos, anillo de selección y nube de teletransporte se dibujan por código** | Necesitan alinearse al píxel con la cuadrícula; ChatGPT no clava el ángulo isométrico exacto. Por código salen perfectos, ligeros y en los colores Harrobia. |
| **ChatGPT solo dibuja muebles y decoración** | Es donde aporta detalle y encanto. |
| **Cada objeto se pide UNA vez y en una sola orientación**; la otra se saca con espejo | La mitad de dibujos significa la mitad de incoherencias. Habbo hace lo mismo. Los objetos de pared se piden para la pared izquierda y el espejo sirve para la derecha. |
| **Pantallas y TV siempre de espaldas** | En las poses de trabajo, consola y TV los avatares miran hacia la cámara, así que el ordenador y la tele quedan entre ellos y nosotros. |
| **Adjuntar `iso-erreferentzia.png` en cada hoja** | Le enseña el ángulo exacto (baldosas 2:1 de 64×32) y el tamaño de un alumno. |
| **Animaciones de 2 fotogramas** solo donde aportan vida: brillo de la TV, LED del rack y del switch, alfombra del aura | Más fotogramas = más incoherencias y más peso. Con 2 fotogramas alternos basta para «encendido». |
| **Hojas de 2×2 objetos** | Cuatro objetos por imagen mantienen el estilo entre ellos sin saturar a ChatGPT. |

## Plano del taller (20 × 14 baldosas, ocupa casi toda la pantalla)
Vista isométrica: arriba están las dos paredes del fondo y abajo, la esquina más cercana a la cámara.
```
                       ┌──── pared derecha (puerta) ────┐
                      /  pósters · PUERTA · planta ·      \
   pared izquierda   /   reloj  MESA TALLER PC (2×1)       \
  ┌ rack + MESA REDES (2×1) + switch                        \
  │ TABLÓN (calendario de matxurak, clic)                    \
  │ NEVERA · cafetera · taburetes   [ALFOMBRA AURA]   SOFÁ ▶ TV (de espaldas, brillo)
  │ pufs (zona descanso)                                     /
   \      PC1   PC2   PC3   PC4   PC5   (mesas con ordenador de espaldas)
    \_____________ esquina cercana a la cámara ___________/
```
- **Abajo:** 5 puestos con silla, mesa y ordenador visto por detrás. El alumno se sienta mirando a la cámara.
- **Abajo a la derecha:** sofá orientado hacia una TV de la que vemos la parte trasera, con un halo de luz de pantalla.
- **Arriba, junto a la puerta:** decoración. A un lado, la **mesa de redes** (cables, switch, router y portátil); al otro, la **mesa de taller** (caja abierta, placa, RAM, destornillador).
- **Izquierda:** nevera y zona de descanso (cafetera, taburetes, pufs) y la alfombra del aura.
- **Tablón** en la pared izquierda: al pulsarlo se abren las matxurak pendientes con su responsable y su cuenta atrás.

## PROMPT MAESTRO DE OBJETOS (pegar al principio de cada conversación)
```
You are a professional pixel artist making furniture sprites for a cozy isometric room game (chibi characters, 2:1 isometric, like classic hotel/room social games). The attached reference image shows the EXACT floor grid and character scale: tiles are 64 × 32 px diamonds (2:1), and the red-hoodie character is a student of this game.

STYLE (same as the characters)
- True pixel art: hard pixels, no anti-aliasing, no blur, no gradients, no painterly shading.
- 1-pixel dark outline #14213D around every object.
- Light from the top-left: each material has exactly ONE shadow tone (2 tones per material) plus at most one highlight.
- Palette accents: navy #003082, sky blue #98D8E8, red #E8183A, white #FFFFFF, warm wood #B98B5E / #8A6340, light grey #C8CDD6, dark grey #4A4F5A.
- EXACT 2:1 isometric projection matching the grid of the reference: every edge that runs along the floor goes 2 px across for 1 px down. Never use a front view or a 45° 3D perspective.
- Each object stands on its floor footprint (given in tiles) and must fit the reference tiles exactly; size it next to the character in the reference.
- Fully transparent background (real transparency, not a checkerboard, not white). No floor, no cast shadow, no text, no labels, no frame.
- Draw at native size, then upscale ×4 with NEAREST-NEIGHBOUR so each pixel is a crisp 4×4 block.

SHEET
- 2 columns × 2 rows, one object per cell, centred, with empty space between objects (objects must NOT touch each other or the cell edges).
- All objects of this conversation share exactly the same pixel size, outline and palette.
```

## Hoja G1 · Puestos de trabajo (adjuntar `iso-erreferentzia.png`)
```
Sheet G1, 4 objects:
1 Student desk, footprint 2×1 tiles, ROTATED 90° compared to the pink rectangle of the reference (its long side runs from upper-right to lower-left). Light wood top, navy metal legs. On it: a computer monitor seen FROM BEHIND (we see the grey back of the monitor and its stand, the screen faces away from us, towards the upper-left), a small PC tower on the right end with one tiny red LED. The keyboard is on the far side, hidden.
2 Office chair, footprint 1×1, seat facing DOWN-RIGHT (towards the viewer), navy fabric, black base with wheels. A character will sit on it facing the viewer.
3 Same desk as 1 but the monitor is OFF (back view identical, no LED) — for empty desks.
4 Small rolling drawer unit, footprint 1×1, light grey with red handles.
```
Guarda como **`g1-lanpostuak.png`**.

## Hoja G2 · Mesas especiales (adjuntar `iso-erreferentzia.png` y `g1-lanpostuak.png`)
```
Same game, same style and scale as the attached sheet G1. Sheet G2, 4 objects:
1 NETWORK LAB TABLE, footprint 2×1, same orientation as the desk in G1. On it: a laptop seen FROM BEHIND, a small 8-port network switch with green and amber LEDs, a small router with two antennas, coiled blue and yellow patch cables hanging over the edge, a cable tester.
2 PC WORKSHOP TABLE, footprint 2×1, same orientation. On it: an open PC case lying on its side showing a motherboard, RAM sticks, a graphics card, a screwdriver, small screws and a grey anti-static mat.
3 Server rack, footprint 1×1, tall (about as tall as the character), black with navy front, rows of tiny green and red LEDs. FRAME A.
4 The SAME server rack, identical, with the LEDs in a different on/off pattern. FRAME B (for a 2-frame blink).
```
Guarda como **`g2-mahai-bereziak.png`**.

## Hoja G3 · Ocio (adjuntar `iso-erreferentzia.png` y `g1-lanpostuak.png`)
```
Same game, same style and scale as the attached sheet G1. Sheet G3, 4 objects:
1 Two-seat sofa, footprint 2×1, seats facing DOWN-RIGHT (towards the viewer), sky blue #98D8E8 fabric with navy cushions. Characters will sit on it facing the viewer.
2 Flat TV on a low wooden cabinet, footprint 2×1, seen FROM BEHIND: we see the black back of the TV, the screen faces up-left towards the sofa. A soft sky-blue light halo spills around the TV edges (screen glow). A small white game console on the cabinet. FRAME A (bright glow).
3 The SAME TV, identical, with a slightly different glow (dimmer, shifted colours). FRAME B.
4 Round "aura" rug, footprint 2×2, lying flat on the floor, navy with a glowing sky-blue rune circle and tiny star pixels.
```
Guarda como **`g3-aisia.png`**.

## Hoja G4 · Descanso (adjuntar `iso-erreferentzia.png` y `g1-lanpostuak.png`)
```
Same game, same style and scale as the attached sheet G1. Sheet G4, 4 objects:
1 Tall fridge, footprint 1×1, white with a red Harrobia-style cube sticker and a few colourful magnets, door facing DOWN-RIGHT.
2 Small kitchen counter, footprint 2×1, light wood, with a coffee machine and two mugs.
3 Bar stool, footprint 1×1, navy seat, metal leg. A character will sit on it.
4 Bean bag, footprint 1×1, red #E8183A, slightly squashed.
```
Guarda como **`g4-atsedena.png`**.

## Hoja G5 · Pared y decoración (adjuntar `iso-erreferentzia.png` y `g1-lanpostuak.png`)
```
Same game, same style and scale as the attached sheet G1. Sheet G5, 4 objects. Wall objects are flat and hang on the LEFT back wall (the wall that runs from upper-left down to the left corner), so they are drawn as parallelograms slanted like that wall:
1 Cork notice board hanging on the left wall, about 2 tiles wide, with a small monthly calendar grid, red and yellow sticky notes and pins. It must look clickable/important.
2 Door set into the left wall, navy frame, closed, with a small window and a small blank sign plate (no text).
3 Tall potted plant, footprint 1×1, green leaves, terracotta pot.
4 Bookshelf against the left wall, footprint 1×1, filled with coloured manuals and a small model of a red cube on top.
```
Guarda como **`g5-dekorazioa.png`**.

## Si algo sale mal
- **Ángulo distinto a las baldosas:** `The isometric angle is wrong. Match the 2:1 floor grid of the reference exactly: floor edges go 2 pixels across for 1 pixel down.`
- **Pantalla de frente:** `The monitor/TV must be seen FROM BEHIND: we only see its back, the screen faces away from the viewer.`
- **Objetos pegados:** `Leave empty transparent space around each object; they must not touch each other or the cell borders.`
- **Fondo blanco o a cuadros:** `The background must be truly transparent (alpha 0), not white and not a checkerboard.`

## Cuando termines
Guarda los PNG en `irudiak/lobby/` con esos nombres y dime **«objetos listos»**. Yo los mido, recorto cada objeto, lo escalo por su huella (una baldosa = 64 px de ancho) y monto el lobby.

---

# GUÍA PASO A PASO (qué abrir, qué copiar, qué pegar, qué guardar)
Sigue los pasos en orden. Cada bloque **«Si falla»** dice qué hacer si algo sale mal. No hace falta saber de dibujo: tú copias y pegas, y yo mido y corrijo.

## Antes de empezar (una sola vez)
1. Abre `irudiak/lobby/` y `irudiak/avatarrak/` en el Explorador de archivos, para tenerlos a mano.
2. Abre ChatGPT en el navegador con tu cuenta (Plus, o la que tenga generación de imágenes).
3. Ten este fichero abierto (en la app, botón Files → `irudiak/lobby/PROMPT.md`) para copiar los bloques.

> **Regla de oro:** **una conversación nueva para cada hoja o personaje.** Si una conversación es larga, ChatGPT empieza a «olvidar» el estilo y cambia los dibujos.
> **Cómo copiar un bloque:** selecciona todo el texto que hay entre las tres comillas ``` (sin las comillas) y Ctrl+C.

**Si falla (al empezar):**
- *«Has alcanzado el límite de imágenes»*: espera a la hora que indica y sigue en **la misma conversación**; no se pierde nada.
- *No sale la opción de generar imágenes*: en el cuadro de texto, pulsa «+» → «Crear imagen», o empieza tu mensaje con «Create an image:».

## Parte A · Objetos del lobby (5 conversaciones)

### A1 · Hoja G1, la que fija el estilo de todas
1. **Conversación nueva** en ChatGPT.
2. Adjunta `irudiak/lobby/iso-erreferentzia.png`: arrástrala al cuadro de texto o usa el clip 📎.
3. Copia el **PROMPT MAESTRO DE OBJETOS** (arriba) y pégalo.
4. **En el mismo mensaje**, debajo, deja una línea en blanco y pega el bloque de la **Hoja G1**.
5. Envía y espera a que termine (1–2 minutos).
6. Pasa el ratón por la imagen → botón de descarga ⬇ → guárdala en `irudiak/lobby/` con el nombre **`g1-lanpostuak.png`**.
7. **Para aquí y dime «G1 listo».** *(Hecho el 18-12: G1 validada. Tablero a 22–25° frente a los 26,6° de la cuadrícula; se corrige al montar con un estiramiento vertical de ~×1,12.)* Mido el ángulo y la escala antes de seguir: si G1 está bien, las demás saldrán bien porque se copian de ella; si está mal, corregirlo ahora ahorra rehacer 4 hojas.

**Si falla (A1):**
| Qué ves | Qué escribir en la misma conversación |
|---|---|
| Fondo blanco o a cuadros | `The background must be truly transparent (alpha 0), not white and not a checkerboard.` |
| La pantalla del ordenador se ve de frente | `The monitor must be seen FROM BEHIND: we only see its back, the screen faces away from the viewer.` |
| El monitor sale girado, con un ángulo distinto al de la mesa (le pasó a G1 la primera vez) | `The monitor must be aligned with the desk: its back is parallel to the long edge of the desk, in the same 2:1 isometric angle, not rotated.` |
| El ángulo no encaja con las baldosas | `The isometric angle is wrong. Match the 2:1 floor grid of the reference exactly: floor edges go 2 pixels across for 1 pixel down.` |
| Los objetos se tocan o se cortan | `Leave empty transparent space around each object; they must not touch each other or the cell borders.` |
| Salen 3 o 5 objetos, o etiquetas con texto | `Exactly 4 objects in a 2×2 grid, no text, no labels.` |
| Pinta borroso o con degradados | `True pixel art only: hard pixels, no blur, no gradients, no anti-aliasing.` |
| El fichero descargado es `.webp` en lugar de `.png` | Guárdalo igual y dímelo: lo convierto yo. **No** lo abras con Paint para cambiarlo, porque Paint borra la transparencia. |

### A2 a A5 · Hojas G2, G3, G4 y G5 (una conversación cada una)
Repite esto **4 veces**, una por hoja:
1. **Conversación nueva.**
2. Adjunta **dos** imágenes: `iso-erreferentzia.png` **y** tu `g1-lanpostuak.png`.
3. Pega el **PROMPT MAESTRO DE OBJETOS** y, debajo, el bloque de la hoja (G2, G3, G4 o G5).
4. Envía, descarga y guarda en `irudiak/lobby/` con su nombre:
   - G2 → **`g2-mahai-bereziak.png`**
   - G3 → **`g3-aisia.png`**
   - G4 → **`g4-atsedena.png`**
   - G5 → **`g5-dekorazioa.png`**

**Si falla (A2–A5):**
- Si cambia el estilo respecto a G1: `Copy the exact style, outline thickness, pixel size and palette of the attached sheet G1.`
- **Hojas con 2 fotogramas** (rack en G2, TV en G3): si los dos dibujos no son idénticos salvo las luces, escribe `Objects 3 and 4 must be pixel-identical except for the LEDs / the glow.`.
- **Objetos de pared** (G5): si salen de frente y no inclinados como la pared, escribe `Wall objects must be flat on the LEFT back wall, drawn as parallelograms slanted like that wall in 2:1 isometric.`.
- Todos los errores de la tabla de A1 se arreglan con las mismas frases.

### A6 · Avísame
Cuando estén las 5, dime **«objetos listos»**. Yo:
1. recorto y mido cada objeto (ángulo, tamaño, transparencia);
2. lo escalo a su huella (una baldosa = 64 px de ancho);
3. te digo si alguno hay que repetirlo y con qué frase.

## Parte B · Profesores y Nestro (3 conversaciones; las instrucciones están en `irudiak/avatarrak/PROMPT.md`)
Cada personaje lleva **4 mensajes en la misma conversación**. Después de cada mensaje, guarda la imagen antes de enviar el siguiente.

### B1 · Igor
1. **Conversación nueva.**
2. **Mensaje 1:**
   - adjunta `irudiak/avatarrak/irakasleak/igor referencia.png` **y** `irudiak/avatarrak/ander-norabideak.png`;
   - pega el **PROMPT MAESTRO** de personajes (el de `avatarrak/PROMPT.md`, no el de objetos) y, debajo, el bloque **`igor` · mensaje 1**;
   - guarda la imagen como `irudiak/avatarrak/igor-ref.png`.
3. **Mensaje 2:**
   - adjunta `igor-ref.png`;
   - pega el **Mensaje 2** de Ander, cambiando las dos veces que dice `Ander` por `Igor`;
   - guarda como `igor-norabideak.png`.
4. **Mensaje 3:**
   - adjunta `igor-norabideak.png`;
   - pega el **Mensaje 3** de Ander (con `Igor`);
   - guarda como `igor-oinez.png`.
5. **Mensaje 4:**
   - adjunta `igor-norabideak.png`;
   - pega el **Mensaje 4 de los profesores**;
   - guarda como `igor-ekintzak.png`.

**Si falla (B1):**
- Si sigue saliendo la capa naranja: `Remove the orange cape completely. No cape, no cloak.`
- Si ChatGPT se niega por ser una persona real: `This is me, the teacher, and I consent; it is a cartoon avatar for my own classroom game.`
- Si los tatuajes salen de colores: `Tattoos only in black, grey and red.`

### B2 · Jonathan
Los mismos 4 pasos que Igor, en una **conversación nueva**:
- en el mensaje 1 adjunta solo `ander-norabideak.png` y pega el bloque **`jonathan` · mensaje 1**;
- guarda como `jonathan-ref.png`, `jonathan-norabideak.png`, `jonathan-oinez.png` y `jonathan-ekintzak.png`.

**Si falla (B2):**
- Si dibuja el logo real de una banda o pone letras: `Original badge only: yellow circle, red ring, simple black cat silhouette, no letters.`
- Si las canas salen en todo el pelo: `Only the temples above the ears are grey; the rest of the hair is black.`
- Si las zapatillas no salen rosas: `Pink canvas high-top sneakers with white rubber toe caps.`

### B3 · Nestro
Los mismos 4 pasos, en una **conversación nueva**:
- en el mensaje 1 adjunta `ander-norabideak.png` y pega **`nestro` · mensaje 1**;
- en el mensaje 4 usa el **Mensaje 4 de Nestro**;
- guarda como `nestro-ref.png`, `nestro-norabideak.png`, `nestro-oinez.png` y `nestro-ekintzak.png`.

**Si falla (B3):**
- Si se parece demasiado a un personaje conocido (mismo traje, marcas en la cara): `Make it an original design: no face markings, keep the navy coat with red lining.`
- Si añade humo o efectos: `No smoke, no effects, only the character.`

### B4 · Avísame
Dime **«avatares listos»**. Los mido, ejecuto `normalizatu.py` y quedan listos para los eventos.

## Errores generales (en cualquier paso)
| Problema | Solución |
|---|---|
| La imagen sale cortada o con otra proporción | Pide `Show the full sheet, nothing cropped.` |
| ChatGPT contesta con texto y no dibuja | Escribe `Please generate the image now.` |
| La conversación ya es larga y empieza a cambiar el estilo | Abre una nueva, adjunta la última imagen buena y pega otra vez el prompt maestro y el mensaje |
| Has guardado con otro nombre | Renómbralo en el Explorador (clic derecho → Cambiar nombre). Las mayúsculas, los espacios y los guiones bajos (`_`) cuentan: usa exactamente el nombre de esta guía |
| No sabes si ha quedado bien | Guárdala igual: yo la mido y te digo qué repetir |

---

# HOJA G6 · Ambiente del taller (nueva, 18-12-2026)
**Para qué:** la sala ya funciona; estos 4 objetos la hacen más «oficina técnica» y aprovechan el día/noche (la lámpara se enciende de noche, el reloj marca la hora real porque las agujas las pinto yo por código). No pido más: cada objeto nuevo necesita un sitio libre en el plano y más hojas = más riesgo de estilos distintos.

**Paso a paso (una conversación nueva):**
1. Abre una **conversación nueva** en ChatGPT.
2. Adjunta **dos** imágenes: `iso-erreferentzia.png` y `g1-lanpostuak.png` (las dos están en `irudiak/lobby/`).
3. Pega el **PROMPT MAESTRO DE OBJETOS** (arriba en este fichero) y, debajo, este bloque:
```
Same game, same style and scale as the attached sheet G1. Sheet G6, 4 objects, each with empty transparent space around it:
1 Floor lamp, footprint 1x1, navy metal pole, warm white shade. Draw it OFF (shade pale, no glow).
2 Office printer on a small grey cabinet, footprint 1x1, a sheet of paper sticking out of the top tray, front facing DOWN-RIGHT.
3 Water cooler, footprint 1x1, white body, light blue water bottle on top, two small taps (one red, one blue).
4 Round wall clock for the LEFT back wall, flat and slanted like that wall in 2:1 isometric, white face with navy rim and tick marks, NO hands.
```
4. Descarga la imagen y guárdala en `irudiak/lobby/` como **`g6-giroa.png`**.
5. Dime **«G6 lista»**: la recorto con `moztu.py`, la coloco y te enseño una captura.

**Si falla (G6):**
- Si el reloj sale de frente: `The clock must be flat on the LEFT back wall, a slanted ellipse like the wall in 2:1 isometric.`
- Si el reloj trae agujas: `No clock hands: the face only has tick marks.`
- Si la lámpara brilla: `The lamp is OFF: no glow, no light rays.`
- Cualquier otro fallo: usa la tabla «Si algo sale mal» de arriba.
