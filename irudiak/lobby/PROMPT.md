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
