#!/usr/bin/env python3
"""Small product photos for the site (run after every weekly catalogue update).

For every catalogue entry's cutout (photos/dekupe/x.webp) this writes
photos/thumb/x.webp (max 640px) and data/thumbs.json, which lists which
thumbs exist and which cutouts have a plain white background (only those
go into the moving outlet banner). Existing thumbs are reused.

Usage: python3 tools/make_thumbs.py   (from the repo root; needs Pillow)
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cat = json.load(open(os.path.join(ROOT, 'data/catalogue.json'), encoding='utf-8'))
os.makedirs(os.path.join(ROOT, 'photos/thumb'), exist_ok=True)

def is_white(im):
    im = im.convert('RGBA').resize((24, 24))
    w, h = im.size
    pts = [(0, 0), (w-1, 0), (0, h-1), (w-1, h-1), (w//2, 0), (w//2, h-1), (0, h//2), (w-1, h//2)]
    def light(p):
        r, g, b, a = im.getpixel(p)
        return a < 10 or min(r, g, b) > 236
    return all(light(p) for p in pts)

have, white = [], []
for x in cat:
    src = x.get('dekupe')
    if not src or not os.path.exists(os.path.join(ROOT, src)):
        continue
    name = os.path.splitext(os.path.basename(src))[0] + '.webp'
    dst = os.path.join(ROOT, 'photos/thumb', name)
    im = Image.open(os.path.join(ROOT, src))
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(os.path.join(ROOT, src)):
        t = im.copy()
        t.thumbnail((640, 640))
        if t.mode not in ('RGB', 'RGBA'):
            t = t.convert('RGBA')
        t.save(dst, 'WEBP', quality=78, method=6)
    if name not in have:
        have.append(name)
    if is_white(im) and name not in white:
        white.append(name)

json.dump({'have': sorted(have), 'white': sorted(white)}, open(os.path.join(ROOT, 'data/thumbs.json'), 'w'), separators=(',', ':'))
print(len(have), 'thumbs,', len(white), 'white cutouts')
