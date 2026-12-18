# Prueba de avatares pixel art con ChatGPT (lobby estilo Habbo)

**Objetivo de la prueba:** ver si ChatGPT mantiene **el mismo personaje** al dibujarlo mirando en varias direcciones. Probamos con dos alumnos inventados:

| Personaje | Cómo es |
|---|---|
| **Ander** | Rubio y delgado: pelo rubio corto despeinado, alto y flaco, sudadera roja Harrobia, vaqueros azul marino, zapatillas blancas |
| **Jon** | Moreno y corpulento: pelo castaño oscuro corto, más bajo y ancho (complexión robusta, barriga redondeada), camiseta azul cielo, pantalón gris oscuro, zapatillas negras |

## Por qué se pide así (los trucos de coherencia)
1. **Todas las direcciones en UNA sola imagen.** Si se piden en mensajes separados, la IA «reinventa» el personaje cada vez. En una hoja todas salen de la misma generación.
2. **Primero una ficha de referencia y luego se adjunta.** Mensaje 1 crea el personaje de frente; en el mensaje 2 se le dice «usa ESTA imagen como referencia exacta».
3. **Medidas en píxeles y colores en hexadecimal.** Cuanto menos tenga que imaginar, menos cambia.
4. **Solo 2 direcciones dibujadas + espejo.** Habbo también lo hace: mirando abajo-derecha y arriba-derecha; las otras dos son las mismas imágenes volteadas (lo hago yo con un comando). Menos dibujos = menos errores.
5. **Un personaje por conversación**, y el segundo se hace adjuntando la hoja final del primero para que copie escala, contorno y estilo.

---

## PROMPT MAESTRO (pegar al principio de cada conversación nueva)
```
You are a professional pixel artist making sprites for a cozy isometric game in the style of classic hotel/room social games (chibi characters, 2:1 isometric). Follow these rules EXACTLY in every image of this conversation:

STYLE
- True pixel art: hard pixels, no anti-aliasing, no blur, no gradients, no dithering noise, no painterly shading.
- 1-pixel dark outline in #14213D around the whole character.
- Light comes from the top-left. Each colour has exactly ONE shadow tone (cel shading, 2 tones per material).
- Chibi proportions: the head is about 1/3 of the total height. Simple face: 2 dark eye dots (#14213D), small mouth, no nose detail.
- Sprite size: each character fits a 64 × 96 px cell (character about 30–40 px wide, 70–80 px tall depending on build), feet touching the bottom centre of the cell, then the whole sheet upscaled ×4 with NEAREST-NEIGHBOUR so every pixel is a crisp 4×4 block.
- Fully transparent background (real transparency, NOT a checkerboard pattern, NOT white). No shadows on the floor, no ground, no text, no labels, no frame.
- Isometric camera: we look down at about 30°. "Front" views face towards the viewer and to the right (down-right). "Back" views face away and to the right (up-right).

CONSISTENCY (most important)
- The character must be IDENTICAL in every view and every frame: same height in pixels, same head size, same hairstyle, same clothes, same colours (use only the hex codes given), same outline.
- Never add or remove accessories between views.
- Keep every pose centred in its cell, aligned on the same baseline.
```

---

## Personaje 1 · Ander (rubio y delgado)

### Mensaje 1 · Ficha de referencia
```
Character "Ander", a teenage IT student. Tall and thin build, long legs, narrow shoulders.
- Hair: short messy blond, colours #F2C94C (light) and #C9962E (shadow).
- Skin: #F2C29B, shadow #D9A07A.
- Hoodie: red #E8183A, shadow #B0102A, with a small white chest logo (a tiny 3×3 white square, no letters).
- Jeans: navy #003082, shadow #00205A.
- Sneakers: white #FFFFFF, shadow #C8CDD6.
Draw ONE image: Ander standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```
Guarda la imagen como **`ander-ref.png`**.

