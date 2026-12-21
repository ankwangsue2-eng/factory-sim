# ② 15층 전망 쉼터 남쪽 유리 밖에 실제로 무엇이 있나 — a25 floor-13F·14F·15F·16F.json으로 직접 잼
#   판(plate) = 층 바닥 모양, roof20 = 그 층 천장 높이(삼각형, 층 바닥에서 m) → 바깥 경사 지붕 밑면
import json
import numpy as np
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, FancyArrowPatch
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
R = '/home/claude/factory-sim/lab/gpt/a25/src/layout20/'
OUTS = ['/home/claude/review/15층_쉼터밖.png', '/home/claude/factory-sim/lab/gpt/in/15F/도면/15F_v2_쉼터밖.png']
def P(p):
    if isinstance(p[0][0], (int, float)): return Polygon(p).buffer(0)
    return unary_union([P(q) for q in p])
F = {f: json.load(open(R + f'floor-{f}.json')) for f in ('13F', '14F', '15F', '16F')}
def ceil(f, x, y):
    r = F[f]['roof20']; Pp = np.array(r['positions']).reshape(-1, 3); I = np.array(r['index']).reshape(-1, 3)
    for a, b, c in I:
        A, B, C = Pp[a], Pp[b], Pp[c]; X, Y = x - A[0], y - A[1]; u1, v1 = B[0] - A[0], B[1] - A[1]; u2, v2 = C[0] - A[0], C[1] - A[1]
        det = u1 * v2 - v1 * u2
        if abs(det) < 1e-9: continue
        s = (X * v2 - Y * u2) / det; t = (u1 * Y - v1 * X) / det
        if s >= -1e-6 and t >= -1e-6 and s + t <= 1 + 1e-6: return float(A[2] * (1 - s - t) + s * B[2] + t * C[2])
    return None
H = {f: F[f]['h'] for f in F}
PL = {f: P(F[f]['plate']) for f in F}
band14 = PL['14F'].difference(PL['15F']).intersection(box(0, 40, 40, 60))      # 서쪽 다리 끝
band13 = PL['13F'].difference(PL['14F']).intersection(box(0, 40, 40, 60))
b14, b13 = band14.bounds, band13.bounds
# 경사 지붕 높이(절대, m) — x 12 줄에서
xs = 12.0
prof = []
for f, y0, y1 in (('13F', b13[1], b13[3]), ('14F', b14[1], b14[3]), ('15F', 52.7, 57.7)):
    for y in np.linspace(y0 + 0.02, y1 - 0.02, 12):
        z = ceil(f, xs, y)
        if z is not None: prof.append((y, H[f] + z))
prof = np.array(sorted(prof))
k, c0 = np.polyfit(prof[:, 0], prof[:, 1], 1)
def roof_at(y): return k * y + c0
M = dict(띠14=dict(x=(round(b14[0], 2), round(b14[2], 2)), y=(round(b14[1], 2), round(b14[3], 2)), 넓이=round(band14.area, 1)),
         띠13=dict(x=(round(b13[0], 2), round(b13[2], 2)), y=(round(b13[1], 2), round(b13[3], 2)), 넓이=round(band13.area, 1)),
         층높이=H, 경사=dict(기울기_도=round(float(np.degrees(np.arctan(k))), 1), y52_7=round(roof_at(52.7), 2), y47_55=round(roof_at(47.55), 2), y42_05=round(roof_at(42.05), 2)),
         눈높이_닿는곳_y=round((H['15F'] + 1.5 - c0) / k, 2))
# 14층 띠 안에 있는 것
Z14 = F['14F']
inside = []
for i, z in enumerate(Z14['zones']):
    g = P(z[2]).intersection(band14)
    if g.area > 0.5 and z[0] != 'wall': inside.append((z[1], g))
for c in Z14['cores']:
    g = P(c[3]).intersection(band14)
    if g.area > 0.5: inside.append((f"{c[2]}({c[1]})", g))
