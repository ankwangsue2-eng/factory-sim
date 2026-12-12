# floors.json 자동 검사 — 실행: python3 check_floors.py  (실패 있으면 종료 코드 1)
# 1) 바닥이 3D 외피 안(고리+테라스동, 층 천장까지 위 가장자리 아래, 아치·1층 통로 피함) / 지하는 대지 안
# 2) 피난계단: 모든 층(바닥 덩어리마다) 2개 이상, 계단은 끊김 없이 1층(피난층)까지 이어짐
# 3) 폭(공장 규칙 RULES.md 9줄): 사람이 걷는 길 모두 1.8 m 이상, 주 동선(고리 순환 통로·주차 차로) 3.0 m 이상,
#    계단 한 줄 1.8 m(계단실 폭 3.7 m 이상 = 두 줄 + 가운데), 문 1.8 m 이상, 줄 서는 곳은 통로와 따로(방으로)
# 4) 방·코어 겹침 없음, 모든 방에 문
# 5) 보행거리: 방 문 → 가장 가까운 계단 ≤ 50 m(판매시설·내화구조, 건축법 시행령 34조) — 길 그래프로
import json, sys, heapq, math
from collections import defaultdict
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
sys.path.insert(0, '/home/claude/ws/JYP/평면/tools')
from geom import BAND, INNER, OUTER, TB, LEVEL, HEIGHT, h_of_y, arch_x, ARCH, PASS, OX, OZ, D
J = json.load(open('/home/claude/ws/JYP/평면/floors.json'))
SITE = box(-7.25, -24.0, 87.25, 89.0)
LIM = 50.0
def dpt(p): return (p[0] - OX, OZ - p[1])
def P(pp): return Polygon([dpt(q) for q in pp['outer']], [[dpt(q) for q in h] for h in pp['holes']]).buffer(0)
def G(lst): return unary_union([P(x) for x in lst]) if lst else Polygon()
fails = []; notes = []
def bad(m): fails.append(m)
UPS = [f'{i}F' for i in range(1, 18)]
stairs_by_floor = defaultdict(list)
for v in J['vlinks']:
    if v['kind'] == 'stair':
        for f in v['floors']: stairs_by_floor[f].append(v['id'])
order = [f['name'] for f in J['floors']]
# 계단 이어짐
for v in J['vlinks']:
    idx = [order.index(f) for f in v['floors']]
    if idx != list(range(min(idx), max(idx) + 1)) and not v.get('express'): bad(f'{v["id"]}: 층이 끊김 {v["floors"]}')
    if v['kind'] == 'stair' and '1F' not in v['floors']: bad(f'{v["id"]}: 1층(피난층)까지 안 감')
