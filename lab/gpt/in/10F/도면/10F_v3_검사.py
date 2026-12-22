# 10층 v3 검사 = v2 검사 43항목 + 도안팀 v2 재검토 V1~V6에서 새 5항목(V1~V4·V6). 아래는 v2 머리말
# 10층 v2 검사 = v1 검사 35항목(느슨하던 기준은 규칙 값으로) + 도안팀 v1 검토가 짚은 허점 7건을 새 항목(허점①~⑦)으로
#   쓰는 법: python3 10F_v2_검사.py [안.json] — v1 안.json도 넣을 수 있음(결과는 '…검사결과(v2검사기).json')
import json, sys, math, heapq
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon, box, Point, LineString
from shapely.ops import unary_union
from shapely import contains_xy
DIR = '/home/claude/factory-sim/lab/gpt/in/10F/도면/'
FN = sys.argv[1] if len(sys.argv) > 1 else DIR + '10F_v3_안.json'
D = json.load(open(FN)); A = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-10F.json'))
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
RM = {n: pg(r['poly']) for n, r in D['칸'].items()}; CO = {n: pg(r['poly']) for n, r in D['코어'].items()}; ALL = {**RM, **CO}
KINDR = {n: r['kind'] for n, r in {**D['칸'], **D['코어']}.items()}
O = D['objs']; B = [box(*o['box']) for o in O]; W = D['walls']; DO = [w for w in W if w['kind'] == 'door']
ISS = {}; VAL = {}
def bad(k, t): ISS.setdefault(k, []).append(t)
for k in ('겹침', '방밖', '판밖', '벽붙임', '문앞', '문열림', '비움', '진열앞', '섬사이', '걷는길', '피난', '소화기거리', '소화기앞', '소화전', '스프링클러', '감지기', '유도등', '직원EV', '코어맞음', '화장실', '휠체어', '의자', '창고', '반려동물', '주방', '다리', '꼭대기계단', '용도글자', '벤치무릎', '모서리', '재질표', '종류표', '이름', '사람', '방넓이', '허점①문짝자리', '허점②셔터·비상등·경보 좌표', '허점③길 기준', '허점④소화기·문', '허점⑤기구 여유', '허점⑥앉은 사람', '허점⑦다리문·미용실', '표지·간판', 'V1 다리 불막이', 'V2 카페 일행', 'V3 셔터 옆 방화문', 'V4 뒷방', 'V6 작은 여유'): ISS[k] = []
def solid(o): return not o.get('mark') and o['kind'] not in ('rug',) and not o.get('ceil')
nm = lambda o: f"{o['room'].split('(')[0]}/{o['label'][:16]}{o['box']}"
# 1 겹침
for i in range(len(O)):
    for j in range(i + 1, len(O)):
        a, b = O[i], O[j]
        if not solid(a) or not solid(b) or a.get('fix') and b.get('fix') and {a['kind'], b['kind']} & {'grab', 'sign'}: continue
        s = B[i].intersection(B[j]).area
        if s > 1e-4: bad('겹침', f'{nm(a)} × {nm(b)} {s:.3f}')
# 2 방 밖 / 판 밖
for o, b in zip(O, B):
    lim = 0.13 if o.get('wall') else 0.005
    s = b.difference(ALL[o['room']].buffer(lim)).area
    if s > 1e-4: bad('방밖', f'{nm(o)} {s:.3f}')
    if b.difference(unary_union([pg(D['판']), pg(D['다리'])]).buffer(0.01)).area > 1e-4: bad('판밖', nm(o))
# 3 벽에 붙어야 하는 것(등 = 앞의 반대쪽)이 벽·칸막이에서 0.12 안
WL = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] in ('wall', 'wall_ext', 'glass_court', 'glass_shop')] + [LineString([(o['box'][0], 55.6), (o['box'][2], 55.6)]) for o in O if o['kind'] == 'gpart'])
BACK = {'N': lambda b: [(b[0] + .05, b[1]), (b[2] - .05, b[1])], 'S': lambda b: [(b[0] + .05, b[3]), (b[2] - .05, b[3])], 'E': lambda b: [(b[0], b[1] + .05), (b[0], b[3] - .05)], 'W': lambda b: [(b[2], b[1] + .05), (b[2], b[3] - .05)]}
for o in O:
    if o['kind'] in ('shelf', 'bookw', 'gui', 'slim', 'rack', 'sofa2', 'bench3', 'bench2', 'banq', 'recy', 'piano', 'cage', 'tub', 'cook', 'cold', 'binroom') or (o['kind'] == 'sink' and not o.get('src')):
        f = o['face']; f = {'E': 'W', 'W': 'E'}[f] if o['room'].startswith('짧은 휴게') and o['kind'] == 'sink' and 0 else f
        lim = {'bench3': 0.4, 'cook': 0.5, 'cold': 0.25}.get(o['kind'], 0.13)
        p = [Point(q).distance(WL) for q in BACK[f](o['box'])]
        if max(p) > lim: bad('벽붙임', f'{nm(o)} 등 {max(p):.2f}')
    if o.get('wall') and B[O.index(o)].distance(WL) > 0.06 and o['kind'] not in ('exitsign', 'guide', 'fframe') and '접이)' not in o['label']: bad('벽붙임', f'{nm(o)} 벽에서 뜸')
# 4 문 앞 0.9(양쪽) · 문짝 자리
def front(d, s, dep):
    h = d['w'] / 2
    return box(d['x'] - h, d['y'], d['x'] + h, d['y'] + dep * s) if d['o'] == 'h' else box(d['x'], d['y'] - h, d['x'] + dep * s, d['y'] + h)
nf = 0
for d in DO:
    if d['typ'] in ('shaft', 'pipe'): sides, dep = ((1,) if d['typ'] == 'shaft' and d['x'] < 40 else (-1,)), 0.7
    elif d['typ'] == 'ev': sides, dep = (((1,) if d['x'] < 40 else (-1,)) if d['o'] == 'v' else ((-1,) if d['y'] > 69 and abs(d['y'] - 69.6) < .1 else (1,))), 1.4
    else: sides, dep = (1, -1), 0.9
    for s in sides:
        nf += 1; q = front(d, s, dep)
        for o, b in zip(O, B):
            if solid(o) and not o.get('wall') and not o.get('passable') and b.intersection(q).area > 1e-3: bad('문앞', f"{d['label'][:18]} ← {nm(o)}")
    if d.get('swing'):
        s = {'N': 1, 'E': 1, 'S': -1, 'W': -1}[d['swing']]; q = front(d, s, d['w'] / (2 if d['double'] else 1))
        for o, b in zip(O, B):
            if solid(o) and o['kind'] not in ('exitsign', 'guide', 'sign') and b.intersection(q.buffer(-0.01)).area > 1e-3: bad('문열림', f"{d['label'][:18]} ← {nm(o)}")
        for e in DO:
            if e is d or not e.get('swing') or e['typ'] == 'bridge' or d['typ'] == 'bridge': continue
            t = {'N': 1, 'E': 1, 'S': -1, 'W': -1}[e['swing']]
            if front(e, t, e['w'] / (2 if e['double'] else 1)).intersection(q).area > 1e-3: bad('문열림', f"{d['label'][:14]} ↔ {e['label'][:14]}")
        if d['typ'] == 'fire' and d['to'] == '코어' and any(CO.get(n) is not None and n.startswith(('부속실', '계단', '비상')) and CO[n].contains(Point(q.centroid)) for n in CO) is False: bad('피난', d['label'] + f" {d['x']},{d['y']} 복도 쪽으로 열림")
