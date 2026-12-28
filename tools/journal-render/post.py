"""Feathers layer edges so shadows dissolve, crops elastics, and writes web-sized WebP. usage: post.py <render dir> <public/journal>"""
import sys, glob, os, numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(src+'/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = np.array(im).astype(np.float32); H, W = a.shape[:2]
    y, x = np.mgrid[0:H, 0:W]; e = np.minimum.reduce([x, y, W-1-x, H-1-y])
    if n.startswith('charm'): a[..., 3] *= np.clip(e/(W*.16), 0, 1)**1.2 if False else np.where(a[..., :3].max(-1) < 14, np.clip(e/(W*.2), 0, 1), 1)
    elif n == 'base': a[..., 3] *= np.where(a[..., :3].max(-1) < 14, np.clip(e/(W*.09), 0, 1)*.8, 1)
    im = Image.fromarray(a.astype(np.uint8)); w = min(W, 300 if n.startswith('charm') else 1200)
    im.resize((w, round(H*w/W)), Image.LANCZOS).save(f'{dst}/{n}.webp', quality=84, method=6, alpha_quality=88)
