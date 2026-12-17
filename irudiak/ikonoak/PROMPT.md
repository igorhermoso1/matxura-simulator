# Prompt maestro: iconos pixel art de la web (para ChatGPT u otra IA de imágenes)

Hoy la web usa emojis. Esta lista son los **52 iconos que más se ven**, en 3 hojas. El resto de emojis (avisos ✅ ❌ ⚠️, flechas, etc.) se quedan: son pequeños, se leen bien y no merece la pena dibujarlos.

Cuando estén las imágenes, se cargan como las piezas de PC muntaia: si falta un fichero, la web sigue mostrando el emoji (no da error).

Formato de cada hoja: PNG con fondo transparente, celdas de 256×256 px. Se mostrarán a 20–40 px con `image-rendering: pixelated`.

## Hoja A · Interfaz (4×4) → `ui-hoja.png`

| # | Fichero | Hoy | Dónde |
|---|---|---|---|
| 1 | `entregak.png` | 📤 | Pestaña «Entregak» (profesor) |
| 2 | `matxurak.png` | 📋 | Pestaña «Matxurak» (profesor) |
| 3 | `bidali.png` | 📨 | Pestaña «Matxura bidali» |
| 4 | `tresnak.png` | 🧰 | Pestaña «Tresnak» |
| 5 | `mahaia.png` | 🗂️ | Pestaña «Gure matxurak» (mesa de ayuda) |
| 6 | `atxiki.png` | 📎 | Botón «Atxiki entregara» |
| 7 | `gorde.png` | 💾 | Guardar |
| 8 | `ezabatu.png` | 🗑️ | Borrar / quitar |
| 9 | `inportatu.png` | 📥 | Importar catálogo / plano |
| 10 | `inprimatu.png` | 🖨️ | Imprimir / PDF |
| 11 | `egutegia.png` | 📅 | Calendario |
| 12 | `sailkapena.png` | 🏆 | Ranking |
| 13 | `kideak.png` | 👥 | Miembros del grupo |
| 14 | `enpresa.png` | 🏢 | Empresa |
| 15 | `faktura.png` | 🧾 | Factura |
| 16 | `denbora.png` | ⏱️ | Cuenta atrás / plazo |

## Hoja B · Simulador de red y plano (5×4) → `sarea-hoja.png`

| # | Fichero | Hoy | # | Fichero | Hoy |
|---|---|---|---|---|---|
| 1 | `pc.png` | 🖥️ | 11 | `nas.png` | 💾 |
| 2 | `laptop.png` | 💻 | 12 | `switch.png` | 🔀 |
| 3 | `server.png` | 🗄️ | 13 | `hub.png` | 🔘 |
| 4 | `printer.png` | 🖨️ | 14 | `patchpanel.png` | 🔲 |
| 5 | `smartphone.png` | 📱 | 15 | `router.png` | 🛜 |
| 6 | `tablet.png` | 📱 | 16 | `firewall.png` | 🛡️ |
| 7 | `tv.png` | 📺 | 17 | `ap.png` | 📡 |
| 8 | `camera.png` | 📷 | 18 | `ap_unifi.png` | 📶 |
| 9 | `iptv.png` | ☎️ | 19 | `cloud.png` | ☁️ |
| 10 | `iot.png` | 🔆 | 20 | `atea.png` | 🚪 (puerta del plano) |

## Hoja C · Categorías, calidad y niveles (4×4) → `maila-hoja.png`

| # | Fichero | Hoy | Qué es |
|---|---|---|---|
| 1 | `k-hardware.png` | 🔧 | Categoría Hardware |
| 2 | `k-so.png` | 💿 | Instalación de SO |
| 3 | `k-ad.png` | 🧑‍💼 | Active Directory |
| 4 | `k-bitlocker.png` | 🔐 | BitLocker / cifrado |
| 5 | `k-malware.png` | 🦠 | Malware |
| 6 | `k-sareak.png` | 🌐 | Redes |
| 7 | `k-diagrama.png` | 🗺️ | Diagrama lógico |
| 8 | `blokeatuta.png` | 🔒 | Matxura bloqueada (escape room) |
| 9 | `k1.png` | 😞 | Calidad 1 (descontento) |
| 10 | `k2.png` | 😐 | Calidad 2 |
| 11 | `k3.png` | 🙂 | Calidad 3 |
| 12 | `k4.png` | 🤩 | Calidad 4 (muy agradecido) |
| 13 | `m-hasiberria.png` | 🌱 | Nivel Hasiberria |
| 14 | `m-teknikaria.png` | 🔧 | Nivel Teknikaria |
| 15 | `m-aditua.png` | 🥇 | Nivel Aditua |
| 16 | `m-maisua.png` | 🏆 | Nivel Maisua |

