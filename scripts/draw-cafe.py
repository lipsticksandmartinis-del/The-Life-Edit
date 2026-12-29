"""Draws the Corner Café, the free Focus Studio room, as original pixel art. Run: python3 scripts/draw-cafe.py (needs Pillow)."""
import random
from PIL import Image, ImageDraw
W, H = 384, 216; random.seed(27)
im = Image.new('RGB', (W, H), '#6E2F40'); d = ImageDraw.Draw(im)
R = lambda x, y, w, h, c: d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
# wallpaper with a soft stripe, picture rail and panelling
for x in range(0, W, 16): R(x, 0, 8, H, '#74344A')
R(0, 0, W, 7, '#3C1722'); R(0, 7, W, 2, '#9A5560'); R(0, 122, W, 3, '#A9626A'); R(0, 125, W, 60, '#4B1E2B')
for x in range(6, W, 38): R(x, 131, 30, 44, '#5A2635'); R(x + 2, 133, 26, 40, '#4F2130')
# window: dusk over rooftops, in the rain
wx, wy, ww, wh = 186, 20, 150, 98
R(wx - 7, wy - 7, ww + 14, wh + 14, '#2B1018'); R(wx - 5, wy - 5, ww + 10, wh + 10, '#F0DCC4')
sky = ['#2A2B57', '#383468', '#4D3F78', '#6B4C85', '#8F5C8C', '#B7708E', '#D98C92', '#EFB09A']
for i in range(wh): R(wx, wy + i, ww, 1, sky[min(7, i * 8 // wh)])
for i in range(1, 8):
    y = wy + i * wh // 8
    for x in range(wx, wx + ww, 2): R(x + (i % 2), y - 1, 1, 1, sky[i])
R(wx + 112, wy + 12, 10, 10, '#FBEBC8'); R(wx + 110, wy + 14, 14, 6, '#FBEBC8')
x = wx
while x < wx + ww:
    w = random.choice([14, 18, 22, 26]); h = random.randint(24, 60); w = min(w, wx + ww - x); top = wy + wh - h; R(x, top, w, h, random.choice(['#2B2347', '#33284F', '#251E3E']))
    if random.random() < .5: R(x + w // 2 - 1, top - 6, 2, 6, '#251E3E')
    for yy in range(top + 5, wy + wh - 4, 8):
        for xx in range(x + 3, x + w - 4, 6):
            if random.random() < .45: R(xx, yy, 2, 3, random.choice(['#FAD98B', '#F6B96B', '#FCE9B8']))
    x += w
for _ in range(95):
    x, y = random.randint(wx, wx + ww - 2), random.randint(wy, wy + wh - 8); n = random.randint(3, 6); c = im.getpixel((x, y)); c = tuple(min(255, v + 46) for v in c)
    for k in range(n): d.point((x - k // 3 if x - k // 3 >= wx else x, y + k), fill=c)
for x in (wx + ww // 3, wx + 2 * ww // 3): R(x - 2, wy, 4, wh, '#F0DCC4'); R(x + 1, wy, 1, wh, '#C9A98E')
R(wx, wy + 30, ww, 3, '#F0DCC4'); R(wx - 10, wy + wh + 5, ww + 20, 6, '#F0DCC4'); R(wx - 10, wy + wh + 10, ww + 20, 2, '#B28A74')
# scalloped awning trim
for i, x in enumerate(range(wx - 7, wx + ww + 7, 10)): c = '#E9A5BD' if i % 2 else '#FFF3E6'; R(x, wy - 7, 10, 10, c); R(x + 1, wy + 3, 8, 2, c); R(x + 3, wy + 5, 4, 1, c)
# plants on the sill
for px in (wx + 8, wx + 128):
    R(px, wy + wh - 5, 14, 10, '#C8674F'); R(px - 1, wy + wh - 6, 16, 3, '#DE8468')
    for a, b in [(1, -14), (5, -19), (9, -15), (12, -10), (-3, -9), (7, -10), (3, -9)]: R(px + a, wy + wh + b, 3, 8, random.choice(['#5B8A5A', '#77A86C', '#47704B']))
# shelves
for sy in (44, 78, 110):
    R(14, sy, 142, 4, '#C08457'); R(14, sy + 4, 142, 2, '#70422F')
def bottle(x, y, c): R(x, y - 16, 7, 16, c); R(x + 2, y - 21, 3, 5, c); R(x + 2, y - 23, 3, 2, '#E9C46A'); R(x + 1, y - 10, 5, 5, '#FFF3E6')
def cup(x, y, c): R(x, y - 8, 10, 8, c); R(x + 10, y - 6, 2, 4, c); R(x + 1, y - 7, 2, 5, '#FFFFFF')
def jar(x, y, c): R(x, y - 13, 11, 13, '#F4E6DA'); R(x + 1, y - 8, 9, 7, c); R(x + 1, y - 16, 9, 3, '#70422F')
def books(x, y):
    for w, h, c in [(4, 17, '#D9468F'), (3, 14, '#FBE7B8'), (5, 19, '#3E5C76'), (4, 15, '#7C9B72'), (3, 18, '#E9A5BD')]: R(x, y - h, w, h, c); R(x, y - h + 3, w, 1, '#FFF3E6'); x += w
for x, c in [(20, '#7C9B72'), (31, '#D98C52'), (42, '#8E3B55'), (53, '#5B7FA6')]: bottle(x, 44, c)
books(72, 44)
for x, c in [(102, '#6B3F2C'), (118, '#C99A5B'), (134, '#8FB07F')]: jar(x, 44, c)
for x, c in [(20, '#F4C4E5'), (36, '#FFF3E6'), (52, '#D4E5CD'), (68, '#F4C4E5')]: cup(x, 78, c)
jar(90, 78, '#4A2A20'); jar(106, 78, '#E9C46A'); books(124, 78)
# lamps with stepped glow
def glow(cx, cy, r, c, a):
    o = Image.new('RGB', (W, H), c); m = Image.new('L', (W, H), 0); g = ImageDraw.Draw(m)
    for k in range(5): q = r - k * r // 5; g.ellipse([cx - q, cy - q * 3 // 4, cx + q, cy + q * 3 // 4], fill=int(a * (k + 1) / 5))
    im.paste(o, (0, 0), m)
for cx, cy in ((170, 34), (352, 30)):
    R(cx, 7, 1, cy - 14, '#2B1018'); glow(cx, cy + 4, 46, '#FFD48A', 95); d = ImageDraw.Draw(im)
    R(cx - 4, cy - 8, 9, 3, '#E9C46A'); R(cx - 8, cy - 5, 17, 4, '#D9468F'); R(cx - 11, cy - 1, 23, 4, '#C2307A'); R(cx - 6, cy + 3, 13, 3, '#FFF1C4')
# counter with machine and cake stand
R(0, 146, 178, 70, '#8A5138'); R(0, 140, 182, 7, '#FBEFE3'); R(0, 147, 182, 2, '#C9A98E')
for x in range(4, 176, 29): R(x, 154, 24, 56, '#7A452F'); R(x + 2, 156, 20, 52, '#94593F')
R(16, 104, 62, 36, '#D9D4DE'); R(16, 104, 62, 7, '#F6F2F7'); R(18, 114, 58, 5, '#8B8494'); R(26, 119, 9, 5, '#3B2A33'); R(54, 119, 9, 5, '#3B2A33'); R(22, 134, 50, 3, '#5E5666'); R(28, 127, 6, 7, '#FFF3E6'); R(56, 127, 6, 7, '#FFF3E6')
for x, c in ((22, '#D9468F'), (30, '#7C9B72'), (38, '#E9C46A')): R(x, 106, 4, 3, c)
for x in (48, 57, 66): R(x, 98, 8, 6, '#FFF3E6'); R(x, 98, 8, 1, '#E9A5BD')
R(108, 120, 48, 18, '#E8EEF0'); R(112, 114, 40, 6, '#E8EEF0'); R(130, 110, 4, 4, '#E9C46A'); R(104, 137, 56, 3, '#E9C46A')
for x, c, t in ((112, '#F0B77A', '#C97B3F'), (126, '#F4C4E5', '#D9468F'), (140, '#6B3F2C', '#FFF3E6')): R(x, 129, 11, 8, c); R(x, 127, 11, 3, t)
# floor
for i, y in enumerate(range(185, H, 8)):
    for j, x in enumerate(range(178, W, 16)): R(x, y, 16, 8, '#E8CDB8' if (i + j) % 2 else '#A9626A')
# chairs
for x in (206, 346):
    R(x, 132, 4, 70, '#2B1018'); R(x + 24, 132, 4, 70, '#2B1018'); R(x, 132, 28, 5, '#3C1722'); R(x + 7, 137, 3, 28, '#3C1722'); R(x + 18, 137, 3, 28, '#3C1722'); R(x - 2, 165, 32, 6, '#D9468F')
# table: the drink stands here
R(228, 160, 124, 4, '#FFFAF4'); R(224, 164, 132, 7, '#F0DCD2'); R(228, 171, 124, 3, '#B28A74')
for x, y, w in ((240, 166, 16), (276, 168, 22), (318, 166, 14)): R(x, y, w, 1, '#D9BDB2')
R(286, 174, 8, 32, '#2B1018'); R(268, 206, 44, 5, '#2B1018')
R(322, 146, 9, 14, '#CFE3EC'); R(324, 134, 2, 12, '#5B8A5A'); R(328, 137, 2, 9, '#5B8A5A'); R(321, 128, 7, 7, '#F06CA8'); R(326, 132, 6, 6, '#F9A8CC'); R(323, 130, 3, 3, '#FBE7B8')
R(236, 155, 26, 5, '#D9468F'); R(238, 151, 24, 4, '#FBE7B8'); R(236, 155, 3, 5, '#A82D6C')
im.quantize(96, dither=0).save('src/assets/rooms/corner-cafe.png', optimize=True)
