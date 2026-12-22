# 검사기(3F2F_v1_공통_검사.py)와 다른 코드로 다시 잼: 0.05 m 격자 BFS(8방향·16방향), 겹침 전수, 매장 벽 마감면까지. python3 3F2F_v1_따로재기.py 3F|2F
import json, sys, math, heapq, numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import contains_xy
F = sys.argv[1]; B = '/home/claude/factory-sim/lab/gpt/'; D = json.load(open(B + f'in/{F}/도면/{F}_v1_안.json')); A = json.load(open(B + f'a26/src/layout20/floor-{F}.json'))
back = lambda p: unary_union([Polygon(q[0], q[1:]) for q in p]).buffer(0); SK = ('turn', 'wheel', 'queue', 'hang', 'shopsign', 'shutter', 'guide', 'exitsign', 'ext', 'fire', 'mirror', 'sign', 'grab', 'mesh', 'swing', 'wicket', 'post')
O = [dict(o, g=Polygon(o['poly'])) for o in D['objs']]; S = [o for o in O if not (o.get('wall') or o.get('mark') or o.get('ceil'))]; out = {}
out['겹침(5 cm² 넘는 쌍)'] = [f"{a['room']} {a['label']} × {b['label']}" for i, a in enumerate(S) for b in S[i + 1:] if a['room'] == b['room'] and a['g'].intersects(b['g']) and a['g'].intersection(b['g']).area > 5e-4]
rim = LineString(back(D['판']).exterior.coords); out['바깥벽 마감(0.25) 속으로 들어간 매장·창고 가구'] = [f"{o['room']} {o['label']} {o['g'].distance(rim):.2f}" for o in S if D['칸'].get(o['room'], {}).get('kind') in ('shop', 'store', 'staff', 'service') and o['g'].distance(rim) < .245]
# 0.05 격자
s = .05; X0, Y0, NX, NY = 3.5, -12.5, 1460, 1820; gx, gy = np.meshgrid(X0 + (np.arange(NX) + .5) * s, Y0 + (np.arange(NY) + .5) * s); ins = lambda g: contains_xy(g, gx.ravel(), gy.ravel()).reshape(gx.shape)
walk = unary_union([back(r['poly']) for n, r in {**D['칸'], **D['코어']}.items() if r['kind'] not in ('esc', 'ev', 'stair', 'shaft')]).buffer(.02); W = unary_union([LineString([(x - math.cos(a) * L / 2, y - math.sin(a) * L / 2), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2)]) for x, y, a, L, *_ in D['벽']]).buffer(.055)
rm = unary_union([back(r['poly']) for r in D['칸'].values()]); dr = unary_union([LineString([(d['x'] - math.cos(d['a']) * d['w'] / 2, d['y'] - math.sin(d['a']) * d['w'] / 2), (d['x'] + math.cos(d['a']) * d['w'] / 2, d['y'] + math.sin(d['a']) * d['w'] / 2)]).buffer(.12, cap_style=2) for d in D['문'] if d['typ'] not in ('ev', 'shaft')])
free = ins(walk.difference(W.difference(dr)).difference(rim.buffer(.25))) & ~ins(unary_union([o['g'] for o in S] + [Point(c['x'], c['y']).buffer(.33) for c in D['기둥']]))
from scipy import ndimage as nd
from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import dijkstra
ok = nd.distance_transform_edt(free) * s >= .3; idx = -np.ones(ok.shape, int); idx[ok] = np.arange(ok.sum())
def graph(st):
    I, J, V = [], [], []
    for a, b in st:
        P = idx[0:NY - a, max(0, -b):NX - max(0, b)]; Q = idx[a:NY, max(0, b):NX - max(0, -b)]; m = (P >= 0) & (Q >= 0); I.append(P[m]); J.append(Q[m]); V.append(np.full(m.sum(), math.hypot(a, b) * s))
    return csr_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), shape=(ok.sum(),) * 2)
near = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True)
def node(x, y): j, i = int((y - Y0) / s), int((x - X0) / s); return idx[near[0][j, i], near[1][j, i]]
G8 = graph([(0, 1), (1, 0), (1, 1), (1, -1)]); G16 = graph([(0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)])
sm = unary_union([back(r['poly']) for r in D['코어'].values() if r['kind'] == 'stair']); sd = {}
for d in D['문']:
    if d['typ'] == 'fire' and sm.distance(Point(d['x'], d['y'])) < .05:
        n = -math.sin(d['a']), math.cos(d['a']); k = next(k for k in (1, -1) if not sm.contains(Point(d['x'] + k * n[0] * .5, d['y'] + k * n[1] * .5))); sd[f"{d['x']},{d['y']}"] = node(d['x'] + k * n[0] * .4, d['y'] + k * n[1] * .4)
sh = ins(unary_union([back(r['poly']) for r in D['칸'].values()]))[ok]; ex = [node(o['x'] + math.sin(o['a']) * .5, o['y'] - math.cos(o['a']) * .5) for o in O if o['kind'] in ('ext', 'fire')]
for nm, G in (('8방향(길게 재는 쪽)', G8), ('16방향', G16)):
    per = np.sort(np.stack([dijkstra(G, directed=False, indices=[k], min_only=True) for k in sd.values()]), axis=0); e = dijkstra(G, directed=False, indices=ex, min_only=True); m = sh & np.isfinite(per[0]); r = {}
    for t, v in (('첫 계단', per[0]), ('둘째 계단', per[1]), ('소화기', e)): q = np.where(m, v, 0); k = int(q.argmax()); r[t] = [round(float(q[k]), 1), [round(float(gx[ok][k]), 1), round(float(gy[ok][k]), 1)]]
    out[nm] = r
json.dump(out, open(B + f'in/{F}/도면/{F}_v1_따로재기.json', 'w'), ensure_ascii=False, indent=1); print(F, len(sd), json.dumps(out, ensure_ascii=False)[:1800])
