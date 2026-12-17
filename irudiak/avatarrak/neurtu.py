# Measures each avatar sheet: grid cells, bbox heights, pixel block size, alpha quality, palette match.
import sys, numpy as np
from PIL import Image
from collections import Counter
D = sys.argv[1]
GRID = {'ref': (1, 1), 'norabideak': (2, 1), 'oinez': (4, 2), 'ekintzak': (4, 1)}
WANT = {'ander': {'outline': '#14213D', 'hair': '#F2C94C', 'hair2': '#C9962E', 'skin': '#F2C29B', 'skin2': '#D9A07A', 'hoodie': '#E8183A', 'hoodie2': '#B0102A',
                  'jeans': '#003082', 'jeans2': '#00205A', 'shoe': '#FFFFFF', 'shoe2': '#C8CDD6'},
        'jon': {'outline': '#14213D', 'hair': '#3B2416', 'hair2': '#5A3A24', 'skin': '#D9A07A', 'skin2': '#B87D58', 'shirt': '#98D8E8', 'shirt2': '#6FB5C8',
                'pants': '#4A4F5A', 'pants2': '#33373F', 'shoe': '#22252B', 'shoe2': '#3A3E46'}}
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])
def block(rgb, m):
    # dominant horizontal run length of identical colours inside the sprite = upscale factor
    runs = Counter()
    for y in range(0, rgb.shape[0], 3):
        row, mr = rgb[y], m[y]; x = 0
        while x < rgb.shape[1]:
            if not mr[x]: x += 1; continue
            s = x
            while x + 1 < rgb.shape[1] and mr[x + 1] and (np.abs(row[x + 1].astype(int) - row[s]).sum() <= 12): x += 1
            runs[x - s + 1] += 1; x += 1
    big = {k: v for k, v in runs.items() if k >= 2}
    return max(big, key=big.get) if big else 1, runs
for who in ('ander', 'jon'):
    print(f'\n===== {who.upper()} =====')
    for kind, (c, r) in GRID.items():
        im = Image.open(f'{D}/{who}-{kind}.png').convert('RGBA'); a = np.array(im); A = a[..., 3]; rgb = a[..., :3]
        m = A >= 128
        part = ((A > 0) & (A < 255)).sum(); inside = ((A > 0) & (A < 255) & m).sum()
        b, runs = block(rgb, m)
        W, H = im.width / c, im.height / r
        print(f'{kind}: {im.width}x{im.height}, grid {c}x{r}, cell {W:.0f}x{H:.0f}, pixel-block ~{b}px, partial-alpha px={part} ({100*part/A.size:.1f}%), of which >=128: {inside}')
        hs = []
        for j in range(r):
            for i in range(c):
                cm = m[int(j * H):int((j + 1) * H), int(i * W):int((i + 1) * W)]
                ys, xs = np.nonzero(cm)
                if len(ys) == 0: hs.append(None); continue
                hs.append((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, int(j * H) + ys.max()))
        print('   cells (h x w px, native h=h/block, feet y):', '; '.join(f'{h}x{w} (~{h/b:.0f}) foot{fy}' for h, w, fy in hs if h))
        # palette: opaque pixels, nearest wanted colour distance
        px = rgb[m].reshape(-1, 3)
        q = Counter(map(tuple, (px // 8 * 8)))
        top = q.most_common(14)
        cover = sum(v for _, v in top) / len(px)
        want = WANT[who]
        dist = {k: int(np.sqrt(((px[::7] - hx(v)) ** 2).sum(1)).min()) for k, v in want.items()}
        print(f'   colours: {len(q)} distinct (8-level bins); top-14 cover {100*cover:.0f}%; nearest distance to each requested hex:', dist)