VAL['문 앞 면'] = nf
# 5 비움 자리
for k in D['비움']:
    q = box(*k['box']); w = min(k['box'][2] - k['box'][0], k['box'][3] - k['box'][1])
    if k['minw'] and w < k['minw'] - 0.02: bad('비움', f"{k['name']} 폭 {w:.2f} < {k['minw']}")
    for o, b in zip(O, B):
        if solid(o) and b.intersection(q).area > 1e-3 and not (o.get('wall')): bad('비움', f"{k['name']} ← {nm(o)}")
    for n, g in CO.items():
        if KINDR[n] != 'hall' and g.intersection(q).area > 0.02: bad('비움', f"{k['name']} ← {n}")
# 6 진열장 앞: 손님 1.05(벽 진열·책장·악기), 직원 0.75
def strip(b, f, dep): return {'N': box(b[0] + .02, b[3], b[2] - .02, b[3] + dep), 'S': box(b[0] + .02, b[1] - dep, b[2] - .02, b[1]), 'E': box(b[2], b[1] + .02, b[2] + dep, b[3] - .02), 'W': box(b[0] - dep, b[1] + .02, b[0], b[3] - .02)}[f]
nshelf = 0
for o, b0 in zip(O, B):
    if o['kind'] not in ('shelf', 'bookw', 'gui', 'slim', 'rack', 'piano', 'cage', 'tub', 'work', 'cook', 'cold', 'count', 'case', 'recy') or o.get('src') == 'wc13': continue
    staff = o.get('staffonly') or o['kind'] in ('rack', 'tub', 'work', 'cook', 'cold', 'case'); dep = 0.75 if staff else 1.05; nshelf += 1
    q = strip(o['box'], o['face'], dep); cov = []
    for p, b in zip(O, B):
        if p is o or not solid(p) or p.get('wall') or p.get('passable') or p['kind'] == 'chair' and o['kind'] == 'piano': continue
        s = b.intersection(q)
        if s.area > 1e-3: cov.append(s)
    u = unary_union(cov) if cov else Polygon()
    w = o['box'][2] - o['box'][0] if o['face'] in 'NS' else o['box'][3] - o['box'][1]
    bl = 0 if u.is_empty else ((u.bounds[2] - u.bounds[0]) if o['face'] in 'NS' else (u.bounds[3] - u.bounds[1]))
    if bl > w * 0.1: bad('진열앞', f'{nm(o)} 앞 {dep} 막힘 {bl:.2f}/{w:.2f}')
    if q.difference(ALL[o['room']].buffer(0.03)).area > q.area * 0.3: bad('진열앞', f'{nm(o)} 앞이 벽')
    if o['kind'] == 'count':
        q = strip(o['box'], o['staff'], 0.85)
        if q.difference(ALL[o['room']].buffer(0.03)).area > .02 or any(solid(p) and not p.get('wall') and b.intersection(q).area > 1e-3 for p, b in zip(O, B)): bad('진열앞', f'{nm(o)} 직원 자리 0.85 없음')
VAL['앞을 잰 진열·설비'] = nshelf
# 7 섬 가구끼리·섬 ↔ 벽 진열 사이 1.05
isl = [i for i, o in enumerate(O) if o['kind'] in ('isle', 'flat')]; wallf = [i for i, o in enumerate(O) if o['kind'] in ('shelf', 'bookw', 'gui', 'isle', 'flat', 'count', 'gpart')]
mn = 9
for i in isl:
    for j in wallf:
        if i == j or O[i]['room'] != O[j]['room'] or O[j].get('staffonly'): continue
        a = B[i].distance(B[j]); 
        if a < 0.02: continue
        bx, by = O[i]['box'], O[j]['box']; face = min(bx[2], by[2]) - max(bx[0], by[0]) > 0.05 or min(bx[3], by[3]) - max(bx[1], by[1]) > 0.05
        if face: mn = min(mn, a)
        if face and a < 1.195: bad('섬사이', f'{nm(O[i])} ↔ {nm(O[j])} {a:.2f}')
VAL['섬 둘레 가장 좁은 통로(m)'] = round(mn, 2)
# 8 모서리: 벽 진열 두 줄이 꺾이는 곳 0.3
wf = [i for i, o in enumerate(O) if o['kind'] in ('shelf', 'bookw', 'gui', 'rack', 'sink', 'cook', 'cold', 'slim') and not o.get('src')]
for a in range(len(wf)):
    for b in range(a + 1, len(wf)):
        p, q = O[wf[a]], O[wf[b]]
        if p['room'] != q['room'] or (p['face'] in 'NS') == (q['face'] in 'NS'): continue
        g = B[wf[a]].distance(B[wf[b]])
        if g < 0.295: bad('모서리', f'{nm(p)} ↔ {nm(q)} {g:.2f}')
# 9 걷는 길(실제 거리) — 0.05 m 격자, 폭 0.8 m(반지름 0.4) / 휠체어 0.9
S = 0.1; X0, Y0 = 3.5, 23.0; NX, NY = int(73 / S), int(55.5 / S)
gx, gy = np.meshgrid(X0 + (np.arange(NX) + .5) * S, Y0 + (np.arange(NY) + .5) * S)
walk = unary_union(list(RM.values()) + [g for n, g in CO.items() if KINDR[n] in ('hall', 'vest', 'wc')]).buffer(0.03)
free = contains_xy(walk, gx.ravel(), gy.ravel()).reshape(NY, NX)
def paint(g, v):
    x0, y0, x1, y1 = g.bounds; i0, i1 = max(0, int((x0 - X0) / S) - 1), int((x1 - X0) / S) + 2; j0, j1 = max(0, int((y0 - Y0) / S) - 1), int((y1 - Y0) / S) + 2
    m = contains_xy(g, gx[j0:j1, i0:i1].ravel(), gy[j0:j1, i0:i1].ravel()).reshape(gx[j0:j1, i0:i1].shape); free[j0:j1, i0:i1][m] = v
for w in W:
    if w['kind'] in ('wall', 'wall_ext', 'glass_court', 'glass_shop', 'rail'): paint(LineString(w.get('pts') or [w['a'], w['b']]).buffer(0.07, cap_style=2), False)
