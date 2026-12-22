# 따로 재기 — 공통67_v21.py·검사67_v21.py를 안 쓰고 a26 json과 안.json만 읽어 다시 잼(같은 실수를 같이 넘기지 않게). 지금 게임과 v2을 같은 자로.
# 쓰는 법: python3 따로재기67_v21.py 6F|7F → <층>/도면/<층>_지금_v2.1_따로잰값.json
# 한계: 격자 0.1 m(거리 ±0.3 m), 사람 반지름 0.3. 지금 게임의 소화기는 section12.js 'Host cabinets' 셈을 옮겨 흉내 낸 것(화면으로 본 것 아님)
import sys, json, math, os
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
import shapely
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
R = '/home/claude/factory-sim/lab/gpt/'; F = sys.argv[1]; A = json.load(open(R + f'a26/src/layout20/floor-{F}.json')); D = json.load(open(R + f'in/{F}/도면/{F}_v2.1_안.json'))
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else Polygon(p[0], p[1:]).buffer(0)
def quad(x, y, a, w, d): c, s = math.cos(a), math.sin(a); return Polygon([(x + u * c - v * s, y + u * s + v * c) for u, v in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])
seg = lambda x, y, a, l: LineString([(x - math.cos(a) * l / 2, y - math.sin(a) * l / 2), (x + math.cos(a) * l / 2, y + math.sin(a) * l / 2)])
Z = {}; KZ = {}
for z, i in zip(A['zones'], A['zoneIDs']): Z[i] = unary_union([Z[i], pg(z[2])]) if i in Z else pg(z[2]); KZ[i] = z[0]
W = [seg(e[0] - 260, 18 - e[1], e[2], e[3]) for e in A['edges']] + ([seg(x, 71.655, math.pi / 2, 12.19) for x in (32.5, 47.5)] if F == '7F' else [])
closed = unary_union([pg(p) for k, i, n, p in A['cores'] if k in ('ev', 'shaft', 'esc', 'stair')] + [pg(p) for p in A['solids']] + [g for i, g in Z.items() if KZ[i] == 'wall'])
PL = pg(D['판'][0]); S = .1; X0, Y0 = 3, -13; NX, NY = 740, 920
gx, gy = np.meshgrid(X0 + (np.arange(NX) + .5) * S, Y0 + (np.arange(NY) + .5) * S); inn = lambda g: shapely.contains_xy(g, gx, gy)
def col(r): return unary_union([Point(c['x'], c['y']).buffer(r) for c in D['기둥']])
class Walk:
    def __init__(s, solids, back, cr):
        w = unary_union(W).buffer(.055)
        w = w.difference(unary_union([quad(d['x'], d['y'], d['a'], d['w'], .4) for d in D['문'] if d.get('back')])) if back else w
        if not back: w = w.union(unary_union([seg(d['x'], d['y'], d['a'], d['w']).buffer(.055) for d in D['문'] if d.get('back')] or [Point(0, 0)]))
        free = inn(PL) & ~inn(closed) & ~inn(w) & ~inn(col(cr)) & ~inn(unary_union(solids)); s.ok = nd.distance_transform_edt(free) * S >= .28
        idx = -np.ones(free.shape, int); idx[s.ok] = np.arange(s.ok.sum()); I, J, V = [], [], []
        for a, b in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
            p = idx[:NY - a, max(0, -b):NX - max(0, b)]; q = idx[a:, max(0, b):NX + min(0, b)]; m = (p >= 0) & (q >= 0); I.append(p[m]); J.append(q[m]); V.append(np.full(m.sum(), math.hypot(a, b) * S))
        s.M = coo_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), shape=(s.ok.sum(),) * 2).tocsr(); s.idx = idx; s.near = nd.distance_transform_edt(~s.ok, return_distances=False, return_indices=True)
    def d(s, pts):
        q = []
        for x, y in pts:
            j, i = int((y - Y0) / S), int((x - X0) / S); a, b = s.near[0][j, i], s.near[1][j, i]
            if math.hypot(a - j, b - i) * S < 1: q.append(s.idx[a, b])
        o = np.full(s.ok.shape, np.inf); o[s.ok] = dijkstra(s.M, directed=False, indices=q, min_only=True) if q else np.inf; return o
