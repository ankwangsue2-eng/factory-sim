#!/usr/bin/env python3
# 19차 17F 바 -> 장애인 화장실 : 안1·안2 평면 도안 (바뀌기 전 -> 후). 북쪽 위, 동쪽 오른쪽 (광수 사진과 같은 방향)
import json, math
from PIL import Image, ImageDraw, ImageFont

SPEC = '/home/claude/ws/wt-a9/lab/gpt/spec/17F_walls_doors.json'
OUT = '/home/claude/review/회의/19차_17F바_장애인화장실/'
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'

X0, X1, Z0, Z1 = 326.6, 337.0, -54.6, -43.6
S = 105                      # px / m
PW, PH = int((X1 - X0) * S), int((Z1 - Z0) * S)
M, TOP = 30, 170
W, H = PW * 2 + M * 3 + 60, PH + TOP + 330

def F(n): return ImageFont.truetype(FONT, n)

# 곡면 유리 안쪽 면 X (전문가 2 표)
GL = [(-44.6, 335.99), (-45.0, 335.97), (-46.0, 335.89), (-47.0, 335.74), (-47.6, 335.62), (-48.5, 335.35),
      (-49.5, 334.97), (-50.5, 334.52), (-51.5, 333.95), (-52.5, 333.19), (-53.5, 332.35)]
def gx(z):
    for (za, xa), (zb, xb) in zip(GL, GL[1:]):
        if za >= z >= zb:
            t = (z - za) / (zb - za); return xa + t * (xb - xa)
    return GL[-1][1]
def glass_pts(za, zb, off=0.0, n=14):
    return [(gx(za + (zb - za) * i / n) - off, za + (zb - za) * i / n) for i in range(n + 1)]

d = json.load(open(SPEC))
BASE = []
for w in d['walls']:
    hx, hz = w['dx'] * w['length_m'] / 2, w['dz'] * w['length_m'] / 2
    BASE.append([w['cx'] - hx, w['cz'] - hz, w['cx'] + hx, w['cz'] + hz, w['thick_m'], w['height_m']])

def same(a, b): return all(abs(p - q) < 0.02 for p, q in zip(a, b))

