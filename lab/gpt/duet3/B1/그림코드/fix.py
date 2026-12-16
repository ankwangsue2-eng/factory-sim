# B1 도면 — 집기(진열대·계산대·직원·의자·주방·화장실·좌석) 놓기
# 규칙: 벽 붙임 단위 집기는 벽면에서 0.08 m, 서로 맞붙임 / 섬은 줄로(통로 1.2 m, 5칸마다 가로 통로 1.2 m)
#       트인 앞면 뒤 1.8 m 비움 / 에스컬 앞 3 m·EV 앞 2.2 m 비움 / 혼자 선 진열 탁자 없음(광수 12/13)
import math, collections
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
from geo import *

FIX = []          # dict(g, t, n, sp, c=진열 수에 셈, o=점유 넓이에 셈)
NOCOUNT = {'person', 'walker', 'chair', 'seat', 'table', 'staff', 'staffzone', 'queue', 'hood', 'menu', 'partition', 'cartbay', 'park', 'turn',
           'wcstall', 'toilet', 'urinal', 'basin', 'grab', 'room', 'pos', 'office', 'locker', 'rack', 'shower', 'pallet', 'kiosk',
           'station', 'bench', 'basket', 'work', 'machine'}
OVERLAY = {'person', 'walker', 'staffzone', 'queue', 'hood', 'menu', 'turn', 'pos', 'grab', 'cartbay'}


def add(g, t, n, sp, c=None, o=None):
    if c is None: c = t not in NOCOUNT
    if o is None: o = t not in ('person', 'walker', 'chair', 'seat', 'staff', 'staffzone', 'queue', 'hood', 'menu', 'turn', 'pos', 'grab', 'park')
    d = dict(g=g, t=t, n=n, sp=sp, c=c, o=o); FIX.append(d); return d


WALLFULL = unary_union([WALL_IN, WALL_OUT])


def interior(rid):
    g = SP[rid]['g'].difference(WALLFULL)
    return max(polys(g), key=lambda q: q.area)


def gi_of(rid): return INT[rid]


INT = {k: interior(k) for k in SP}
EMPTY = Point(0, 0).buffer(.001)


def U(gs):
    gs = [g for g in gs if g is not None and not g.is_empty]
    return unary_union(gs) if gs else EMPTY


def room_doors(rid):
    return [d for d in DOORS if d['room'] == rid or d['to'] == rid]


def door_ex(rid, r=1.2):
    return U([door_clear(d, r) for d in room_doors(rid)])


def opens_of(rid, kind=None):
    return [o['seg'] for o in OPENS if o['room'] == rid and (kind is None or o['kind'] == kind)]


def face(gi, probe, min_len=1.0):
    """방 안쪽 벽면 중 probe 에 가장 가까운 곧은 면"""
    segs = [s for s in straight_segs(gi.exterior, .3) if s.length >= min_len]
    return min(segs, key=lambda s: s.distance(Point(probe)))


def unit_poly(p, tx, tz, nx, nz, L, D, off):
    return Polygon([(p[0] + nx * off, p[1] + nz * off), (p[0] + tx * L + nx * off, p[1] + tz * L + nz * off),
                    (p[0] + tx * L + nx * (off + D), p[1] + tz * L + nz * (off + D)), (p[0] + nx * (off + D), p[1] + nz * (off + D))])


def overlaps(q, others, tol=1e-3):
    return any(q.intersection(o).area > tol for o in others if o.distance(q) < .01)


def wall_run(gi, path, L, D, ex, placed, off=.08, step=.1):
    """path(벽면 선)를 따라 L×D 단위를 맞붙여 놓음 (곡벽은 현으로)"""
    out = []; T = path.length; s = 0.0; GB = gi.buffer(.002)
    while s <= T - L + 1e-6:
        p1 = path.interpolate(s); p2 = path.interpolate(s + L)
        dx, dz = p2.x - p1.x, p2.y - p1.y; n = math.hypot(dx, dz)
        if n < L * .97: s += step; continue
        tx, tz = dx / n, dz / n; nx, nz = -tz, tx
        mx, mz = (p1.x + p2.x) / 2, (p1.y + p2.y) / 2
        if not gi.contains(Point(mx + nx * .3, mz + nz * .3)): nx, nz = -nx, -nz
        q = unit_poly((p1.x, p1.y), tx, tz, nx, nz, n, D, off)
        if q.is_valid and GB.contains(q) and not q.intersects(ex) and not overlaps(q, placed + out):
            out.append(q); s += L
        else: s += step
    return out


def pack(P_, ux, uz, uL, uD, rows2, A, v0, u0, cross=5, ex=None):
    px, pz = -uz, ux; mx, mz = P_.centroid.x, P_.centroid.y
    W = lambda u, v: (mx + ux * u + px * v, mz + uz * u + pz * v)
    cs = list(P_.exterior.coords)
    us = [(x - mx) * ux + (y - mz) * uz for x, y in cs]; vs = [(x - mx) * px + (y - mz) * pz for x, y in cs]
    D = uD * 2 if rows2 else uD
    out = []; v = min(vs) + v0; PB = P_.buffer(.01)
    while v + D <= max(vs) + .01:
        halves = (0, 1) if rows2 else (0,)
        u = min(us) + u0; k = 0
        while u + uL <= max(us) + .01:
            qs = [Polygon([W(u, v + h * uD), W(u + uL, v + h * uD), W(u + uL, v + h * uD + uD), W(u, v + h * uD + uD)]) for h in halves]
            if all(PB.contains(q) for q in qs) and (ex is None or not any(q.intersects(ex) for q in qs)):
                out.append(qs); k += 1; u += uL
                if cross and k % cross == 0: u += 1.2
            else:
                u += .2
        v += D + A
    return out


def islands(region, uL, uD, rows2, A=1.2, cross=5, dirs=None, ex=None):
    best = []
    for P_ in sorted(polys(region), key=lambda q: -q.area):
        if P_.area < uL * uD * 1.5: continue
        ds = list(dirs or [(1, 0), (0, 1)])     # 9번 ⑦: 가로·세로 축으로만 (방 모양 따라 기울이지 않음)
        bb = []
        for (ux, uz) in ds:
            for v0 in (0, .3, .6):
                for u0 in (0, .4, .8):
                    r_ = pack(P_, ux, uz, uL, uD, rows2, A, v0, u0, cross, ex)
                    if sum(len(x) for x in r_) > sum(len(x) for x in bb): bb = r_
        best += bb
    # 혼자 선 진열대 빼기 (한 칸짜리 줄)
    flat = [q for grp in best for q in grp]
    keep = []
    for q in flat:
        if sum(1 for o in flat if o is not q and o.distance(q) < .02) >= 1: keep.append(q)
    return keep


def staff_at(cnt_poly, side_pt, sp, chair=True):
    """계산대 뒤 직원 서는 자리 + 의자 (side_pt 쪽)"""
    c = cnt_poly.centroid
    dx, dz = side_pt[0] - c.x, side_pt[1] - c.y; L = math.hypot(dx, dz) or 1
    p = Point(side_pt); add(p.buffer(.25), 'staff', '직원', sp)
    if chair:
        # 의자는 계산대 길이 방향으로 0.5 m 옆
        mrr = list(cnt_poly.minimum_rotated_rectangle.exterior.coords)
        e1 = (mrr[1][0] - mrr[0][0], mrr[1][1] - mrr[0][1]); e2 = (mrr[2][0] - mrr[1][0], mrr[2][1] - mrr[1][1])
        e = e1 if math.hypot(*e1) > math.hypot(*e2) else e2; n = math.hypot(*e)
        add(Point(side_pt[0] + e[0] / n * .5, side_pt[1] + e[1] / n * .5).buffer(.18), 'chair', '직원 의자', sp)