stairs = {}
for d in A['doors']:
    x, y = d[0] - 260, 18 - d[1]
    if d[4] != 'fire': continue
    for k, i, n, p in A['cores']:
        if k == 'stair' and pg(p).distance(Point(x, y)) < .05:
            nx, ny = -math.sin(d[2]), math.cos(d[2]); sg = -1 if pg(p).contains(Point(x + nx * .3, y + ny * .3)) else 1; stairs.setdefault(i, []).append((x + nx * .5 * sg, y + ny * .5 * sg))
def measure(objs, back, cr, ext, hyd):
    w = Walk([o['g'] for o in objs if o['solid'] and not o.get('walk')], back, cr); E = np.sort(np.stack([w.d(p) for p in stairs.values()]), axis=0); de, dh = w.d(ext), w.d(hyd); o = {}
    for n, g in list(Z.items()) + [('복도', pg(D['칸']['복도']['poly'][0]))]:
        if KZ.get(n) == 'wall': continue
        m = inn(g) & w.ok & np.isfinite(E[0]); a = inn(g) & w.ok
        if m.any(): o[n] = [round(float(q[m][np.isfinite(q[m])].max()), 1) if np.isfinite(q[m]).any() else None for q in (E[0], E[1], de)] + [round(100 * float((a & ~np.isfinite(E[0])).sum() / a.sum())), round(float(dh[m].max()), 1) if KZ.get(n) != 'outdoor' else 0]
        else: o[n] = [None] * 5
    mx = lambda k: max(((v[k], n) for n, v in o.items() if v[k] is not None), default=None)
    ov = [(a['n'], b['n'], round(a['g'].intersection(b['g']).area, 2)) for i, a in enumerate(objs) for b in objs[i + 1:] if a['solid'] and b['solid'] and a['grp'] != b['grp'] and a['g'].intersects(b['g']) and a['g'].intersection(b['g']).area > .005]
    wl = [o_['n'] for o_ in objs if o_['solid'] and o_['g'].buffer(-.02).intersects(unary_union(W).buffer(.05))]
    ch = [c for c in objs if c['chair']]; bad = []; others = [b for b in objs if b['solid']]; ws = unary_union(W).buffer(.055)
    for c in ch:
        q = quad(c['x'] - math.sin(c['a']) * -(-.25 - c['d'] / 2 + .02), c['y'] + math.cos(c['a']) * (.25 + c['d'] / 2 - .02), c['a'], c['w'] - .06, .5)
        if q.intersection(ws).area > .004 or any(b['grp'] != c['grp'] and b['g'].intersection(q).area > .004 for b in others): bad.append(c['n'])
    core = unary_union([pg(p) for k, i, n, p in A['cores'] if k in ('ev', 'shaft', 'stair', 'vest', 'esc')] + [pg(p) for p in A['solids']])
    return {'가까운 계단까지': mx(0), '둘째 계단까지': mx(1), '소화기까지': mx(2), '소화전까지': mx(4), '못 가는 바닥 %(5 넘는 방)': {n: v[3] for n, v in o.items() if v[3] and v[3] > 5}, '사람이 못 서는 방': [n for n, v in o.items() if v[0] is None],
            '겹친 가구 쌍': len(ov), '겹침': ov[:60], '벽에 파묻힌 가구': len(wl), '벽 겹침': wl[:60], '의자': len(ch), '뒤로 0.5 m 못 빼는 의자': len(bad), '그 의자': bad[:40], '승강기·계단 자리에 든 것': [o_['n'] for o_ in objs if o_['solid'] and o_['g'].intersection(core).area > .02], '방마다[계단,둘째,소화기,못감%,소화전]': o}