---

## Prompt (copiar entero; una hoja por mensaje)

```
You are drawing a cohesive pixel-art ICON SET for an educational web app ("Matxura Simulator") used by vocational IT students at a Basque school (Harrobia Ikastola). The app's mascot is a small glossy RED CUBE; the icons must feel like they belong to the same world as that cube.

OUTPUT
- One single sprite sheet, transparent background, a grid of equal square cells of exactly 256×256 px, nothing outside the cells.
- No text, no letters, no numbers, no labels, no watermark, no real brand logos.

ART STYLE (same for every icon and every sheet)
- Clean 32×32 pixel art upscaled ×8: hard square pixels, no anti-aliasing, no blur, no gradients, no noise dithering.
- Flat front view or a light 3/4 view, same light direction (top-left) in all icons. Object centered, about 75% of the cell.
- 1-pixel dark outline (#0F1E3D) around every object.
- Strict palette: navy #003082, dark navy #00225E, sky blue #98D8E8, light sky #E3F4F9, red #E8183A, dark red #B3102B, white #FFFFFF, greys #2B2F3A #4A5263 #8A9AB3 #C9D6E8. Use 1 highlight + 1 shadow tone per colour, nothing else.
- Mostly navy and sky blue; ONE small red accent per icon (an LED, a dot, a tag, a button) so the whole set reads as one family with the red cube mascot.
- Chunky, readable at 24×24 px on screen: exaggerate the key shape, drop tiny details.
- Flat, friendly, "retro school computer lab" mood. Not cute-kawaii, not realistic.

SHEET TO DRAW NOW: [PEGA AQUÍ UNO DE LOS TRES BLOQUES DE ABAJO]
```

### Bloque hoja A (4 columnas × 4 filas, 1024×1024 px), de izquierda a derecha y de arriba abajo
```
4 columns × 4 rows, 1024×1024 px. Left to right, top to bottom:
1 outbox tray with a sheet going up (delivered work) · 2 clipboard with a checklist · 3 envelope with a small red wax dot, flying · 4 toolbox with a wrench sticking out
5 desk filing tray with stacked tickets and a red priority tag · 6 paperclip · 7 floppy disk · 8 trash bin
9 inbox tray with a down arrow · 10 printer with a page coming out · 11 small wall calendar page with one red day · 12 trophy cup
13 two people busts side by side · 14 small office building · 15 paper receipt with zig-zag bottom edge · 16 stopwatch with red top button
```

### Bloque hoja B (5 columnas × 4 filas, 1280×1024 px)
```
5 columns × 4 rows, 1280×1024 px. Network devices for a Packet-Tracer-like simulator. Left to right, top to bottom:
1 desktop PC monitor + tower · 2 open laptop · 3 rack server (2U) with LEDs · 4 office printer · 5 smartphone
6 tablet (wider than the phone) · 7 flat smart TV · 8 dome IP security camera · 9 desk IP phone with handset · 10 smart IoT bulb
11 NAS box with 2 drive bays · 12 network switch, many ports, front view · 13 old hub (smaller, rounder than the switch) · 14 patch panel, one row of ports · 15 router with 2 antennas
16 firewall: a brick wall shield · 17 ceiling Wi-Fi access point (disc) with signal arcs · 18 flat round enterprise access point with a sky-blue ring light · 19 cloud (internet) · 20 office door, top view hint, slightly open
```

### Bloque hoja C (4 columnas × 4 filas, 1024×1024 px)
```
4 columns × 4 rows, 1024×1024 px. Left to right, top to bottom:
1 wrench and screwdriver crossed · 2 installation disc with a small window logo shape (generic squares, no real logo) · 3 org chart tree of 3 user heads (directory) · 4 hard drive with a padlock
5 green-free virus bug drawn in red and navy · 6 globe with network lines · 7 small diagram of 3 boxes joined by lines · 8 closed padlock
9 sad face (round, sky blue) · 10 neutral face · 11 smiling face · 12 star-eyed delighted face — the 4 faces identical in size and shape, only the expression changes
13 small sprout in a pot · 14 single wrench with a gear · 15 gold-coloured medal drawn ONLY with the palette (sky/white/red ribbon) · 16 big trophy with the red cube on top
```