def lightbox(sp, units, front):
    if not units: return
    far = max(units, key=lambda q: q.distance(front))
    add(far.centroid.buffer(.3), 'poster', '포스터·제품 빛상자', sp, True, False)


def front_strip(rid, d=1.8):
    return U([s.buffer(d, cap_style=2) for s in opens_of(rid, 'open')]).intersection(SP[rid]['g'])


def run_line(gi, line, units, ex, sp, placed, off=.08, cyc=True):
    """line 시작점부터 units [(L,D,t,n)] 차례로 (안 맞으면 다른 단위 시도)"""
    T = line.length; s = 0.0; out = []; i = 0; GB = gi.buffer(.002)
    (x1, z1), (x2, z2) = line.coords[0], line.coords[-1]; tx, tz = (x2 - x1) / T, (z2 - z1) / T; nx, nz = -tz, tx
    m = line.interpolate(.5, normalized=True)
    if not gi.contains(Point(m.x + nx * .3, m.y + nz * .3)): nx, nz = -nx, -nz
    while s < T - .3:
        ok = False
        order = [units[(i + j) % len(units)] for j in range(len(units))] if cyc else units[i:i + 1]
        for j, (L, D, t, n) in enumerate(order):
            if s + L > T + 1e-6: continue
            q = unit_poly((x1 + tx * s, z1 + tz * s), tx, tz, nx, nz, L, D, off)
            if GB.contains(q) and not q.intersects(ex) and not overlaps(q, placed + [o['g'] for o in out]):
                out.append(add(q, t, n, sp)); s += L; i = (i + j + 1) % len(units); ok = True; break
        if not ok:
            s += .1
            if not cyc and i >= len(units): break
    return out


# ======================================================================
# 1) 일반 매장 채우기
# ======================================================================
COUNTER = {}   # sp → 계산대 polygon


def fill_shop(rid, specials, walls, isl, extra_ex=None, isl_region=None, isl2=None):
    """specials: [(poly,t,n,count,clear)]  walls: [(probe|None, L, D, t, n)]  isl: (L,D,rows2,t,n,A)"""
    gi = INT[rid]; g = SP[rid]['g']; front = FRONT.get(rid, LineString([g.centroid.coords[0], g.centroid.coords[0]]))
    sp_polys = []; clears = []
    for (q, t, n, c, clr) in specials:
        add(q, t, n, rid, c); sp_polys.append(q)
        if clr is not None: clears.append(q.buffer(clr))
    opn = U([s.buffer(.6, cap_style=2) for s in opens_of(rid, 'open')])
    exw = U([opn, door_ex(rid, 1.2), U(sp_polys).buffer(.03), extra_ex])
    placed = []
    for (probe, L, D, t, n) in walls:
        path = gi.exterior if probe is None else face(gi, probe)
        us = wall_run(gi, path, L, D, exw, placed + sp_polys)
        for q in us: add(q, t, n, rid)
        placed += us
    wallu = U(placed)
    region = gi.buffer(-.1).difference(wallu.buffer(1.2)).difference(front_strip(rid)).difference(door_ex(rid, 1.2)) \
        .difference(U(clears)).difference(U(sp_polys).buffer(1.2))
    if extra_ex is not None: region = region.difference(extra_ex)
    if isl_region is not None: region = region.intersection(isl_region)
    isls = []
    if isl:
        L, D, r2, t, n, A = isl
        isls = islands(region, L, D, r2, A)
        for q in isls: add(q, t, n, rid)
    if isl2:
        L, D, r2, t, n, A, reg2 = isl2
        rg = gi.buffer(-.1).difference(U(placed + isls).buffer(A)).difference(front_strip(rid)).difference(door_ex(rid, 1.2)).difference(U(clears)).difference(U(sp_polys).buffer(1.2))
        if extra_ex is not None: rg = rg.difference(extra_ex)
        if reg2 is not None: rg = rg.intersection(reg2)
        q2 = islands(rg, L, D, r2, A)
        for q in q2: add(q, t, n, rid)
        isls += q2
    lightbox(rid, placed, front)
    return placed, isls


def checkout(rid, q, staff_pt, name='계산대 (POS)'):
    add(q, 'counter', name, rid); COUNTER[rid] = q; staff_at(q, staff_pt, rid)
    return (q, 'counter', name, True, None)


# ---------- 수산(서) · 델리(동) : 대면 쇼케이스 + 뒤 직원 길(손질실·조리실 문까지) ----------
def fish_deli(rid, west, names):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    sp = []
    # 뒤 작업대 (벽 268.1 ~ 268.9), 문 앞(z -42.6~-40.4) 비움
    for z0 in (-38.9, -37.1, -35.3):
        q = Bx(268.18, z0, 268.98, z0 + 1.8); add(q, 'work', names['work'], rid); sp.append(q)
    # 대면 쇼케이스 (직원 길 1.0 m 뒤) : x 269.95~270.95
    for i in range(6):
        z0 = -43.0 + i * 1.8
        q = Bx(269.98, z0, 270.98, z0 + 1.8); add(q, names['case_t'][i], names['case_n'][i], rid); sp.append(q)
    add(Bx(269.0, -43.7, 269.96, -32.2), 'staffzone', '직원 길 1.0 m (손질실 문까지)', rid)
    add(Point(X(269.45), -38.0).buffer(.25), 'staff', '직원', rid); add(Point(X(269.45), -34.0).buffer(.25), 'staff', '직원', rid)
    q = Bx(269.98, -32.2, 270.98, -31.2); add(q, 'counter', names['wrap'], rid); sp.append(q)
    add(Bx(269.9, -43.2, 271.1, -31.1).buffer(0), 'menu', names['band'], rid, False, False)
    # 북쪽 벽(유리) : 수조 / 포장 냉장
    for x0 in (271.6, 273.6):
        q = Bx(x0, -43.82, x0 + 2.0, -42.92); add(q, names['north_t'], names['north_n'], rid); sp.append(q)
    # 계산대
    q = Bx(273.0, -33.6, 275.0, -32.9); add(q, 'counter', '계산대 (POS)', rid); COUNTER[rid] = q; staff_at(q, (X(274.0), -32.25), rid); sp.append(q)
    add(Bx(272.6, -32.85, 275.4, -31.15), 'staffzone', '직원 자리 1.2 m', rid)
    specials = [(EMPTY, 'none', '', False, None)]
    gi = INT[rid]
    ex = U([Bx(269.0, -44, 271.0, -31), Bx(272.4, -34.8, 275.6, -31.0), U(sp).buffer(.03)])
    walls = run_wall_rest(rid, ex, names['wall'])
    region = gi.buffer(-.1).difference(U(walls + sp).buffer(1.2)).difference(front_strip(rid)).difference(door_ex(rid, 1.2)).difference(ex.buffer(1.0))
    isls = islands(region, 1.2, 1.0, True, 1.2)
    for q in isls: add(q, names['isl_t'], names['isl_n'], rid)
    lightbox(rid, walls or sp, FRONT[rid])


def run_wall_rest(rid, ex, spec):
    gi = INT[rid]; L, D, t, n = spec
    exw = U([ex, U([s.buffer(.6, cap_style=2) for s in opens_of(rid, 'open')]), door_ex(rid, 1.2)])
    us = wall_run(gi, gi.exterior, L, D, exw, [o['g'] for o in FIX if o['sp'] == rid and o['t'] not in OVERLAY and o['t'] not in ('staff', 'chair')])
    for q in us: add(q, t, n, rid)
    return us


