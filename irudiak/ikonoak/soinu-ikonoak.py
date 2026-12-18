# Draws the 4 sound/music pixel icons on a 32-px grid (Harrobia palette), adds the dark outline every icon has, saves at 128 px.
from PIL import Image, ImageDraw
NAVY, SKY, WHITE, RED, OUT, LIGHT = (0, 48, 130), (152, 216, 232), (255, 255, 255), (232, 24, 58), (19, 34, 74), (205, 236, 245)
def ikonoa(izena, marraztu):
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); marraztu(d)
    px = im.load(); ertza = [(x, y) for x in range(32) for y in range(32) if px[x, y][3] == 0 and any(
        0 <= x + a < 32 and 0 <= y + b < 32 and px[x + a, y + b][3] and px[x + a, y + b][:3] != OUT for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in ertza: px[x, y] = (*OUT, 255)
    assert sum(1 for x in range(32) for y in range(32) if px[x, y][3]) > 80, izena
    im.resize((128, 128), Image.NEAREST).save(f'{izena}.png')
def bozgorailua(d):
    d.rectangle((4, 12, 10, 20), fill=SKY); d.rectangle((5, 13, 6, 15), fill=WHITE)
    d.polygon([(10, 12), (17, 5), (17, 27), (10, 20)], fill=NAVY); d.line([(12, 12), (15, 9)], fill=SKY, width=1)
def uhinak(d):
    d.arc((14, 9, 24, 23), -50, 50, fill=NAVY, width=2); d.arc((15, 4, 30, 28), -55, 55, fill=SKY, width=2)
def gurutzea(d):
    d.line([(20, 11), (29, 20)], fill=RED, width=3); d.line([(20, 20), (29, 11)], fill=RED, width=3)
def notak(d):
    d.rectangle((11, 6, 28, 9), fill=NAVY); d.rectangle((11, 6, 13, 23), fill=NAVY); d.rectangle((26, 6, 28, 20), fill=NAVY)
    d.ellipse((4, 20, 13, 27), fill=RED); d.ellipse((19, 17, 28, 24), fill=RED); d.rectangle((6, 22, 7, 23), fill=WHITE); d.rectangle((21, 19, 22, 20), fill=WHITE)
    d.line([(14, 7), (25, 7)], fill=SKY, width=1)
def hurrengoa(d):
    d.polygon([(3, 7), (14, 16), (3, 25)], fill=SKY); d.polygon([(14, 7), (25, 16), (14, 25)], fill=NAVY)
    d.rectangle((25, 7, 28, 25), fill=RED); d.line([(5, 10), (9, 13)], fill=WHITE, width=1)
ikonoa('soinua', lambda d: (bozgorailua(d), uhinak(d)))
ikonoa('soinua-ez', lambda d: (bozgorailua(d), gurutzea(d)))
ikonoa('musika', notak)
ikonoa('hurrengo-abestia', hurrengoa)
print('ok')