rest = band14.difference(unary_union([g for _, g in inside]))
inside.append(('14층 직원 복도', rest))
M['14층띠_안'] = {n: round(g.area, 1) for n, g in inside}
print(json.dumps(M, ensure_ascii=False, indent=1))

fig = plt.figure(figsize=(22, 25))
# ---------- 위에서 본 그림 ----------
ax = fig.add_axes([0.04, 0.47, 0.92, 0.46])
def fill(g, fc, ec='#333', lw=1, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
fill(band13, '#E9E4D8', ec='#9A968C', hatch='..', z=0.5)
COL = {'여직원 탈의실·사물함': '#F4C2C2', '계단(W2)': '#B4B4B4', '부속실(W2)': '#C8C8C8', '14층 직원 복도': '#F6EFD6'}
for n, g in inside: fill(g, COL.get(n, '#DDD'), z=1)
fill(PL['15F'].intersection(box(0, 52.7, 24, 64)), '#FFFFFF', ec='none', z=1.5)
nook = box(4.05, 52.7, 8.0, 57.0); fill(nook, '#FFE9A8', z=2); fill(box(8.0, 52.7, 20.0, 55.7), '#FBF3D5', ec='#888', z=2)
ax.plot([4.0, 20.0], [52.7, 52.7], color='#1565C0', lw=9, zorder=5, solid_capstyle='butt')
# 경사 지붕 높이 선(15층 바닥 기준)
for dz in (4.2, 3.0, 1.5, 0.0, -2.0, -4.2):
    y = (H['15F'] + dz - c0) / k
    if b13[1] - 0.01 <= y <= 52.71:
        ax.plot([4.0, 20.0], [y, y], color='#6D4C41', lw=1.6, ls='--', zorder=6)
        ax.text(20.3, y, f"경사 지붕 밑면 = 15층 바닥 {dz:+.1f} m", fontsize=15, va='center', color='#6D4C41', weight='bold')
def T(x, y, s, fs=17, c='#0D2A4A'):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight='bold', zorder=10, bbox=dict(fc='white', ec='none', alpha=0.8, pad=0.3))
T(6.0, 55.2, '15층\n전망 쉼터', 18); T(14.0, 54.2, '15층 복도 끝', 18)
T(12.3, 51.6, f"14층 여직원 탈의실 (남쪽 {M['14층띠_안'].get('여직원 탈의실·사물함', 0)}㎡)\n천장 높이 6.6~8.4 m", 15, '#8B1A1A')
T(13.5, 49.0, '14층 복도 (천장 4.2~6.6 m)', 15); T(6.0, 50.8, '14층 W2 계단\n(14층에서 끝)', 14); T(6.0, 48.3, '부속실', 13)
T(12.0, 44.8, f"13층 띠 (y {b13[1]}~{b13[3]}) — 14층 남쪽 벽에 가려 15층에서 안 보임", 14, '#555')
T(16.6, 53.6, '파랑 = 15층 남쪽 유리 16 m (y 52.7)', 14, '#1565C0')
ax.set_xlim(2.5, 31); ax.set_ylim(41.5, 58.0); ax.set_aspect('equal'); ax.set_xticks(range(4, 32, 4)); ax.set_yticks(range(42, 59, 2))
ax.tick_params(labelsize=13); ax.grid(alpha=0.25)
ax.set_title('위에서 본 그림 (서쪽, 동쪽은 좌우 거울) — 15층 남쪽 유리 밖 = 14층 다리 끝 띠 16 × 5.15 m', fontsize=22, weight='bold')
# ---------- 옆에서 자른 그림(x = 12) ----------
bx = fig.add_axes([0.06, 0.13, 0.9, 0.29])
for f, y0 in (('13F', b13[1]), ('14F', b14[1]), ('15F', 52.7), ('16F', 57.75)):
    bx.plot([y0, 66], [H[f], H[f]], color='k', lw=4)
    bx.text(65.5, H[f] + 0.25, f"{f[:-1]}층 바닥 {H[f]} m", fontsize=14, ha='right', weight='bold')