fish_deli('B1-07', True, dict(work='손질 작업대 1.8×0.8', case_t=['ice'] * 6, case_n=['대면 얼음 쇼케이스 1.8×1.0'] * 6, wrap='계량·포장대',
                              band='쇼케이스 위 전광 띠(매달림)', north_t='tank', north_n='활어 수조 2.0×0.9 (북쪽 유리 뒤)',
                              wall=(1.2, .6, 'ice', '벽 얼음 진열대 1.2×0.6'), isl_t='ice', isl_n='섬 얼음 진열대(양면) 1.2×1.0'))
fish_deli('B1-09', False, dict(work='반찬 담는 작업대 1.8×0.8', case_t=['fridge'] * 4 + ['hot'] * 2,
                               case_n=['반찬 대면 냉장 쇼케이스 1.8×1.0'] * 4 + ['온장 쇼케이스(핫푸드) 1.8×1.0'] * 2, wrap='계량·포장대',
                               band='쇼케이스 위 메뉴 띠(매달림)', north_t='fridge', north_n='포장 반찬 오픈 냉장 진열대 2.0×0.9',
                               wall=(1.25, .9, 'fridge', '오픈 냉장 진열대(도시락·샐러드) 1.25×0.9'), isl_t='chest', isl_n='평형 오픈 냉장 섬(양면) 1.2×1.0'))

# ---------- 푸른장 마켓 (B1-12, 9번: 옛 12·13 합침 — 가운데 벽 없음, 한 매장) ----------
# 섬 진열대는 모두 같은 크기(1.2×0.9 양면) · 같은 간격(섬 사이 통로 1.5 m, 가운데 남북 큰 길 4.0 m, 동서 큰 길 2.0 m)으로 바둑판 줄
M12 = 'B1-12'
sp = []
for west in (True, False):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    q = Bx(280.3, -38.0, 281.25, -34.0); add(q, 'cartbay', '쇼핑 카트 보관대 0.95×4.0 (14대, 입구 옆)', M12); sp.append(q)
    q = Bx(280.3, -33.7, 280.95, -33.05); add(q, 'basket', '장바구니 탑', M12); sp.append(q)
    add(Bx(280.1, -43.2, 282.0, -40.2), 'queue', '입구 들어오는 자리', M12)
# 계산대 줄 (남쪽, 출구 앞) 17대
NCO = 17
for i in range(NCO):
    x0 = 282.6 + i * 2.05
    q = B(x0, -20.75, x0 + .7, -18.75); add(q, 'counter', '계산대 %d 2.0×0.7 (컨베이어·POS·번호등)' % (i + 1), M12); sp.append(q)
    add(Point(x0 + 1.0, -19.5).buffer(.25), 'staff', '직원', M12)
    add(Point(x0 + 1.0, -18.95).buffer(.17), 'chair', '직원 의자', M12)
    if i < NCO - 1:
        q = B(x0 + 1.3, -22.95, x0 + 1.68, -20.95); add(q, 'impulse', '계산대 사이 낮은 진열대 2.0×0.38', M12); sp.append(q)
COUNTER[M12] = sp[-2]
add(B(282.4, -23.9, 317.6, -20.8), 'queue', '줄 서는 자리 3.0 m', M12)
for xa, xb in ((280.1, 282.6), (282.6 + (NCO - 1) * 2.05 + .7, 319.9)):
    add(B(xa, -19.8, xb, -19.7), 'partition', '낮은 난간 (계산대 안 지나고 못 나감)', M12)
for x0 in (284.0, 286.0, 288.0, 290.0):
    for xx in (x0, 600 - x0 - 1.8):
        q = B(xx, -16.98, xx + 1.8, -16.38); add(q, 'work', '포장대(봉투 담기) 1.8×0.6', M12); sp.append(q)
for xx in (293.0, 600 - 293.0 - 2.8):
    q = B(xx, -18.0, xx + 2.8, -17.05); add(q, 'cartbay', '카트 돌려놓는 곳 2.8×0.95 (출구 옆)', M12); sp.append(q)
# 북쪽 벽: 서 = 채소·과일·정육 오픈 냉장, 동 = 냉동 다단 (가운데 마켓 보충 창고 문 앞 비움)
ex12 = U([U(sp).buffer(.03), door_ex(M12, 1.8), U([s.buffer(1.8, cap_style=2) for s in opens_of(M12, 'open')])])
w12 = []
for half, L, D, t, n in (((279, -45, 300, -40), 1.25, .9, 'fridge', '오픈 냉장 진열대(채소·과일·정육 팩) 1.25×0.9'),
                         ((300, -45, 321, -40), 1.25, 1.0, 'freezer', '유리문 냉동 다단 1.25×1.0')):
    other = B(*((300, -45, 321, -40) if half[0] == 279 else (279, -45, 300, -40)))
    us = wall_run(INT[M12], face(INT[M12], (300, -44)), L, D, U([ex12, other]), w12 + sp)
    for q_ in us: add(q_, t, n, M12)
    w12 += us
# 섬: 서 5줄 · 동 5줄, 북·남 두 묶음(한 묶음 = 1.2 m × 5칸), 모두 같은 크기·간격
ISL_W = [283.0 + k * 3.3 for k in range(5)]
ISL_X = ISL_W + [600 - x - 1.8 for x in ISL_W][::-1]
KIND = [('produce', '과일·채소 섬(양면) 1.2×0.9')] * 3 + [('chest', '평형 오픈 냉장 섬(양면, 유제품·반찬) 1.2×0.9')] * 2 + \
       [('chest', '평형 오픈 냉장 섬(양면, 유제품·반찬) 1.2×0.9')] * 1 + [('gondola', '양면 곤돌라 4단 1.2×0.9 (한쪽)')] * 4
for ci, x in enumerate(ISL_X):
    t, n = KIND[ci]
    for z_start in (-40.5, -32.5):
        for u in range(5):
            z = z_start + u * 1.2
            for h in (0, 1):
                add(B(x + h * .9, z, x + h * .9 + .9, z + 1.2), t, n, M12)
q = B(299.4, -30.0, 300.6, -29.4); add(q, 'tasting', '시식대 1.2×0.6 (가운데 큰 길)', M12)
lightbox(M12, w12, FRONT[M12])

# ---------- CAVELIAN 와인 (B1-21) ----------
sp = []
for i in range(4):
    q = B(330.3 + i * 1.2, -5.82, 331.5 + i * 1.2, -5.07); add(q, 'cellar', '정온 와인 셀러장 1.2×0.75', 'B1-21'); sp.append(q)
q = B(326.6, 9.8, 327.55, 13.4); add(q, 'tasting', '시음 카운터 3.6×0.95', 'B1-21'); sp.append(q)
for z in (10.3, 11.2, 12.1, 13.0): add(Point(326.25, z).buffer(.2), 'seat', '시음 의자', 'B1-21')
add(Point(328.0, 11.6).buffer(.25), 'staff', '직원(소믈리에)', 'B1-21')
add(B(327.6, 9.6, 328.8, 13.6), 'staffzone', '직원 자리', 'B1-21')
q = B(325.5, 14.6, 326.2, 16.6); add(q, 'counter', '계산대 (POS)', 'B1-21'); COUNTER['B1-21'] = q; staff_at(q, (326.75, 15.6), 'B1-21'); sp.append(q)
add(B(326.25, 14.4, 327.5, 16.8), 'staffzone', '직원 자리 1.2 m', 'B1-21')
ex21 = U([B(325.0, 8.4, 329.2, 17.6)])
fill_shop('B1-21', [(q_, 'none', '', False, None) for q_ in []], [((329.0, -6), 1.0, .45, 'wine', '와인 벽장 1.0×0.45'), (None, 1.0, .45, 'wine', '와인 벽장 1.0×0.45')],
          (1.2, .5, True, 'wine', '와인 섬(양면) 1.2×0.5', 1.2), extra_ex=U([ex21, U(sp).buffer(.03)]))