# 지금 게임: 4인탁자·2인석은 자료에 묶음 하나라 fashion19.js 비율로 의자를 풀어 놓음
now = []
def ad(n, x, y, a, w, d, chair=False, solid=True, grp=None): now.append(dict(n=n, x=x, y=y, a=a, w=w, d=d, g=quad(x, y, a, w, d), chair=chair, solid=solid, grp=grp or len(now)))
off = lambda f, u, v: (f[2] + u * math.cos(f[4]) + v * math.sin(f[4]), f[3] + u * math.sin(f[4]) - v * math.cos(f[4]))
for r in A['retail20']:
    for f in r['fixtures']:
        n = f"{r['id']} {f[0]} {f[1]}"; ad(n, f[2], f[3], f[4], f[5], f[6], solid=True, grp=n)
        if f[1] == '4인탁자':
            for sd in (-1, 1):
                for k in (-1, 1): x, y = off(f, k * f[5] * .19, sd * (f[6] / 2 - .209)); now.append(dict(n=n + ' 의자', x=x, y=y, a=f[4] + (0 if sd < 0 else math.pi), w=.41, d=.42, g=quad(x, y, f[4], .41, .42), chair=True, solid=False, grp=n))
        if f[1] in ('벽쪽2인석', '2인탁자') and F == '7F': x, y = off(f, 0, f[6] / 2 - .209); now.append(dict(n=n + ' 의자', x=x, y=y, a=f[4] + math.pi, w=.41, d=.42, g=quad(x, y, f[4], .41, .42), chair=True, solid=False, grp=n))
for i, q in enumerate(A['support20']): ad(f"S{i} {q[0]} {D and ''}({q[1]:.1f},{q[2]:.1f})", *q[1:6])
for i, q in enumerate(A.get('niches20') or []): ad(f"N{i} {'화분' if q[0] == 4 else '창가 벤치'} ({q[1]:.1f},{q[2]:.1f})", *q[1:6])
ex = []; core = unary_union([pg(p) for k, i, n, p in A['cores'] if k != 'hall']); zs = unary_union(list(Z.values()) + [pg(p) for p in A['solids']])
for X, Zg, a, L, d, k, *_ in sorted(A['edges'], key=lambda e: -e[3]):
    if d < .13 or L < 1.08 or k not in ('vest', 'stair', 'staff', 'store', 'shaft', 'service', 'kitchen', 'gal', 'office', 'culture'): continue
    x, y = X - 260, 18 - Zg
    if any(abs((x - q[0] + 260) * math.cos(q[2]) + (y - 18 + q[1]) * math.sin(q[2])) < q[3] / 2 + .85 and abs((x - q[0] + 260) * math.sin(q[2]) - (y - 18 + q[1]) * math.cos(q[2])) < 2.1 for q in A['doors']) or any(math.hypot(e[0] - x, e[1] - y) < 8 for e in ex): continue
    at = lambda u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a))
    for s in (1, -1):
        P = [Point(at(u, v * s)) for u in (-.39, 0, .39) for v in (.21, .63, 1.14)]
        if all(PL.contains(p) and not core.contains(p) and not zs.contains(p) for p in P): ex.append((x, y, at(0, .5 * s), L > 1.55)); break
v1 = [dict(n=f"{o['room']} {o['label'][:12]} ({o['x']:.1f},{o['y']:.1f})", x=o['x'], y=o['y'], a=o['a'], w=o['w'], d=o['d'], g=Polygon(o['poly']), chair=o['kind'] == 'chair' and bool(o.get('pull')) and o['w'] > .4, solid=not (o.get('wall') or o.get('mark') or o.get('ceil')), grp=o['gid'], walk=bool(o.get('passable'))) for o in D['objs'] if o.get('src') != 'wc13']
fp = lambda ks: [(o['x'] + math.sin(o['a']) * .5, o['y'] - math.cos(o['a']) * .5) for o in D['objs'] if o['kind'] in ks]
T = {'지금(a26)': measure(now, False, .635, [e[2] for e in ex], [e[2] for e in ex if e[3]])}
W = [seg(e[0], e[1], e[2], e[3]) for e in D['벽']]      # v2 = 곧게 편 벽
T = {**T, 'v2': measure(v1, True, .33, fp(('ext', 'fire')), fp(('fire',)))}
T['지금(a26)']['실행 때 벽에 붙는 소화기(흉내)'] = [[round(e[0], 1), round(e[1], 1), '소화전' if e[3] else '소화기'] for e in ex]
json.dump(T, open(R + f'in/{F}/도면/{F}_지금_v2.1_따로잰값.json', 'w'), ensure_ascii=False, indent=1)
for k, v in T.items(): print('##', k); [print('  ', a, ':', str(b)[:420]) for a, b in v.items() if a != '방마다[계단,둘째,소화기,못감%,소화전]']