class P:
    def __init__(s, img, ox, top=TOP):
        s.d = ImageDraw.Draw(img, 'RGBA'); s.ox = ox; s.img = img; s.top = top
    def p(s, x, z): return (s.ox + (x - X0) * S, s.top + (z - Z0) * S)
    def poly(s, pts, fill, outline=None, w=2):
        s.d.polygon([s.p(*q) for q in pts], fill=fill, outline=outline, width=w)
    def rect(s, xa, za, xb, zb, fill, outline=None, w=2):
        s.poly([(xa, za), (xb, za), (xb, zb), (xa, zb)], fill, outline, w)
    def line(s, pts, col, w=3):
        s.d.line([s.p(*q) for q in pts], fill=col, width=w)
    def wall(s, xa, za, xb, zb, t, col=(70, 60, 52)):
        dx, dz = xb - xa, zb - za; L = math.hypot(dx, dz) or 1
        nx, nz = -dz / L * t / 2, dx / L * t / 2
        s.poly([(xa + nx, za + nz), (xb + nx, zb + nz), (xb - nx, zb - nz), (xa - nx, za - nz)], col)
    def text(s, x, z, t, size=22, col=(20, 20, 20), anchor='mm', bg=None):
        f = F(size); X, Y = s.p(x, z)
        if bg:
            bb = s.d.multiline_textbbox((X, Y), t, font=f, anchor=anchor, align='center', spacing=2)
            s.d.rounded_rectangle([bb[0] - 5, bb[1] - 3, bb[2] + 5, bb[3] + 3], 6, fill=bg)
        s.d.multiline_text((X, Y), t, font=f, fill=col, anchor=anchor, align='center', spacing=2)
    def circle(s, x, z, r, col, dash=True, fill=None):
        cx, cy = s.p(x, z); R = r * S
        if fill: s.d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=fill)
        n = 36
        for i in range(n):
            if dash and i % 2: continue
            a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
            s.d.line([(cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))], fill=col, width=4)
    def arrow(s, xa, za, xb, zb, col, w=5):
        s.line([(xa, za), (xb, zb)], col, w)
        A, B = s.p(xa, za), s.p(xb, zb); ang = math.atan2(B[1] - A[1], B[0] - A[0]); L = 16
        s.d.polygon([B, (B[0] - L * math.cos(ang - .45), B[1] - L * math.sin(ang - .45)),
                     (B[0] - L * math.cos(ang + .45), B[1] - L * math.sin(ang + .45))], fill=col)
    def dim(s, xa, za, xb, zb, t, size=19, col=(180, 30, 30), off=(0, 0)):
        s.line([(xa, za), (xb, zb)], col, 2)
        for (x, z) in ((xa, za), (xb, zb)):
            X, Y = s.p(x, z); s.d.ellipse([X - 4, Y - 4, X + 4, Y + 4], fill=col)
        s.text((xa + xb) / 2 + off[0], (za + zb) / 2 + off[1], t, size, col, bg=(255, 255, 255, 225))
    def toilet(s, x, z, face):  # face = 변기가 보는 방향 'S','N','E','W'
        w, dpt = 0.4, 0.68
        if face in 'NS':
            zb = z - dpt / 2 if face == 'S' else z + dpt / 2
            s.rect(x - w / 2, zb - (0.18 if face == 'S' else 0), x + w / 2, zb + (0.18 if face == 'N' else 0), (255, 255, 255), (60, 60, 60))
            cx, cy = s.p(x, z + (0.08 if face == 'S' else -0.08)); R = 0.2 * S
            s.d.ellipse([cx - R * 0.95, cy - R * 1.15, cx + R * 0.95, cy + R * 1.15], fill=(255, 255, 255), outline=(60, 60, 60), width=2)
        else:
            xb = x + dpt / 2 if face == 'W' else x - dpt / 2
            s.rect(xb - (0.18 if face == 'E' else 0), z - w / 2, xb + (0.18 if face == 'W' else 0), z + w / 2, (255, 255, 255), (60, 60, 60))
            cx, cy = s.p(x + (-0.08 if face == 'W' else 0.08), z); R = 0.2 * S
            s.d.ellipse([cx - R * 1.15, cy - R * 0.95, cx + R * 1.15, cy + R * 0.95], fill=(255, 255, 255), outline=(60, 60, 60), width=2)
    def sink(s, xa, za, xb, zb):
        s.rect(xa, za, xb, zb, (235, 240, 245), (60, 60, 60))
        s.circle((xa + xb) / 2, (za + zb) / 2, 0.12, (90, 110, 130), dash=False)
    def grab(s, xa, za, xb, zb): s.line([(xa, za), (xb, zb)], (25, 40, 60), 7)
    def button(s, x, z, label=None, lpos=None):
        X, Y = s.p(x, z); R = 11
        s.d.ellipse([X - R, Y - R, X + R, Y + R], fill=(30, 90, 168), outline=(255, 255, 255), width=3)
        if label: s.text(lpos[0], lpos[1], label, 17, (30, 90, 168), bg=(255, 255, 255, 230))
    def bell(s, x, z):
        X, Y = s.p(x, z); s.d.rectangle([X - 7, Y - 7, X + 7, Y + 7], fill=(215, 38, 61))
    def strobe(s, x, z):
        X, Y = s.p(x, z)
        for a in range(0, 360, 45):
            r = math.radians(a); s.d.line([(X + 6 * math.cos(r), Y + 6 * math.sin(r)), (X + 14 * math.cos(r), Y + 14 * math.sin(r))], fill=(255, 59, 48), width=3)
        s.d.ellipse([X - 5, Y - 5, X + 5, Y + 5], fill=(255, 59, 48))
    def slide(s, xa, za, xb, zb, lx0, lz0, lx1, lz1, col=(46, 90, 71)):
        """문 구멍(xa..xb) + 열린 문짝(lx0..lx1) + 미는 화살표"""
        s.wall(xa, za, xb, zb, 0.14, (255, 255, 255))
        s.line([(xa, za), (xb, zb)], (46, 90, 71, 110), 2)
        s.wall(lx0, lz0, lx1, lz1, 0.07, col)
        s.arrow((xa + xb) / 2, (za + zb) / 2, (lx0 + lx1) / 2, (lz0 + lz1) / 2, (230, 120, 0), 4)
    def hatch(s, pts, col=(120, 120, 120, 150)):
        xs = [q[0] for q in pts]; zs = [q[1] for q in pts]
        mask = Image.new('L', s.img.size, 0); md = ImageDraw.Draw(mask)
        md.polygon([s.p(*q) for q in pts], fill=255)
        lay = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        X0p, Y0p = s.p(min(xs), min(zs)); X1p, Y1p = s.p(max(xs), max(zs))
        for k in range(int(X0p - (Y1p - Y0p)), int(X1p), 14):
            ld.line([(k, Y1p), (k + (Y1p - Y0p), Y0p)], fill=col, width=2)
        s.img.paste(lay, (0, 0), Image.composite(lay, Image.new('RGBA', s.img.size, (0, 0, 0, 0)), mask).split()[3])
        s.poly(pts, None, (90, 90, 90), 2)

