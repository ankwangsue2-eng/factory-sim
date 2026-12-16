# ⑨ 물류 길 전수 검사 (9번)
# 하역·검수장 → 냉장·냉동실/상온 창고 → 직원 둘레 복도(대차 폭 1.5 m 이상) → 주방·매장 뒷문, 쓰레기는 반대로 B1-37까지.
# 대차 가운데가 다닐 수 있는 곳 = (둘레 복도 ∪ 동쪽 직원 복도)를 0.75 m 안으로 줄인 곳. 0.25 m 격자에서 가장 짧은 길(8방향).
# 길 폭 = 길 위 점마다 가는 방향에 직각으로 잰 복도 폭의 최솟값.
# 먹거리 팝업 보충만은 손님 바닥을 지남(마켓 보충 창고 B1-48 → 마켓 → 광장): 집기를 0.45 m 비켜 가는 길로 따로 잼.
# 실행: cd 그림코드 && python3 물류길검사.py   → ../물류길_검사표.md, ../물류길.json
import sys, os, json, math, heapq
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from shapely.geometry import Point, LineString
from shapely.ops import unary_union
import shapely
from geo import *
import fix as FX

STEP = .25
WALK = RING.union(EC)                    # 직원 둘레 복도 + 동쪽 직원 복도
CART = WALK.buffer(-.75)                 # 대차(폭 1.5 m) 가운데가 갈 수 있는 곳


def grid(poly, step=STEP):
    x0, z0, x1, z1 = poly.bounds
    xs = np.arange(x0, x1 + step, step); zs = np.arange(z0, z1 + step, step)
    X, Z = np.meshgrid(xs, zs)
    ok = shapely.contains_xy(poly, X, Z)
    return xs, zs, ok


def dijkstra(xs, zs, ok, src):
    H, W = ok.shape
    D = np.full(ok.shape, np.inf); P = {}
    i0 = int(round((src[1] - zs[0]) / STEP)); j0 = int(round((src[0] - xs[0]) / STEP))
    D[i0, j0] = 0; pq = [(0.0, i0, j0)]
    nb = [(-1, 0, 1), (1, 0, 1), (0, -1, 1), (0, 1, 1), (-1, -1, 1.4142), (-1, 1, 1.4142), (1, -1, 1.4142), (1, 1, 1.4142)]
    while pq:
        d, i, j = heapq.heappop(pq)
        if d > D[i, j]: continue
        for di, dj, c in nb:
            a, b = i + di, j + dj
            if 0 <= a < H and 0 <= b < W and ok[a, b]:
                nd = d + c * STEP
                if nd < D[a, b]: D[a, b] = nd; P[(a, b)] = (i, j); heapq.heappush(pq, (nd, a, b))
    return D, P


def snap(poly, p):
    q = Point(p)
    if poly.contains(q): return p
    from shapely.ops import nearest_points
    r = nearest_points(poly, q)[0]
    v = np.array([r.x - q.x, r.y - q.y]); v = v / (np.linalg.norm(v) + 1e-9)
    return (r.x + v[0] * .2, r.y + v[1] * .2)


def path_to(xs, zs, D, P, dst):
    i = int(round((dst[1] - zs[0]) / STEP)); j = int(round((dst[0] - xs[0]) / STEP))
    if not np.isfinite(D[i, j]): return None, None
    pts = [(i, j)]
    while pts[-1] in P: pts.append(P[pts[-1]])
    return D[i, j], [(xs[b], zs[a]) for a, b in reversed(pts)]


def approach(d, poly):
    """문 가운데에서 복도 쪽으로 0.9 m 나간 점 → 대차 길에 붙임."""
    (cx, cz), (nx, nz) = d['c'], d['n']
    for sgn in (1, -1):
        q = (cx + sgn * nx * .9, cz + sgn * nz * .9)
        if WALK.buffer(.05).contains(Point(q)): return snap(poly, q)
    return snap(poly, (cx, cz))


def min_width(pts, room=WALK):
    """길 위 점마다 가는 방향에 직각인 선을 복도로 자른 길이(복도 폭)의 최솟값."""
    if not pts or len(pts) < 9: return None
    best = 99
    for k in range(4, len(pts) - 4, 2):
        (x0, z0), (x1, z1) = pts[k - 4], pts[k + 4]
        dx, dz = x1 - x0, z1 - z0; n = math.hypot(dx, dz)
        if n < 1e-6: continue
        nx, nz = -dz / n, dx / n; x, z = pts[k]
        cut = LineString([(x - nx * 8, z - nz * 8), (x + nx * 8, z + nz * 8)]).intersection(room)
        segs = [g for g in getattr(cut, 'geoms', [cut]) if g.length > 0 and g.distance(Point(x, z)) < 1e-6]
        if segs: best = min(best, segs[0].length)
    return round(best, 2)


def door(rid, to):
    for d in DOORS:
        if d['room'] == rid and d['to'] == to: return d
    return None


def dname(d): return '%s %s' % (d['room'], d['name'].split(' (')[0])