# ---------- 밀결 베이커리·커피 (B1-22) ----------
sp = []
q = B(315.62, 20.2, 316.22, 24.4); add(q, 'work', '에스프레소 머신·그라인더 백바 4.2×0.6', 'B1-22'); sp.append(q)
q = B(317.0, 20.2, 317.7, 22.6); add(q, 'counter', '커피 바 카운터 2.4×0.7', 'B1-22'); sp.append(q)
q = B(317.0, 22.6, 317.7, 24.6); add(q, 'counter', '계산대 2.0×0.7 (커피 바 겸)', 'B1-22'); COUNTER['B1-22'] = q; sp.append(q)
add(Point(316.6, 21.4).buffer(.25), 'staff', '직원(바리스타)', 'B1-22'); add(Point(316.6, 23.6).buffer(.25), 'staff', '직원(계산)', 'B1-22')
add(Point(316.6, 24.2).buffer(.18), 'chair', '직원 의자', 'B1-22')
add(B(316.25, 20.2, 316.97, 24.6), 'staffzone', '직원 자리', 'B1-22')
q = B(317.9, 20.2, 319.7, 21.0); add(q, 'showcase', '디저트 유리 쇼케이스 1.8×0.8', 'B1-22'); sp.append(q)
q = B(317.9, 21.2, 318.7, 22.4); add(q, 'machine', '빵 오븐(굽는 모습 보이게) 0.8×1.2', 'B1-22', False); sp.append(q)
ex22 = U([B(316.9, 19.9, 319.9, 22.6)])
fill_shop('B1-22', [], [(None, .9, .45, 'shelf', '벽 빵 선반 5단 0.9×0.45')], (.9, .9, False, 'bread', '빵 진열 탁자 0.9×0.9', 1.2),
          extra_ex=U([ex22, U(sp).buffer(.03)]))

# ---------- 보드레 과자점(B1-23) · CRÉMOLLE(B1-24) : 유리 쇼케이스 카운터 + 벽 선반 + 섬(서점식 0.9×0.9) ----------
for rid, west, cn, wn, inn in (('B1-23', True, '과자 유리 쇼케이스 카운터 1.8×0.8', '과자 벽 선반 0.9×0.35', '선물 과자 섬 0.9×0.9'),
                               ('B1-24', False, '케이크 냉장 유리 쇼케이스 1.8×0.8', '마카롱·초콜릿 벽 선반 0.9×0.35', '선물 상자 섬 0.9×0.9')):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    sp = []
    for z0 in (20.2, 22.0):
        q = Bx(298.0, z0, 298.8, z0 + 1.8); add(q, 'showcase', cn, rid); sp.append(q)
    q = Bx(298.0, 23.9, 298.7, 25.9); add(q, 'counter', '계산대 (POS)', rid); COUNTER[rid] = q; sp.append(q)
    add(Point(X(299.35), 21.6).buffer(.25), 'staff', '직원', rid); add(Point(X(299.35), 24.9).buffer(.25), 'staff', '직원', rid)
    add(Point(X(299.35), 25.45).buffer(.18), 'chair', '직원 의자', rid)
    add(Bx(298.85, 20.2, 299.9, 26.2), 'staffzone', '직원 길 1.0 m', rid)
    if rid == 'B1-24':
        q = Bx(299.12, 26.2, 299.9, 27.2); add(q, 'work', '케이크 포장대', rid); sp.append(q)
    exs = U([Bx(297.0, 19.9, 300.0, 26.4)])
    fill_shop(rid, [], [(None, .9, .35, 'shelf', wn)], (.9, .9, False, 'island', inn, 1.2), extra_ex=U([exs, U(sp).buffer(.03)]))

# ---------- 고객 물품 보관함·쇼핑 카트 (B1-10) / 수유실·유모차 대여 (B1-11) ----------
# 9번: 쇼핑 카트는 마켓 안 입구 옆으로 옮김 → B1-10은 물품 보관함만 (벽 + 가운데 섬)
fill_shop('B1-10', [], [(None, .9, .6, 'locker', '물품 보관함 0.9×0.6 (4칸, 냉장 칸 포함)')], (.9, .6, True, 'locker', '물품 보관함(양면) 0.9×0.6', 1.2))
sp = []
for i, z0 in enumerate((-27.85, -25.75)):
    q = B(333.6, z0, 335.85, z0 + 2.0); add(q, 'room', '수유 칸 %d 2.25×2.0 (문 0.9, 의자·세면)' % (i + 1), 'B1-11'); sp.append(q)
q = B(333.6, -23.5, 335.85, -21.5); add(q, 'room', '아빠·가족 수유 칸 2.25×2.0', 'B1-11'); sp.append(q)
for x0 in (332.3, 333.6):
    q = B(x0, -17.9, x0 + 1.2, -17.2); add(q, 'work', '기저귀 교환대 1.2×0.7', 'B1-11'); sp.append(q)
q = B(334.9, -17.7, 335.7, -17.2); add(q, 'basin', '유아 세면대', 'B1-11'); sp.append(q)
q = B(332.25, -23.4, 333.05, -20.6); add(q, 'bench', '엄마 대기 소파 2.8×0.8', 'B1-11'); sp.append(q)
q = B(331.5, -20.0, 332.2, -18.0); add(q, 'counter', '유모차·휠체어 대여 데스크 2.0×0.7', 'B1-11'); COUNTER['B1-11'] = q; staff_at(q, (332.75, -19.0), 'B1-11'); sp.append(q)
q = B(329.95, -23.3, 330.9, -19.6); add(q, 'cartbay', '유모차 보관 줄 (6대)', 'B1-11'); sp.append(q)
q = B(330.6, -17.75, 331.4, -17.15); add(q, 'machine', '정수기', 'B1-11'); sp.append(q)

# ======================================================================
# 2) 푸드홀 주방 7곳 (서쪽) : 앞 주문·배식 카운터 + 메뉴판(위) + 주방 줄(뜨거운 줄·찬 줄) + 후드
# ======================================================================
RNG = (1.2, .75, 'range', '가스 레인지 1.2×0.75'); FRY = (.6, .75, 'fryer', '튀김기 0.6×0.75'); BOIL = (.6, .75, 'fryer', '면 삶는 솥 0.6×0.75')
SOUP = (.9, .75, 'range', '육수 솥(국솥) 0.9×0.75'); GRID = (1.2, .75, 'range', '그리들 철판 1.2×0.75'); WOK = (1.5, .75, 'range', '중화 웍 레인지 1.5×0.75')
PREP = (1.2, .75, 'prep', '작업대(스테인리스) 1.2×0.75'); SINK = (1.2, .75, 'sink', '싱크 1.2×0.75'); KFR = (1.2, .75, 'kfridge', '업소용 냉장고 1.2×0.75')
DISH = (.6, .75, 'sink', '식기 세척기 0.6×0.75'); RICE = (.6, .75, 'prep', '밥솥 받침 0.6×0.75')
HOT = {'B1-14': [(.9, .75, 'range', '가마솥(곰탕) 0.9×0.75'), SOUP, RNG, RICE, PREP], 'B1-15': [BOIL, BOIL, RNG, PREP, PREP],
       'B1-16': [(1.2, .75, 'range', '떡볶이 철판 1.2×0.75'), FRY, RNG, PREP], 'B1-17': [(.6, .75, 'fryer', '라멘 면 솥 0.6×0.75'), SOUP, RNG, PREP],
       'B1-18': [WOK, WOK, RNG, PREP], 'B1-19': [SOUP, BOIL, (.6, .75, 'kfridge', '테이블 냉장고 0.6×0.75')], 'B1-20': [(1.2, .75, 'range', '그리들(패티) 1.2×0.75'), FRY, FRY, PREP]}