for d in DO:
    if d['typ'] not in ('ev', 'shaft', 'pipe'): paint((box(d['x'] - d['w'] / 2, d['y'] - .16, d['x'] + d['w'] / 2, d['y'] + .16) if d['o'] == 'h' else box(d['x'] - .16, d['y'] - d['w'] / 2, d['x'] + .16, d['y'] + d['w'] / 2)), True)
for o, b in zip(O, B):
    if solid(o) and not o.get('wall') and not o.get('passable'): paint(b, False)
def geod(starts, r):
    ok = nd.distance_transform_edt(free) * S >= r - 0.02; dist = np.full(free.shape, 1e9); h = []
    lab, _ = nd.label(ok)
    idx = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True)
    for x, y in starts:
        i, j = int((x - X0) / S), int((y - Y0) / S); jj, ii = idx[0][j, i], idx[1][j, i]; e = math.hypot(ii - i, jj - j) * S
        if e < 1.2 and e < dist[jj, ii]: dist[jj, ii] = e; heapq.heappush(h, (e, jj, ii))
    N8 = [(a, b, math.hypot(a, b) * S) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
    while h:
        d0, j, i = heapq.heappop(h)
        if d0 > dist[j, i]: continue
        for a, b, c in N8:
            v, u = j + a, i + b
            if 0 <= v < NY and 0 <= u < NX and ok[v, u] and d0 + c < dist[v, u] - 1e-9: dist[v, u] = d0 + c; heapq.heappush(h, (d0 + c, v, u))
    return dist, ok
stairs = [(d['x'], d['y'] - .3 if d['o'] == 'h' else d['y']) for d in DO if d['typ'] == 'fire' and d['to'] == '코어' and d['o'] == 'h' and (abs(d['y'] - 67.8) < .01 or d['y'] in (49, 27))]
far = {}
# 다리는 피난 길로 안 셈 → 다리 가운데를 막고 잼
sv = free.copy(); paint(box(39, 61, 41, 66), False); dist, ok = geod(stairs, 0.35); free[:] = sv
for n, g in ALL.items():
    if KINDR[n] in ('esc', 'ev', 'stair', 'shaft', 'wall', 'bridge'): continue
    m = contains_xy(g.buffer(-.05), gx.ravel(), gy.ravel()).reshape(NY, NX) & ok
    if n in D['배관칸']: m &= ~contains_xy(pg(D['배관칸'][n]['poly']).buffer(.05), gx.ravel(), gy.ravel()).reshape(NY, NX)
    if not m.any(): bad('걷는길', f'{n} 걸을 바닥 없음'); continue
    v = dist[m]; frac = (v > 1e8).mean(); 
    if frac > 0.06: bad('걷는길', f'{n} 못 가는 바닥 {frac:.0%}')
    far[n] = round(float(v[v < 1e8].max()), 1) if (v < 1e8).any() else 999
VAL['계단까지 걸어서 가장 먼(m, 50 이하, 다리 안 씀)'] = max(far.values()); VAL['계단 문 수(부속실→계단)'] = len(stairs)
for n, v in far.items():
    if v > 50: bad('피난', f'{n} {v} m')
# 휠체어 자리·장애인 화장실·매장 입구까지 폭 0.9
d9, ok9 = geod([(27.6, 70), (52.6, 70)], 0.45); idx9 = nd.distance_transform_edt(~(d9 < 1e8), return_distances=True)
for o in O:
    if o.get('wheel') or o['kind'] == 'turn':
        x, y = (o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2; r = idx9[int((y - Y0) / S), int((x - X0) / S)] * S
        if r > (0.9 if o['kind'] == 'wheel' else 0.4): bad('휠체어', f'{nm(o)} 폭 0.9 길이 {r:.2f} m 앞에서 끊김')
    if o['kind'] == 'wheel':
        w = sorted((o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]))
        if w[0] < 0.899 or w[1] < 1.299: bad('휠체어', f'{nm(o)} 크기 {w}')
        for p, b in zip(O, B):
            if solid(p) and p['kind'] not in ('table', 'table_r') and b.intersection(box(*o['box'])).area > 1e-3: bad('휠체어', f'{nm(o)} ← {nm(p)}')
# 10 소화기 걸어서 20 m · 앞 1 m · 소화전 25 m
ex = [(o, b) for o, b in zip(O, B) if o['kind'] in ('ext', 'fire')]
VEC = {'N': (0, .5), 'S': (0, -.5), 'E': (.5, 0), 'W': (-.5, 0)}
pt = lambda o: ((o['box'][0] + o['box'][2]) / 2 + VEC[o['face']][0], (o['box'][1] + o['box'][3]) / 2 + VEC[o['face']][1])
de, _ = geod([pt(o) for o, _ in ex], 0.4); dh, _ = geod([pt(o) for o, _ in ex if o['kind'] == 'fire'], 0.4); fe = {}; fh = {}
for n, g in ALL.items():
    if KINDR[n] in ('esc', 'ev', 'stair', 'shaft', 'bridge'): continue
    m = contains_xy(g.buffer(-.05), gx.ravel(), gy.ravel()).reshape(NY, NX)
    for dd, ff in ((de, fe), (dh, fh)):
        v = dd[m]; v = v[v < 1e8]; ff[n] = round(float(v.max()), 1) if len(v) else 999
VAL['소화기까지 걸어서 가장 먼(m, 20 이하)'] = max(fe.values()); VAL['소화전까지 걸어서 가장 먼(m, 호스 25)'] = max(fh.values())
for n, v in fe.items():
    if v > 20: bad('소화기거리', f'{n} {v}')
for n, v in fh.items():
    if v > 25: bad('소화전', f'{n} {v}')
for o, b in ex:
    q = strip(o['box'], o['face'], 1.0)
    for p, c in zip(O, B):
        if p is not o and solid(p) and not p.get('wall') and c.intersection(q).area > 1e-3: bad('소화기앞', f'{nm(o)} ← {nm(p)}')
    if q.difference(ALL[o['room']].buffer(.03)).area > .02: bad('소화기앞', f'{nm(o)} 앞 1 m 없음')
    for d in DO:
        if d['typ'] in ('open',) : r = 0.2
        elif d.get('slide'): r = d['w'] / 2 + 0.1 if d['typ'] in ('auto', 'slide', 'inner') else 0.3
        else: r = 0.3
        if LineString([d['a'], d['b']]).distance(b) < r: bad('소화기앞', f"{nm(o)} ↔ {d['label'][:14]} 가까움")
        if d.get('swing'):
            s = {'N': 1, 'E': 1, 'S': -1, 'W': -1}[d['swing']]
            if front(d, s, d['w'] / (2 if d['double'] else 1)).distance(b) < 0.25 and front(d, s, .3).centroid.within(ALL[o['room']]): bad('소화기앞', f"{nm(o)} ↔ 문짝 {d['label'][:14]}")
for n in RM:
    if KINDR[n] in ('book', 'art', 'music', 'pet', 'cafe', 'kitchen', 'staff') and not any(o['room'] == n for o, _ in ex): bad('소화기거리', f'{n} 소화기 없음')
if not any(o.get('tag') == 'K' for o in O): bad('주방', 'K급 없음')
# 11 스프링클러·감지기·유도등
for n, g in ALL.items():
    if KINDR[n] in ('esc', 'ev', 'stair', 'shaft', 'bridge'): continue
    if n in D['배관칸']: g = g.difference(pg(D['배관칸'][n]['poly']).buffer(.02))
    if n in {v['room'] for v in D.get('나눈칸', {}).values()}: continue
    for key, r, kk in (('S', 2.3, '스프링클러'), ('D', 6.0, '감지기')):
        P = [q['p'] for q in D['소방'][key] if q['room'] == n]
        if not P: bad(kk, n + ' 없음'); continue
        x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .25), np.arange(y0 + .05, y1, .25)); m = contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); xx, yy = xx.ravel()[m], yy.ravel()[m]
        w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in P], axis=0).max())
        if w > r: bad(kk, f'{n} {w:.2f}')
