# Generates the PolForge "Variant 5" mark SVGs (original artwork, hand-authored paths).
import sys, math
OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/soc_work/brand'

# Asymmetric hexagonal shield: chamfered top-left, clipped top-right facet, longer right flank, offset bottom point.
SHIELD = "M30 10 H72 L86 24 L84 60 L52 90 L24 70 L13 43 L18 22 Z"

def star(cx, cy, R, r, pinch=1.0):
    pts = []
    for i in range(8):
        a = -math.pi/2 + i*math.pi/4
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad*math.cos(a), cy + rad*math.sin(a)))
    return "M" + " L".join("%.2f %.2f" % p for p in pts) + " Z"

def mark(theme='dark', small=False):
    light = theme == 'light'
    edge_a, edge_b = ('#0e7490', '#155e75') if light else ('#67e8f9', '#0891b2')
    path_a, path_b = ('#22d3ee', '#38bdf8') if not light else ('#22d3ee', '#38bdf8')
    d = []
    d.append('<defs>')
    d.append('<linearGradient id="edge" x1="13" y1="10" x2="86" y2="90" gradientUnits="userSpaceOnUse"><stop stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (edge_a, edge_b))
    d.append('<linearGradient id="fill" x1="30" y1="10" x2="66" y2="90" gradientUnits="userSpaceOnUse"><stop stop-color="#1b2a5c"/><stop offset=".55" stop-color="#101a3d"/><stop offset="1" stop-color="#070c1d"/></linearGradient>')
    d.append('<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>')
    d.append('<linearGradient id="path" x1="16" y1="80" x2="82" y2="18" gradientUnits="userSpaceOnUse"><stop stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (path_a, path_b))
    d.append('<radialGradient id="glow"><stop stop-color="#ffb547" stop-opacity=".8"/><stop offset=".4" stop-color="#ffb547" stop-opacity=".3"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>')
    d.append('<linearGradient id="spark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".5" stop-color="#fff1cf"/><stop offset="1" stop-color="#ffb547"/></linearGradient>')
    d.append('<clipPath id="clip"><path d="%s"/></clipPath>' % SHIELD)
    d.append('</defs>')
    sw = 3.4 if not small else 4.6
    d.append('<path d="%s" fill="url(#fill)" stroke="url(#edge)" stroke-width="%s" stroke-linejoin="round"/>' % (SHIELD, sw))
    if not small:
        d.append('<path d="%s" fill="url(#sheen)" clip-path="url(#clip)"/>' % "M0 0 H100 V46 H0 Z")
    node_fill = '#cffafe'
    if small:
        d.append('<g fill="none" stroke="url(#path)" stroke-width="7" stroke-linecap="round">')
        d.append('<path d="M24 64 C36 62 42 50 54 46 C63 43 68 36 75 28"/>')
        d.append('<path d="M30 78 C40 75 46 68 56 65"/>')
        d.append('</g>')
        d.append('<g fill="%s"><circle cx="24" cy="64" r="5"/><circle cx="30" cy="78" r="5"/></g>' % node_fill)
    else:
        d.append('<g fill="none" stroke="url(#path)" stroke-width="3.2" stroke-linecap="round">')
        # main flowing pathway sweeping from lower left up toward the spark
        d.append('<path d="M21 63 C32 64 36 52 46 48 C56 44 60 34 70 29 C74 27 76 25 78 22"/>')
        # upper branch flowing into the main pathway
        d.append('<path d="M27 34 C35 35 40 43 46 48"/>')
        # lower flowing pathway
        d.append('<path d="M29 77 C39 76 43 67 52 64 C61 61 66 55 74 50"/>')
        # short top trace
        d.append('<path d="M44 21 C46 27 52 28 56 33"/>')
        d.append('</g>')
        d.append('<g fill="%s">' % node_fill)
        for (x, y, r) in [(21,63,3.4),(27,34,3.1),(29,77,3.1),(44,21,2.7),(46,48,3.7),(52,64,2.9),(56,33,2.6),(74,50,2.9)]:
            d.append('<circle cx="%s" cy="%s" r="%s"/>' % (x, y, r))
        d.append('</g>')
    cx, cy = 80, 20
    R, r = (16.5, 4.6) if not small else (18.5, 5.6)
    d.append('<circle cx="%d" cy="%d" r="%d" fill="url(#glow)"/>' % (cx, cy, 21 if not small else 23))
    outline = ' stroke="#9a4a06" stroke-width="1.3" stroke-linejoin="round"' if light else ''
    d.append('<path d="%s" fill="url(#spark)"%s/>' % (star(cx, cy, R, r), outline))
    if not small:
        d.append('<path d="%s" fill="#ffd58a" opacity=".95"/>' % star(64, 13.5, 3.8, 1.1))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 106 106" width="106" height="106">' + ''.join(d) + '</svg>'

for theme in ('dark', 'light'):
    open('%s/mark-%s.svg' % (OUT, theme), 'w').write(mark(theme))
    open('%s/mark-small-%s.svg' % (OUT, theme), 'w').write(mark(theme, True))
print('ok')