COLD = [SINK, PREP, KFR, DISH, PREP, KFR]


def stall(rid, hot_line, cold_line, cnt_q, staff_pt, menu_q, pos_pt, extra_lines=()):
    gi = INT[rid]; ex = U([door_ex(rid, 1.2), cnt_q.buffer(.9)])
    add(cnt_q, 'counter', '주문·배식 카운터', rid); COUNTER[rid] = cnt_q
    add(Point(pos_pt).buffer(.17), 'pos', 'POS', rid, False, False)
    add(menu_q, 'menu', '메뉴판(카운터 위, 빛상자)', rid, True, False)
    staff_at(cnt_q, staff_pt, rid)
    hot = run_line(gi, hot_line, HOT[rid], ex, rid, [cnt_q])
    if hot:
        add(U([o['g'] for o in hot]).buffer(.15, join_style=2), 'hood', '후드(위)', rid, False, False)
    run_line(gi, cold_line, COLD, ex, rid, [cnt_q] + [o['g'] for o in hot])
    for ln, uts in extra_lines:
        run_line(gi, ln, uts, ex, rid, [o['g'] for o in FIX if o['sp'] == rid and o['t'] not in OVERLAY])


for rid, z0, z1 in (('B1-14', -6, -2), ('B1-15', -2, 2), ('B1-16', 2, 6), ('B1-17', 6, 10)):
    cq = B(275.62, z0 + .25, 276.32, z1 - .25)
    stall(rid, LineString([(274.6, z0 + .1), (262, z0 + .1)]), LineString([(274.6, z1 - .1), (262, z1 - .1)]), cq, (275.1, (z0 + z1) / 2),
          B(276.05, z0 + .3, 276.25, z1 - .3), (275.97, z0 + .6))
cq = B(275.62, 10.6, 276.32, 13.6)
stall('B1-18', LineString([(274.6, 10.1), (262, 10.1)]), LineString([(274.6, 18.1), (270, 18.1)]), cq, (275.1, 12.1), B(276.05, 10.7, 276.25, 13.5), (275.97, 10.9),
      extra_lines=[(LineString([(274.6, 13.0), (266, 13.0)]), [PREP, KFR, SINK, PREP, KFR]),          # 가운데 섬(등 맞댄 두 줄) 북쪽
                   (LineString([(267.5, 12.84), (274.6, 12.84)]), [(1.2, .75, 'range', '볶음 레인지 1.2×0.75'), FRY, PREP, RICE]),  # 남쪽
                   (LineString([(268.5, 14.82), (274.6, 14.82)]), [PREP, SINK, KFR, PREP])])            # 세 번째 줄
cq = B(276.75, 18.32, 278.85, 19.02)
stall('B1-19', LineString([(278.9, 20.0), (278.9, 22.4)]), LineString([(275.8, 18.3), (273, 18.3)]), cq, (277.8, 19.55), B(276.85, 18.45, 278.75, 18.6), (278.55, 18.67))
cq = B(279.3, 18.32, 284.2, 19.02)
stall('B1-20', LineString([(279.1, 20.1), (279.1, 26)]), LineString([(284.4, 20.1), (284.4, 27)]), cq, (281.75, 19.55), B(279.4, 18.45, 284.1, 18.6), (284.0, 18.67))

# ======================================================================
# 3) 화장실
# ======================================================================
def ell(cx, cz, w, d): return affinity.scale(Point(cx, cz).buffer(.5, 16), w, d)


def wc_AB(rid, west):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    gi = INT[rid]
    add(Bx(270.2, -49.05, 274.0, -48.95), 'partition', '가림벽(앞 칸)', rid)
    add(Bx(272.05, -56.6, 272.15, -49.05).intersection(gi), 'partition', '남·여 나눔벽', rid)
    # 여 (바깥쪽)
    for i in range(6):
        z1 = -49.6 - i * 1.0; z0 = z1 - 1.0
        add(Bx(270.65, z0, 272.05, z1), 'wcstall', '여 대변기 칸 1.0×1.4', rid)
        add(ell(X(271.65), (z0 + z1) / 2, .55, .4), 'toilet', '대변기', rid)
    add(Bx(269.1, -51.8, 269.65, -49.4), 'basin', '세면대 카운터 (세면기 3)', rid)
    add(Bx(269.1, -54.4, 269.6, -52.2), 'work', '파우더 자리 카운터 (2석)', rid, False)
    for z in (-53.75, -52.85): add(Point(X(269.85), z).buffer(.18), 'chair', '파우더 의자', rid)
    # 남 (안쪽)
    for i in range(4):
        z1 = -49.6 - i * 1.0; z0 = z1 - 1.0
        add(Bx(272.15, z0, 273.55, z1), 'wcstall', '남 대변기 칸 1.0×1.4', rid)
        add(ell(X(272.55), (z0 + z1) / 2, .55, .4), 'toilet', '대변기', rid)
    for z in (-50.2, -51.0, -51.8, -52.6): add(Bx(274.75, z - .22, 275.1, z + .22), 'urinal', '소변기', rid)
    add(Bx(274.55, -56.8, 275.1, -54.2), 'basin', '세면대 카운터 (세면기 3)', rid)


wc_AB('B1-03', True); wc_AB('B1-04', False)


def wc_acc(rid, west):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    add(Bx(284.6, 22.95, 286.4, 23.05), 'partition', '나눔벽 (문 0.9)', rid)
    add(ell(X(284.95), 21.5, .7, .45), 'toilet', '장애인 대변기 + 손잡이', rid)
    add(Bx(284.62, 20.7, 285.5, 20.78), 'grab', '손잡이', rid); add(Bx(285.5, 20.9, 285.58, 22.2), 'grab', '손잡이(접이)', rid)
    add(Bx(287.1, 19.6, 287.65, 20.5), 'basin', '휠체어 세면대', rid)
    add(Bx(287.05, 21.0, 287.65, 21.9), 'work', '기저귀 교환대(접이식)', rid, False)
    add(Point(X(286.25), 21.0).buffer(.75), 'turn', '휠체어 회전 Ø1.5', rid)
    add(ell(X(285.05), 24.2, .6, .42), 'toilet', '가족 대변기', rid)
    add(ell(X(285.05), 25.3, .42, .32), 'toilet', '유아 변기', rid)
    add(Bx(287.1, 23.4, 287.65, 24.4), 'basin', '유아 세면대', rid)
    add(Bx(286.95, 25.0, 287.65, 26.4), 'shelf', '미화 용품장', rid, False)


wc_acc('S서.장애인WC', True); wc_acc('S동.장애인WC', False)