for kk0, v in D.get('나눈칸', {}).items():      # 천장까지 막은 벽으로 나뉜 칸은 따로따로 덮어야 함
    g = pg(v['poly']); x0, y0, x1, y1 = g.bounds; xx, yy = [q.ravel() for q in np.meshgrid(np.arange(x0 + .05, x1, .2), np.arange(y0 + .05, y1, .2))]; m = contains_xy(g.buffer(-.05), xx, yy); xx, yy = xx[m], yy[m]
    for key, r, kk in (('S', 2.3, '스프링클러'), ('D', 6.0, '감지기')):
        P = [q['p'] for q in D['소방'][key] if g.contains(Point(q['p']))]; w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in P], axis=0).max()) if P else 99
        if w > r: bad(kk, f'{kk0} {w:.2f}')
for d in DO:
    if d['exit'] and not any(o['kind'] == 'exitsign' and Point((o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2).distance(Point(d['x'], d['y'])) < .22 for o in O): bad('유도등', d['label'])
# 12 코어·EV·계단이 a26과 9·11층과 맞음
def load(f): 
    q = {}
    for k, i, n, p in json.load(open(f'/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-{f}.json'))['cores']: q[(k, i, n)] = q.get((k, i, n), Polygon()).union(pg(p))
    return q
L9, L10, L11 = load('9F'), load('10F'), load('11F')
mine = {}
for n, r in D['코어'].items(): mine.setdefault((r['kind'], r['id']), Polygon()); mine[(r['kind'], r['id'])] = mine[(r['kind'], r['id'])].union(pg(r['poly']))
for k, g in L10.items():
    if g.difference(mine[(k[0], k[1])].buffer(.01)).area > .05: bad('코어맞음', f'a26 10F {k}')
    if k not in L9 or L9[k].symmetric_difference(g).area > .05: bad('코어맞음', f'9F와 다름 {k}')
    if k not in L11:
        if k[1] not in ('W1', 'E1'): bad('코어맞음', f'11F에 없음 {k}')
    elif L11[k].symmetric_difference(g).area > .05: bad('코어맞음', f'11F와 다름 {k}')
for s in ('W3', 'E3'):
    if not any(r['id'] == s for r in D['코어'].values()) or not any(d['typ'] == 'ev' and '직원' in d['label'] and (d['x'] < 40) == (s == 'W3') for d in DO): bad('직원EV', s)
for s in ('W1', 'E1'):
    if D['코어'][f'계단 {s}'].get('꼭대기층') != 10: bad('꼭대기계단', s)
    if not any(f'계단 {s} = 10층이 꼭대기' in o['label'] for o in O): bad('꼭대기계단', s + ' 표지')
ov = sum(RM[n].intersection(CO[m]).area for n in RM for m in CO)
if ov > .3 or any(abs(RM[n].area - D['칸'][n]['면적']) > .3 for n in RM): bad('방넓이', f'칸이 코어·구멍을 덮음 {ov:.2f}')
# 13 화장실
for n in RM:
    if KINDR[n] == 'wc':
        fx = {o.get('fix') for o in O if o['room'] == n}
        for k in ('변기', '안전손잡이', '세면대', '휠체어 회전', '비상 호출', '기저귀대'):
            if k not in fx: bad('화장실', f'{n} {k} 없음')
        t = next(box(*o['box']) for o in O if o['room'] == n and o['kind'] == 'turn').centroid.buffer(.75)
        for o, b in zip(O, B):
            if o['room'] == n and solid(o) and b.intersection(t).area > .02: bad('화장실', f'{n} 회전 원 ← {o["label"]}')
for n in CO:
    if KINDR[n] != 'wc': continue
    fx = [o for o in O if o['room'] == n]; st = sum(o.get('fix') == '대변기' for o in fx); ur = sum(o.get('fix') == '소변기' for o in fx); bs = sum(o.get('basins', 0) for o in fx)
    if (st, ur, bs) != ((4, 5, 3) if '남자' in n else (6, 0, 2)): bad('화장실', f'{n} {st, ur, bs}')
    if n not in D['배관칸']: bad('화장실', n + ' 북쪽 빈틈')
# 14 의자·벤치
for i, o in enumerate(O):
    if o['kind'] == 'chair':
        near = min((B[i].distance(b) for p, b in zip(O, B) if p['room'] == o['room'] and p['kind'] in ('table', 'table_r', 'piano')), default=9)
        if near > .2: bad('의자', f'{nm(o)} 탁자와 {near:.2f}')
        for j in range(i + 1, len(O)):
            if O[j]['kind'] == 'chair' and B[i].distance(B[j]) < .1: bad('의자', f'{nm(o)} ↔ {nm(O[j])}')
    if o['kind'] in ('bench2', 'bench3', 'sofa2', 'banq'):
        q = strip(o['box'], o['face'], 0.45)
        for p, b in zip(O, B):
            if solid(p) and not p.get('wall') and p is not o and p['kind'] not in ('table', 'table_r') and b.intersection(q).area > 1e-3: bad('벤치무릎', f'{nm(o)} ← {nm(p)}')
# 15 매장 창고·반려동물·주방·다리
for s in ('서점', '문구', '악기', '보리꼬순', '반려동물 용품'):
    if not any(o['kind'] == 'rack' and s in o['label'] for o in O): bad('창고', s)
V = {}
for v in D['환기']: V[v['room']] = V.get(v['room'], 0) + 1
for n in RM:
    if KINDR[n] in ('pet', 'cafe'):
        if V.get(n, 0) < 1: bad('반려동물', n + ' 배기 없음')
        if not any(d['typ'] == 'auto' and d['to'] == n for d in DO): bad('반려동물', n + ' 닫히는 문 없음')
        if not any(o['room'] == n and o['kind'] in ('bin', 'tub') for o in O): bad('반려동물', n + ' 배변 통·씻는 곳 없음')
mi = '꼬리구름 펫라운지(용품·미용)'
if not any(o['kind'] == 'tub' for o in O): bad('반려동물', '목욕대')
if not any(o['kind'] == 'gate' for o in O): bad('반려동물', '카페 직원 쪽 막는 문')
gp = sum(o['box'][2] - o['box'][0] for o in O if o['kind'] == 'gpart') + sum(d['w'] for d in DO if d['typ'] == 'inner')
if abs(gp - 4.0) > .15: bad('반려동물', f'미용 칸막이 틈 {gp:.2f}')
for k in ('sink', 'cook', 'hood', 'cold'):
    if not any(o['room'] == '카페 주방' and o['kind'] == k for o in O): bad('주방', k)
if not any(d['frm'] == '카페 주방' and d['exit'] for d in DO): bad('주방', '뒷문')
# ===== 도안팀 v1 검토 D10 허점 7건 =====
LINES = [LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] in ('wall', 'wall_ext', 'glass_court', 'glass_shop')]
# ① 미닫이·자동문 문짝이 밀려 들어갈 자리: 방 안(모서리 안 넘음) + 가구 0 + 다른 문짝과 안 겹침
leaf = []
for d in DO:
    if d['typ'] not in ('auto', 'slide', 'inner'): continue
    h = d['w'] / 2; c = d['x'] if d['o'] == 'h' else d['y']; q0 = d['y'] if d['o'] == 'h' else d['x']
    mk = lambda a, b, dep: box(a, min(q0, q0 + dep), b, max(q0, q0 + dep)) if d['o'] == 'h' else box(min(q0, q0 + dep), a, max(q0, q0 + dep), b)
    if d['typ'] == 'auto':
        L = d.get('문짝', h) + (0.05 if d.get('겹침', 1) > 1 else 0); g = RM[d['to']]; s = 1 if front(d, 1, .2).centroid.within(g) else -1
        for a, b, nm_ in ((c - h - L, c - h, '아래/왼쪽'), (c + h, c + h + L, '위/오른쪽')):
            z = mk(a, b, .25 * s); leaf.append((d, z)); o_ = z.difference(g.buffer(.03)).area / .25
            if o_ > .02: bad('허점①문짝자리', f"{d['label'][:16]} {nm_} 문짝 {L:.2f} 중 {o_:.2f} m가 벽에 걸림")
            for p, b_ in zip(O, B):
                if solid(p) and not p.get('wall') and b_.intersection(z).area > 1e-3: bad('허점①문짝자리', f"{d['label'][:16]} {nm_} 문짝 ← {nm(p)}")
    elif d['typ'] == 'slide':
        g = RM[d['to']]; lo, hi = g.bounds[1], g.bounds[3]; room_ = {'N': hi - (c + h), 'S': (c - h) - lo}; use = room_.get(d.get('pocket'), max(room_.values()))
        if use < d['w'] - .005: bad('허점①문짝자리', f"{d['label'][:16]} 벽 속 자리 {use:.2f} < {d['w']}")
        if '자동' not in d['label']: bad('허점①문짝자리', f"{d['label'][:16]} '자동' 표시 없음")
    else:
        if not d.get('pocket') or not d.get('문짝쪽'): bad('허점①문짝자리', d['label'][:16] + ' 문짝이 가는 쪽 안 적힘')
        else:
            a, b = (c + h, c + h + d['w']) if d['pocket'] in 'EN' else (c - h - d['w'], c - h); z = mk(a, b, .25 if d['문짝쪽'] in 'NE' else -.25)
            for p, b_ in zip(O, B):
                if solid(p) and p['kind'] != 'gpart' and b_.intersection(z).area > 1e-3: bad('허점①문짝자리', f"{d['label'][:14]} ← {nm(p)}")
            gl = sum(b_.intersection(mk(a, b, .06).union(mk(a, b, -.06))).area / .06 for p, b_ in zip(O, B) if p['kind'] == 'gpart')
            if gl < d['w'] - .06: bad('허점①문짝자리', f"{d['label'][:14]} 붙을 유리 {gl:.2f}")