### Si la IA solo devuelve una imagen por petición
Pide en la misma conversación: *«Draw ONLY icon number N of the sheet, alone, in a 512×512 transparent PNG, same style»*. Repítelo por cada icono, para que mantenga el estilo.

### Cortar cada hoja (PowerShell, en esta carpeta)
Guarda las hojas como `ui-hoja.png`, `sarea-hoja.png` y `maila-hoja.png` y ejecuta:

```powershell
python -c "from PIL import Image; H={'ui-hoja.png':(4,4,'entregak matxurak bidali tresnak mahaia atxiki gorde ezabatu inportatu inprimatu egutegia sailkapena kideak enpresa faktura denbora'),'sarea-hoja.png':(5,4,'pc laptop server printer smartphone tablet tv camera iptv iot nas switch hub patchpanel router firewall ap ap_unifi cloud atea'),'maila-hoja.png':(4,4,'k-hardware k-so k-ad k-bitlocker k-malware k-sareak k-diagrama blokeatuta k1 k2 k3 k4 m-hasiberria m-teknikaria m-aditua m-maisua')}; [[(lambda h,w,ht: h.crop(((i%c)*w,(i//c)*ht,(i%c+1)*w,(i//c+1)*ht)).resize((128,128),Image.NEAREST).save(n+'.png'))(Image.open(f),Image.open(f).width//c,Image.open(f).height//r) for i,n in enumerate(ns.split())] for f,(c,r,ns) in H.items()]"
```

✅ Generados y conectados en la web el 17-12-2026.

---

# Segunda tanda (17-12-2026): iconos que faltan + iconos animados

Los 52 de arriba **ya están conectados** en la web (pestañas, botones, categorías, caritas, niveles, simulador de red y plano). Lo que sigue son los emojis que aún quedan y los iconos que ganan con una pequeña animación (como el cubo rojo, que ya es un sprite de 6 fotogramas).

## Hoja D · Iconos estáticos que faltan (5×5) → `d-hoja.png`

| # | Fichero | Hoy | Dónde |
|---|---|---|---|
| 1 | `kidea.png` | 👤 | Miembro sin foto, responsable de una matxura |
| 2 | `argazkia.png` | 📷 | «Argazkia aukeratu / Aldatu» (foto de un miembro) |
| 3 | `logoa.png` | 🖼️ | «Logoa aukeratu» y exportar PNG del simulador |
| 4 | `gehitu.png` | ➕ | «Matxura berria», «Gehitu kidea» |
| 5 | `deskargatu.png` | ⬇️ | Notas CSV, JSON del simulador |
| 6 | `aukerak.png` | ⚙️ | «Aukerak» de la ficha de matxura |
| 7 | `historia.png` | 📜 | «Historia» de la matxura |
| 8 | `katea.png` | 🔗 | Escape room (matxura anterior) |
| 9 | `gida.png` | ❔ | Botón «Gida» del menú |
| 10 | `berria.png` | 🆕 | Matxura nueva de un cliente |
| 11 | `l-larria.png` | 🔴 | Prioridad urgente |
| 12 | `l-altua.png` | 🟠 | Prioridad alta |
| 13 | `l-normala.png` | 🔵 | Prioridad normal |
| 14 | `l-baxua.png` | ⚪ | Prioridad baja |
| 15 | `domina-2.png` | 🥈 | 2.º en el ranking |
| 16 | `domina-3.png` | 🥉 | 3.º en el ranking |
| 17 | `gela.png` | ▭ | Plano: aula/sala |
| 18 | `horma.png` | 🧱 | Plano: pared |
| 19 | `mahaia-obj.png` | 🪑 | Plano: mesa |
| 20 | `rack.png` | 🗄️ | Plano: rack |
| 21 | `logikoa.png` | 🧠 | Simulador: vista lógica |
| 22 | `fisikoa.png` | 🏗️ | Simulador: vista física (plano) |
| 23 | `hautatu.png` | ✋ | Simulador: modo seleccionar/mover |
| 24 | `kableatu.png` | 🔌 | Simulador: modo cablear |
| 25 | `egiaztatu.png` | 🔎 | «Egiaztatu sarea» |