def base_floor(pp, walls):
    # 바닥 칠: 화장실 앞(로비), 남자 화장실, 바
    pp.rect(328.2, -47.6, 333.2, -44.6, (230, 220, 203))
    pp.rect(328.2, -54.7, 332.2, -47.6, (207, 198, 182))
    pp.rect(331.0, -49.8, 333.2, -47.6, (207, 198, 182))
    pp.rect(326.6, -54.6, 328.2, -47.0, (207, 198, 182))
    for wv in walls:
        xa, za, xb, zb, t, h = wv
        if max(xa, xb) < X0 - 1 or min(za, zb) > Z1 + 1 or max(za, zb) < Z0 - 1: continue
        glass = (t >= 0.34 and h < 2 and not (abs(za + 44.425) < 0.01 and abs(zb + 44.425) < 0.01))
        pp.wall(xa, za, xb, zb, t, (150, 200, 225) if glass else (70, 60, 52))

def common_labels(pp):
    pp.text(330.0, -51.6, '남자 화장실\n(대변기 칸 4)', 20, (90, 80, 70))
    pp.text(327.4, -51.0, '여자\n화장실', 20, (90, 80, 70))
    pp.text(329.6, -47.2, '남자 입구', 16, (90, 80, 70))
    pp.text(330.2, -45.35, '화장실 앞 (깊이 3.0m)', 21, (90, 80, 70))
    pp.text(336.55, -50.2, '곡면\n유리벽', 19, (40, 110, 150))
    pp.text(331.2, -44.0, '남쪽 = 경사 지붕 밑', 16, (110, 100, 90))
    # 남자 대변기 칸 표시
    for i in range(4):
        z = -49.8 - i * 1.0
        pp.rect(330.6, z - 1.0, 332.2, z, None, (150, 140, 125), 1)

def before(pp):
    base_floor(pp, BASE)
    # 바
    bar = [(333.25, -44.6)] + glass_pts(-44.6, -49.8) + [(334.9, -49.8), (332.25, -49.8), (332.25, -53.4)] + glass_pts(-53.3, -49.8)[::-1][:0]
    barpts = [(333.25, -44.6)] + glass_pts(-44.6, -53.4) + [(332.25, -53.4), (332.25, -49.85), (333.25, -49.85)]
    pp.poly(barpts, (47, 74, 60, 200))
    # 카운터 + 의자 7
    cnt = [(gx(z) - 0.55, z) for z in (-45.3, -46.5, -47.7, -48.9, -49.6)] + [(gx(z) - 1.05, z) for z in (-49.6, -48.9, -47.7, -46.5, -45.3)]
    pp.poly(cnt, (168, 138, 78), (90, 70, 40))
    for i in range(7):
        z = -45.5 - i * 0.6; pp.circle(gx(z) - 1.4, z, 0.17, (30, 30, 30), dash=False, fill=(46, 120, 80))
    pp.wall(333.2, -45.2, 333.2, -47.0, 0.14, (230, 220, 203))
    pp.text(333.05, -51.3, '전망 바\n7석', 24, (255, 255, 255))
    pp.text(333.55, -46.1, '트인\n입구\n1.8m', 15, (255, 255, 255), bg=(47, 74, 60, 230))
    # 지금 장애인·가족실 : 3D(a19)는 여닫이 2짝
    pp.text(332.1, -49.0, '장애인·가족\n화장실\n2.1×2.1m\n(남녀 공용 1칸)', 17, (60, 40, 120))
    pp.toilet(332.75, -49.35, 'S'); pp.sink(331.1, -48.6, 331.6, -48.0)
    pp.wall(331.5, -47.6, 332.7, -47.6, 0.14, (230, 220, 203))
    for (hx, sgn) in ((331.5, 1), (332.7, -1)):
        X, Y = pp.p(hx, -47.6); R = 0.6 * S
        if sgn == 1: pp.d.pieslice([X - R, Y - R, X + R, Y + R], 0, 90, fill=(140, 90, 60, 80), outline=(140, 90, 60), width=3)
        else: pp.d.pieslice([X - R, Y - R, X + R, Y + R], 90, 180, fill=(140, 90, 60, 80), outline=(140, 90, 60), width=3)
    pp.text(332.1, -46.55, '여닫이 2짝\n(한 짝 0.6m)', 16, (140, 60, 30), bg=(255, 255, 255, 220))
    common_labels(pp)
    pp.dim(333.25, -45.0, 335.97, -45.0, '2.7m', off=(0, -0.22))
    pp.dim(333.25, -49.5, 334.97, -49.5, '1.7m', off=(0, 0.25))
    pp.text(335.6, -53.3, '바 길이 약 9m\n북쪽 끝은 폭 1m 아래', 16, (180, 30, 30), bg=(255, 255, 255, 220))