xs, zs, ok = grid(CART)
DOCK, COLD, DRY, WASTE = door('B1-32', 'R'), door('B1-33', 'R'), door('B1-34', 'R'), door('B1-37', 'R')
src = {k: approach(d, CART) for k, d in (('dock', DOCK), ('cold', COLD), ('dry', DRY), ('waste', WASTE))}
FIELD = {k: dijkstra(xs, zs, ok, p) for k, p in src.items()}

# 가게 → (뒷문 방, 안쪽 문)
TARGETS = [
    ('B1-05', '한결 발효식품', 'B1-05', None), ('B1-13', '다온 차·건강식품', 'B1-13', None),
    ('B1-06', '수산 손질실', 'B1-06', None), ('B1-07', '물비늘 수산(손질실 거쳐)', 'B1-06', ('B1-06', 'B1-07')),
    ('B1-08', '반찬 조리실', 'B1-08', None), ('B1-09', '오늘찬 델리(조리실 거쳐)', 'B1-08', ('B1-08', 'B1-09')),
    ('B1-12', '푸른장 마켓(보충 창고 B1-48 거쳐)', 'B1-48', ('B1-48', 'B1-12')),
] + [('B1-%d' % i, SP['B1-%d' % i]['n'].split('· ')[-1] + ' (푸드홀 주방)', 'B1-%d' % i, None) for i in range(14, 21)] + [
    ('B1-21', 'CAVELIAN 와인', 'B1-21', None), ('B1-22', '밀결 베이커리·커피', 'B1-22', None),
    ('B1-23', '보드레 과자점(보충 창고 B1-49 거쳐)', 'B1-49', ('B1-49', 'B1-23')),
    ('B1-24', 'CRÉMOLLE 디저트(보충 창고 B1-50 거쳐)', 'B1-50', ('B1-50', 'B1-24')),
    ('B1-35', '든든 직원식당 주방', 'B1-35', None),
]

dock_cold, dock_cold_pts = path_to(xs, zs, *FIELD['dock'], src['cold'])
rows, bad, paths = [], [], {}
for rid, nm, back, inner in TARGETS:
    bd = door(back, 'R')
    if bd is None: bad.append((rid, '뒷문 없음')); rows.append(dict(칸=rid, 가게=nm, 결과='❌ 뒷문 없음')); continue
    p = approach(bd, CART)
    Lc, pc = path_to(xs, zs, *FIELD['cold'], p)
    Ld, pd = path_to(xs, zs, *FIELD['dry'], p)
    Lw, pw = path_to(xs, zs, *FIELD['waste'], p)
    doors = [dname(DOCK), dname(COLD), dname(bd)]
    inner_len = 0
    if inner:
        di = door(*inner)
        doors.append(dname(di)); inner_len = Point(bd['c']).distance(Point(di['c']))
    if Lc is None or Ld is None or Lw is None:
        bad.append((rid, '대차 길 끊김')); rows.append(dict(칸=rid, 가게=nm, 결과='❌ 대차 길 끊김')); continue
    w = min(min_width(pc), min_width(pd), min_width(pw))
    dmin = min(DOCK['w'], COLD['w'], bd['w'], door(*inner)['w'] if inner else 9)
    ok_ = w >= 1.5 and dmin >= 1.2
    if not ok_: bad.append((rid, '폭 %.2f / 문 %.1f' % (w, dmin)))
    paths[rid] = dict(냉장=pc, 상온=pd, 쓰레기=pw)
    rows.append(dict(칸=rid, 가게=nm, 뒷문='%s %.1f m' % (back, bd['w']),
                     검수장_냉장=round(dock_cold, 1), 냉장_뒷문=round(Lc + inner_len, 1), 상온_뒷문=round(Ld + inner_len, 1),
                     뒷문_쓰레기=round(Lw + inner_len, 1), 길_최소폭=w, 문=' → '.join(doors), 가장좁은문=dmin,
                     손님길='안 지남', 결과='✅' if ok_ else '❌'))

# 먹거리 팝업 보충: B1-48 → 마켓 → 광장 (손님 바닥, 영업 전·후만)
OBST = unary_union([f['g'] for f in FX.FIX if f['t'] not in FX.OVERLAY and f['sp'] in ('B1-12', 'B1-25', 'B1-26', 'C', None)
                    and f['t'] not in ('person', 'walker')])
pop_obst = unary_union([f['g'] for f in FX.FIX if f['t'] not in FX.OVERLAY and f['t'] not in ('person', 'walker', 'chair', 'table')
                        and f['g'].intersects(B(280, -44, 320, 5))])
FLOOR_C = unary_union([CORR, SP['B1-12']['g'], SP['B1-48']['g'].buffer(.3).intersection(B(296, -46, 304, -43))]).buffer(0)
CFREE = FLOOR_C.difference(pop_obst.buffer(.45)).buffer(-.3)   # 대차 반폭 0.45 + 집기 0.3 띄움 → 폭 1.5 m 띠
cx_, cz_, cok = grid(CFREE)
d48 = door('B1-48', 'B1-12')
s48 = snap(CFREE, (d48['c'][0], d48['c'][1] + 1.0))
Dp, Pp = dijkstra(cx_, cz_, cok, s48)
best = None
for tx in (284.0, 291.0, 309.0, 316.0):
    t = snap(CFREE, (tx, -8.3))
    L, pts = path_to(cx_, cz_, Dp, Pp, t)
    if L is not None and (best is None or L < best[0]): best = (L, pts, tx)
