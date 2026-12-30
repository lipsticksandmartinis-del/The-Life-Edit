"""Hangs charm art on the strap loop. python3 scripts/hang-charms.py FOLDER, holding <id>.png or .webp with a transparent background.
Each charm becomes a 300 by 417 WebP: the loop at the top is the app's own render, and the charm's ring is threaded through its foot."""
import sys, glob
import numpy as np
from PIL import Image, ImageFilter
OUT = 'public/journal/'; W, H = 300, 417
# id: (width on the strap, x and top y of the ring in the source, metal of the loop)
CHARMS = {'love-plaque': (198, 768, 61, 'gold'), 'star-black': (200, 598, 24, 'silver'), 'star-dots': (196, 595, 11, 'silver'), 'bow-enamel': (208, 652, 11, 'gold'), 'heart-key': (196, 600, 110, 'gold')}
FOOT = 127  # where the loop ends, just inside the charm's ring
def loop(metal):
    a = np.asarray(Image.open(OUT + 'charm-initial-a.webp').convert('RGBA')).copy(); a[117:FOOT] = a[107:FOOT - 10]; a[FOOT:] = 0; a[:, :134] = 0; a[:, 167:] = 0
    for row, keep in ((FOOT - 1, .3), (FOOT - 2, .7)): x = np.nonzero(a[row, :, 3] > 40)[0]; a[row, :, 3] = 0 if len(x) < 5 else np.where((np.arange(W) > x[0] + 2 * (1 - keep)) & (np.arange(W) < x[-1] - 2 * (1 - keep)), a[row, :, 3], 0)
    if metal == 'silver': g = a[..., :3].astype(float) @ [.3, .5, .2]; g = np.clip((g - 90) * 1.15 + 105, 0, 255); a[..., :3] = np.stack([g * .98, g * .985, g], -1).astype('uint8')
    return Image.fromarray(a)
def cut(im):
    """Drops the faint specks left around the art, keeps soft edges, and trims."""
    a = np.asarray(im.convert('RGBA')).copy(); al = a[..., 3].astype(float); solid = Image.fromarray((al > 128).astype('uint8') * 255).filter(ImageFilter.MaxFilter(9)); al[np.asarray(solid) == 0] = 0
    a[..., 3] = al.astype('uint8'); im = Image.fromarray(a); return im, im.getbbox()
for f in sorted(glob.glob(sys.argv[1] + '/*')):
    cid = f.split('/')[-1].rsplit('.', 1)[0]
    if cid not in CHARMS: continue
    width, cx, top, metal = CHARMS[cid]; im, (x0, y0, x1, y1) = cut(Image.open(f)); k = width / (x1 - x0); bar = 11
    art = im.crop((x0, y0, x1, y1)).convert('RGBa').resize((width, round((y1 - y0) * k)), Image.LANCZOS).convert('RGBA')
    at = (round(W / 2 - (cx - x0) * k), round(FOOT - bar - (top - y0) * k)); layer = Image.new('RGBA', (W, H)); layer.paste(art, at)
    shade = Image.new('RGBA', (W, H)); m = Image.new('L', (W, H)); m.paste(layer.getchannel('A').point(lambda v: v * 42 // 100), (5, 8)); shade.putalpha(m.filter(ImageFilter.GaussianBlur(6)))
    out = Image.alpha_composite(Image.alpha_composite(shade, layer), loop(metal)); out.save(f'{OUT}charm-{cid}.webp', quality=86, alpha_quality=95, method=6); print(cid, art.size, at, 'bottom', at[1] + art.height)