### Mensaje 2 · Hoja de direcciones (adjuntar `ander-ref.png`)
```
Use the attached image as the EXACT reference for Ander (same pixels, same proportions, same colours).
Make a sprite sheet: 2 columns × 1 row of 64×96 px cells, upscaled ×4 (final 512×384 px).
Cell 1: idle, facing down-right (front 3/4) — copy the reference.
Cell 2: idle, facing up-right (back 3/4): we see the back of the hair and hoodie, no face.
Transparent background, no text.
```
Guarda como **`ander-norabideak.png`**.

### Mensaje 3 · Caminar (adjuntar `ander-norabideak.png`)
```
Same Ander, exact same design and scale as the attached sheet.
Make a walking animation sheet: 4 columns × 2 rows of 64×96 px cells, upscaled ×4 (final 1024×768 px).
Row 1: walk cycle facing down-right, frames: contact, passing, contact (other leg), passing.
Row 2: walk cycle facing up-right, same 4 frames.
Arms swing opposite to legs. The head bobs at most 1 pixel. Transparent background, no text.
```
Guarda como **`ander-oinez.png`**.

### Mensaje 4 · Acciones (adjuntar `ander-norabideak.png`)
```
Same Ander, exact same design and scale.
Sheet of 4 columns × 1 row of 64×96 px cells, upscaled ×4 (final 1024×384 px), all facing down-right:
1 sitting on an invisible chair, typing on an invisible keyboard (hands forward) ·
2 eating a small chocolate bar ·
3 sitting holding a game controller with both hands ·
4 standing with arms slightly raised and eyes closed, a glowing aura of small sky-blue #98D8E8 pixel sparkles around the body.
Transparent background, no furniture, no text.
```
Guarda como **`ander-ekintzak.png`**.

---

## Personaje 2 · Jon (moreno y corpulento)
**Conversación nueva.** Pega el prompt maestro y **adjunta `ander-norabideak.png`** en el primer mensaje para que copie el estilo y la escala.

### Mensaje 1 · Ficha de referencia (adjuntar `ander-norabideak.png`)
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Jon", a teenage IT student. Shorter and stocky: wide shoulders, round belly, thicker arms and legs, about 6 px shorter than Ander, same head size.
- Hair: short dark brown, slightly wavy, colours #3B2416 (base) and #5A3A24 (highlight).
- Skin: #D9A07A, shadow #B87D58.
- T-shirt: sky blue #98D8E8, shadow #6FB5C8.
- Trousers: dark grey #4A4F5A, shadow #33373F.
- Sneakers: black #22252B, shadow #3A3E46.
Draw ONE image: Jon standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```
Guarda como **`jon-ref.png`**. Después repite los **mensajes 2, 3 y 4** de Ander cambiando «Ander» por «Jon» y adjuntando las imágenes de Jon. Guarda como **`jon-norabideak.png`**, **`jon-oinez.png`**, **`jon-ekintzak.png`**.

---

## Si algo sale mal (respuestas rápidas para corregir)
- Fondo de cuadros o blanco: `The background must be real transparency (alpha 0), not a checkerboard and not white. Regenerate.`
- Píxeles borrosos: `Use hard pixels only, no anti-aliasing, upscale with nearest-neighbour.`
- Cambió el personaje: `This is not the same character as the reference (hair / clothes / height changed). Copy the reference exactly and only change the pose.`
- Tamaño distinto entre celdas: `All cells must use the same scale; the character's height must be identical in every cell.`

## Cuando termines
Guarda los PNG en esta carpeta (`irudiak/avatarrak/`) y dime **«avatares listos»**. Yo:
1. Monto una hoja de contacto y **mido**: altura en píxeles en cada celda, colores reales frente a los hex pedidos, si el fondo es transparente y si el contorno es igual.
2. Genero las direcciones que faltan por espejo (abajo-izquierda y arriba-izquierda).
3. Te doy una nota de coherencia por personaje y la decisión: ¿vale ChatGPT para los avatares o pasamos a PixelLab / sprites por código?

---

# Resultado de la prueba (17-12-2026): ✅ ChatGPT sirve para los avatares
Medido con `neurtu.py` (originales) y `normalizatu.py` (hoja de juego). Detalle en `ikerketak.md`.