# ======================================================================
# 4) 뒤 공간 (건물 안) : 손질실·조리실·청소 창고·방재 분실·검품 창고
# ======================================================================
for rid, west, nn in (('B1-06', True, [(1.8, .7, 'prep', '손질 작업대(스테인리스) 1.8×0.7'), (1.2, .7, 'sink', '세척 싱크 1.2×0.7')]),
                      ('B1-08', False, [(1.2, .7, 'range', '회전 국솥 1.2×0.7'), (1.2, .7, 'range', '가스 레인지 1.2×0.7'), (1.2, .7, 'prep', '작업대 1.2×0.7')])):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    gi = INT[rid]; ex = door_ex(rid, 1.0)
    run_line(gi, LineString([(X(264.15), -43.9), (X(268), -43.9)]), nn, ex, rid, [])
    run_line(gi, LineString([(X(264.15), -39.1), (X(268), -39.1)]),
             [(.8, .7, 'machine', '제빙기 0.8×0.7'), (1.2, .7, 'kfridge', '냉장고 1.2×0.7'), (1.2, .7, 'sink', '싱크 1.2×0.7')] if west else
             [(1.2, .7, 'kfridge', '냉장고 1.2×0.7'), (1.2, .7, 'sink', '싱크 1.2×0.7'), (.8, .7, 'machine', '진공 포장기 0.8×0.7')], ex, rid, [])
for rid, nm in (('B1-01', '청소 선반 0.9×0.45'), ('B1-02', '소방 장비 보관장(공기호흡기·방화복) 0.9×0.45')):
    gi = INT[rid]; us = wall_run(gi, gi.exterior, .9, .45, door_ex(rid, 1.2), [])
    for q in us: add(q, 'rack', nm, rid)
c1 = INT['B1-01'].centroid; add(rect(c1.x + .3, c1.y + .2, 1.0, .6), 'machine', '청소 카트 자리', 'B1-01')
c2 = INT['B1-02'].centroid; q = rect(c2.x + .3, c2.y + .3, 1.4, .7); add(q, 'office', '방재 책상 1.4×0.7 (보조 수신반)', 'B1-02'); add(Point(c2.x + .3, c2.y + .95).buffer(.2), 'chair', '의자', 'B1-02')
# 9번: 옛 검품·냉장 창고 자리 → 매장 2칸(한결 발효식품 / 다온 차·건강식품) + 가운데 마켓 보충 창고
for rid, west, cn, wn, inn in (('B1-05', True, '김치·젓갈 대면 냉장 쇼케이스 1.8×0.9', '장·발효식품 냉장 벽 진열대 1.2×0.6', '장독·발효식품 섬(양면) 1.2×0.9'),
                               ('B1-13', False, '차·꿀 시음 쇼케이스 1.8×0.9', '차·꿀·홍삼 벽 선반 1.2×0.6', '선물 세트 섬(양면) 1.2×0.9')):
    X = (lambda x: x) if west else (lambda x: 600 - x)
    Bx = lambda x1, z1, x2, z2: B(X(x1), z1, X(x2), z2)
    sp = []
    q = Bx(295.2, -52.4, 296.1, -50.6); add(q, 'showcase', cn, rid); sp.append(q)
    q = Bx(295.4, -50.4, 296.1, -48.6); add(q, 'counter', '계산대 (POS)', rid); COUNTER[rid] = q; sp.append(q)
    add(Point(X(296.55), -51.5).buffer(.25), 'staff', '직원', rid); add(Point(X(296.55), -49.4).buffer(.25), 'staff', '직원', rid)
    add(Point(X(296.55), -48.85).buffer(.18), 'chair', '직원 의자', rid)
    add(Bx(296.15, -52.6, 296.95, -48.4), 'staffzone', '직원 자리', rid)
    fill_shop(rid, [], [(None, 1.2, .6, 'fridge' if west else 'shelf', wn)], (1.2, .9, True, 'island', inn, 1.2),
              extra_ex=U([Bx(294.6, -53.0, 297.0, -48.0), U(sp).buffer(.03)]))
us = wall_run(INT['B1-48'], INT['B1-48'].exterior, 1.8, .6, door_ex('B1-48', 1.8), [])
for q in us: add(q, 'rack', '보충 랙 1.8×0.6 (마켓 보충)', 'B1-48')
add(B(299.2, -50.0, 300.8, -46.0), 'machine', '대차 세워 두는 자리 1.6×4.0', 'B1-48', False)
for rid, nm in (('B1-49', '보충 선반 0.9×0.45 (보드레)'), ('B1-50', '보충 선반 0.9×0.45 (CRÉMOLLE)')):
    us = wall_run(INT[rid], INT[rid].exterior, .9, .45, door_ex(rid, 1.2), [])
    for q in us: add(q, 'rack', nm, rid)
# 9번: 서쪽 탈의·휴게(B1-30) 안 직원 화장실 여·남
for rid, x0, man in (('B1-30a', 254.5, False), ('B1-30b', 258.25, True)):
    for i in range(2):
        xa = x0 + .3 + i * 1.05
        add(B(xa, -79.08, xa + 1.0, -77.58), 'wcstall', '대변기 칸 1.0×1.5', rid)
        add(ell(xa + .5, -78.78, .4, .55), 'toilet', '대변기', rid)
    bx = x0 + .25 if not man else x0 + 3.75 - .85
    add(B(bx, -76.6, bx + .55, -74.9), 'basin', '세면대 2', rid)
    if man: add(B(x0 + 3.75 - .6, -77.3, x0 + 3.75 - .25, -76.86), 'urinal', '소변기', rid)

# ======================================================================
# 5) 건물 밖 직원 구역 (단순하게)
# ======================================================================
def simple(rid, wall=None, isl=None, isl_ex=None, wall_ex=None):
    gi = INT[rid]; placed = []
    if wall:
        L, D, t, n = wall
        us = wall_run(gi, gi.exterior, L, D, U([door_ex(rid, 1.5), wall_ex]), [o['g'] for o in FIX if o['sp'] == rid])
        for q in us: add(q, t, n, rid)
        placed = us
    if isl:
        L, D, r2, t, n, A, cross = isl
        reg = gi.buffer(-.2).difference(U(placed).buffer(A)).difference(door_ex(rid, 2.0)).difference(U([o['g'] for o in FIX if o['sp'] == rid]).buffer(A))
        if isl_ex is not None: reg = reg.difference(isl_ex)
        for q in islands(reg, L, D, r2, A, cross): add(q, t, n, rid)


