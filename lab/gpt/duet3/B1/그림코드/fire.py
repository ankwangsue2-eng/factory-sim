# B1 도면 — 소방(스프링클러·감지기·비상조명·유도등·소화기·소화전·경종·방화셔터·제연구역) + 천장 조명
import math, heapq, collections
import numpy as np
import shapely
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union
from geo import *
from fix import FIX, INT, OVERLAY, U

# ---------- 공간 묶음 ----------
NOSPR = VOIDS
ROOMS = [k for k, v in SP.items() if v['k'] not in CORE_KIND]
SPACE = unary_union([INT[k] for k in SP if SP[k]['k'] not in CORE_KIND] + [CORR.difference(WALLFULL_ := unary_union([WALL_IN, WALL_OUT])), RING.difference(WALLFULL_), EC.difference(WALLFULL_)]).difference(NOSPR)


def grid_pts(x0, z0, step, geom, bounds=(248, -84, 380, 74)):
    xs = np.arange(x0 - step * math.ceil((x0 - bounds[0]) / step), bounds[2], step)
    zs = np.arange(z0 - step * math.ceil((z0 - bounds[1]) / step), bounds[3], step)
    X, Z = np.meshgrid(xs, zs); X = X.ravel(); Z = Z.ravel()
    m = shapely.contains_xy(geom.buffer(-.3), X, Z)
    return [Point(x, z) for x, z in zip(X[m], Z[m])]


# 스프링클러 3.08 m (1층 격자에 맞춤: X 265.45, Z -58.55), 감지기 6.16 m
SPR = grid_pts(265.45, -58.55, 3.08, SPACE)
DET = grid_pts(265.45 + 1.54, -58.55 + 1.54, 6.16, SPACE)
for k in ROOMS:                       # 작은 방에도 하나씩
    gi = INT[k].difference(NOSPR)
    if gi.is_empty or gi.area < .5: continue
    if not any(gi.contains(p) for p in SPR): SPR.append(gi.representative_point())
    if not any(gi.contains(p) for p in DET): DET.append(gi.representative_point())

# ---------- 비상조명 (복도 10 m마다) ----------
def mirror_line(pts): return [(600 - x, z) for x, z in pts]


WEST = [[(278.5, -45.8), (278.5, -31.0)], [(273.5, -31.0), (278.5, -31.0)], [(273.5, -31.0), (273.5, -7.5)], [(273.5, -7.5), (278.2, -7.5)], [(278.2, -7.5), (278.2, 16.1)]]
CL = [[(268.6, -45.8), (331.4, -45.8)], [(276.0, 16.1), (324.0, 16.1)], [(280.0, -14.0), (320.0, -14.0)]] + WEST + [mirror_line(l) for l in WEST]
EMG = []
def every(line, step=10.0):
    L = line.length; n = max(1, int(math.ceil(L / step)))
    return [line.interpolate(i / n, normalized=True) for i in range(n + 1)]
for l in CL:
    for p in every(LineString(l)):
        if all(p.distance(q) > 3 for q in EMG): EMG.append(p)
