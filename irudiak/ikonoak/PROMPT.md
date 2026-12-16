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

Después dime «iconos listos» y los conecto en la web (hoy no están conectados: solo existe esta lista).
