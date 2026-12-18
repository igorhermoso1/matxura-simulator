# Normalises the ChatGPT avatar sheets into one game spritesheet per character:
# same scale, cells 64x112, feet on the same baseline, alpha 0/255, limited palette, mirrored directions.
import sys, glob, os, numpy as np
from PIL import Image
D, OUT = sys.argv[1], sys.argv[2]
CW, CH, BASE = 64, 112, 108          # cell size and feet baseline (y)
TARGET = {'jon': 86, 'toochy': 88, 'aloren': 90, 'claudieta': 92, 'basadez': 100, 'arugun': 100, 'sharko': 104, 'igor': 98, 'jonathan': 108, 'nestro': 92}  # standing px; default 96
GRID = {'norabideak': (2, 1), 'oinez': (4, 2), 'ekintzak': (4, 1)}

def cuts(occ, n):
    # ChatGPT grids are not exactly even: cut at the emptiest line within ±20 % of each ideal boundary
    L = len(occ); out = [0]
    for k in range(1, n):
        lo, hi = int((k - .2) * L / n), int((k + .2) * L / n)
        out.append(lo + int(np.argmin(occ[lo:hi])))
    return out + [L]

def cells(im, c, r):
    a = np.array(im)[..., 3] >= 128
    ys = cuts(a.sum(1), r); res = []
    for j in range(r):
        band = a[ys[j]:ys[j + 1]]; xs = cuts(band.sum(0), c)
        res += [im.crop((xs[i], ys[j], xs[i + 1], ys[j + 1])) for i in range(c)]
    return res

def body_box(im):
    # bbox of the figure, ignoring small detached sparkles: keep rows/cols with a run of >= 3% of the cell width
    m = np.array(im)[..., 3] >= 128
    rows = np.nonzero(m.sum(1) >= max(6, im.width * 0.03))[0]; cols = np.nonzero(m.sum(0) >= 1)[0]
    ys, xs = np.nonzero(m)
    return xs.min(), rows.min(), xs.max() + 1, ys.max() + 1   # top from body rows, bottom = real feet

def standing_h(name, kind, cs):
    if kind == 'norabideak': idx = [0, 1]
    elif kind == 'oinez': idx = range(8)
    else: idx = [1, 3] if name == 'jon' else [3]            # standing action frames (aura is always standing)
    hs = [body_box(cs[i])[3] - body_box(cs[i])[1] for i in idx]
    return float(np.median(hs))

def to_cell(c, s, palette_img=None):
    x0, y0, x1, y1 = body_box(c)
    m = np.array(c)[..., 3] >= 128; ys, xs = np.nonzero(m)
    c = c.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    w, h = max(1, round(c.width * s)), max(1, round(c.height * s))
    small = c.resize((w, h), Image.BOX)
    a = np.array(small); a[..., 3] = np.where(a[..., 3] >= 140, 255, 0); small = Image.fromarray(a)
    cell = Image.new('RGBA', (CW, CH)); cell.alpha_composite(small, ((CW - w) // 2, BASE - h))
    return cell

def quantize(sheet, n=28):
    a = np.array(sheet); alpha = a[..., 3].copy()
    q = Image.fromarray(a[..., :3]).quantize(n, method=Image.Quantize.MEDIANCUT).convert('RGB')
    out = np.dstack([np.array(q), alpha]); return Image.fromarray(out.astype('uint8'))

# every character with its 3 sheets (name-norabideak/oinez/ekintzak.png) in the folder
for name in sorted(os.path.basename(f)[:-15] for f in glob.glob(f'{D}/*-norabideak.png')):
    if not all(os.path.exists(f'{D}/{name}-{k}.png') for k in GRID): print(name, 'incomplete, skipped'); continue
    rows = {}
    for kind, (c, r) in GRID.items():
        im = Image.open(f'{D}/{name}-{kind}.png').convert('RGBA')
        cs = cells(im, c, r); s = TARGET.get(name, 96) / standing_h(name, kind, cs)
        rows[kind] = [to_cell(x, s) for x in cs]
    flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
    n, w, e = rows['norabideak'], rows['oinez'], rows['ekintzak']
    layout = [  # row: 4 cells each. Directions: SE (down-right), NE (up-right), SW/NW = mirrors
        [n[0], n[1], flip(n[0]), flip(n[1])],            # 0 idle SE NE SW NW
        w[0:4], w[4:8], [flip(x) for x in w[0:4]], [flip(x) for x in w[4:8]],   # 1-4 walk SE NE SW NW
        e[0:4], [flip(x) for x in e[0:4]],               # 5-6 actions SE / SW: type, snack, console, aura
    ]
    sheet = Image.new('RGBA', (CW * 4, CH * len(layout)))
    for j, row in enumerate(layout):
        for i, cell in enumerate(row): sheet.alpha_composite(cell, (i * CW, j * CH))
    sheet = quantize(sheet)
    sheet.save(f'{OUT}/{name}.png', optimize=True)
    print(name, sheet.size, 'colours', len(sheet.convert('RGB').getcolors(1 << 16)))