def mod_walls(remove, add):
    out = [w for w in BASE if not any(same(w[:4], r) or same(w[:4], [r[2], r[3], r[0], r[1]]) for r in remove)]
    return out + [[*a, 0.1, 2.7] for a in add]

def wall_ends(cx, cz, dx, dz, L):
    return [cx - dx * L / 2, cz - dz * L / 2, cx + dx * L / 2, cz + dz * L / 2]

W_BAR_S = wall_ends(333.2, -44.9, 0, -1, 0.6)
W_BAR_N = wall_ends(333.2, -48.4, 0, -1, 2.8)

def after1(pp):
    walls = mod_walls([W_BAR_S, W_BAR_N],
                      [[333.2, -44.6, 333.2, -45.05], [333.2, -46.15, 333.2, -47.6],      # 여자실 서벽(문 구멍 −45.05~−46.15)
                       [333.2, -47.6, gx(-47.6) + 0.1, -47.6],                            # 여/남 사이 벽
                       [333.2, -49.8, gx(-49.8) + 0.1, -49.8]])                           # 남자실 북벽 → 유리까지
    base_floor(pp, walls)
    # 방 바닥
    fem = [(333.25, -44.6)] + glass_pts(-44.6, -47.55) + [(333.25, -47.55)]
    pp.poly(fem, (255, 228, 235))
    male = [(331.05, -47.65), (gx(-47.65), -47.65)] + glass_pts(-47.65, -49.75)[1:] + [(331.05, -49.75)]
    pp.poly(male, (222, 235, 255))
    ps = [(332.25, -49.85)] + glass_pts(-49.85, -53.4) + [(332.25, -53.4)]
    pp.hatch(ps)
    pp.text(333.3, -51.6, '배관실(PS)\n손님 못 들어감', 17, (60, 60, 60), bg=(255, 255, 255, 210))
    # 다시 벽 (바닥 위에)
    for wv in walls:
        if 330.9 <= min(wv[0], wv[2]) and max(wv[1], wv[3]) <= -44.4 and wv[5] > 2: pp.wall(*wv[:5])
    # 유리 앞 배관 라이닝 0.35
    for za, zb in ((-44.6, -47.55), (-47.65, -49.75)):
        pp.poly(glass_pts(za, zb, 0.0) + glass_pts(za, zb, 0.35)[::-1], (180, 170, 150), (120, 110, 95), 1)
    # 여자실
    pp.slide(333.2, -45.05, 333.2, -46.15, 333.3, -46.15, 333.3, -47.25)
    pp.button(333.08, -46.35, '버튼', (332.55, -46.35))
    pp.button(333.33, -44.85)
    pp.toilet(334.95, -47.15, 'S'); pp.grab(gx(-47.15) - 0.36, -46.55, gx(-47.15) - 0.36, -47.45)
    pp.circle(334.2, -45.7, 0.75, (30, 90, 168))
    pp.sink(gx(-45.6) - 0.9, -45.9, gx(-45.6) - 0.36, -45.3)
    pp.rect(333.6, -44.75, 334.4, -44.63, (200, 170, 120))
    pp.bell(334.55, -47.45); pp.strobe(334.2, -46.75)
    pp.text(334.25, -45.95, '여자\n장애인', 25, (180, 30, 80))
    pp.text(334.2, -45.15, '회전 1.5m', 14, (30, 90, 168))
    # 남자실(옛 장애인실 + 동쪽으로 넓힘)
    pp.slide(331.55, -47.6, 332.65, -47.6, 332.65, -47.7, 333.25, -47.7)
    pp.button(331.35, -47.5, '버튼', (331.35, -47.05))
    pp.toilet(334.3, -49.38, 'S'); pp.grab(gx(-49.4) - 0.36, -48.9, gx(-49.4) - 0.36, -49.7)
    pp.circle(331.95, -48.6, 0.75, (30, 90, 168))
    pp.sink(332.5, -49.75, 333.05, -49.2)
    pp.rect(331.07, -47.9, 331.2, -49.7, (200, 170, 120))
    pp.bell(334.75, -48.9); pp.strobe(332.9, -48.3)
    pp.text(333.6, -48.55, '남자\n장애인', 25, (30, 70, 160))
    pp.text(331.95, -48.6, '회전\n1.5m', 14, (30, 90, 168))
    pp.text(331.55, -49.45, '성인 교환대', 12, (120, 90, 40))
    common_labels(pp)
    pp.dim(333.25, -44.85, gx(-44.85), -44.85, '', col=(180, 30, 30))
    pp.text(335.4, -44.35, '폭 2.4~2.7m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.dim(335.8, -44.6, 335.8, -47.55, '', col=(180, 30, 30))
    pp.dim(331.05, -50.1, gx(-49.75), -50.1, '길이 3.9~4.6m', 15, off=(0, 0.0))
    pp.text(336.35, -46.1, '깊이\n2.95m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.dim(330.85, -47.65, 330.85, -49.75, '', col=(180, 30, 30))
    pp.text(330.45, -48.7, '2.1m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.text(331.5, -51.0, '', 10)

def after2(pp):
    walls = mod_walls([W_BAR_S],
                      [[333.2, -44.6, 333.2, -45.25], [333.2, -46.15, 333.2, -46.55], [333.2, -47.45, 333.2, -47.6],
                       [333.2, -46.4, gx(-46.4) + 0.1, -46.4],
                       [333.2, -49.8, gx(-49.8) + 0.1, -49.8]])
    walls = [w for w in walls if not same(w[:4], W_BAR_N)] + [[333.2, -47.6, 333.2, -49.8, 0.1, 2.7]]
    base_floor(pp, walls)
    fem = [(333.25, -44.6)] + glass_pts(-44.6, -46.35) + [(333.25, -46.35)]
    pp.poly(fem, (255, 228, 235))
    male = [(333.25, -46.45)] + glass_pts(-46.45, -49.75) + [(333.25, -49.75)]
    pp.poly(male, (222, 235, 255))
    fam = [(331.05, -47.65), (333.15, -47.65), (333.15, -49.75), (331.05, -49.75)]
    pp.poly(fam, (240, 232, 210))
    ps = [(332.25, -49.85)] + glass_pts(-49.85, -53.4) + [(332.25, -53.4)]
    pp.hatch(ps)
    pp.text(333.3, -51.6, '배관실(PS)\n손님 못 들어감', 17, (60, 60, 60), bg=(255, 255, 255, 210))
    for wv in walls:
        if 330.9 <= min(wv[0], wv[2]) and max(wv[1], wv[3]) <= -44.4 and wv[5] > 2: pp.wall(*wv[:5])
    pp.poly(glass_pts(-44.6, -46.35) + glass_pts(-44.6, -46.35, 0.35)[::-1], (180, 170, 150), (120, 110, 95), 1)
    pp.poly(glass_pts(-46.45, -49.75) + glass_pts(-46.45, -49.75, 0.2)[::-1], (180, 170, 150), (120, 110, 95), 1)
    # 여자실 (남쪽, 2연동 문짝은 로비 쪽 남으로)
    pp.slide(333.2, -45.25, 333.2, -46.15, 333.1, -44.7, 333.1, -45.25)
    pp.button(333.08, -46.33, '버튼(여)', (332.35, -46.0))
    pp.toilet(gx(-45.9) - 0.35 - 0.34, -45.9, 'W'); pp.grab(334.75, -46.3, 335.45, -46.3)
    pp.circle(334.05, -45.48, 0.75, (30, 90, 168))
    pp.sink(333.25, -44.65, 333.75, -45.2)
    pp.bell(335.0, -46.25); pp.strobe(334.6, -45.0)
    pp.text(334.35, -45.6, '여자\n장애인', 23, (180, 30, 80))
    # 남자실 (북쪽, 2연동 문짝은 방 안쪽 북으로)
    pp.slide(333.2, -46.55, 333.2, -47.45, 333.3, -47.45, 333.3, -48.0)
    pp.button(333.0, -47.5, '버튼(남)', (332.35, -46.95))
    pp.toilet(333.7, -49.38, 'S'); pp.grab(333.3, -48.9, 333.3, -49.7)
    pp.circle(334.2, -47.8, 0.75, (30, 90, 168))
    pp.sink(gx(-46.9) - 0.75, -47.2, gx(-46.9) - 0.2, -46.6)
    pp.bell(333.35, -48.6); pp.strobe(334.2, -48.9)
    pp.text(334.2, -47.95, '남자\n장애인', 23, (30, 70, 160))
    # 가족·유아실 (지금 방 그대로, 문만 자동 미닫이)
    pp.slide(331.55, -47.6, 332.65, -47.6, 330.95, -47.5, 331.5, -47.5)
    pp.text(332.1, -48.75, '가족·유아실\n(지금 방 그대로)\n2.1×2.1m', 16, (110, 80, 30))
    common_labels(pp)
    pp.dim(333.25, -44.85, gx(-44.85) - 0.35, -44.85, '', col=(180, 30, 30))
    pp.text(335.55, -44.3, '깊이 2.3m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.dim(335.9, -44.6, 335.9, -46.35, '', col=(180, 30, 30))
    pp.text(336.4, -45.5, '폭\n1.75m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.dim(335.75, -46.45, 335.0, -49.75, '', col=(180, 30, 30))
    pp.text(336.1, -48.4, '길이\n3.3m', 15, (180, 30, 30), bg=(255, 255, 255, 220))
    pp.text(332.55, -45.35, '문 통과 0.9m씩', 14, (46, 90, 71), bg=(255, 255, 255, 220))

def legend(dr, y):
    f = F(20); x = 40
    items = [('ring', '휠체어 회전 원 1.5m'), ('btn', '자동문 누름 버튼(높이 0.9m)'), ('arrow', '자동 미닫이 문짝 열리는 쪽'),
             ('bell', '비상벨(0.75m + 바닥 0.2m)'), ('strobe', '점멸등'), ('grab', '고정 손잡이'), ('lin', '배관 라이닝(유리 앞)'), ('ps', '배관실')]
    for k, t in items:
        if k == 'ring': dr.ellipse([x, y - 12, x + 24, y + 12], outline=(30, 90, 168), width=3)
        if k == 'btn': dr.ellipse([x + 1, y - 11, x + 23, y + 11], fill=(30, 90, 168))
        if k == 'arrow': dr.line([(x, y), (x + 20, y)], fill=(230, 120, 0), width=4); dr.polygon([(x + 26, y), (x + 16, y - 7), (x + 16, y + 7)], fill=(230, 120, 0))
        if k == 'bell': dr.rectangle([x + 5, y - 7, x + 19, y + 7], fill=(215, 38, 61))
        if k == 'strobe': dr.ellipse([x + 6, y - 6, x + 18, y + 6], fill=(255, 59, 48))
        if k == 'grab': dr.line([(x, y), (x + 24, y)], fill=(25, 40, 60), width=7)
        if k == 'lin': dr.rectangle([x, y - 8, x + 24, y + 8], fill=(180, 170, 150))
        if k == 'ps': dr.rectangle([x, y - 10, x + 24, y + 10], outline=(90, 90, 90), width=2); dr.line([(x, y + 10), (x + 20, y - 10)], fill=(120, 120, 120), width=2)
        dr.text((x + 32, y), t, font=f, fill=(30, 30, 30), anchor='lm')
        x += 32 + dr.textlength(t, font=f) + 30
        if x > W - 330: x = 40; y += 40

def make(name, title, sub, after_fn, after_title, notes):
    img = Image.new('RGB', (W, H), (255, 255, 255)); dr = ImageDraw.Draw(img)
    dr.text((W / 2, 40), title, font=F(40), fill=(20, 20, 20), anchor='mm')
    dr.text((W / 2, 92), sub, font=F(22), fill=(80, 80, 80), anchor='mm')
    oxA, oxB = M, M * 2 + PW + 60
    dr.text((oxA + PW / 2, 140), '바뀌기 전 (지금)', font=F(30), fill=(120, 120, 120), anchor='mm')
    dr.text((oxB + PW / 2, 140), after_title, font=F(30), fill=(200, 40, 40), anchor='mm')
    for ox, fn in ((oxA, before), (oxB, after_fn)):
        sub = Image.new('RGB', (PW, PH), (255, 255, 255)); fn(P(sub, 0, 0)); img.paste(sub, (ox, TOP))
    dr.rectangle([oxA, TOP, oxA + PW, TOP + PH], outline=(170, 170, 170), width=2)
    dr.rectangle([oxB, TOP, oxB + PW, TOP + PH], outline=(200, 40, 40), width=4)
    ax = oxA + PW + 8; ay = TOP + PH / 2
    dr.polygon([(ax, ay - 40), (ax + 44, ay), (ax, ay + 40)], fill=(200, 40, 40))
    # 북쪽 표시
    for ox in (oxA, oxB):
        dr.polygon([(ox + 40, TOP + 18), (ox + 28, TOP + 50), (ox + 52, TOP + 50)], fill=(40, 40, 40))
        dr.text((ox + 40, TOP + 66), '북', font=F(20), fill=(40, 40, 40), anchor='mm')
    legend(dr, TOP + PH + 35)
    y = TOP + PH + 125
    for n in notes:
        dr.text((40, y), n, font=F(22), fill=(30, 30, 30), anchor='lm'); y += 36
    img.save(OUT + name)
    print('saved', OUT + name, img.size)

make('안1_도안.png', '안1 (추천) — 바 남쪽 = 여자 장애인, 지금 장애인실 넓혀서 = 남자 장애인',
     '위에서 본 평면 · 북쪽 위 · 광수 사진과 같은 방향 · 숫자 = 방 안쪽 크기', after1, '바뀐 후 — 안1',
     ['· 여자 장애인: 2.4~2.7 × 2.95m (자동 미닫이 통과 1.0m, 문짝은 방 안 북쪽으로)',
      '· 남자 장애인: 지금 방 동쪽 벽을 헐어 유리까지 ㄱ자로 넓힘 (2.1 × 3.9~4.6m, 통과 1.0m, 성인 교환대)',
      '· 바 북쪽 뾰족한 끝 = 배관실 · 변기 2개 모두 벽배수(아래층 식당 천장 안 뚫음) · 바 7석 없어짐',
      '· 가족실은 따로 없어지고 두 방에 기저귀 교환대 하나씩'])
make('안2_도안.png', '안2 — 광수 말 그대로: 바 자리에 남·녀 장애인 2칸을 나란히',
     '위에서 본 평면 · 북쪽 위 · 광수 사진과 같은 방향 · 숫자 = 방 안쪽 크기', after2, '바뀐 후 — 안2',
     ['· 여자 장애인(남쪽): 1.75 × 2.3m — 기준(1.6×2.0)은 넘지만 빠듯 · 남자 장애인(북쪽): 1.6~2.3 × 3.3m',
      '· 화장실 앞 벽 3m 안에 자동 미닫이문 2개(통과 0.9m씩, 문짝 2장 겹침식)',
      '· 지금 장애인실은 가족·유아실로 남기고 문만 자동 미닫이로 · 바 북쪽 끝 = 배관실',
      '· 바 7석 없어짐'])