cold48, _ = path_to(xs, zs, *FIELD['cold'], approach(door('B1-48', 'R'), CART))
if best:
    Lp, pp, tx = best
    wp = min_width(pp, FLOOR_C.difference(pop_obst))
    in_market = sum(1 for q in pp if SP['B1-12']['g'].contains(Point(q))) * STEP
    paths['팝업'] = dict(손님바닥=pp)
    rows.append(dict(칸='팝업', 가게='먹거리 팝업 줄 16칸 (P01~P16)', 뒷문='팝업 뒤 칸막이 사이 길(X %.1f)' % tx,
                     검수장_냉장=round(dock_cold, 1), 냉장_뒷문=round(cold48 + Lp, 1), 상온_뒷문=None, 뒷문_쓰레기=None, 길_최소폭=wp,
                     문='B1-32 → B1-33 → B1-48 양개 1.8 m → 마켓 안 양개 1.8 m → 마켓 남쪽 출구 4.0 m',
                     가장좁은문=1.8, 손님길='지남 %.0f m (마켓 안 약 %.0f m) — 영업 전·후만' % (Lp, in_market), 결과='⚠ 손님 바닥 지남(영업 전·후만)'))
else:
    bad.append(('팝업', '대차 길 끊김'))

out = dict(설명='⑨ 물류 길 전수 검사 (대차 폭 1.5 m, 0.25 m 격자 최단 길)', 대차길_덩어리=1 if CART.geom_type == 'Polygon' else len(CART.geoms),
           검수장_냉장_m=round(dock_cold, 1), 막힌곳=bad, 표=rows)
H_ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
json.dump(out, open(H_ + '/물류길.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({k: {a: [[round(x, 2), round(z, 2)] for x, z in v] for a, v in d.items()} for k, d in paths.items()},
          open(H_ + '/그림코드/_물류길_선.json', 'w', encoding='utf-8'))

L = ['# 지하 1층 물류 길 검사표 (9번 ⑨)', '',
     '- 길: 하역·검수장 B1-32 → 냉장·냉동실 B1-33 (상온은 B1-34) → 직원 둘레 복도 → 주방·매장 뒷문. 쓰레기는 뒷문 → B1-37.',
     '- 대차 폭 1.5 m가 다닐 수 있는 곳(복도를 0.75 m 안으로 줄인 곳)에서 0.25 m 격자 가장 짧은 길로 잼. 길 폭 = 길 위 점마다 가는 방향에 직각으로 잰 복도 폭의 최솟값(집기 뺀 폭).',
     '- 대차 길 덩어리: %d개 (1이면 둘레 복도 전체가 이어짐). 검수장 → 냉장·냉동실: %.1f m.' % (out['대차길_덩어리'], dock_cold),
     '- 문: 검수장·창고·쓰레기실 = 양개 1.8 m(대차), 주방·매장 뒷문 = 1.2 m(대차), 곡벽 짧은 토막 = 1.2 m.', '',
     '| 칸 | 가게 | 뒷문 | 냉장→뒷문 m | 상온→뒷문 m | 뒷문→쓰레기 m | 길 최소 폭 m | 지나가는 문 | 가장 좁은 문 m | 손님 길 | 결과 |',
     '|---|---|---|---|---|---|---|---|---|---|---|']
for r in rows:
    L.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
        r['칸'], r['가게'], r.get('뒷문', ''), r.get('냉장_뒷문', ''), r.get('상온_뒷문', '') or '—', r.get('뒷문_쓰레기', '') or '—',
        r.get('길_최소폭', ''), r.get('문', ''), r.get('가장좁은문', ''), r.get('손님길', ''), r['결과']))
L += ['', '- 막힌 곳: ' + ('없음' if not bad else ', '.join('%s(%s)' % b for b in bad)),
      '- 먹거리 팝업은 광장 한가운데라 손님 바닥을 안 지나는 길이 없음. 보충·쓰레기는 영업 전·후에 B1-48 마켓 보충 창고 → 마켓 → 남쪽 출구 → 팝업 뒤 칸막이 사이 길로. 매대마다 작은 냉장 조리대에 하루치만 둠.',
      '- 07 물비늘 수산·09 오늘찬 델리는 손질실·조리실 안 직원 문 1.2 m로 받음. 23·24는 보충 창고 B1-49·50으로 받음.']
open(H_ + '/물류길_검사표.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('막힌 곳', bad, '덩어리', out['대차길_덩어리'], '검수→냉장', round(dock_cold, 1))
for r in rows: print(r['칸'], r.get('냉장_뒷문'), r.get('길_최소폭'), r.get('가장좁은문'), r['결과'])