for i in range(len(leaf)):
    for j in range(i + 1, len(leaf)):
        if leaf[i][0] is not leaf[j][0] and leaf[i][1].intersection(leaf[j][1]).area > 1e-3: bad('허점①문짝자리', '문짝끼리')
# ② 셔터·비상조명·시각경보기 = 좌표
SH = D['소방'].get('셔터') or []
for n in CO:
    if KINDR[n] != 'esc': continue
    ls = [LineString([s['a'], s['b']]) for s in SH if n in s['곳']]
    if len(ls) < 4: bad('허점②셔터·비상등·경보 좌표', f'{n} 셔터 줄 {len(ls)}/4'); continue
    ring = unary_union(ls)
    if CO[n].exterior.hausdorff_distance(ring) > .3 or CO[n].buffer(-.02).intersects(ring): bad('허점②셔터·비상등·경보 좌표', n + ' 줄이 둘레와 안 맞음')
    for s in SH:      # 고정 방화 벽 + 방화문이 선 자리엔 셔터가 안 내려옴 → 그 토막은 뺌
        for y0_, y1_ in (s.get('고정벽') or []) if n in s['곳'] else []: ring = ring.difference(box(s['a'][0] - .1, y0_, s['a'][0] + .1, y1_))
    for o, b in zip(O, B):
        if solid(o) and o['kind'] != 'fframe' and not (o['kind'] == 'exitsign' and '방화문' in o.get('door', '')) and b.intersects(ring.buffer(.3)): bad('허점②셔터·비상등·경보 좌표', f'{n} 셔터 밑 ← {nm(o)}')
for key in ('비상조명', '시각경보기'):
    P = [q for q in D['소방'].get(key) or [] if q.get('p')]
    for n, g in ALL.items():
        if KINDR[n] in ('esc', 'ev', 'stair', 'shaft', 'bridge'): continue
        if not any(q['room'] == n and g.buffer(.02).contains(Point(q['p'])) for q in P): bad('허점②셔터·비상등·경보 좌표', f'{n} {key} 좌표 없음')
# ③ 길 기준은 안.json에 적힌 값이 아니라 이 표로(RULES 5장)
def need(n):
    if 'EV 문 앞' in n and '직원' not in n: return 2.2
    if n.startswith(('에스컬', '다리', '북쪽 복도', '손님 큰 길')) or '앞 큰 길' in n: return 3.0
    if '직원 길' in n: return 0.7
    if n.startswith('미용실: 목욕') or n.startswith('미용실: 미용대') or n.startswith('미용: 목욕'): return 1.1
    if any(n.startswith(k) for k in ('서점', '문구', '용품', '미용', '악기', '카페', '주방', '뒷방')): return 1.2
    return 1.3