# 둘레 복도 가운데 줄
RING_MID = []
ext = FP.exterior; T = ext.length
for i in range(int(T // 2)):
    p = ext.interpolate(i * 2.0); a = ext.interpolate(i * 2.0 - .5); b = ext.interpolate(i * 2.0 + .5)
    dx, dz = b.x - a.x, b.y - a.y; n = math.hypot(dx, dz) or 1; nx, nz = -dz / n, dx / n
    if FP.contains(Point(p.x + nx * .5, p.y + nz * .5)): nx, nz = -nx, -nz
    ins = [t for t in np.arange(.4, 8, .2) if RING.contains(Point(p.x + nx * t, p.y + nz * t))]
    if ins:
        t0, t1 = min(ins), max(ins)
        if t1 - t0 > .8: RING_MID.append(Point(p.x + nx * (t0 + t1) / 2, p.y + nz * (t0 + t1) / 2))
for p in RING_MID[::5]:
    if all(p.distance(q) > 6 for q in EMG): EMG.append(p)
EC_LINES = [[(358.5, -46.5), (358.5, 22.5)], [(340.5, -46.5), (357.0, -46.5)], [(340.5, 22.5), (357.0, 22.5)]]
for l in EC_LINES:
    for p in every(LineString(l)):
        if EC.buffer(-.2).contains(p) and all(p.distance(q) > 4 for q in EMG): EMG.append(p)

# ---------- 피난구 유도등 (계단·부속실·승강장·바깥으로 나가는 문 위) ----------
EXITS = [d for d in DOORS if d['fire'] and d['kind'] in ('swing', 'double') and not d['name'].startswith('점검')]

# ---------- 걷는 거리 격자 (0.5 m) ----------
RES = .5
X0, Z0, X1, Z1 = ALL.bounds
NX, NZ = int((X1 - X0) / RES) + 2, int((Z1 - Z0) / RES) + 2
xs = X0 + (np.arange(NX) + .5) * RES; zs = Z0 + (np.arange(NZ) + .5) * RES
GX, GZ = np.meshgrid(xs, zs)
WALK = shapely.contains_xy(ALL.difference(WALLS).difference(VOIDS).buffer(-.05), GX.ravel(), GZ.ravel()).reshape(NZ, NX)
FIXB = U([f['g'] for f in FIX if f['t'] not in OVERLAY and f['t'] not in ('park',)]).buffer(.12)


def cell(x, z): return int((z - Z0) / RES), int((x - X0) / RES)


def reach(i0, j0, R):
    """걷는 거리 R m 안 칸 (8방향 다익스트라)"""
    lim = R / RES; dist = {(i0, j0): 0.0}; h = [(0.0, i0, j0)]; out = set()
    while h:
        d, i, j = heapq.heappop(h)
        if d > dist.get((i, j), 1e9): continue
        out.add((i, j))
        for di, dj, c in ((1, 0, 1), (-1, 0, 1), (0, 1, 1), (0, -1, 1), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)):
            a, b = i + di, j + dj
            if 0 <= a < NZ and 0 <= b < NX and WALK[a, b]:
                if di and dj and not (WALK[i + di, j] and WALK[i, j + dj]): continue
                nd = d + c
                if nd <= lim and nd < dist.get((a, b), 1e9): dist[(a, b)] = nd; heapq.heappush(h, (nd, a, b))
    return out


def wall_cands(region, step=2.0, inset=.35):
    """region(복도·방 안쪽) 벽면을 따라 inset 안쪽 점"""
    pts = []
    for q in polys(region):
        for ring in [q.exterior]:
            L = ring.length
            for t in np.arange(0, L, step):
                p = ring.interpolate(t); a = ring.interpolate(t - .3); b = ring.interpolate(t + .3)
                dx, dz = b.x - a.x, b.y - a.y; n = math.hypot(dx, dz) or 1; nx, nz = -dz / n, dx / n
                c = Point(p.x + nx * inset, p.y + nz * inset)
                if not q.contains(c): c = Point(p.x - nx * inset, p.y - nz * inset)
                if q.contains(c) and not FIXB.contains(c) and not VOIDS.buffer(.3).contains(c): pts.append(c)
    return pts


CORR_IN = unary_union([CORR, RING, EC]).difference(WALLS).difference(VOIDS.buffer(.2)).difference(U([ESC['ESC-W'], ESC['ESC-E']]).buffer(1.0))
CORR_IN = CORR_IN.difference(U([OPENA[k] for k in OPENA]).buffer(-1.0))   # 광장 한가운데(식탁 자리)는 벽 없음


def greedy(cands, R, must=()):
    cover = {}
    for k, p in enumerate(cands):
        i, j = cell(p.x, p.y)
        if 0 <= i < NZ and 0 <= j < NX and WALK[i, j]: cover[k] = reach(i, j, R)
    allc = set(zip(*np.nonzero(WALK)))
    chosen = []
    for k in must:
        if k in cover: chosen.append(k); allc -= cover[k]
    while allc:
        k = max(cover, key=lambda k: len(cover[k] & allc))
        gain = len(cover[k] & allc)
        if gain < 8: break
        chosen.append(k); allc -= cover[k]
    return [cands[k] for k in chosen], len(allc)


# 소화기: 33 ㎡ 넘는 방은 문 안쪽에 하나씩 + 보행 20 m 덮기
room_pts = []
for k in ROOMS:
    if SP[k]['넓이'] < 33 or SP[k]['k'] in ('lobby', 'hall'): continue
    ds = [d for d in DOORS if d['room'] == k or d['to'] == k]
    if not ds: continue
    d = ds[0]; cx, cz = d['c']; tx, tz = d['t']; nx, nz = d['n']
    gi = INT[k]
    for s in (1.0, -1.0):
        for off in (.6, 1.0, 1.4, 2.0):
            for side in (1, -1):
                p = Point(cx + tx * side * (d['w'] / 2 + off), cz + tz * side * (d['w'] / 2 + off))
                p = Point(p.x + nx * .35 * s, p.y + nz * .35 * s)
                if gi.contains(p) and not FIXB.contains(p): break
            else: continue
            break
        else: continue
        break
    else:
        p = gi.representative_point()
    room_pts.append(p)
cands = room_pts + wall_cands(CORR_IN, 2.0) + wall_cands(unary_union([INT[k] for k in ROOMS]), 3.0)
EXT, EXT_LEFT = greedy(cands, 20.0, must=range(len(room_pts)))
# 소화전 (보행 25 m, 복도 벽에만) + 발신기·경종(소화전함 위 일체형)
hc = wall_cands(CORR_IN, 2.0) + wall_cands(unary_union([INT[k] for k in ROOMS if SP[k]['넓이'] > 150]), 4.0)
HYD, HYD_LEFT = greedy(hc, 25.0)
HYD = [p for p in HYD]
EXT = [p for p in EXT if all(p.distance(h) > .8 for h in HYD)]   # 소화전함 안 소화기 겸용
BELL = list(HYD)

# ---------- 방화셔터 (에스컬 W·E 둘레 1 m, 세 면) ----------
SHUT = [LineString([(280, -29), (274, -29), (274, -12), (280, -12)]), LineString([(320, -29), (326, -29), (326, -12), (320, -12)])]

# ---------- 제연구역 (1,000 ㎡ 이하로 나눔) ----------
ZB = [('제연 1 북쪽 띠(서)', B(264, -63, 300, -44)), ('제연 2 북쪽 띠(동)', B(300, -63, 336, -44)),
      ('제연 3 서쪽(수산·보관함)', B(260, -44, 280, -6)), ('제연 4 동쪽(델리·수유실)', B(320, -44, 340, -6)),
      ('제연 5 푸른장 신선마켓', B(280, -44, 300, -16.3)), ('제연 6 새곳간 그로서리', B(300, -44, 320, -16.3)),
      ('제연 7 푸드홀 서(주방 1~5·노을 마당)', B(260, -16.3, 300, 14)), ('제연 8 동(와인·해돋이 마당)', B(300, -16.3, 340, 14)),
      ('제연 9 남쪽(주방 6·7·디저트·베이커리)', B(260, 14, 340, 34))]
ZONES = []
for n, b in ZB:
    g = b.intersection(FP).difference(VOIDS)
    ZONES.append((n, g, round(g.area)))
_re = unary_union([RING, EC])
for n, b in (('제연 10 직원 둘레 복도(서·북)', B(240, -90, 306, 80)), ('제연 11 직원 둘레 복도(동·남)+직원 복도(동)', B(306, -90, 380, 80))):
    g = _re.intersection(b); ZONES.append((n, g, round(g.area)))

# ======================================================================
# 천장 조명
# ======================================================================
def grid_in(g, step, off=.9):
    x0, z0, x1, z1 = g.bounds; out = []
    nx = int((x1 - x0 - 2 * off) / step) + 1; nz = int((z1 - z0 - 2 * off) / step) + 1
    sx = x0 + ((x1 - x0) - (nx - 1) * step) / 2; sz = z0 + ((z1 - z0) - (nz - 1) * step) / 2
    gb = g.buffer(-.4)
    for i in range(nx):
        for j in range(nz):
            p = Point(sx + i * step, sz + j * step)
            if gb.contains(p): out.append(p)
    return out


LIGHTS = []; LSUM = {}
def L_(rid, kind, items, spacing, label):
    LIGHTS.extend((kind, g) for g in items); LSUM[rid] = dict(종류=label, 개수=len(items), 간격_m=spacing)


SHOPL = {'B1-07': (2.4, '다운라이트 Ø0.15 + 쇼케이스 위 선형 등'), 'B1-09': (2.4, '다운라이트 Ø0.15 + 쇼케이스 위 선형 등'),
         'B1-21': (1.8, '와인 스포트 다운라이트 (어둡게, 3000K)'), 'B1-22': (1.8, '다운라이트 + 쇼케이스 위 펜던트'),
         'B1-23': (1.8, '다운라이트 Ø0.15'), 'B1-24': (1.8, '다운라이트 Ø0.15'),
         'B1-05': (1.8, '다운라이트 Ø0.15 + 쇼케이스 위 선형 등'), 'B1-13': (1.8, '다운라이트 Ø0.15 (3000K)')}
for k, v in SP.items():
    g = INT[k]; kk = v['k']
    if kk in CORE_KIND:
        if kk == 'stair': L_(k, 'panel', [g.centroid], '-', '계단 벽 등 (층참마다)')
        continue
    if k == 'B1-12':
        x0, z0, x1, z1 = g.bounds; ls = []
        for x in np.arange(x0 + 1.5, x1 - 1.0, 3.0):
            ls.append(LineString([(x, z0 + 1.2), (x, z1 - 1.2)]))
        L_(k, 'line', ls, 3.0, '선형 등 줄 (진열 통로 위, 3.0 m 간격, 개수=줄)')
    elif k in SHOPL:
        L_(k, 'dl', grid_in(g, SHOPL[k][0]), SHOPL[k][0], SHOPL[k][1])
    elif kk == 'stall' or kk == 'kitchen':
        L_(k, 'panel', grid_in(g, 2.4, .8) or [g.representative_point()], 2.4, '방습 평판 등 0.6×0.6 (후드 등 따로)')
    elif kk == 'service':
        L_(k, 'dl', grid_in(g, 2.4), 2.4, '다운라이트 Ø0.15')
    elif kk == 'wc':
        it = grid_in(g, 2.4, .8) if g.area > 40 else [g.representative_point()]
        LIGHTS.append(('cove', g.buffer(-.3).exterior)); L_(k, 'dl', it, 2.4, '둘레 간접등 + 다운라이트')
    elif kk in ('lobby', 'hall'):
        LIGHTS.append(('cove', g.buffer(-.3).exterior)); L_(k, 'dl', [g.representative_point()], '-', '둘레 간접등 + 다운라이트 1')
    elif kk == 'park':
        L_(k, 'tube', grid_in(g, 6.0, 2.0), 6.0, 'LED 직관등 1.2 m (6 m 격자)')
    else:
        st = 5.0 if g.area > 300 else 3.0
        L_(k, 'panel', grid_in(g, st, 1.2) or [g.representative_point()], st, '평판 등 0.6×0.6')
# 손님 복도: 선형 등 1.8 m, 4.25 m 간격 (광장 빼고)
corr_nl = CORR.difference(U(list(OPENA.values()))).difference(U([ESC['ESC-W'], ESC['ESC-E']]).buffer(.6))
cl = [p for p in grid_in(corr_nl, 4.25, 1.0) if corr_nl.buffer(-1.0).contains(p)]
LIGHTS.extend(('lin_v' if (p.x < 280.5 or p.x > 319.5) else 'lin_h', p) for p in cl)
LSUM['손님 복도'] = dict(종류='선형 등 1.8 m', 개수=len(cl), 간격_m=4.25)
for k, g in OPENA.items():
    pp = grid_in(g, 3.6, 1.0); L_(k.split()[0], 'pend', pp, 3.6, '펜던트 (좌석 위, 나무 천장 포인트)')
rl = RING_MID[::3]
LIGHTS.extend(('panel', p) for p in rl); LSUM['직원 둘레 복도'] = dict(종류='평판 등 0.6×0.6', 개수=len(rl), 간격_m=6.0)
el = [p for l in EC_LINES for p in every(LineString(l), 6.0) if EC.buffer(-.2).contains(p)]
LIGHTS.extend(('panel', p) for p in el); LSUM['직원 복도(동)'] = dict(종류='평판 등 0.6×0.6', 개수=len(el), 간격_m=6.0)

FIRE_COUNT = dict(스프링클러=len(SPR), 연기감지기=len(DET), 비상조명=len(EMG), 피난구유도등=len(EXITS), 소화기=len(EXT) + len(HYD),
                  소화기_벽함=len(EXT), 옥내소화전=len(HYD), 발신기_경종=len(BELL), 방화셔터=len(SHUT),
                  방화셔터_길이_m=round(sum(l.length for l in SHUT), 1), 제연구역=len(ZONES),
                  못덮은칸_소화기=EXT_LEFT, 못덮은칸_소화전=HYD_LEFT)

if __name__ == '__main__':
    print(FIRE_COUNT)
    for n, g, a in ZONES: print(n, a)
