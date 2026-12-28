"""Procedurally paints the hide patterns. Everything here is original; no photo sources."""
import sys, numpy as np
from scipy.ndimage import gaussian_filter, zoom
from scipy.spatial import cKDTree
from PIL import Image
W, H = 1240, 1800
out = sys.argv[1]
rng = np.random.default_rng(2027)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)

def noise(scale, seed, octaves=3):
    r = np.random.default_rng(seed); a = np.zeros((H, W), np.float32); amp = 1
    for o in range(octaves):
        s = scale / 2**o; h, w = int(H/s)+3, int(W/s)+3
        n = zoom(r.standard_normal((h, w)), (H/(h-2), W/(w-2)), order=3)[:H, :W]
        a += amp*n; amp *= .5
    return a / a.std()
def hx(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], np.float32)
def mix(a, b, t): return a*(1-t[..., None]) + b*t[..., None]
def smooth(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def poisson(r, seed, stretch=1.0):
    g = np.random.default_rng(seed); pts = []
    for _ in range(14000):
        p = g.random(2)*[W+2*r, H+2*r]-r
        if all((p[0]-q[0])**2+((p[1]-q[1])*stretch)**2 > r*r for q in pts[-4000:]): pts.append(p)
    return np.array(pts)
def save(n, a): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{out}/{n}.png')
def fur(seed, ln=9):
    n = np.random.default_rng(seed).standard_normal((H, W)); n = gaussian_filter(n, (ln, .8)); return n/n.std()

f = fur(1); wx, wy = noise(60, 5, 2)*5, noise(60, 6, 2)*5
# cow
n = noise(330, 21, 4); m = smooth(.32, .36, n+f*.02+noise(40, 22, 2)*.05)
base = mix(hx('#F6EFE3'), hx('#E9DDCB'), smooth(-1.5, 2, noise(200, 3)))
save('cow', mix(base, hx('#231B19')+noise(150, 9)[..., None]*5, m) + f[..., None]*3.2)
# fawn
t = smooth(0, 1, np.abs(X/W-.5)*2+noise(200, 31)*.08)
c = mix(hx('#A9683C'), hx('#CC9563'), t)
P = poisson(118, 32, .8); g = np.random.default_rng(33); m = np.zeros((H, W), np.float32)
for x, y in P:
    a, b = g.uniform(17, 31), g.uniform(20, 38); th = g.uniform(-.5, .5)
    x0, x1, y0, y1 = [int(v) for v in (max(0, x-60), min(W, x+60), max(0, y-60), min(H, y+60))]
    if x1 <= x0 or y1 <= y0: continue
    dx, dy = X[y0:y1, x0:x1]+wx[y0:y1, x0:x1]-x, Y[y0:y1, x0:x1]+wy[y0:y1, x0:x1]-y
    u, v = dx*np.cos(th)+dy*np.sin(th), -dx*np.sin(th)+dy*np.cos(th)
    d = np.sqrt((u/a)**2+(v/b)**2); m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], 1-smooth(.72, 1.12, d+f[y0:y1, x0:x1]*.05))
save('bambi', mix(c, hx('#FBF0DD'), m*.96) + f[..., None]*4.5)
# leopard
c = mix(hx('#D9A462'), hx('#EBC68F'), smooth(-1, 1.6, noise(260, 41)))
P = poisson(128, 42, .92); g = np.random.default_rng(43); ring = np.zeros((H, W), np.float32); core = ring.copy()
for x, y in P:
    R = g.uniform(38, 50); k = g.integers(3, 5); ph = g.uniform(0, 6.28); gap = g.uniform(.18, .34)
    x0, x1, y0, y1 = [int(v) for v in (max(0, x-90), min(W, x+90), max(0, y-90), min(H, y+90))]
    if x1 <= x0 or y1 <= y0: continue
    dx, dy = X[y0:y1, x0:x1]+wx[y0:y1, x0:x1]*1.5-x, (Y[y0:y1, x0:x1]+wy[y0:y1, x0:x1]*1.5-y)*.92
    r, a = np.hypot(dx, dy), np.arctan2(dy, dx)
    seg = np.abs(((a+ph)*k/6.283) % 1-.5)*2
    w = 13*(1-smooth(1-gap*1.7, 1-gap*.5, seg))*(1+.25*np.sin(a*2+ph))
    fz = f[y0:y1, x0:x1]*1.0
    ring[y0:y1, x0:x1] = np.maximum(ring[y0:y1, x0:x1], 1-smooth(-1.5, 1.5, np.abs(r-R)-w+fz))
    core[y0:y1, x0:x1] = np.maximum(core[y0:y1, x0:x1], 1-smooth(R-10, R, r))
P2 = np.array([p for p in poisson(60, 44) if cKDTree(P).query(p)[0] > 72])
for x, y in P2: ring = np.maximum(ring, 1-smooth(8, 11, np.hypot(X+wx-x, Y+wy-y)+f)) if 0 < x < W and 0 < y < H else ring
c = mix(c, hx('#B87436'), core*.75)
save('leopard', mix(c, hx('#2A1A14'), ring) + f[..., None]*3.5)
# crocodile height: wide belly tiles in the middle, smaller round scales toward the edges
pts = []; g = np.random.default_rng(51); y = -60.
while y < H+80:
    rowh = 74; x = -40.
    off = g.uniform(0, 60)
    while x < W+60:
        e = abs((x+off)/W-.5)*2; w = 150-88*smooth(.35, .95, np.array(e))
        pts.append((x+off+w/2+g.normal(0, 5), y+g.normal(0, 5))); x += w
    y += rowh
pts = np.array(pts); T = cKDTree(pts*[.62, 1])
q = np.stack([(X+wx*1.2).ravel()*.62, (Y+wy*1.2+14*np.sin(X/W*3.14)).ravel()], 1)
d, _ = T.query(q, k=2, workers=-1); e = (d[:, 1]-d[:, 0]).reshape(H, W)
h = smooth(0, 15, e)*.72+smooth(8, 60, e)*.28
h = gaussian_filter(h, 1.3)+noise(26, 53, 3)*.012
save('croc_h', h/h.max()*255)
# fine full-grain leather height
P = rng.random((52000, 2))*[W, H]; d, _ = cKDTree(P).query(np.stack([(X+wx*.6).ravel(), (Y+wy*.6).ravel()], 1), k=2, workers=-1)
g1 = smooth(0, 3.2, (d[:, 1]-d[:, 0]).reshape(H, W)); save('grain_h', (gaussian_filter(g1, .7)*.75+.25*smooth(-2, 2, noise(120, 61, 4)))*255)
save('fur_h', 128+f*36)