| Criterio | Ander | Jon |
|---|---|---|
| Mismo personaje en todas las vistas y fotogramas | ✅ | ✅ |
| Colores frente a los hex pedidos (distancia, 0 = idéntico) | ✅ 0–10 | ✅ 0–4 |
| Altura dentro de cada hoja | ✅ ±0,9 % | ✅ ±1,3 % |
| Pies en la misma línea | ✅ | ✅ |
| Fondo transparente | ⚠️ el personaje venía **semitransparente** (alfa ≈ 240) → corregido | ✅ |
| Rejilla de píxel real | ⚠️ «parece» pixel art pero no está en rejilla exacta → se reduce y se limita a 28 colores | ⚠️ igual |
| Tamaño de imagen pedido | ❌ ChatGPT ignora los px pedidos (no importa: se normaliza) | ❌ igual |
| Tamaño de cabeza constante | ⚠️ en `ander-ekintzak` la cabeza sale **~15 % más grande** | ✅ |

## Hoja de juego (`jokoa/ander.png`, `jokoa/jon.png`)
Celdas de **64×112 px**, pies en y = 107, 4 columnas × 7 filas:
| Fila | Contenido |
|---|---|
| 0 | De pie: abajo-dcha, arriba-dcha, abajo-izda (espejo), arriba-izda (espejo) |
| 1–4 | Caminar 4 fotogramas: abajo-dcha, arriba-dcha, abajo-izda, arriba-izda |
| 5 | Acciones mirando abajo-dcha: teclear, snack, consola, aura |
| 6 | Las mismas acciones en espejo (abajo-izda) |

Ander mide 96 px de pie y Jon 86 px (≈10 % más bajo).

Para un alumno nuevo: repite los 4 mensajes con su descripción, guarda los PNG con su nombre y ejecuta en esta carpeta (añadiendo su nombre a `TARGET` en el script):
```powershell
python normalizatu.py . jokoa
```

## Corrección pendiente para Ander (opcional)
Pedir de nuevo `ander-ekintzak.png` adjuntando `ander-norabideak.png`, con esta frase añadida al mensaje 4:
```
IMPORTANT: the head must be exactly the same size as in the attached reference (same width in pixels). Do not make the head bigger in these poses.
```

---

# Catálogo de 10 avatares (17-12-2026)
Cada miembro de un grupo elige uno en «Taldekideak». Un avatar que ya tenga un miembro **no puede repetirse dentro del mismo grupo**, pero sí en otro grupo. Los nombres son **nombres en clave**: en el lobby cada avatar lleva el nombre del alumno.

| Clave (id) | Personaje | Altura en el juego |
|---|---|---|
| `ander` | Rubio y delgado, sudadera roja | 96 px ✅ hecho |
| `jon` | Moreno y corpulento, camiseta celeste | 86 px ✅ hecho |
| `seguradis` | Espadachín-mago de piel de piedra | 96 px |
| `sharko` | Hombre tiburón pardo, estilo urbano | 104 px |
| `aloren` | Chica gótica triste con gorro morado | 90 px |
| `arugun` | Montaraz del norte | 100 px |
| `toochy` | Adolescente otaku kawaii con gorro de gato | 88 px |
| `bahamonte` | Caballero rubio decimonónico con gran bigote | 96 px |
| `claudieta` | Mujer fantasma de pelo largo | 92 px |
| `basadez` | Tipo fibrado y tatuado con gafas de sol | 100 px |

**«Basado en», nunca copiado.** Los prompts describen un **arquetipo** con diseño, colores y detalles propios. No se nombra ninguna obra ni personaje original: si se nombran, ChatGPT puede negarse o copiar rasgos registrados. Si un resultado se parece demasiado al original (mismo traje, mismo emblema), pídele que lo cambie.

