# Builds the PolForge brand assets from Mark's ORIGINAL Variant 5 artwork (brand/variant5-original.jpg).
# Step 1 (cut_mark.py) removes the off-white surround; this script derives favicons, touch icons, lockups and copies.
# The artwork itself is never redrawn or recoloured: icons only place it on a white tile.
import io, os, re, base64, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
APP = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BRAND, PUB, ASSETS = APP + '/brand', APP + '/public', APP + '/src/assets'
os.makedirs(PUB + '/brand', exist_ok=True); os.makedirs(ASSETS, exist_ok=True)
subprocess.check_call([sys.executable, BRAND + '/cut_mark.py'])
m = Image.open(BRAND + '/mark-1024.png').convert('RGBA')

def boxblur(x, r):
    k = 2 * r + 1
    p = np.pad(x, r, mode='edge'); c = np.pad(np.cumsum(np.cumsum(p, 0), 1), ((1, 0), (1, 0)))
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def simplify(img, n=256):
    """Small-size variant DERIVED from his artwork (not redrawn): the fine indigo neural lines and node dots in the light half are
    filled with the surrounding light panel colour; the shield silhouette, navy border, light/navy split and the amber spark are untouched."""
    a = np.asarray(img.resize((n, n), Image.LANCZOS)).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    lum = rgb @ np.array([.299, .587, .114], dtype=np.float32)
    line = (rgb[..., 2] - rgb[..., 0] > 22) & (lum > 70) & (lum < 232) & (al > 200)
    grown = boxblur(line.astype(np.float32), 2) > 0.02          # include the anti-aliased halo around each line
    line = grown & (lum > 70) & (lum < 248) & (rgb[..., 2] >= rgb[..., 0] - 2) & (al > 200)
    light = (lum > 205) & (al > 200) & ~line
    w = light.astype(np.float32)
    den = boxblur(w, 10)
    out = rgb.copy()
    for c in range(3):
        num = boxblur(rgb[..., c] * w, 10)
        fill = np.where(den > 1e-3, num / np.maximum(den, 1e-3), rgb[..., c])
        out[..., c] = np.where(line & (den > 0.2), fill, rgb[..., c])
    res = np.dstack([out, al]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(res, 'RGBA').resize((1024, 1024), Image.LANCZOS)

small = simplify(m)
small.resize((256, 256), Image.LANCZOS).save(BRAND + '/mark-small-256.png', optimize=True)

def tile(size, pad, radius=0.0, fill=(255, 255, 255, 255), art=None):
    art = art or m
    s = size * 8
    t = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * radius), fill=fill)
    mk = art.copy(); box = int(s * (1 - 2 * pad)); mk.thumbnail((box, box), Image.LANCZOS)
    t.alpha_composite(mk, ((s - mk.width) // 2, (s - mk.height) // 2))
    return t.resize((size, size), Image.LANCZOS)

# favicons: the full artwork on a small white rounded tile so it reads on light and dark tab bars
# 16 and 32 px use the simplified derivative (no fine neural lines); 48 px and up keep the full artwork
ico = [tile(48, 0.07, 0.22), tile(32, 0.06, 0.22, art=small), tile(16, 0.05, 0.22, art=small)]
ico[0].save(PUB + '/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[1:])
for s, im in zip((48, 32, 16), ico): im.save(PUB + '/favicon-%d.png' % s, optimize=True)
tile(180, 0.13, 0.0).convert('RGB').save(PUB + '/apple-touch-icon.png', optimize=True)
tile(512, 0.12, 0.0).convert('RGB').save(PUB + '/icon-512.png', optimize=True)

# masters + web copies
for f in ('mark-1024.png', 'mark-512.png', 'mark-256.png', 'mark-128.png', 'mark-1024.webp', 'mark-512.webp', 'mark-128.webp'):
    shutil.copy(BRAND + '/' + f, PUB + '/brand/' + f)
for f in ('mark-128.webp', 'mark-512.webp'):
    shutil.copy(BRAND + '/' + f, ASSETS + '/' + f)

# lockups: the mark image + outlined PolForge wordmark paths (Inter 700 / 600)
FONT = APP + '/node_modules/@fontsource/inter/files/'
def text_path(text, size, x, y, wf, tracking=0):
    f = TTFont(FONT + wf); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    sc = size / upm; out = []; cx = x
    for ch in text:
        g = cmap[ord(ch)]; pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, cx, y))); out.append(pen.getCommands()); cx += gs[g].width * sc + tracking
    return ' '.join(out), cx - x - tracking
mk256 = io.BytesIO(); m.resize((256, 256), Image.LANCZOS).save(mk256, 'PNG', optimize=True)
b64 = base64.b64encode(mk256.getvalue()).decode()
for theme in ('dark', 'light'):
    word = '#f8fafc' if theme == 'dark' else '#0f172a'; sub = '#e8b878' if theme == 'dark' else '#7a4716'
    p1, w1 = text_path('PolForge', 40, 92, 50, 'inter-latin-700-normal.woff', -0.6)
    p2, w2 = text_path('VIRTUAL SOC', 13, 94, 71, 'inter-latin-600-normal.woff', 3.6)
    W = int(max(92 + w1, 94 + w2) + 10)
    filt = ('<defs><filter id="rim" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0" stdDeviation="0.6" flood-color="#ffffff" flood-opacity="0.6"/><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#22d3ee" flood-opacity="0.35"/></filter></defs>' if theme == 'dark' else '')
    img = '<image x="0" y="2" width="84" height="84" href="data:image/png;base64,%s"%s/>' % (b64, ' filter="url(#rim)"' if theme == 'dark' else '')
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d 88" width="%d" height="88" role="img" aria-label="PolForge Virtual SOC">' % (W, W)
           + filt + img + '<path d="%s" fill="%s"/><path d="%s" fill="%s"/></svg>' % (p1, word, p2, sub))
    open(BRAND + '/logo-lockup-on-%s.svg' % theme, 'w').write(svg); open(PUB + '/logo-lockup-on-%s.svg' % theme, 'w').write(svg)
if os.path.exists(BRAND + '/_master-full.png'): os.remove(BRAND + '/_master-full.png')
print('built')