### Bloque hoja D (pegar después del prompt maestro)
```
5 columns × 5 rows, 1280×1280 px. Left to right, top to bottom:
1 neutral user bust (no face details, navy shirt) · 2 photo camera · 3 framed picture (mountain + sun) · 4 big plus sign on a rounded square · 5 down arrow into a tray
6 cog wheel · 7 rolled parchment scroll · 8 two chain links · 9 question mark in a speech bubble · 10 small starburst badge (no letters)
11 red flag, waving · 12 orange flag · 13 sky-blue flag · 14 white/light-grey flag · 15 silver medal (greys + sky ribbon)
16 bronze medal (use dark red + grey shades, red ribbon) · 17 room outline seen from above (rectangle with a door gap) · 18 brick wall segment · 19 office desk with a chair · 20 server rack cabinet, front view
21 brain made of circuit lines · 22 floor plan sheet with a ruler · 23 open hand (pointer/select) · 24 network cable plug (RJ45) · 25 magnifying glass over a small network of 3 dots
```

## Hoja E · Iconos animados (mini spritesheets) → `e-anim-hoja.png`

Cada icono animado es **una fila de 6 fotogramas** (como el cubo `asistente-sprite.webp`). La web los reproduce con CSS `steps(6)`, en bucle o una sola vez.

| Fila | Fichero | Hoy | Animación | Dónde se usará |
|---|---|---|---|---|
| 1 | `anim-agurra.png` | 👋 | Mano que saluda (ida y vuelta) | Saludo «Kaixo, …!» del grupo (una vez al entrar) |
| 2 | `anim-denbora.png` | ⏱️ | La aguja gira y el botón rojo late | Cuenta atrás cuando queda menos de 1 día |
| 3 | `anim-bidali.png` | 📨 | El sobre sale volando con estela | Al enviar una matxura / entregar |
| 4 | `anim-gorde.png` | 💾 | El disquete baja y aparece un ✓ | Al guardar (una vez) |
| 5 | `anim-desblokeatu.png` | 🔓 | El candado se abre | Escape room: siguiente matxura desbloqueada |
| 6 | `anim-garaikurra.png` | 🏆 | Destello que recorre la copa + chispas | 1.º del ranking, nivel Maisua |
| 7 | `anim-ping.png` | 📡 | Un paquete (cuadradito rojo) viaja entre dos PCs | Ping correcto en el simulador |
| 8 | `anim-ondo.png` | ✅ | Marca de verificación que aparece con rebote | Comprobación de red correcta, entrega OK |

### Bloque hoja E (pegar después del prompt maestro)
```
ANIMATION SPRITE SHEET. 6 columns × 8 rows, 1536×2048 px, cells exactly 256×256, transparent background.
Each ROW is one short looping animation of the same object in 6 frames, left to right; the object stays in the same place and size
in every frame (only the moving part changes), so the frames can be played with CSS steps(6). First and last frame must connect smoothly.
Same pixel-art style, palette, outline and red accent as the static icons.
Row 1: a raised open hand waving: tilts left, centre, right, centre, left, centre (small motion lines on the outer frames).
Row 2: a stopwatch: the hand goes round in 6 steps; on frames 1 and 4 the red top button is pressed down slightly.
Row 3: an envelope with a red seal flying to the right: frames move it a little and add 1–3 speed lines behind, frame 6 = frame 1.
Row 4: a floppy disk: frames 1–3 it dips down a few pixels, frames 4–6 a small red check mark pops above it and fades.
Row 5: a padlock: closed (frames 1–2), shackle rises (3–4), open with tiny sparkles (5–6).
Row 6: a trophy with the red cube on top: a white diagonal shine sweeps across the cup from left to right; tiny sparkles on frame 6.
Row 7: two small PCs at the left and right edges joined by a navy cable; a red square packet travels along the cable from left to right.
Row 8: a sky-blue rounded square; a white check mark draws itself (frames 1–4), then the square bounces once (frames 5–6).
```

### Cortar la hoja E en 8 tiras (PowerShell, en esta carpeta)
Cada fila se guarda como **una tira de 6 fotogramas** (no se separan los fotogramas):
```powershell
python -c "from PIL import Image; h=Image.open('e-anim-hoja.png'); n='agurra denbora bidali gorde desblokeatu garaikurra ping ondo'.split(); r=h.height//8; [h.crop((0,i*r,h.width,(i+1)*r)).resize((6*128,128),Image.NEAREST).save(f'anim-{k}.png') for i,k in enumerate(n)]"
```
Y la hoja D como las anteriores:
```powershell
python -c "from PIL import Image; h=Image.open('d-hoja.png'); n='kidea argazkia logoa gehitu deskargatu aukerak historia katea gida berria l-larria l-altua l-normala l-baxua domina-2 domina-3 gela horma mahaia-obj rack logikoa fisikoa hautatu kableatu egiaztatu'.split(); w,ht=h.width//5,h.height//5; [h.crop(((i%5)*w,(i//5)*ht,(i%5+1)*w,(i//5+1)*ht)).resize((128,128),Image.NEAREST).save(k+'.png') for i,k in enumerate(n)]"
```
Cuando estén, dime «iconos D y E listos» y los conecto.