def tables_fill(rid, region, ex, block=3, aisle=1.2, origin=None, flip=False, people=False, tw=1.2, td=.8, ch=.45):
    """9번 ①②③⑦: 바둑판 탁자 — 4인 탁자 1.2×0.8 를 block 개씩 붙여 한 줄, 묶음 사이 통로 aisle(≥1.2), 줄 사이(의자 끝~의자 끝) aisle.
    모든 줄의 묶음이 같은 x 자리에 서서 바둑판처럼 반듯함. origin 없으면 가장 많이 들어가는 자리를 찾음. flip=True 면 X300 거울."""
    from shapely.prepared import prep
    PR = prep(region); exg = ex
    mod_d = td + 2 * ch; pitch_x = block * tw + aisle; pitch_z = mod_d + aisle
    x0, z0, x1, z1 = region.bounds
    F = (lambda x: 600 - x - tw) if flip else (lambda x: x)

    def cells(ox, oz):
        out = []; z = oz
        while z + mod_d <= z1 + 1e-6:
            xb = ox
            while xb + tw <= x1 + 1e-6 or (flip and xb + tw <= 600 - x0 + 1e-6):
                for i in range(block):
                    xt = F(xb + i * tw); m = B(xt, z, xt + tw, z + mod_d)
                    if PR.contains(m) and (exg is None or not m.intersects(exg)): out.append((xt, z))
                xb += pitch_x
                if xb > (600 - x0 if flip else x1): break
            z += pitch_z
        return out
    if origin is None:
        best = []
        for ox in [x0 + k * .2 for k in range(int(pitch_x / .2) + 1)]:
            for oz in [z0 + k * .2 for k in range(int(pitch_z / .2) + 1)]:
                c = cells(ox, oz)
                if len(c) > len(best): best = c
        cs = best
    else:
        cs = cells(*origin)
    for j, (xt, z) in enumerate(cs):
        add(B(xt, z + ch, xt + tw, z + ch + td), 'table', '4인 탁자 1.2×0.8 (바둑판 줄)', rid)
        for k, (cx, cz) in enumerate([(xt + .3, z + ch / 2), (xt + .9, z + ch / 2), (xt + .3, z + ch + td + ch / 2), (xt + .9, z + ch + td + ch / 2)]):
            add(Point(cx, cz).buffer(.2), 'chair', '의자', rid)
            if people and (j * 4 + k) % 5 in (0, 3): add(Point(cx, cz).buffer(.22), 'person', '앉은 손님', rid)
    return len(cs)


simple('B1-30', (.9, .5, 'locker', '사물함 3단 0.9×0.5'), (.9, .5, True, 'locker', '사물함(양면) 0.9×0.5', 1.5, 8), isl_ex=B(254, -70, 270, -60))
tables_fill('B1-30', INT['B1-30'].buffer(-1.2).intersection(B(256, -70, 270, -60)), U([o['g'] for o in FIX if o['sp'] == 'B1-30']).buffer(1.2), block=2)
q = rect(286.5, -66.0, 3.0, .8); add(q, 'office', 'CCTV 관제 데스크 3.0×0.8', 'B1-31')
for x in (285.5, 286.5, 287.5): add(Point(x, -65.2).buffer(.2), 'chair', '의자', 'B1-31')
simple('B1-31', (.9, .45, 'rack', '서류장 0.9×0.45'), (1.4, .7, True, 'office', '사무 책상 1.4×0.7', 1.5, 4))
q = B(294.0, -67.5, 296.4, -66.6); add(q, 'work', '검품대 2.4×0.9', 'B1-32'); q = B(305.0, -67.8, 306.5, -66.3); add(q, 'machine', '바닥 저울 1.5', 'B1-32')
simple('B1-32', None, (1.2, 1.0, False, 'pallet', '팔레트 자리 1.2×1.0', 2.5, 6))
simple('B1-33', (1.8, .6, 'rack', '냉장 랙 1.8×0.6'), (1.8, .6, True, 'rack', '냉장·냉동 랙(양면) 1.8×0.6', 1.5, 6))
simple('B1-34', (2.7, 1.1, 'rack', '팔레트 랙 2.7×1.1'), (2.7, 1.1, True, 'rack', '팔레트 랙(양면) 2.7×1.1', 3.0, 0))
# 직원식당: 동쪽 주방 + 배식대 + 식탁
q = B(349.2, 26.0, 350.0, 38.0).intersection(INT['B1-35']); add(q, 'counter', '배식대 12×0.8', 'B1-35')
simple('B1-35', None, (1.2, .75, True, 'range', '조리 기구(양면) 1.2×0.75', 1.5, 5), isl_ex=B(320, 20, 351.5, 45))
tables_fill('B1-35', INT['B1-35'].buffer(-1.2).intersection(B(320, 20, 348, 45)), U([door_ex('B1-35', 2.0), B(348, 20, 352, 45)]), block=5)
simple('B1-36', None, (2.5, 5.0, True, 'park', '주차 칸 2.5×5.0', 6.0, 10))
q = rect(345.0, -42.0, 3.0, 2.0); add(q, 'machine', '쓰레기 압축기 3.0×2.0', 'B1-37')
simple('B1-37', (1.2, .8, 'bin', '분리수거 통 1.2×0.8'), None)
for rid in ('B1-38', 'B1-40'):
    simple(rid, (.9, .5, 'locker', '사물함 3단 0.9×0.5'), (.9, .5, True, 'locker', '사물함(양면) 0.9×0.5', 1.5, 8))
for x in (343.0, 345.5, 348.0): add(B(x, -11.8, x + 1.0, -11.0), 'machine', '자판기 1.0×0.8', 'B1-39')
tables_fill('B1-39', INT['B1-39'].buffer(-1.2), U([door_ex('B1-39', 2.0), B(342.5, -12.5, 349.5, -9.8)]), block=2)
for rid in ('B1-41', 'B1-42'):
    simple(rid, (1.0, 1.5, 'wcstall', '대변기 칸 1.0×1.5'), (2.4, .6, False, 'basin', '세면대 카운터 2.4×0.6', 1.5, 0))
for rid in ('B1-43', 'B1-45'):
    simple(rid, (1.0, 1.0, 'shower', '샤워 칸 1.0×1.0'), (2.4, .6, True, 'basin', '세면대 카운터(양면) 2.4×0.6', 1.5, 0))
simple('B1-46', (.7, .7, 'machine', '세탁기·건조기 0.7×0.7'), (2.4, .6, True, 'basin', '세면대 카운터(양면) 2.4×0.6', 1.5, 0))
for x0 in (361.5, 364.0): add(B(x0, -9.0, x0 + 1.8, -8.1), 'work', '포장 작업대 1.8×0.9', 'B1-44')
simple('B1-44', None, (1.8, .6, True, 'rack', '피킹 랙(양면) 1.8×0.6', 1.5, 6))
simple('B1-47', None, (.8, .7, False, 'pallet', '롤테이너 자리 0.8×0.7', 1.5, 6))

# ======================================================================
# 6) 좌석 광장 (노을·해돋이 마당) : 9번 ③⑧ — 북쪽 띠 = 먹거리 팝업 줄(등 맞댄 양쪽 매대), 그 남쪽 = 바둑판 식탁
#    광장 통로 줄: 탁자 묶음(2개 2.4 m) 사이 1.2 m 통로가 x 287.4·291.0·294.6(서) / 거울(동) — 팝업 묶음 사이 길 1.8 m 를 x 291.0(서)·309.0(동)에 맞춤
# ======================================================================
LAND = []
for k in ('ESC-C', 'ESC-C2'):
    x0, z0, x1, z1 = ESC[k].bounds
    LAND.append(B(x0 - 3.0, z0, x0, z1))
PLAZA_EX = U([ESC['ESC-C'].buffer(1.0, join_style=2), ESC['ESC-C2'].buffer(1.0, join_style=2), U(LAND).buffer(1.0, join_style=2),
              B(298.2, -12, 301.8, 15),           # 가운데 남북 큰 길 3.6 m
              ])
stations = [(B(281.0, -10.6, 283.4, -9.8), 'station', '퇴식구 2.4×0.8'), (B(281.0, 4.0, 281.8, 5.6), 'station', '정수·수저대 0.8×1.6'),
            (B(281.0, -7.4, 281.6, -6.6), 'kiosk', '주문 키오스크'), (B(281.0, -5.8, 281.6, -5.0), 'kiosk', '주문 키오스크'),
            (B(316.6, -10.6, 319.0, -9.8), 'station', '퇴식구 2.4×0.8'), (B(318.2, 4.0, 319.0, 5.6), 'station', '정수·수저대 0.8×1.6')]