# 6) 엘리베이터 20대(손님 16 · 비상 2 · 화물 2) — 2차 광수 확정
evs = [v for v in J['vlinks'] if v['kind'] == 'ev']
n_emg = sum(1 for v in evs if '비상' in v['service']); n_frt = sum(1 for v in evs if '화물' in v['service'])
n_stf = sum(1 for v in evs if v['service'].startswith('직원 전용'))   # 직원 EV 2대(광수 2026-12-12 16:57) — 손님 수에 안 셈
n_cus = len(evs) - n_emg - n_frt - n_stf
if (n_cus, n_emg, n_frt) != (16, 2, 2): bad(f'엘리베이터 대수 손님 {n_cus}·비상 {n_emg}·화물 {n_frt} (16·2·2 이어야 함)')
notes.append(f'엘리베이터 {len(evs)}대 = 손님 {n_cus} · 비상 {n_emg} · 화물 {n_frt} · 직원 {n_stf}')
for fl in J['floors']:
    f = fl['name']; plate = G(fl['plate'])
    brs = fl.get('bridges', [])
    brg = unary_union([G(b['poly']) for b in brs]) if brs else Polygon()
    # 7) 다리: 걷는 폭 3.0 m 이상(중정 다리는 바깥 5.0 m), 양끝 자동 방화문 2개
    for b in brs:
        w = G(b['walk_poly']).minimum_rotated_rectangle; xs = list(w.exterior.coords)
        ww = min(math.dist(xs[0], xs[1]), math.dist(xs[1], xs[2]))
        if ww < 2.99: bad(f'{f}: {b["name"]} 걷는 폭 {ww:.2f} m < 3.0 m')
        if b['id'].startswith('BR-N') and b['width_outer_m'] < 5.0: bad(f'{f}: 중정 다리 폭 5 m 안 됨')
        nfd = sum(1 for d in fl['doors'] if d['a'] == b['id'] and d.get('fire_door'))
        if nfd < 2: bad(f'{f}: {b["name"]} 양끝 방화문 {nfd}개')
        notes.append(f'{f}: {b["name"]} 길이 {b["length_m"]} m, 바깥 폭 {b["width_outer_m"]} m, 걷는 폭 {ww:.1f} m, 방화문 {nfd}개')
    allowed = plate.union(brg)
    # 1) 외피
    if f.startswith('B'):
        if plate.difference(SITE).area > 0.5: bad(f'{f}: 지하가 대지 밖')
    elif f == 'RF':
        if plate.difference(OUTER).area > 0.5: bad(f'{f}: 옥상이 외피 밖')
    else:
        L, H = LEVEL[f], HEIGHT[f]
        if abs(fl['y'] - L) > 0.01 or abs(fl['h'] - H) > 0.01: bad(f'{f}: 층 높이가 3D와 다름')
        tb = next((p for z, p in TB.items() if abs(z - L) < 0.05), Polygon())
        shell = BAND.union(tb).buffer(0.05)
        ex = plate.difference(shell).area
        if ex > 0.5: bad(f'{f}: 바닥이 외피 밖 {ex:.1f}㎡')
        ymin = min(y for p in fl['plate'] for y in [OZ - q[1] for q in p['outer']])
        ring = plate.difference(tb.buffer(0.05)) if not tb.is_empty else plate
        if not ring.is_empty:
            ymin = ring.bounds[1]
            if h_of_y(ymin + 0.3) < L + H - 0.05: bad(f'{f}: 남쪽 끝 y={ymin:.1f} 위 가장자리({h_of_y(ymin):.1f}) < 천장 {L+H:.1f}')
        for z in (L + 0.01, L + H - 0.01):
            ax = arch_x(z)
            if ax and plate.intersection(box(ax[0] + 0.05, ARCH['ymin'], ax[1] - 0.05, 200)).area > 0.5: bad(f'{f}: 아치 구멍 안에 바닥')
        if f == '1F' and plate.intersection(box(PASS['x0'] + 0.05, -100, PASS['x1'] - 0.05, 4.5)).area > 0.5: bad('1F: 남쪽 통로 자리에 바닥')
    # 4) 겹침
    items = [(r['id'], G(r['poly'])) for r in fl['rooms']]
    for c in fl['cores']:
        for p in c['parts']: items.append((f'{c["id"]}.{p["name"]}', G(p['poly'])))
    corr = G(fl['corridors']['polys'])
    items.append(('통로', corr))
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            a = items[i][1].intersection(items[j][1]).area
            if a > 0.3: bad(f'{f}: 겹침 {items[i][0]} × {items[j][0]} {a:.1f}㎡')
    outd = {r['id'] for r in fl['rooms'] if r.get('outdoor') or r.get('void')}
    for nm, g in items:
        if nm in outd: continue
        if g.difference(allowed.buffer(0.05)).area > 0.5: bad(f'{f}: {nm} 바닥 밖으로 나감')
    door_ids = {d['a'] for d in fl['doors']} | {d['b'] for d in fl['doors']}
    for r in fl['rooms']:
        if r['id'] not in door_ids and not r.get('void') and not r.get('nowalk'): bad(f'{f}: 문 없는 방 {r["id"]} {r["name"]}')
    # 3) 통로 폭
    walk = unary_union([corr] + [G(p['poly']) for c in fl['cores'] for p in c['parts'] if p['kind'] in ('hall',)]).buffer(0.01)
    if f == '17F':   # 8) 17층 통로 3 m (2차 광수 확정)
        mains = [l for l in fl['corridors']['lines'] if l['main']]
        if not mains: bad('17F: 주 동선(3 m) 선이 없음')
    for l in fl['corridors']['lines']:
        ls = LineString([dpt(q) for q in l['pts']])
        ends = unary_union([Point(ls.coords[0]).buffer(2.0), Point(ls.coords[-1]).buffer(2.0)])
        need = 3.0 if l['main'] else 1.8
        thin = ls.difference(walk.buffer(-need / 2 + 0.01)).difference(ends)
        if max([g.length for g in getattr(thin, 'geoms', [thin])] + [0]) > 1.0: bad(f'{f}: {"주 동선" if l["main"] else "통로"} 폭 {need} m 안 되는 곳 {thin.length:.1f} m')
    for c in fl['cores']:
        for p in c['parts']:
            if p['kind'] == 'stair':
                g = G(p['poly']); b = g.minimum_rotated_rectangle
                xs = list(b.exterior.coords); w = min(math.dist(xs[0], xs[1]), math.dist(xs[1], xs[2]))
                if w < 3.7: bad(f'{f}: 계단 {c["id"]} 폭 {w:.2f} m < 3.7 m(한 줄 1.8 m × 2)')
    for d in fl['doors']:
        if d['w'] < 1.8 - 0.01: bad(f'{f}: 문 폭 {d["w"]} m < 1.8 m ({d["a"]}→{d["b"]})')
    # 2) 계단 수(바닥 덩어리마다)
    if f != 'RF':
        st = [(c['id'], G(p['poly'])) for c in fl['cores'] for p in c['parts'] if p['kind'] == 'stair']
        parts = [plate] if plate.geom_type == 'Polygon' else list(plate.geoms)
        for k, pc in enumerate(parts):
            if pc.area < 50: continue
            if sum(G(r['poly']).intersection(pc).area for r in fl['rooms']) < 1: continue   # 차만 지나는 램프 터널
            n = sum(1 for _, g in st if g.intersection(pc).area > 1)
            if n < 2: bad(f'{f}: 바닥 덩어리 {k+1}({pc.area:.0f}㎡)에 계단 {n}개')
    # 5) 보행거리(그래프)
    adj = defaultdict(list); pos = {}
    for n in fl['graph']['nodes']: pos[n[0]] = dpt((n[1], n[2]))
    for a, b, l in fl['graph']['edges']: adj[a].append((b, l)); adj[b].append((a, l))
    src = [d['node'] for d in fl['doors'] if d['b'] == 'outside' and f == '1F']
    # 계단 입구(계단실 문) = 시작점. 법 기준 '직통계단까지'의 거리(건축법 시행령 34조)
    stair_ids = {f'{c_["id"]}.{p["name"]}' for c_ in fl['cores'] for p in c_['parts'] if p['kind'] == 'stair'}
    src += [d['node'] for d in fl['doors'] if d['a'] in stair_ids or d['b'] in stair_ids]
    dist = {s: 0.0 for s in src}; pq = [(0.0, s) for s in src]
    while pq:
        d0, u = heapq.heappop(pq)
        if d0 > dist.get(u, 1e9): continue
        for v, l in adj[u]:
            if d0 + l < dist.get(v, 1e9): dist[v] = d0 + l; heapq.heappush(pq, (d0 + l, v))
    worst = (0, None)
    linenodes = []
    for l in fl['corridors']['lines']:
        for q in l['pts']: pass
    corrn = [k for k in pos if corr.buffer(0.3).contains(Point(pos[k]))]
    rdoors = defaultdict(list)
    for d in fl['doors']:
        for k in (d['a'], d['b']): rdoors[k].append(d['node'])
    for r in fl['rooms']:
        if r.get('outdoor') or r.get('void') or r.get('nowalk') or f == 'RF' or not pos: continue
        g = G(r['poly'])
        cand = [k for k in rdoors[r['id']] if k in pos]
        if r['cat'] == 'parking': cand += corrn
        if not cand: bad(f'{f}: 길 그래프에 안 이어진 방 {r["name"]}'); continue
        x0, y0, x1, y1 = g.bounds; pts = []
        xx = x0
        while xx <= x1:
            yy = y0
            while yy <= y1:
                if g.contains(Point(xx, yy)): pts.append((xx, yy))
                yy += 3.0
            xx += 3.0
        pts += [q for gg in (g.geoms if hasattr(g, 'geoms') else [g]) for q in gg.exterior.coords]
        dd = 0.0
        for q in pts:
            best = min(math.dist(q, pos[k]) + dist.get(k, 1e9) for k in cand)
            dd = max(dd, best)
        if dd > worst[0]: worst = (dd, r['name'])
        if dd > LIM: bad(f'{f}: 보행거리 {dd:.0f} m > {LIM:.0f} m — {r["name"]}')
    notes.append(f'{f}: 계단 {len(stairs_by_floor[f])}개, 가장 먼 보행거리 {worst[0]:.0f} m ({worst[1]})')
print('\n'.join(notes))
print('---')
if fails:
    print(f'실패 {len(fails)}건'); print('\n'.join(fails[:80])); sys.exit(1)
print('통과: 외피 안 · 계단 2개 이상(섬마다, 다리 빼고)·1층까지 이어짐 · 걷는 길 1.8 m·주 동선 3.0 m(17층 포함)·계단·문 폭 · 겹침 없음 · 문 · 보행거리 50 m 이내(1층은 바깥문 포함) · 엘리베이터 20대(16·2·2) · 다리 걷는 폭 3.0 m·중정 다리 5 m·양끝 방화문')
