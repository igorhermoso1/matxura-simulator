# Centres every single icon on a square transparent canvas with the same margin (8 % of its size), without resampling,
# so no icon touches the edge or sits off-centre. Idempotent. Skips animated strips (anim-*) and the source sheets (*-hoja*).
import glob
from PIL import Image
for f in sorted(glob.glob('*.png')):
    if f.startswith('anim-') or 'hoja' in f: continue
    im = Image.open(f).convert('RGBA'); b = im.getbbox()
    if not b: continue
    art = im.crop(b); s = max(art.size); m = round(s * .08); n = s + 2 * m
    out = Image.new('RGBA', (n, n)); out.alpha_composite(art, ((n - art.width) // 2, (n - art.height) // 2))
    assert out.getbbox()[0] >= m - 1 and out.getbbox()[1] >= m - 1, f
    if out.tobytes() != im.tobytes() or out.size != im.size: out.save(f, optimize=True)
print('ok')