ys = np.linspace(40.5, 60, 50); bx.plot(ys, roof_at(ys), color='#6D4C41', lw=5)
bx.fill_between(ys, roof_at(ys), roof_at(ys) + 0.6, color='#CFC2AA')
bx.text(43.0, roof_at(43.0) + 1.3, f"바깥 경사 지붕(한 판, 약 {M['경사']['기울기_도']}°) — 바깥은 이 위", fontsize=15, color='#6D4C41', weight='bold', rotation=0)
bx.plot([52.7, 52.7], [H['15F'], roof_at(52.7)], color='#1565C0', lw=6)
ey = H['15F'] + 1.5; yh = M['눈높이_닿는곳_y']
bx.plot([52.5], [ey], 'o', ms=14, color='#C2185B'); bx.annotate('', xy=(yh, ey), xytext=(52.4, ey), arrowprops=dict(arrowstyle='->', lw=3, color='#C2185B'))
bx.annotate('', xy=(50.0, H['14F'] + 0.3), xytext=(52.4, ey - 0.2), arrowprops=dict(arrowstyle='->', lw=3, color='#C2185B', ls='--'))
bx.text(53.0, ey + 0.5, '15층 쉼터 눈높이 1.5 m', fontsize=14, color='#C2185B', weight='bold')
bx.text(yh - 0.2, ey + 0.45, f"앞 {52.7 - yh:.1f} m에서 경사 지붕 밑면에 막힘", fontsize=14, color='#C2185B', ha='right', weight='bold')
bx.text(50.4, H['14F'] + 0.75, '아래로 보면 14층 바닥(4.2 m 아래)\n= 14층 탈의실·복도', fontsize=14, color='#8B1A1A', ha='left', weight='bold')
bx.set_xlim(40.5, 66); bx.set_ylim(54.5, 74); bx.set_xlabel('남 ← y (m) → 북', fontsize=15); bx.set_ylabel('높이 (m)', fontsize=15); bx.tick_params(labelsize=13); bx.grid(alpha=0.25)
bx.set_title('옆에서 자른 그림 (x = 12 m 줄) — 층 바닥 4개 + 바깥 경사 지붕', fontsize=22, weight='bold')
L = [f"결론: 15층 남쪽 유리 밖은 평평한 옥상(14층 지붕 바닥)이 아님. 14층 다리 끝 띠(x {M['띠14']['x'][0]}~{M['띠14']['x'][1]}, y {M['띠14']['y'][0]}~{M['띠14']['y'][1]}, {M['띠14']['넓이']}㎡ = 16 × 5.15 m)는",
     f"바닥이 15층보다 4.2 m 낮은 14층 방(탈의실·복도·W2 계단)이고, 그 위를 바깥 경사 지붕이 덮음(유리 윗선 y 52.7 높이 {M['경사']['y52_7']} m → 14층 남쪽 끝 {M['경사']['y47_55']} m = 15층 바닥 높이).",
     "그래서 유리 너머엔 하늘·13층 지붕이 아니라 '14층의 높은 천장 공간 + 경사 지붕 밑면'이 보이고, 내려다보면 14층 여직원(동쪽은 남직원) 탈의실 남쪽이 보임.",
     "13층 띠(y 42.05~47.55)도 같은 경사 지붕 밑 13층 방 — 15층에서는 14층 남쪽 벽·경사 지붕에 가려 안 보임. 14층 진행자 안의 '복도 남쪽 끝 유리, 밖 = 13층 지붕'도 같은 처지."]
for i, t in enumerate(L): fig.text(0.03, 0.095 - i * 0.022, t, fontsize=15.5, weight='bold', color='#222' if i else '#B71C1C')
fig.suptitle('② 15층 전망 쉼터 남쪽 유리 밖 — a25 층 자료(판·천장 높이)로 직접 잰 것', fontsize=28, weight='bold')
for o in OUTS: fig.savefig(o, dpi=72)
json.dump(M, open('/home/claude/factory-sim/lab/gpt/in/15F/도면/15F_v2_쉼터밖.json', 'w'), ensure_ascii=False, indent=1, default=float)
