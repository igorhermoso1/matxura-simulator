# Prompt para generar las imágenes pixel art de las piezas (PC muntaia)

La web busca 8 imágenes en esta carpeta. Si una no existe, no se muestra nada; no da error:

| Fichero | Pieza |
|---|---|
| `cpu.png` | Procesador |
| `mobo.png` | Placa base |
| `ram.png` | Memoria RAM |
| `storage.png` | SSD NVMe / disco |
| `gpu.png` | Tarjeta gráfica |
| `psu.png` | Fuente de alimentación |
| `cooler.png` | Disipador de CPU |
| `case.png` | Caja / torre |

Formato: PNG cuadrado (256×256 o 512×512) con fondo transparente. Se muestran a 32 px con `image-rendering: pixelated`, así que se ven nítidas.

---

## Prompt (copiar entero)

```
Create a cohesive set of 8 pixel-art icons of PC hardware components, for an educational web app used by vocational IT students (Basque school "Harrobia Ikastola"). One single sprite sheet: 4 columns × 2 rows, each cell exactly 256×256 px, transparent background, nothing outside the cells, no text, no labels, no watermark.

ART STYLE
- Clean 32×32 pixel-art upscaled ×8 (hard edges, no anti-aliasing, no blur, no gradients, no dithering noise).
- 3/4 isometric-ish front view, objects centered, about 80% of the cell, same perspective and light direction (top-left) in all 8.
- 1-pixel dark outline (#0F1E3D) around each object.
- Limited palette inspired by the school brand: navy #003082, dark navy #00225E, sky blue #98D8E8, light sky #E6F6FA, red #E8183A, dark red #B3102B, white #FFFFFF, plus neutral greys (#2B2F3A, #4A5263, #8A9AB3, #C9D6E8) and PCB green (#127A3A) only where needed. Small red accent on every icon (an LED, a sticker, a cable) so the set feels like one family.
- Friendly, readable at 32×32 px: chunky shapes, exaggerated key details, no tiny unreadable parts.

THE 8 ICONS (left→right, top row then bottom row)
1. CPU: square processor seen at an angle, metal heat spreader (light grey) with a tiny red logo dot, gold pins/contacts visible at the bottom edge.
2. MOTHERBOARD: green PCB, navy CPU socket square, 2 RAM slots, 1 long PCIe slot, small red heatsink on the VRMs, a few capacitors.
3. RAM: one DIMM stick, navy heat spreader with a sky-blue stripe, gold contacts along the bottom edge, small red notch label.
4. STORAGE: an M.2 NVMe SSD stick (navy label, black chips, gold connector), with a small 2.5" SSD behind it, slightly overlapping.
5. GPU: graphics card with two big fans (sky-blue blades), navy shroud, red accent line, PCIe gold connector and backplate edge.
6. PSU: power supply box, dark grey, big fan grille on top, a red power switch and a short bundle of cables coming out.
7. CPU COOLER: tower air cooler with aluminium fins (light grey) and a sky-blue fan clipped on the front, copper heatpipes on top.
8. PC CASE: mid-tower case, navy front panel with a red power button and a sky-blue glowing front strip, glass side panel showing a tiny fan.

CONSISTENCY RULES
- Same pixel grid, same outline thickness, same shading (1 highlight tone + 1 shadow tone per color).
- No background, no floor shadow, no reflections, no text, no brand names or real logos.
- Output: one PNG sprite sheet 1024×512 px, transparent.
```

### Si la IA solo devuelve una imagen por petición
Usa el mismo prompt cambiando la parte final por *«Draw ONLY icon number N (NAME) in a single 512×512 transparent PNG»* y repítelo 8 veces, en la misma conversación, para que mantenga el estilo.

### Cortar la hoja de sprites en 8 ficheros
Con la hoja guardada como `hoja.png` en esta carpeta, y en PowerShell con Python instalado:

```powershell
python -c "from PIL import Image; h=Image.open('hoja.png'); n=['cpu','mobo','ram','storage','gpu','psu','cooler','case']; w,ht=h.width//4,h.height//2; [h.crop(((i%4)*w,(i//4)*ht,(i%4+1)*w,(i//4+1)*ht)).save(f'{k}.png') for i,k in enumerate(n)]"
```
