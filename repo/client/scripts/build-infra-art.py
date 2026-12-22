"""Draws the isometric artwork for /infrastructure (public/images/infrastructure/*.svg).
Same line weight and palette as the other product illustrations. Run by hand:
    python3 scripts/build-infra-art.py
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'images', 'infrastructure')
INK, WHITE, L1, L2, EMBER, EDEEP, TINT, LITE = '#17171a', '#ffffff', '#e8e7e4', '#d5d4cf', '#ff6301', '#a83c00', '#ffe8d9', '#ff8a4a'


class Scene:
    def __init__(self, ox, oy):
        self.ox, self.oy, self.el = ox, oy, []

    def p(self, x, y, z=0):
        return (round(self.ox + (x - y) * 0.866, 1), round(self.oy + (x + y) * 0.5 - z, 1))

    def poly(self, pts, fill, stroke=INK, w=2.5, extra=''):
        d = ' '.join(f'{a},{b}' for a, b in (self.p(*q) for q in pts))
        self.el.append(f'<polygon points="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" {extra}/>')

    def line(self, a, b, stroke=INK, w=2, dash=None):
        (x1, y1), (x2, y2) = self.p(*a), self.p(*b)
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.el.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round"{d}/>')

    def dot(self, q, r, fill, stroke=INK, w=2):
        x, y = self.p(*q)
        self.el.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>')

    def box(self, x, y, z, dx, dy, dz, top=WHITE, left=L1, right=L2, stroke=INK, w=2.5):
        X, Y, Z = x + dx, y + dy, z + dz
        self.poly([(x, Y, z), (X, Y, z), (X, Y, Z), (x, Y, Z)], left, stroke, w)
        self.poly([(X, y, z), (X, Y, z), (X, Y, Z), (X, y, Z)], right, stroke, w)
        self.poly([(x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], top, stroke, w)

    def rack(self, x, y, z, h=130, lit=(1, 4)):
        dx, dy = 46, 58
        self.box(x, y, z, dx, dy, h)
        n = int((h - 16) // 17)
        for i in range(n):
            zz = z + 10 + i * 17
            self.poly([(x + 6, y + dy, zz), (x + dx - 6, y + dy, zz), (x + dx - 6, y + dy, zz + 10), (x + 6, y + dy, zz + 10)], INK, INK, 1)
            self.dot((x + dx - 11, y + dy, zz + 5), 2.4, EMBER if i in lit else L2, 'none', 0)
        for i in range(5):
            self.line((x + dx, y + 12 + i * 8, z + 14), (x + dx, y + 12 + i * 8, z + h - 14), INK, 1.2)

    def save(self, name, vw, vh, title):
        body = '\n'.join(self.el)
        with open(os.path.join(OUT, name), 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{vw}" height="{vh}" viewBox="0 0 {vw} {vh}" fill="none"><title>{title}</title>\n{body}\n</svg>\n')


# Hero: a data hall with the agentic OS as its own slab well above it. The gap is
# large enough that the slab never overlaps a rack on screen.
s = Scene(240, 392)
s.el.append(f'<ellipse cx="270" cy="660" rx="200" ry="22" fill="{L2}" opacity="0.55"/>')
# three guides from the floor to the slab, drawn first so the racks sit in front
for x, y in ((55, 210), (55, 40), (275, 40)):
    s.line((x, y, 0), (x, y, 300), EMBER, 2, '2 9')
s.box(0, 0, -22, 330, 250, 22, top=L1, left=L2, right='#c4c2bc')
for row, y in enumerate((34, 150)):
    for col, x in enumerate((34, 104, 174, 244)):
        s.rack(x, y, 0, 112, lit=((col + row) % 5, (col * 2 + 3) % 5))
s.box(55, 40, 300, 220, 170, 16, top=TINT, left=EMBER, right=EDEEP)
# six agents on an even grid, joined by straight runs
cols, rows = (101, 165, 229), (86, 164)
for y in rows:
    s.line((cols[0], y, 317), (cols[-1], y, 317), EMBER, 2.5)
for x in cols:
    s.line((x, rows[0], 317), (x, rows[1], 317), EMBER, 2.5)
for y in rows:
    for x in cols:
        on = (x, y) in ((165, 86), (101, 164))
        s.box(x - 15, y - 15, 316, 30, 30, 18, top=LITE if on else WHITE, left=EMBER if on else L1, right=EDEEP if on else L2)
s.save('hero.svg', 540, 722, 'A data hall with the agentic operating system running above it')

# Hosting: racks carrying one OS block.
s = Scene(200, 118)
s.box(0, 0, -12, 170, 120, 12, top=L1, left=L2, right='#c4c2bc')
s.rack(30, 30, 0, 92, lit=(1, 3))
s.rack(94, 30, 0, 92, lit=(0, 2))
s.box(30, 30, 116, 110, 58, 18, top=LITE, left=EMBER, right=EDEEP)
for x in (30, 140):
    s.line((x, 88, 92), (x, 88, 116), EMBER, 2, '3 5')
s.save('hosting.svg', 400, 280, 'The operating system hosted on server racks')

# Inferencing: a row of accelerator cards, some reserved.
s = Scene(186, 92)
s.box(0, 0, -14, 200, 130, 14, top=L1, left=L2, right='#c4c2bc')
for i in range(5):
    on = i in (1, 2, 3)
    x = 18 + i * 36
    s.box(x, 18, 0, 20, 94, 82, top=LITE if on else WHITE, left=EMBER if on else L1, right=EDEEP if on else L2)
    for zz in (24, 56):
        s.dot((x + 20, 65, zz), 11, WHITE)
        s.dot((x + 20, 65, zz), 3.5, INK)
s.save('inference.svg', 400, 280, 'Accelerator cards with a committed set highlighted')

# Training: a cluster of nodes wired together.
s = Scene(200, 90)
s.box(0, 0, -12, 180, 180, 12, top=L1, left=L2, right='#c4c2bc')
c = (30, 90, 150)
for v in c:
    s.line((30, v, 2), (150, v, 2), EMBER, 2.5)
    s.line((v, 30, 2), (v, 150, 2), EMBER, 2.5)
for x, y in sorted(((x, y) for x in c for y in c), key=sum):
    mid = (x, y) == (90, 90)
    s.box(x - 18, y - 18, 0, 36, 36, 62 if mid else 34, top=LITE if mid else WHITE, left=EMBER if mid else L1, right=EDEEP if mid else L2)
s.save('training.svg', 400, 296, 'A GPU cluster wired together for model training')
