# 10층 v1 검사 — 안.json을 좌표로 다시 잼(안.py 말은 믿지 않음). 쓰는 법: python3 10F_v1_검사.py [안.json]
import json, sys, math, heapq
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon, box, Point, LineString
from shapely.ops import unary_union
from shapely import contains_xy
DIR = '/home/claude/factory-sim/lab/gpt/in/10F/도면/'
FN = sys.argv[1] if len(sys.argv) > 1 else DIR + '10F_v1_안.json'
D = json.load(open(FN)); A = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-10F.json'))
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
RM = {n: pg(r['poly']) for n, r in D['칸'].items()}; CO = {n: pg(r['poly']) for n, r in D['코어'].items()}; ALL = {**RM, **CO}
KINDR = {n: r['kind'] for n, r in {**D['칸'], **D['코어']}.items()}
O = D['objs']; B = [box(*o['box']) for o in O]; W = D['walls']; DO = [w for w in W if w['kind'] == 'door']
ISS = {}; VAL = {}
def bad(k, t): ISS.setdefault(k, []).append(t)
for k in ('겹침', '방밖', '판밖', '벽붙임', '문앞', '문열림', '비움', '진열앞', '섬사이', '걷는길', '피난', '소화기거리', '소화기앞', '소화전', '스프링클러', '감지기', '유도등', '직원EV', '코어맞음', '화장실', '휠체어', '의자', '창고', '반려동물', '주방', '다리', '꼭대기계단', '용도글자', '벤치무릎', '모서리', '재질표', '종류표', '이름', '사람', '방넓이'): ISS[k] = []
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
    if o['kind'] in ('shelf', 'bookw', 'gui', 'slim', 'rack', 'sofa2', 'bench3', 'bench2', 'banq', 'recy', 'piano', 'cage', 'tub', 'cook', 'cold') or (o['kind'] == 'sink' and not o.get('src')):
        f = o['face']; f = {'E': 'W', 'W': 'E'}[f] if o['room'].startswith('짧은 휴게') and o['kind'] == 'sink' and 0 else f
        lim = {'bench3': 0.4, 'cook': 0.5, 'cold': 0.25}.get(o['kind'], 0.13)
        p = [Point(q).distance(WL) for q in BACK[f](o['box'])]
        if max(p) > lim: bad('벽붙임', f'{nm(o)} 등 {max(p):.2f}')
    if o.get('wall') and B[O.index(o)].distance(WL) > 0.06 and o['kind'] not in ('exitsign', 'guide') and '접이)' not in o['label']: bad('벽붙임', f'{nm(o)} 벽에서 뜸')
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
        if p is o or not solid(p) or p.get('wall') or p['kind'] in ('chair',): continue
        s = b.intersection(q)
        if s.area > 1e-3: cov.append(s)
    u = unary_union(cov) if cov else Polygon()
    w = o['box'][2] - o['box'][0] if o['face'] in 'NS' else o['box'][3] - o['box'][1]
    bl = 0 if u.is_empty else ((u.bounds[2] - u.bounds[0]) if o['face'] in 'NS' else (u.bounds[3] - u.bounds[1]))
    if bl > w * 0.45: bad('진열앞', f'{nm(o)} 앞 {dep} 막힘 {bl:.2f}/{w:.2f}')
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
        if face and a < 1.049: bad('섬사이', f'{nm(O[i])} ↔ {nm(O[j])} {a:.2f}')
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
    for key, r, kk in (('S', 2.3, '스프링클러'), ('D', 6.0, '감지기')):
        P = [q['p'] for q in D['소방'][key] if q['room'] == n]
        if not P: bad(kk, n + ' 없음'); continue
        x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .25), np.arange(y0 + .05, y1, .25)); m = contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); xx, yy = xx.ravel()[m], yy.ravel()[m]
        w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in P], axis=0).max())
        if w > r: bad(kk, f'{n} {w:.2f}')
for d in DO:
    if d['exit'] and not any(o['kind'] == 'exitsign' and Point((o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2).distance(Point(d['x'], d['y'])) < .2 for o in O): bad('유도등', d['label'])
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
bd = [d for d in DO if d['typ'] == 'bridge']
if len(bd) != 2 or any(d['w'] < 3 for d in bd): bad('다리', '양 끝 방화문')
if any(o['room'] == '아치 다리' and solid(o) and not o.get('wall') for o in O): bad('다리', '다리 위 물건')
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
R = dict(한줄=f'검사 10F v1: {len(c)}가지 → 문제 합계 {T} · ' + ' · '.join(f'{k} {v}' for k, v in c.items()), 대상=FN.split('/')[-1], 합계=T, 문제=c, 자세히=ISS, 값=VAL)
if FN.endswith('10F_v1_안.json'): json.dump(R, open(DIR + '10F_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
print(R['한줄']); print(json.dumps(VAL, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:14]: print(k, '|', t)