## Cómo hacer cada personaje nuevo (paso a paso)
1. **Conversación nueva** en ChatGPT por personaje.
2. Pega el **PROMPT MAESTRO** (arriba).
3. **Mensaje 1**: adjunta `ander-norabideak.png` (para copiar estilo y escala) y pega la ficha del personaje (abajo). Guarda como `<clave>-ref.png`.
4. **Mensajes 2, 3 y 4**: los mismos de Ander, cambiando `Ander` por el nombre del personaje y adjuntando sus propias imágenes. En el mensaje 4 añade siempre al final:
   ```
   IMPORTANT: the head must be exactly the same size as in the attached reference (same width in pixels). Do not make the head bigger in these poses.
   ```
   Guarda como `<clave>-norabideak.png`, `<clave>-oinez.png`, `<clave>-ekintzak.png` (clave en minúsculas, p. ej. `sharko-oinez.png`).
5. Cuando tengas los 4 PNG de uno o varios personajes, dime **«avatares listos»**: los mido, ejecuto `python normalizatu.py . jokoa` (procesa todos los que tengan sus 3 hojas) y aparecen en el selector.

## Fichas (mensaje 1 de cada personaje)

### `seguradis` · espadachín-mago de piel de piedra
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Seguradis", a young wandering swordsman-mage cursed with stone skin. Slim, serious, arms often crossed, cool and distant expression (half-closed eyes, small frown).
- Skin: pale slate blue #8FB3C9, shadow #6E92A8, with 3–4 small rough grey stone plates #7A8088 on one cheek and the forehead. Small pointed ears.
- Hair: wild spiky wire-like hair, silver-lilac #C2B4E6, shadow #9484C4, falling over one eye.
- Clothes: a wide hooded cream mantle #EFE4CC, shadow #CDBE9C, covering the shoulders and reaching the knees; dark navy #14213D tunic and trousers underneath; brown boots #6B4A2E.
- Detail: a round red #E8183A brooch with a small navy cord bow at the collar. A short sword hilt visible at the hip.
Draw ONE image: Seguradis standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `sharko` · hombre tiburón urbano
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Sharko", a friendly anthropomorphic shark-man with street style. Tall and bulky, about 8 px taller than Ander, wide chest, confident grin showing a row of small white triangular teeth.
- Skin: brownish grey shark skin #8C7B6B, shadow #6B5B4D; pale belly and jaw #EDE6DA. A dorsal fin on the back of the head/upper back, small gill lines on the neck, round dark eyes.
- Clothes: open sleeveless red hoodie vest #E8183A, shadow #B0102A; baggy dark grey cargo shorts #4A4F5A, shadow #33373F; chunky white high-top sneakers #FFFFFF, shadow #C8CDD6.
- Accessory: a navy #003082 cap worn backwards.
Draw ONE image: Sharko standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `aloren` · chica gótica triste
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Aloren", a teenage gothic girl, sad and languid: slightly slouched shoulders, tired half-closed eyes, small downturned mouth. Slim, about 4 px shorter than Ander.
- Skin: very pale #F3E3DA, shadow #D9C2B8.
- Hair: long straight black hair #1E1B24, highlight #3A3442, down to the waist.
- Hat: slouchy purple wool beanie #6B3FA0, shadow #4E2C78, with a visible knit rib.
- Clothes: long black dress #22202A, shadow #14131A, with a high collar; purple and black striped tights; black lace-up boots #2A2730.
Draw ONE image: Aloren standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `arugun` · montaraz del norte
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Arugun", a rugged northern ranger, calm and watchful. Lean and tall, about 4 px taller than Ander.
- Skin: #E0B48C, shadow #C08F68, short dark stubble.
- Hair: shoulder-length messy dark brown #3B2A1E, highlight #5A4230.
- Clothes: weathered hooded travelling cloak in moss green-grey #4F5B43, shadow #3A4431 (hood down), fastened with a simple bronze clasp #B08D57; brown leather jerkin #6B4A2E over a dark shirt; dark trousers #2E3138; tall worn brown boots #4A3322.
- Gear: a long sword in a plain scabbard at the hip, a small leather pouch on the belt.
Draw ONE image: Arugun standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `toochy` · otaku kawaii
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Toochy", a cheerful teenage otaku girl, super kawaii: big eyes with one white highlight pixel each, small open smile, rosy cheek pixels #F7A8C4. Small, about 8 px shorter than Ander.
- Skin: #F6D5BE, shadow #E0B49A.
- Hair: light brown #A8724A, shadow #7E5234, two short twin tails peeking under the hat.
- Hat: pink knitted beanie with two cat ears #F7A8C4, shadow #E07FA6.
- Clothes: oversized pastel lavender hoodie #C9B6F2, shadow #A08CD6, with a small white paw print on the chest; short navy pleated skirt #003082; white knee socks; pink sneakers #F7A8C4.
Draw ONE image: Toochy standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `bahamonte` · caballero decimonónico
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Bahamonte", a 19th-century gentleman, proud and dignified, chest out. Same height as Ander, slightly rounder.
- Skin: #F2C29B, shadow #D9A07A.
- Hair: neatly side-parted blond #E8C766, shadow #BF9A3A, with sideburns.
- Moustache: a HUGE blond handlebar moustache, curled at both tips, wider than the face.
- Clothes: long navy frock coat #003082, shadow #00205A, with gold buttons #E8C766; red waistcoat #E8183A; white shirt with a white cravat; grey striped trousers #8A8F99; polished black shoes #22252B.
- Accessory: a gold pocket-watch chain on the waistcoat.
Draw ONE image: Bahamonte standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `claudieta` · mujer fantasma
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Claudieta", a classic long-haired ghost woman, eerie but cute (chibi, not gory, suitable for a school game). Slim, about 4 px shorter than Ander, slightly hunched with arms hanging forward.
- Hair: very long straight black hair #121016, highlight #2C2833, covering the whole face except one visible eye dot, falling to the knees.
- Skin: pale grey-blue #C9D6DE, shadow #A3B4BF (hands and bare feet only).
- Clothes: long plain white dress #F4F6F8, shadow #C9D1DB, with a ragged hem.
- Effect: 2–3 tiny pale cyan #98D8E8 pixels floating near the hem (ghostly), no blur.
Draw ONE image: Claudieta standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `basadez` · fibrado y tatuado
```
The attached sheet shows "Ander", another character of the SAME game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Basadez", a very fit and muscular guy, cool attitude, big prominent square chin and a small confident smirk. About 4 px taller than Ander, V-shaped torso, defined arms.
- Skin: tanned #C98E63, shadow #A8704A, with navy #14213D line tattoos covering both arms and one side of the neck (simple tribal and star shapes, readable at pixel size).
- Hair: short dark buzz cut #2B211B.
- Eyes: black rectangular sunglasses #14213D with one white highlight pixel.
- Clothes: tight white tank top #FFFFFF, shadow #C8CDD6; black joggers #22252B with a red side stripe #E8183A; red sneakers #E8183A.
Draw ONE image: Basadez standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

---

# Personajes de evento: profesores y Nestro (18-12-2026)
No se eligen como avatar: **aparecen solos** en la sala de cada grupo como eventos aleatorios. Llevan el mismo estilo y los mismos 4 mensajes que los alumnos, pero su mensaje 4 cambia: en lugar de teclear, comer, consola y aura, necesitan **gestos para hablar** con un bocadillo de cómic.

| Clave | Quién | Altura | Hojas |
|---|---|---|---|
| `igor` | Profesor Igor | 98 px | `igor-ref`, `igor-norabideak`, `igor-oinez`, `igor-ekintzak` |
| `jonathan` | Profesor Jonathan | 108 px | `jonathan-ref`, `jonathan-norabideak`, `jonathan-oinez`, `jonathan-ekintzak` |
| `nestro` | Nestro (evento sin decidir) | 92 px | `nestro-ref`, `nestro-norabideak`, `nestro-oinez`, `nestro-ekintzak` |

La nube de teletransporte de Nestro **no se pide a ChatGPT**: se dibuja por código (humo índigo pixelado de 6 fotogramas), así encaja seguro con cualquier fondo.

**Mensaje 4 de los profesores** (sustituye al de los alumnos; adjunta `<clave>-norabideak.png`):
```
Same character, exact same design and scale as the attached sheet.
Sheet of 4 columns × 1 row of 64×96 px cells, upscaled ×4, all facing down-right, all STANDING:
1 talking and explaining with one open hand raised ·
2 pointing forward with the index finger ·
3 thumbs up with a big smile ·
4 waving goodbye with one hand.
IMPORTANT: the head must be exactly the same size as in the attached reference. Transparent background, no text, no speech bubble.
```

### `igor` · mensaje 1 (adjunta `irakasleak/igor referencia.png` **y** `ander-norabideak.png`)
```
The first attached image shows a real teacher, Igor, drawn in another style; the second shows "Ander", a character of OUR game. Redraw Igor in EXACTLY Ander's art style, outline, pixel size, head size and camera angle.
Keep Igor's look from the first image but REMOVE THE ORANGE CAPE completely.
- Strong and muscular adult man, broad chest, short stubble beard.
- Hair: very dark brown, almost black #2A1E17, highlight #4A3426, short on the sides with a high quiff (tupé) on top.
- Skin: #E8B48E, shadow #C98F6A.
- T-shirt: dark navy #1B2340, shadow #11172B.
- Cargo shorts: khaki #C8B48A, shadow #A08C64, with side pockets.
- One forearm fully tattooed and one lower leg fully tattooed, in Japanese tattoo style (koi, waves, flowers) using ONLY black #14213D, grey #8A8F99 and red #E8183A.
- Sneakers: navy #003082 with white soles.
Draw ONE image: Igor standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `jonathan` · mensaje 1 (adjunta `ander-norabideak.png`)
```
The attached sheet shows "Ander", a character of OUR game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Jonathan", an adult teacher. Tall (about 12 px taller than Ander) and big-built, broad shoulders, a square jaw and a calm friendly face.
- Hair: short black #1A1A1F, with grey temples #A7ABB3 (only the sides above the ears are grey).
- Skin: #EEC4A2, shadow #D19E7C.
- T-shirt: black #1E1E24, shadow #121216, with a round rock-band style badge on the chest: a yellow #F2C94C circle with a red #E8183A ring and a simple black cat silhouette inside (an original design, no letters).
- Jeans: blue #3C5A8A, shadow #2A4166.
- Shoes: pink #F7A8C4 canvas high-top sneakers with white #FFFFFF rubber toe caps and white soles.
Draw ONE image: Jonathan standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```

