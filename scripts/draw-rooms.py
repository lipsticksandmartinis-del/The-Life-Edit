"""Early sketches of the five planned Focus Studio rooms, 120x76 pixel art, drawn from scratch. usage: python draw-rooms.py <out dir>"""
import random, sys
from PIL import Image, ImageDraw
W, H = 120, 76; out = sys.argv[1]
def new(bg): im = Image.new('RGB', (W, H), bg); return im, ImageDraw.Draw(im)
def bands(d, cols, y0, y1):
    for i, c in enumerate(cols): d.rectangle([0, y0+(y1-y0)*i//len(cols), W, y0+(y1-y0)*(i+1)//len(cols)], fill=c)
def mug(d, x, y, c, l): d.rectangle([x, y, x+6, y+6], fill=c); d.rectangle([x+1, y, x+5, y+1], fill=l); d.rectangle([x+7, y+2, x+8, y+4], fill=c)
def save(im, n): im.resize((W*3, H*3), Image.NEAREST).quantize(48).save(f'{out}/{n}.png', optimize=True)
# The Parisian Café: a pavement table under a striped awning, the tower beyond
im, d = new('#F7D9C6'); bands(d, ['#F2B9A8', '#F6C9B2', '#F9D9BE', '#FBE6CC'], 0, 50)
for i in range(34): w = 1+i*i//150; d.line([90-w, 10+i, 90-w, 10+i], fill='#B98579'); d.line([90+w, 10+i, 90+w, 10+i], fill='#B98579'); (i % 3 == 0) and d.line([90-w, 10+i, 90+w, 10+i], fill='#B98579')
d.line([90, 4, 90, 10], fill='#B98579')
for x, h in [(60, 12), (70, 9), (78, 13), (98, 11), (107, 15), (115, 10)]: d.rectangle([x, 50-h, x+9, 50], fill='#E3AE9B'); d.rectangle([x, 50-h-2, x+9, 50-h], fill='#9A7F8E')
d.rectangle([0, 0, 52, 58], fill='#2F5A4C'); d.rectangle([5, 24, 27, 54], fill='#FCE6A8'); d.rectangle([32, 24, 47, 58], fill='#1F4238'); d.rectangle([34, 26, 45, 46], fill='#F6D27F'); d.line([16, 24, 16, 54], fill='#2F5A4C')
for i in range(8): d.polygon([(i*7, 12), (i*7+7, 12), (i*7+9, 22), (i*7+2, 22)], fill='#C2395F' if i % 2 else '#FFF6EA')
d.rectangle([0, 58, W, H], fill='#D9B7A4'); [d.line([x, 58, x-8, H], fill='#C9A28E') for x in range(0, 136, 12)]
d.ellipse([62, 51, 94, 57], fill='#FFF6EA', outline='#7A4A3C'); d.rectangle([77, 57, 79, 70], fill='#4A2C28'); d.rectangle([71, 70, 85, 71], fill='#4A2C28'); mug(d, 70, 46, '#FFFFFF', '#6B3A28'); d.arc([80, 47, 89, 55], 180, 360, fill='#C98A3A', width=3)
d.rectangle([98, 46, 100, 70], fill='#8E1330'); d.rectangle([98, 58, 109, 60], fill='#C2395F'); d.rectangle([108, 60, 109, 70], fill='#8E1330'); save(im, 'parisian')
# The Library: tall shelves, an arched window, a green lamp
im, d = new('#4A2C20'); random.seed(4); cols = ['#8E1330', '#2F5A4C', '#C78F16', '#3E5F8A', '#E8C9A0', '#6B4A8A', '#A8553A']
for x0 in (0, 82):
    for r in range(4):
        y = 14*r+13; x = x0+2
        while x < x0+36: w = random.choice([2, 2, 3]); h = random.randint(7, 11); c = random.choice(cols); d.rectangle([x, y-h, x+w-1, y], fill=c); h > 8 and d.point([x, y-h+2], fill='#F6DFA8'); x += w
        d.rectangle([x0, y+1, x0+37, y+2], fill='#7A4A2E')
d.rectangle([45, 14, 75, 54], fill='#F3D9A4'); d.pieslice([45, 1, 75, 29], 180, 360, fill='#F3D9A4'); d.ellipse([53, 8, 64, 19], fill='#FFF3CF')
for x in (55, 65): d.line([x, 2, x, 54], fill='#5F3A28')
for y in (16, 30, 43): d.line([45, y, 75, y], fill='#5F3A28')
d.rectangle([0, 58, W, 63], fill='#9A6240'); d.rectangle([0, 63, W, H], fill='#6E4029'); d.line([0, 58, W, 58], fill='#C08A5E')
d.pieslice([82, 38, 104, 58], 180, 360, fill='#3F8A63'); d.rectangle([92, 48, 93, 56], fill='#E3B34C'); d.rectangle([87, 56, 98, 57], fill='#E3B34C')
d.polygon([(48, 57), (59, 54), (59, 57)], fill='#FFF8EA'); d.polygon([(60, 54), (71, 57), (60, 57)], fill='#F1E3C8'); d.rectangle([20, 50, 36, 53], fill='#8E1330'); d.rectangle([22, 54, 38, 57], fill='#3E5F8A'); save(im, 'library')
# Midnight in Manhattan: skyline, moon, a lamp-lit desk
im, d = new('#14142B'); bands(d, ['#14142B', '#1E1D42', '#2C2A5E', '#46397A', '#6B4C8F'], 0, 58); random.seed(9)
for _ in range(26): d.point([random.randint(0, W), random.randint(0, 30)], fill='#D8D3F5')
d.ellipse([88, 6, 102, 20], fill='#FFF1C4'); d.ellipse([92, 4, 106, 18], fill='#1A1A38')
def tower(x, w, h, c):
    d.rectangle([x, 58-h, x+w, 58], fill=c)
    for yy in range(58-h+3, 56, 4):
        for xx in range(x+2, x+w-1, 3): random.random() < .45 and d.rectangle([xx, yy, xx, yy+1], fill=random.choice(['#F6CF55', '#FBE3A0', '#F2A65A']))
for a in [(0, 12, 26), (10, 9, 36), (21, 13, 22), (44, 10, 30), (66, 12, 27), (88, 11, 34), (108, 12, 25)]: tower(*a, '#2B2752')
for a in [(4, 8, 17), (30, 12, 44), (55, 11, 38), (77, 10, 20), (98, 12, 28)]: tower(*a, '#1B1938')
d.rectangle([34, 8, 38, 14], fill='#1B1938'); d.line([36, 1, 36, 8], fill='#8E86C9'); d.polygon([(55, 20), (60, 12), (66, 20)], fill='#1B1938')
d.rectangle([0, 58, W, 62], fill='#5A2A45'); d.rectangle([0, 62, W, H], fill='#3A1A30'); d.line([0, 58, W, 58], fill='#A3527A'); d.rectangle([48, 46, 70, 57], fill='#CFCBE8'); d.rectangle([50, 48, 68, 55], fill='#8FA8E8'); d.rectangle([45, 57, 73, 58], fill='#EDEAF8'); mug(d, 80, 51, '#E8639F', '#4A2C20')
d.polygon([(18, 44), (28, 44), (32, 51), (14, 51)], fill='#F6CF55'); d.line([23, 51, 23, 57], fill='#E3B34C'); d.rectangle([18, 57, 28, 57], fill='#E3B34C'); save(im, 'manhattan')
# The Rainy Day: a window seat, rain, a cat
im, d = new('#8FA3B3'); d.rectangle([12, 4, 108, 54], fill='#6F8799'); bands_ = ['#7D95A8', '#8CA3B4', '#9BB0BE', '#AABBC6']
for i, c in enumerate(bands_): d.rectangle([14, 6+i*12, 106, 18+i*12], fill=c)
for x, r in [(20, 9), (34, 12), (52, 8), (70, 11), (88, 13), (101, 8)]: d.ellipse([x-r, 46-r, x+r, 46+r], fill='#64806F'); d.rectangle([x-1, 46, x+1, 54], fill='#4C5F58')
random.seed(2)
for _ in range(80): x, y = random.randint(15, 105), random.randint(6, 48); d.line([x, y, x-1, y+3], fill='#DCE7EE')
d.rectangle([14, 53, 106, H], fill='#8FA3B3')
for r in ([12, 4, 108, 6], [12, 52, 108, 54], [12, 4, 14, 54], [106, 4, 108, 54], [59, 4, 61, 54], [12, 27, 108, 28]): d.rectangle(r, fill='#FBF6EC')
for s, a in ((0, 1), (W-1, -1)): d.polygon([(s, 0), (s+a*18, 0), (s+a*12, 30), (s+a*7, 60), (s, 60)], fill='#E8B4BE'); d.line([s+a*8, 0, s+a*5, 58], fill='#D396A4')
d.rectangle([0, 58, W, 62], fill='#FBF6EC'); d.rectangle([0, 63, W, H], fill='#C9A98E'); d.rectangle([20, 50, 48, 58], fill='#F0C75A'); d.rectangle([22, 52, 46, 54], fill='#F8DB8C')
d.ellipse([70, 47, 90, 59], fill='#2B2730'); d.ellipse([84, 41, 95, 52], fill='#2B2730'); d.polygon([(85, 44), (86, 38), (89, 42)], fill='#2B2730'); d.polygon([(91, 42), (94, 38), (95, 45)], fill='#2B2730'); d.point([88, 46], fill='#F6CF55'); d.point([92, 46], fill='#F6CF55'); d.arc([62, 50, 76, 60], 60, 200, fill='#2B2730', width=2); mug(d, 53, 51, '#C2395F', '#FFF6EA'); save(im, 'rainy')
# The Riviera: sea, sails, a striped parasol, lemons
im, d = new('#FCE3A6'); bands(d, ['#8FD0EA', '#A9DBEC', '#C9E7EA', '#F6EBCB'], 0, 36); d.ellipse([20, 7, 33, 20], fill='#FFF6D2'); d.rectangle([0, 34, W, 52], fill='#3C9DC4'); d.rectangle([0, 42, W, 52], fill='#2F86B0'); random.seed(5)
for _ in range(30): x, y = random.randint(0, 114), random.randint(36, 51); d.line([x, y, x+4, y], fill='#9AD5E6')
d.polygon([(78, 34), (90, 24), (104, 21), (W, 17), (W, 36), (78, 36)], fill='#7FA97A')
for x, y, c in [(92, 25, '#F7C9B2'), (98, 22, '#FBE6CC'), (104, 25, '#E8967A'), (110, 20, '#F9D9BE'), (113, 26, '#F2B9A8')]: d.rectangle([x, y, x+6, y+9], fill=c); d.rectangle([x, y-1, x+6, y], fill='#B9553F'); d.point([x+2, y+3], fill='#5A7A8A'); d.point([x+4, y+3], fill='#5A7A8A')
for x in (48, 66): d.polygon([(x, 28), (x, 38), (x+6, 38)], fill='#FFFFFF'); d.rectangle([x-3, 39, x+7, 40], fill='#7A4A2E')
d.rectangle([0, 52, W, H], fill='#F3DDB0'); d.rectangle([0, 52, W, 53], fill='#FFF6EA'); d.rectangle([38, 26, 39, 68], fill='#9A6240')
for i in range(6): d.polygon([(38, 17), (15+i*8, 33), (15+i*8+8, 33)], fill='#C2395F' if i % 2 else '#FFF6EA')
d.ellipse([46, 56, 76, 62], fill='#FFFFFF', outline='#C9A98E'); d.rectangle([60, 62, 62, 72], fill='#C9A98E'); d.rectangle([55, 50, 59, 57], fill='#F6CF55'); d.rectangle([55, 49, 59, 50], fill='#FFFFFF'); d.line([58, 45, 57, 50], fill='#D9468F'); d.ellipse([65, 53, 70, 57], fill='#F6D643')
d.rectangle([104, 60, 116, 74], fill='#C96A4A'); d.ellipse([97, 38, 121, 62], fill='#4C8A57'); [d.ellipse([x, y, x+3, y+3], fill='#F6D643') for x, y in [(101, 46), (108, 42), (114, 49), (105, 54), (112, 56)]]; save(im, 'riviera')