### Ojo al recortar
Esta vez algunos iconos traían una raya del icono vecino porque la hoja no medía justo 4×256 (medía 1254 px). Pide a la IA el tamaño exacto, o avísame y limpio los bordes como hice con `iot`, `iptv`, `patchpanel`, `router`, `switch`, `tablet` y `tv`.

---

# Tercera tanda (17-12-2026, tarde): los últimos emojis → hoja F
Las hojas D y E ya están conectadas. La web cambia sola cada emoji por su icono (mapa `EMOJI_IK` en `app.js`). Estos 17 aún no tienen dibujo y **siguen saliendo como emoji hasta que exista el PNG**: en cuanto guardes el fichero en esta carpeta y publiques, aparece sin tocar código.

## Hoja F · Avisos, escenarios y averías (5×4, 17 iconos, las 3 últimas celdas vacías) → `f-hoja.png`
| # | Fichero | Sustituye a | Dónde sale |
|---|---|---|---|
| 1 | `okerra.png` | ❌ | Nota suspendida, ping fallido |
| 2 | `abisua.png` | ⚠️ | Avisos (sin grupos, onargarria) |
| 3 | `giltza.png` | 🔑 | Cambiar contraseña |
| 4 | `editatu.png` | ✏️ | «Jarraitu eta entregatu» |
| 5 | `hurrengoa.png` | 👉 | «Hasi: ireki…» |
| 6 | `berriz.png` | 🔁 | Práctica: «Berriro» |
| 7 | `ebaluatu.png` | ⚖️ | PC muntaia: «Ebaluatu» |
| 8 | `etxea.png` | 🏠 | Escenario «Etxeko sarea» |
| 9 | `liburutegia.png` | 📚 | Escenario «Liburutegia» |
| 10 | `fabrika.png` | 🏭 | Escenario «Enpresa» |
| 11 | `estatistika.png` | 📊 | Resumen del ping |
| 12 | `zalantza.png` | 🤔 | Cubo de ayuda: «Ez dut ulertu» |
| 13 | `behera.png` | 👇 | Cubo de ayuda: «Ireki dizut gida» |
| 14 | `tenperatura.png` | 🌡 | Práctica: sobrecalentamiento |
| 15 | `motela.png` | 🐢🐌 | Práctica: equipo lento |
| 16 | `begizta.png` | 🌀 | Práctica: reinicios en bucle |
| 17 | `posta.png` | 📧 | Práctica: correo |

### Bloque hoja F (pegar después del prompt maestro)
```
5 columns × 4 rows, 1280×1024 px, exactly 256×256 px per cell. Left to right, top to bottom. Cells 18, 19 and 20 stay fully transparent.
1 red X mark on a rounded square · 2 yellow-orange warning triangle with "!" (only shape, no letters other than "!") · 3 golden key · 4 pencil, diagonal · 5 hand pointing right
6 two circular arrows (retry) · 7 balance scale · 8 small house with a red roof · 9 three books on a shelf · 10 factory with a chimney
11 bar chart with 3 bars · 12 thinking face (yellow, hand on chin) · 13 hand pointing down · 14 thermometer with red liquid · 15 snail with a grey shell
16 blue swirl spiral · 17 envelope with an @ mark · 18 empty · 19 empty · 20 empty
```

### Cortar la hoja F (PowerShell, en esta carpeta)
```powershell
python -c "from PIL import Image; h=Image.open('f-hoja.png'); n='okerra abisua giltza editatu hurrengoa berriz ebaluatu etxea liburutegia fabrika estatistika zalantza behera tenperatura motela begizta posta'.split(); w,ht=h.width//5,h.height//4; [h.crop(((i%5)*w,(i//5)*ht,(i%5+1)*w,(i//5+1)*ht)).resize((128,128),Image.NEAREST).save(k+'.png') for i,k in enumerate(n)]"
```
Que quedan como texto a propósito: flechas (→ ←), cruz de cerrar (✕), ✓ ✗ y ➤ del cubo. Son tipografía, no emoji, y a ese tamaño se leen mejor.
