# Isometric reference for the image AI: 2:1 tiles of 64x32 px, a 1x1 and a 2x1 footprint, a character for scale. Output x4 nearest.
from PIL import Image, ImageDraw
TW, TH, NX, NY = 64, 32, 6, 5
W, H = (NX + NY) * TW // 2 + 2, (NX + NY) * TH // 2 + 120
im = Image.new('RGBA', (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(im)
ox, oy = NY * TW // 2, 110
P = lambda x, y: (int(ox + (x - y) * TW / 2), int(oy + (x + y) * TH / 2))
def tile(x, y, w=1, h=1, fill=None):
    pts = [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)]
    d.polygon(pts, fill=fill, outline=(20, 33, 61, 255))
for x in range(NX):
    for y in range(NY): tile(x, y, fill=(232, 236, 242, 255))
tile(1, 1, 1, 1, (152, 216, 232, 255))   # 1x1 footprint: chair, plant, fridge
tile(3, 1, 2, 1, (232, 24, 58, 120))      # 2x1 footprint: desk, sofa, tables
ander = Image.open('../avatarrak/jokoa/ander.png').crop((0, 0, 64, 112))
fx, fy = P(2.5, 3.5); im.alpha_composite(ander, (fx - 32, fy - 107))
im.resize((W * 4, H * 4), Image.NEAREST).save('iso-erreferentzia.png')
print(im.size)
