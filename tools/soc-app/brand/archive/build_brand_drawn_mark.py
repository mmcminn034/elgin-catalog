# Builds all PolForge brand assets from gen.py into tools/soc-app/brand and public.
import sys, io, os, re, importlib.util
import cairosvg
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = '/workspace/soc_work/brand'
APP = '/workspace/ec-main/tools/soc-app'
BRAND = APP + '/brand'
PUB = APP + '/public'
os.makedirs(BRAND, exist_ok=True)
spec = importlib.util.spec_from_file_location('gen', HERE + '/gen.py'); gen = importlib.util.module_from_spec(spec); spec.loader.exec_module(gen)

FONT = APP + '/node_modules/@fontsource/inter/files/'
def text_path(text, size, x, y, weight_file, tracking=0):
    f = TTFont(FONT + weight_file)
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    scale = size / upm
    out = []; cx = x
    for ch in text:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (scale, 0, 0, -scale, cx, y)))
        out.append(pen.getCommands())
        cx += gs[g].width * scale + tracking
    return ' '.join(out), cx - x - tracking

def inner(svg):
    return re.sub(r'^<svg[^>]*>|</svg>$', '', svg)

def idsuffix(s, suf):
    for i in ('edge', 'fill', 'sheen', 'path', 'glow', 'spark', 'clip'):
        s = s.replace('id="%s"' % i, 'id="%s%s"' % (i, suf)).replace('url(#%s)' % i, 'url(#%s%s)' % (i, suf))
    return s

VB = (-2, -4, 106, 106)  # mark viewBox

def mark_group(theme, small, x, y, size, suf):
    s = idsuffix(inner(gen.mark(theme, small)), suf)
    k = size / VB[2]
    return '<g transform="translate(%.2f %.2f) scale(%.4f) translate(%d %d)">%s</g>' % (x, y, k, -VB[0], -VB[1], s)

# ---- master marks
for theme in ('dark', 'light'):
    open(BRAND + '/mark-%s.svg' % theme, 'w').write(gen.mark(theme))
    open(BRAND + '/mark-small-%s.svg' % theme, 'w').write(gen.mark(theme, True))

# ---- favicon: simplified small mark, dark variant (works on light and dark tab bars)
fav = gen.mark('dark', True)
open(PUB + '/favicon.svg', 'w').write(fav)
open(BRAND + '/favicon.svg', 'w').write(fav)

def png(svg, size):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=size, output_height=size))).convert('RGBA')

# favicon.ico 16/32/48
imgs = [png(fav, s) for s in (48, 32, 16)]
imgs[0].save(PUB + '/favicon.ico', format='ICO', sizes=[(16,16),(32,32),(48,48)], append_images=imgs[1:])

# apple touch icon 180: mark on solid navy square (iOS ignores transparency)
def on_bg(svg, size, bg, pad):
    base = Image.new('RGBA', (size, size), bg)
    m = png(svg, size - 2*pad)
    base.alpha_composite(m, (pad, pad))
    return base
on_bg(gen.mark('dark'), 180, (7, 12, 29, 255), 14).convert('RGB').save(PUB + '/apple-touch-icon.png')
# OG-type 512
on_bg(gen.mark('dark'), 512, (7, 12, 29, 255), 36).convert('RGB').save(PUB + '/icon-512.png')
png(gen.mark('dark'), 512).save(BRAND + '/mark-dark-512.png')
png(gen.mark('light'), 512).save(BRAND + '/mark-light-512.png')

# ---- lockups: mark + outlined "PolForge" + "VIRTUAL SOC"
for theme in ('dark', 'light'):
    word = '#f8fafc' if theme == 'dark' else '#0f172a'
    sub = '#67e8f9' if theme == 'dark' else '#0e7490'
    p1, w1 = text_path('PolForge', 40, 92, 50, 'inter-latin-700-normal.woff', -0.6)
    p2, w2 = text_path('VIRTUAL SOC', 13, 94, 71, 'inter-latin-600-normal.woff', 3.6)
    W = int(max(92 + w1, 94 + w2) + 10)
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d 88" width="%d" height="88" role="img" aria-label="PolForge Virtual SOC">' % (W, W)
           + mark_group(theme, False, 0, 2, 84, '-lk')
           + '<path d="%s" fill="%s"/><path d="%s" fill="%s"/>' % (p1, word, p2, sub)
           + '</svg>')
    open(BRAND + '/logo-lockup-on-%s.svg' % theme, 'w').write(svg)
    open(PUB + '/logo-lockup-on-%s.svg' % theme, 'w').write(svg)
print('built')