for k in D['비움']:
    b = k['box']; w = min(b[2] - b[0], b[3] - b[1])
    if w < need(k['name']) - .015: bad('허점③길 기준', f"{k['name']} {w:.2f} < {need(k['name'])}")
for d in DO:      # EV 문 바로 앞 2.2 m: 가구도, 벤치에 앉은 사람 다리(0.45)도 없음
    if d['typ'] != 'ev' or d['o'] != 'v' or '직원' in d['label']: continue
    s = 1 if ({'W': 1, 'E': -1}.get('W' if d['x'] < 40 else 'E')) == 1 else -1; z = front(d, s, 2.2)
    for o, b in zip(O, B):
        if not solid(o) or o.get('wall'): continue
        g = b.union(strip(o['box'], o['face'], .45)) if o['kind'] in ('bench2', 'bench3') else b
        if g.intersection(z).area > 1e-3: bad('허점③길 기준', f"{d['label']} {d['x']},{d['y']} 앞 ← {nm(o)}")
# ④ 소화기·소화전: 여닫이 경첩 쪽 = 문짝 폭 + 0.3 m 밖(문짝이 도는 면만), 옆 가구와 0.3 m
for o, b in ex:
    for d in DO:
        if not d.get('swing'): continue
        s = {'N': 1, 'E': 1, 'S': -1, 'W': -1}[d['swing']]; L = d['w'] / (2 if d['double'] else 1); lo, hi = (d['x'] if d['o'] == 'h' else d['y']) - d['w'] / 2, (d['x'] if d['o'] == 'h' else d['y']) + d['w'] / 2
        hs = ['a', 'b'] if d['double'] or not d.get('hinge') else [d['hinge']]
        for hh in hs:
            a, c = (lo - L - .3, lo) if hh == 'a' else (hi, hi + L + .3); q0 = d['y'] if d['o'] == 'h' else d['x']
            z = box(a, min(q0, q0 + s * L), c, max(q0, q0 + s * L)) if d['o'] == 'h' else box(min(q0, q0 + s * L), a, max(q0, q0 + s * L), c)
            if b.intersection(z).area > 1e-4 and b.distance(LineString([d['a'], d['b']])) < L + .3 and (any(b.centroid.within(g.buffer(.02)) and front(d, s, .3).centroid.within(g) for g in ALL.values())): bad('허점④소화기·문', f"{nm(o)} ← {d['label'][:14]} 문짝 자리")
    f = o['face']; bb = o['box']; side = box(bb[0] - .295, bb[1] - (.5 if f == 'S' else 0), bb[2] + .295, bb[3] + (.5 if f == 'N' else 0)) if f in 'NS' else box(bb[0] - (.5 if f == 'W' else 0), bb[1] - .295, bb[2] + (.5 if f == 'E' else 0), bb[3] + .295)
    for p, c in zip(O, B):
        if p is not o and p['room'] == o['room'] and solid(p) and not p.get('wall') and not p.get('passable') and c.intersection(side).area > 1e-3: bad('허점④소화기·문', f'{nm(o)} 옆 0.3 m ← {nm(p)}')
for i, o in enumerate(O):
    for j, p in enumerate(O):
        if o['kind'] == 'cook' and p['kind'] == 'cold' and B[i].distance(B[j]) < .49: bad('허점④소화기·문', f'인덕션 ↔ 냉장고 {B[i].distance(B[j]):.2f}')
# ⑤ 화장실 기구도 봄: 점검 판이 도는 자리·칸 앞, 어린이 의자처럼 등 뒤가 다른 진열과 1.0
for d in DO:
    if d['typ'] == 'pipe' and d.get('swing'):
        z = Point(*d['a']).buffer(d['w'] + .3).union(Point(*d['b']).buffer(d['w'] + .3)).intersection(RM.get(d['frm'], CO.get(d['frm'])))
        for o, b in zip(O, B):
            if o.get('src') == 'wc13' and o['room'] == d['frm'] and b.intersection(z).area > .001: bad('허점⑤기구 여유', f"{d['frm']} 점검문 ↔ {o['label'][:8]}"); break
for n in CO:
    if KINDR[n] == 'wc':
        st = [o for o in O if o['room'] == n and o.get('fix') == '대변기']; ur = [o for o in O if o['room'] == n and o.get('fix') == '소변기']; x0, _, x1, _ = CO[n].bounds
        gap = max(st[0]['box'][0] - (max(o['box'][2] for o in ur) if ur else x0), (min(o['box'][0] for o in ur) if ur else x1) - st[0]['box'][2])
        if gap < 1.1: bad('허점⑤기구 여유', f'{n} 칸 앞 {gap:.2f}')
        pv = next(o for o in O if o['room'] == n and o.get('fix') == '가림벽')['box']; VAL.setdefault('화장실 가림벽 옆 들어가는 폭(m, wc13 공통 틀)', {})[n] = round(max(pv[0] - x0, x1 - pv[2], min(12.4, 99) - pv[2] if '남자' in n and x0 < 40 else 0), 2)
for i, o in enumerate(O):
    if o['kind'] == 'chair' and KINDR.get(o['room']) in ('book', 'art', 'pet'):
        for p, b in zip(O, B):
            if p['kind'] in ('flat', 'isle', 'count') and p['room'] == o['room'] and B[i].distance(b) < 1.0: bad('허점⑤기구 여유', f'{nm(o)} ↔ {nm(p)} {B[i].distance(b):.2f}')
# ⑥ 앉은 사람: 휠체어 무릎 ↔ 맞은편 무릎, 휠체어 옆 탁자, 의자 ↔ 바깥벽 0.5, 의자 뺀 뒤(0.25) 카페 길 1.2
EXW = unary_union([LineString(w['pts']) for w in W if w['kind'] == 'wall_ext'])
TB = [(p, b) for p, b in zip(O, B) if p['kind'] in ('table', 'table_r')]
for i, o in enumerate(O):
    if o['kind'] == 'wheel':
        near = [(p, b) for p, b in TB if b.distance(B[i]) < .1]
        if not near: bad('허점⑥앉은 사람', f'{nm(o)} 곁에 탁자 없음')
        for p, b in near:
            kn = B[i].intersection(b)
            if kn.area < 1e-3: continue
            for q, c in zip(O, B):
                if q['kind'] in ('banq',) and c.distance(b) < .25 and strip(q['box'], q['face'], .7).intersection(kn).area > .01: bad('허점⑥앉은 사람', f'{nm(o)} 무릎 ↔ {nm(q)} 앉은 사람')
                if q['kind'] == 'chair' and c.distance(b) < .2:
                    dx, dy = b.centroid.x - c.centroid.x, b.centroid.y - c.centroid.y; f = ('E' if dx > 0 else 'W') if abs(dx) > abs(dy) else ('N' if dy > 0 else 'S')
                    if strip(q['box'], f, .5).intersection(kn).area > .003: bad('허점⑥앉은 사람', f'{nm(o)} 무릎 ↔ {nm(q)} 무릎')
    if o['kind'] == 'chair':
        if B[i].distance(EXW) < .5: bad('허점⑥앉은 사람', f'{nm(o)} ↔ 바깥벽 {B[i].distance(EXW):.2f}')
        if KINDR.get(o['room']) == 'cafe' and o['face' if 'face' in o else 'kind'] is not None:
            t_ = min(TB, key=lambda q: q[1].distance(B[i]))[1]
            if abs(t_.centroid.x - B[i].centroid.x) > abs(t_.centroid.y - B[i].centroid.y):
                z = box(o['box'][2] + .25, o['box'][1], RM[o['room']].bounds[2], o['box'][3]); w_ = z.bounds[2] - z.bounds[0]
                for p, b in zip(O, B):
                    if solid(p) and not p.get('wall') and b.intersection(z).area > 1e-3: w_ = min(w_, b.bounds[0] - z.bounds[0])
                VAL['카페: 의자 뺀 뒤 남는 길(m)'] = round(min(w_, VAL.get('카페: 의자 뺀 뒤 남는 길(m)', 9)), 2)
                if w_ < 1.195: bad('허점⑥앉은 사람', f'{nm(o)} 뺀 뒤 길 {w_:.2f}')