### `nestro` · mensaje 1 (adjunta `ander-norabideak.png`)
```
The attached sheet shows "Ander", a character of OUR game: copy his exact art style, outline, pixel size, head size and camera angle, but NOT his design.
New character "Nestro", a friendly acrobatic blue imp, mysterious but kind. Slim and agile, slightly crouched posture, about 4 px shorter than Ander.
- Skin: deep indigo blue #3A3F9E, shadow #2A2D78. Pointed ears, glowing yellow eyes #F2C94C, a wide toothy grin.
- Hair: short curly black #15131C.
- A long thin tail ending in a spade/arrow tip, same blue as the skin.
- Hands with three thick fingers, bare feet with two big toes.
- Clothes: dark navy long coat #1B2340 with a red #E8183A inner lining, black trousers.
Draw ONE image: Nestro standing, idle, facing down-right (front 3/4 view), in a 64×96 px cell, upscaled ×4. Transparent background.
```
**Mensaje 4 de Nestro:**
```
Same Nestro, exact same design and scale.
Sheet of 4 columns × 1 row of 64×96 px cells, upscaled ×4, all facing down-right:
1 crouching low on both feet and one hand, tail curled ·
2 talking with a mischievous grin and one hand raised ·
3 bowing theatrically ·
4 STANDING upright and waving.
IMPORTANT: same head size as the reference. Transparent background, no text, no smoke.
```
Mensajes 2 y 3 (direcciones y caminar): los mismos que los de Ander, cambiando el nombre.
