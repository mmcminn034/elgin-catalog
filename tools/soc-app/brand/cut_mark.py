# Cut Mark's original Variant 5 artwork out of its off-white surround. Artwork pixels are never recoloured except
# the 2px anti-alias ring at the silhouette edge, which is decontaminated from the off-white background.
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'variant5-original.jpg')
OUT = os.path.dirname(os.path.abspath(__file__))
im = Image.open(SRC).convert('RGB'); a = np.asarray(im).astype(np.float32)
H, W, _ = a.shape
near = (a.min(axis=2) >= 236)
from collections import deque
bg = np.zeros((H, W), bool)
dq = deque()
for x in range(W):
    for y in (0, H - 1):
        if near[y, x] and not bg[y, x]: bg[y, x] = True; dq.append((y, x))
for y in range(H):
    for x in (0, W - 1):
        if near[y, x] and not bg[y, x]: bg[y, x] = True; dq.append((y, x))
while dq:
    y, x = dq.popleft()
    for ny, nx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
        if 0 <= ny < H and 0 <= nx < W and near[ny, nx] and not bg[ny, nx]:
            bg[ny, nx] = True; dq.append((ny, nx))
fg = ~bg
print('bg frac', bg.mean(), 'enclosed near-white kept as artwork px:', int((near & fg).sum()))
B = np.median(a[bg], axis=0); print('bg colour', B)
bgimg = Image.fromarray((bg * 255).astype(np.uint8), 'L')
dil = np.asarray(bgimg.filter(ImageFilter.MaxFilter(5))) > 0   # within 2px of background
ring = fg & dil
interior = fg & ~ring
w = interior.astype(np.float32)
def boxblur(x, r):
    k = 2 * r + 1
    p = np.pad(x, r, mode='edge'); c = np.cumsum(np.cumsum(p, 0), 1)
    c = np.pad(c, ((1, 0), (1, 0)))
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)
def blur(x, r=5):
    return np.asarray(Image.fromarray(x, 'F').filter(ImageFilter.BoxBlur(r))) if False else __import__('numpy').asarray(Image.fromarray(x.astype('float32'), mode='F').filter(ImageFilter.BoxBlur(r))) if False else boxblur(x, r)
num = np.stack([blur((a[..., c] * w).astype(np.float32), 5) for c in range(3)], axis=2)
den = blur(w, 5)[..., None]
F = np.where(den > 1e-4, num / np.maximum(den, 1e-4), a)
alpha = np.where(fg, 1.0, 0.0).astype(np.float32)
out = a.copy()
d = B[None, None, :] - F
ok = (d.max(axis=2) > 25) & ring
ac = np.clip(((B[None, None, :] - a) / np.maximum(d, 1.0)), 0, 1)
# average over channels with strong contrast
wt = (d > 20).astype(np.float32)
al = (ac * wt).sum(axis=2) / np.maximum(wt.sum(axis=2), 1)
al = np.where(al > 0.92, 1.0, al)
alpha = np.where(ok, al, alpha)
out = np.where(ok[..., None], F, out)
# ring px in low-contrast areas (light facet): keep opaque but drop the 1px outermost line next to bg to avoid white fringe
fringe = ring & ~ok & (np.asarray(bgimg.filter(ImageFilter.MaxFilter(3))) > 0)
alpha = np.where(fringe, 0.5, alpha)
rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
ys, xs = np.where(alpha > 0.02)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
print('bbox', x0, y0, x1, y1, 'size', x1 - x0, y1 - y0)
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
side = int(max(x1 - x0, y1 - y0) * 1.06)  # ~3% padding each side
box = (int(cx - side / 2), int(cy - side / 2), int(cx - side / 2) + side, int(cy - side / 2) + side)
sq = img.crop(box)
os.makedirs(OUT, exist_ok=True)
pass
sq.save(OUT + '/_master-full.png')
for s in (1024, 512, 256, 128):
    sq.resize((s, s), Image.LANCZOS).save(OUT + '/mark-%d.png' % s, optimize=True)
sq.resize((1024, 1024), Image.LANCZOS).save(OUT + '/mark-1024.webp', quality=88, method=6)
sq.resize((512, 512), Image.LANCZOS).save(OUT + '/mark-512.webp', quality=88, method=6)
sq.resize((128, 128), Image.LANCZOS).save(OUT + '/mark-128.webp', quality=92, method=6)
# halo check sheet
sheet = Image.new('RGB', (1500, 520), (10, 15, 36))
for i, bgc in enumerate([(10, 15, 36), (255, 255, 255), (128, 128, 128)]):
    t = Image.new('RGB', (500, 520), bgc); m5 = sq.resize((480, 480), Image.LANCZOS); t.paste(m5, (10, 20), m5); sheet.paste(t, (500 * i, 0))
sheet.save('/tmp/cut_sheet.png')
zoom = sq.crop((int(sq.width*0.18), int(sq.height*0.05), int(sq.width*0.50), int(sq.height*0.30))).resize((960, 720), Image.NEAREST)
z = Image.new('RGB', (1920, 720)); a1 = Image.new('RGB', (960, 720), (10,15,36)); a1.paste(zoom,(0,0),zoom); a2 = Image.new('RGB', (960, 720), (255,255,255)); a2.paste(zoom,(0,0),zoom)
z.paste(a1,(0,0)); z.paste(a2,(960,0)); z.save('/tmp/cut_zoom.png')