# ⑦ 다리 문은 바깥 난간 쪽으로 안 돎, 미용대 사이 0.9, 미용실은 천장까지 막음
for d in DO:
    if d['typ'] == 'bridge':
        if d.get('swing'): bad('허점⑦다리문·미용실', d['label'][:18] + ' 문짝이 난간 쪽으로 돎')
        elif '셔터' not in d['label'] and not any(o['kind'] == 'fpocket' and abs(o['box'][0 if d['x'] > 40 else 2] - d['x']) < .02 and RM[d['frm']].buffer(.02).contains(box(*o['box'])) and box(*o['box']).distance(LineString([d['a'], d['b']])) < .05 for o in O): bad('허점⑦다리문·미용실', d['label'][:18] + ' 접히는 자리 없음')
gt = [b for o, b in zip(O, B) if o['kind'] == 'gtable']
if len(gt) == 2 and gt[0].distance(gt[1]) < .895: bad('허점⑦다리문·미용실', f'미용대 사이 {gt[0].distance(gt[1]):.2f}')
for o in O:
    if o['kind'] == 'gpart' and o['h'] < 3.2: bad('허점⑦다리문·미용실', f"미용실 유리벽 높이 {o['h']} — 위가 트임")
tb = next((o for o in O if o['kind'] == 'tub'), None); gy = next((o['box'][3] for o in O if o['kind'] == 'gpart'), 0)
if tb and .03 < tb['box'][1] - gy < .6: bad('허점⑦다리문·미용실', f"목욕대 옆 물 고이는 틈 {tb['box'][1] - gy:.2f}")
if not any(o['kind'] == 'drain' for o in O): bad('허점⑦다리문·미용실', '물 빠지는 홈 없음')
# ===== v3: 도안팀 v2 재검토 V1~V6 =====
WK = [d for d in DO if d['typ'] == 'wicket']
for s, x in (('서', 32.42), ('동', 47.58)):
    sh = [d for d in DO if d['typ'] == 'bridge' and (d['x'] < 40) == (s == '서')]; wk = [d for d in WK if '다리' in d['label'] and (d['x'] < 40) == (s == '서')]
    if any('셔터' not in d['label'] for d in sh): bad('V1 다리 불막이', f'다리 {s}쪽 = 천장 셔터 아님(접이문은 포켓 0.95 m가 들어갈 자리 없음)')
    if not wk: bad('V1 다리 불막이', f'다리 {s}쪽 셔터 옆 방화문 없음'); continue
    a = sorted([sh[0]['a'][1], sh[0]['b'][1]]); b = sorted([wk[0]['a'][1], wk[0]['b'][1]]); gaps = [b[0] - 62.0, a[0] - b[1], 65.4 - a[1]]
    if min(gaps) < .07: bad('V1 다리 불막이', f'다리 {s}쪽 문틀·레일 자리 {min(gaps):.2f}')
    if (a[1] - a[0]) + (b[1] - b[0]) < 2.995: bad('V1 다리 불막이', f'다리 {s}쪽 열린 폭 합 {(a[1] - a[0]) + (b[1] - b[0]):.2f} < 3.0')
    if wk[0]['swing'] != ('W' if s == '서' else 'E'): bad('V1 다리 불막이', '다리 옆문이 실내 쪽으로 안 열림')
    fr = [o for o in O if o['kind'] == 'fframe' and abs((o['box'][0] + o['box'][2]) / 2 - x) < .1]
    cov = unary_union([LineString([(0, o['box'][1]), (0, o['box'][3])]) for o in fr] + [LineString([(0, a[0]), (0, a[1])]), LineString([(0, b[0]), (0, b[1])])]).length
    if cov < 3.39: bad('V1 다리 불막이', f'다리 {s}쪽 3.4 m 중 막히지 않는 틈 {3.4 - cov:.2f}')
    VAL.setdefault('다리 끝 열린 폭(셔터 + 옆문, m)', []).append([round(a[1] - a[0], 2), round(b[1] - b[0], 2)])
if any('쪽문' in str(v) for v in D['소방']['기준'].values()): bad('V3 셔터 옆 방화문', "'쪽문'(셔터에 달린 문) 글자 남음")
for n in CO:
    if KINDR[n] != 'esc': continue
    wk = [LineString([d['a'], d['b']]) for d in WK if '에스컬' in d['label'] and LineString([d['a'], d['b']]).distance(CO[n]) < .3]
    if not wk: bad('V3 셔터 옆 방화문', n + ' 옆 방화문 없음'); continue
    for s in SH:
        if n in s['곳'] and any(k in s['곳'] for k in ('남쪽', '북쪽')):
            dd = min(LineString([s['a'], s['b']]).distance(w) for w in wk); VAL.setdefault('에스컬 끝 셔터 ↔ 방화문(m, 3 이하)', []).append(round(dd, 2))
            if dd > 3: bad('V3 셔터 옆 방화문', f"{s['곳']} {dd:.2f}")
cafe = '포옹정원(반려동물 카페)'
for i, o in enumerate(O):
    if o['room'] != cafe or o['kind'] != 'chair': continue
    t_ = min(TB, key=lambda q: q[1].distance(B[i]))[1]; dx, dy = B[i].centroid.x - t_.centroid.x, B[i].centroid.y - t_.centroid.y; f_ = ('E' if dx > 0 else 'W') if abs(dx) > abs(dy) else ('N' if dy > 0 else 'S')
    z = strip(o['box'], f_, .65)
    for p, b in zip(O, B):
        if p is not o and solid(p) and not p.get('wall') and b.intersection(z).area > 1e-3: bad('V2 카페 일행', f'{nm(o)} 등 뒤 0.65 ← {nm(p)}')
