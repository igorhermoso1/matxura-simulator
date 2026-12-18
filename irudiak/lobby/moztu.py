# Cuts the ChatGPT furniture sheets (2x2 objects each) into one game sprite per object:
# same scale within a sheet, alpha 0/255, stray specks removed, limited palette.
# Usage (from irudiak/lobby): python moztu.py [sheet ...]   ->  writes jokoa/<name>.png
import os, sys, numpy as np
from collections import deque
from PIL import Image

# sheet: (object names in reading order, index of the reference object, its target width in px)
# Reference widths come from the floor footprint: a 2x1 object covers a 96-px-wide diamond (tile = 64x32).
SHEETS = {
    'g1-lanpostuak':     (['mahaia', 'aulkia', 'mahaia-itzalita', 'tiradera'], 0, 100),
    'g2-mahai-bereziak': (['sare-mahaia', 'tailer-mahaia', 'racka-a', 'racka-b'], 0, 100),
    'g3-aisia':          (['sofa', 'tb-a', 'tb-b', 'alfonbra'], 0, 100),
    'g4-atsedena':       (['hozkailua', 'sukaldea', 'aulki-altua', 'puf'], 1, 96),
    'g5-dekorazioa':     (['taula', 'atea', 'landarea', 'apalategia'], 3, 58),
    'g6-giroa':          (['lanpara', 'inprimagailua', 'ur-iturria', 'erlojua'], 2, 40),
}

def cuts(occ, n):
    # cut at the emptiest line within ±20 % of each ideal boundary (ChatGPT grids are not exact)
    L = len(occ); out = [0]
    for k in range(1, n):
        lo, hi = int((k - .2) * L / n), int((k + .2) * L / n)
        out.append(lo + int(np.argmin(occ[lo:hi])))
    return out + [L]

def cells(im):
    a = np.array(im)[..., 3] >= 128
    ys = cuts(a.sum(1), 2); res = []
    for j in range(2):
        xs = cuts(a[ys[j]:ys[j + 1]].sum(0), 2)
        res += [im.crop((xs[i], ys[j], xs[i + 1], ys[j + 1])) for i in range(2)]
    return res

def keep_main(m):
    # drop detached specks (glow dust, stray pixels): keep components with >= 3 % of the biggest one
    lab = np.zeros(m.shape, int); sizes = [0]; h, w = m.shape
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]: continue
        n = len(sizes); lab[y, x] = n; q = deque([(y, x)]); s = 0
        while q:
            cy, cx = q.popleft(); s += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; q.append((ny, nx))
        sizes.append(s)
    big = max(sizes)
    return np.isin(lab, [i for i, s in enumerate(sizes) if i and s >= .03 * big])

def bbox(im):
    ys, xs = np.nonzero(np.array(im)[..., 3] >= 140)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def sprite(c, s):
    c = c.crop(bbox(c))
    small = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.BOX)
    a = np.array(small); m = keep_main(a[..., 3] >= 140)
    a[..., 3] = np.where(m, 255, 0)
    rgb = Image.fromarray(a[..., :3]).quantize(32, method=Image.Quantize.MEDIANCUT).convert('RGB')
    out = Image.fromarray(np.dstack([np.array(rgb), a[..., 3]]).astype('uint8'))
    return out.crop(out.getbbox())

os.makedirs('jokoa', exist_ok=True)
for sheet, (names, ref, width) in SHEETS.items():
    if sys.argv[1:] and sheet not in sys.argv[1:]: continue  # python moztu.py g6-giroa -> only that sheet
    cs = cells(Image.open(f'{sheet}.png').convert('RGBA'))
    x0, _, x1, _ = bbox(cs[ref]); s = width / (x1 - x0)
    for name, c in zip(names, cs):
        sp = sprite(c, s); sp.save(f'jokoa/{name}.png', optimize=True)
        assert sp.getbbox() and set(np.unique(np.array(sp)[..., 3])) <= {0, 255}, name
        print(f'{name:16} {sp.size}')