for q, t, n in stations: add(q, t, n, 'B1-25' if q.centroid.x < 300 else 'B1-26')
# ---------- 먹거리 팝업 줄 (⑧) ----------
POP_W = 2.85
POP_GROUPS_W = [284.4, 291.9]                      # 서: 묶음 2개(매대 2칸씩) 284.4~290.1 · 291.9~297.6, 사이 길 1.8 m(290.1~291.9)
POP_NAMES = {   # (면, 칸번호) : (가게, 뜨거운가, 그림 파일)
    'N': ['빨간솥 떡볶이', '바다꼬치 어묵', '쫀득 핫도그', '꼬치명가 소떡소떡', '과일한잔(생과일주스)', '동글 버블티', '츄로스 바', '젤라토 하루'],
    'S': ['조각화덕 피자', '황금 닭강정', '한줄 김밥', '계절 팝업(예비 1)', '계절 팝업(예비 2)', '만두한판', '문어방 타코야키', '바삭크로플']}
COLD = {'과일한잔(생과일주스)', '동글 버블티', '젤라토 하루', '한줄 김밥', '계절 팝업(예비 1)', '계절 팝업(예비 2)'}
POPUPS = []
xs = []
for g0 in POP_GROUPS_W: xs += [g0, g0 + POP_W]
xs_all = xs + sorted(600 - x - POP_W for x in xs)
for face_, (zf, zb, zq0, zq1) in (('N', (-10.5, -8.3, -11.7, -10.55)), ('S', (-6.1, -8.3, -6.05, -4.9))):
    sgn = 1 if face_ == 'N' else -1                 # 앞 → 뒤 방향
    for i, x in enumerate(xs_all):
        nm = POP_NAMES[face_][i]; hot = nm not in COLD; rid = 'B1-25' if x < 300 else 'B1-26'
        no = (i + 1) if face_ == 'N' else (i + 9)
        f_ = '먹거리_그림/P%02d_%s' % (no, nm.split('(')[0].replace(' ', ''))
        Z = lambda a, b: (min(a, b), max(a, b))
        z1_, z2_ = Z(zf, zf + sgn * .55); add(B(x + .1, z1_, x + POP_W - 1.0, z2_), 'hot' if hot else 'showcase', '%s 쇼케이스 %.2f×0.55' % ('온장' if hot else '냉장', POP_W - 1.1), rid)
        add(B(x + POP_W - .95, z1_, x + POP_W - .1, z2_), 'counter', '주문·계산대 0.85×0.55', rid)
        z1_, z2_ = Z(zb - sgn * .05, zb - sgn * .6); add(B(x + .1, z1_, x + POP_W - .1, z2_), 'range' if hot else 'kfridge',
                                                         ('작은 조리대(철판·튀김기) %.2f×0.55' if hot else '작은 냉장 작업대(블렌더·토핑) %.2f×0.55') % (POP_W - .2), rid)
        zs_ = zf + sgn * 1.05; add(Point(x + POP_W / 2, zs_).buffer(.25), 'staff', '직원', rid)
        z1_, z2_ = Z(zf - sgn * .02, zf - sgn * .14); add(B(x + .05, z1_, x + POP_W - .05, z2_), 'menu', '간판·메뉴판 자리 (%s_간판.png · _메뉴.png)' % f_, rid, True, False)
        add(B(x + .35, zq0, x + POP_W - .35, zq1), 'queue', '줄 서는 자리', rid)
        zq = (zq0 + zq1) / 2
        for dx in (.9, 1.9): add(Point(x + dx, zq).buffer(.22), 'person', '줄 선 손님', rid)
        POPUPS.append(dict(번호='P%02d' % no, 가게=nm, 보는쪽='북쪽 손님 복도' if face_ == 'N' else '광장 의자 쪽', 광장=rid,
                           X='%.2f~%.2f' % (x, x + POP_W), Z='%.1f~%.1f' % (min(zf, zb), max(zf, zb)), 조리='뜨거운 것' if hot else '찬 것',
                           간판=f_ + '_간판.png', 메뉴판=f_ + '_메뉴.png'))
    for x in xs_all:
        add(B(x - .03, -10.5, x + .03, -6.1), 'partition', '매대 옆 칸막이', 'B1-25' if x < 300 else 'B1-26')
for g0 in POP_GROUPS_W + [600 - g - 2 * POP_W for g in POP_GROUPS_W]:
    add(B(g0, -8.33, g0 + 2 * POP_W, -8.27), 'partition', '등 맞댄 뒷벽 (높이 1.8 m)', 'B1-25' if g0 < 300 else 'B1-26')
    add(B(g0 + 2 * POP_W - .03, -10.5, g0 + 2 * POP_W + .03, -6.1), 'partition', '매대 옆 칸막이', 'B1-25' if g0 < 300 else 'B1-26')
POP_EX = B(284.3, -11.7, 315.7, -4.9)
SEATS = {}
for rid, k, flip in (('B1-25', 'B1-25 노을 마당(좌석 광장 서)', False), ('B1-26', 'B1-26 해돋이 마당(좌석 광장 동)', True)):
    reg = OPENA[k].buffer(-1.0, join_style=2).difference(PLAZA_EX).difference(POP_EX.buffer(1.2))
    if rid == 'B1-25': reg = reg.difference(B(279, -11.7, 284.4, 14))   # 서쪽 주방 앞 손님 줄 자리
    else: reg = reg.difference(B(315.6, -11.7, 321, 14))
    SEATS[rid] = tables_fill(rid, reg, U([q for q, t, n in stations]).buffer(1.2), block=2, origin=(284.4, -3.7), flip=flip, people=True)
# 걷는 손님 (통로 줄 위)
_solid = U([f['g'] for f in FIX if f['sp'] in ('B1-25', 'B1-26') and f['t'] not in OVERLAY])
for k_, x in enumerate([287.4, 291.0, 294.6, 300.0, 305.4, 309.0, 312.6]):
    for j, z in enumerate((-2.25, 3.55, 9.35, 12.6)):
        if (k_ + j) % 2: continue
        p = Point(x, z).buffer(.22)
        if not p.intersects(_solid) and not p.intersects(PLAZA_EX.difference(B(298.2, -12, 301.8, 15))):
            add(p, 'walker', '걷는 손님', 'B1-25' if x < 300 else 'B1-26')
for x in (282.0, 293.0, 300.0, 307.0, 318.0):
    add(Point(x, -13.9).buffer(.22), 'walker', '걷는 손님', 'B1-25' if x < 300 else 'B1-26')
# 푸드홀 주방 앞 줄(바닥 표시)
for rid in ('B1-14', 'B1-15', 'B1-16', 'B1-17', 'B1-18'):
    s = FRONT[rid]; m = s.interpolate(.5, normalized=True)
    add(B(276.6, m.y - .5, 279.4, m.y + .5), 'queue', '주문 줄 2.8 m', rid)


# ======================================================================
# 집계
# ======================================================================
def count_space(rid):
    c = collections.Counter(); area = SP[rid]['넓이'] if rid in SP else round(OPENA[[k for k in OPENA if k.startswith(rid)][0]].area, 1)
    tot = 0; occ = 0.0
    for f in FIX:
        if f['sp'] != rid or not f['n']: continue
        c[f['n']] += 1
        if f['c']: tot += 1
        if f['o']: occ += f['g'].area
    return c, tot, occ, area