wh = [B[i] for i, o in enumerate(O) if o['room'] == cafe and o['kind'] == 'wheel']
for q in D.get('줄서기', []):
    for w_ in wh:
        g_ = box(*q['box']).distance(w_); VAL['카페 휠체어 ↔ 주문 줄(m)'] = round(g_, 2)
        if g_ < .6: bad('V2 카페 일행', f'휠체어 ↔ 주문 줄 {g_:.2f}')
if any(o['kind'] == 'mesh' for o in O): bad('V4 뒷방', '철망 칸막이가 복도를 좁힘')
for o in O:
    if o['kind'] == 'rack' and o.get('잠금') and not any(p['kind'] == 'meshdoor' and p['room'] == o['room'] and box(*p['box']).distance(box(*o['box'])) < .02 and p['face'] == o['face'] for p in O): bad('V4 뒷방', nm(o) + ' 앞 잠금 철망문 없음')
for n in ('직원 뒷방(서)', '직원 뒷방(동)'):
    rk = [b for o, b in zip(O, B) if o['room'] == n and o['kind'] == 'meshdoor']; ot = [b for o, b in zip(O, B) if o['room'] == n and o['kind'] in ('work', 'binroom')]
    for d in DO:
        if d.get('swing') and d['typ'] == 'card' and n in (d['frm'], d['to']) and d['o'] == 'h' and d['y'] > 61:
            z = front(d, {'N': 1, 'S': -1}[d['swing']], .9); g_ = min(z.distance(b) for b in rk if min(b.bounds[2], z.bounds[2]) > max(b.bounds[0], z.bounds[0])) if any(min(b.bounds[2], z.bounds[2]) > max(b.bounds[0], z.bounds[0]) for b in rk) else 9
            VAL.setdefault('뒷방 카드 문 끝 ↔ 랙(m)', {})[n] = round(g_, 2)
            if g_ < .6: bad('V4 뒷방', f'{n} 카드 문 끝 ↔ 랙 {g_:.2f}')
for i, o in enumerate(O):
    if o['kind'] == 'bin':
        for d, z in leaf:
            if d['to'] == o['room'] and z.distance(B[i]) < .095 and d['o'] == 'h': bad('V6 작은 여유', f'{nm(o)} ↔ 문짝 {z.distance(B[i]):.2f}')
    if o['kind'] == 'wheel' and KINDR[o['room']] == 'book':
        for p, b in zip(O, B):
            if p['kind'] == 'bookw' and b.distance(B[i]) < .1: bad('V6 작은 여유', f'{nm(o)} ↔ {nm(p)} {b.distance(B[i]):.2f}')
# 표지·간판
SI = [o for o in O if o['kind'] == 'sign' and o.get('표지')]
if not any('예방접종' in o['label'] for o in SI) or not any('목줄' in o['label'] for o in SI): bad('표지·간판', '카페 안내·예방접종 표지')
for n, r in D['칸'].items():
    if r['kind'] in ('book', 'art', 'music', 'pet', 'cafe') and not any(o['kind'] == 'shopsign' and o.get('shop') == n for o in O): bad('표지·간판', n + ' 간판 없음')
if sum(o['kind'] == 'hangsign' for o in O) < 4: bad('표지·간판', '에스컬 앞 매단 판')
for s in ('서점', '보리꼬순'):
    if sum(o['kind'] == 'rack' and s in o['label'] and bool(o.get('잠금')) for o in O) < 5: bad('창고', s + ' 잠금 랙 5칸 미만')
for n in ('짧은 휴게(서)', '짧은 휴게(동)'):
    if any('랙' in m['부위'] for m in D['재질표'].get(n, [])): bad('재질표', n + '에 랙')
for n in ('창가 라운지', '계단 W1·E1 꼭대기'):
    if n not in D['재질표']: bad('재질표', n)
bd = [d for d in DO if d['typ'] == 'bridge']
if len(bd) != 2 or any(d['w'] + sum(e['w'] for e in DO if e['typ'] == 'wicket' and '다리' in e['label'] and (e['x'] < 40) == (d['x'] < 40)) < 2.995 for d in bd): bad('다리', '양 끝 방화문')
if any(o['room'] == '아치 다리' and o['kind'] != 'fframe' and solid(o) and not o.get('wall') for o in O): bad('다리', '다리 위 물건')
# 16 글자·표
for n, r in {**D['칸'], **D['코어']}.items():
    if not r['쓰임']: bad('용도글자', n)
for n in RM:
    if n not in D['재질표']: bad('재질표', n)
KN = {}
for o in O:
    k = o.get('mod') or (o['kind'] if o['kind'] in D['종류표'] else None)
    if k and not (o.get('fire') or o.get('mark') or o.get('src') == 'wc13' or o.get('fix')): KN[k] = KN.get(k, 0) + 1
for k, c in KN.items():
    if D['종류표'].get(k, {}).get('개수') != c: bad('종류표', f'{k} {c}')
SHOP = {r['id']: r['name'] for r in A['retail20'] if r['id'] != '10F-BK'}
for i, s in SHOP.items():
    if not any(r['zone'] == i and s.split(' ')[0] in n for n, r in D['칸'].items()): bad('이름', f'{i} {s}')
def zp(i): return unary_union([pg(z[2]) for z, j in zip(A['zones'], A['zoneIDs']) if j == i])
for n, r in D['칸'].items():
    if r['zone'] and pg(r['poly']).symmetric_difference(zp(r['zone'])).area > .15: bad('방넓이', n)
if D['사람']: bad('사람', D['사람'])
c = {k: len(v) for k, v in ISS.items()}; T = sum(c.values())
VAL.update({'손님·직원 자리': sum(D['자리'].values()), '휠체어 자리': sum(D['휠체어'].values()), '가구 목표 △(추정)': D['가구삼각형_목표'], '소방 개수': {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'S': len(D['소방']['S']), 'D': len(D['소방']['D'])},
            '덮은 바닥 %': {n: round(100 * unary_union([b for o, b in zip(O, B) if o['room'] == n and solid(o)] or [Polygon()]).area / g.area) for n, g in RM.items()}, '계단까지(m)': far})
R = dict(한줄=f'검사 10F({FN.split('/')[-1][4:6]}): {len(c)}가지 → 문제 합계 {T} · ' + ' · '.join(f'{k} {v}' for k, v in c.items()), 대상=FN.split('/')[-1], 합계=T, 문제=c, 자세히=ISS, 값=VAL)
if FN.endswith('10F_v3_안.json'): json.dump(R, open(DIR + '10F_v3_검사결과.json', 'w'), ensure_ascii=False, indent=1)
if '_보관' in FN: json.dump(R, open(FN.replace('안.json', '검사결과(v3검사기).json'), 'w'), ensure_ascii=False, indent=1)
print(R['한줄']); print(json.dumps(VAL, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:14]: print(k, '|', t)
