# 1층·지하 1층 정식 도면이 같이 쓰는 틀(그리기 자료 모으기 + 소방 자동 놓기 + 걷는 길). 좌표 = 평면 m(x 동, y 북), 게임 X = 260 + x, Z = 18 − y
import json, math
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.geometry import Polygon, box, Point, LineString, MultiPolygon
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from shapely import contains_xy
REPO = '/home/claude/factory-sim/'
FV = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
def rnd(g): return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]
def parts(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and q.area > .02]
def nohole(g):
    out = []
    for p in parts(g):
        if not p.interiors: out.append(p); continue
        cx = Polygon(max(p.interiors, key=lambda r: Polygon(r).area)).centroid.x
        out += nohole(p.intersection(box(-999, -999, cx, 999))) + nohole(p.intersection(box(cx, -999, 999, 999)))
    return out
def rp(g): q = [rnd(p) for p in nohole(g)]; return q[0] if len(q) == 1 else q
def big(g): return max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g
def seg(w): return LineString(w.get('pts') or [w['a'], w['b']])
def dn(d): u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); return np.array((-u[1], u[0]))
def dfront(d, v, dep): a, b = np.array(d['a']), np.array(d['b']); v = np.array(v); return Polygon([a, b, b + v * dep, a + v * dep])
def quad(o, dep, side=1, shr=.02):
    a, b, c, d = [np.array(p) for p in o['poly'][:4]]; e, f = (d, c) if side > 0 else (a, b); v = np.array(o['fv']) * side; u = (f - e) / np.linalg.norm(f - e); e, f = e + u * shr, f - u * shr; return Polygon([e, f, f + v * dep, e + v * dep])
def leaf(d): return dfront(d, d['sv'], d['w'] / (2 if d['double'] else 1))

class Grid:      # 걷는 칸 0.1 m. 몸 반지름 r, 8방향 + 나이트 걸음(거리 오차 3 % 안)
    S = .1
    def __init__(s, b):
        s.X0, s.Y0 = math.floor(b[0]) - .5, math.floor(b[1]) - .5; s.NX, s.NY = int((b[2] - s.X0 + 1) / s.S), int((b[3] - s.Y0 + 1) / s.S)
        s.GX, s.GY = np.meshgrid(s.X0 + (np.arange(s.NX) + .5) * s.S, s.Y0 + (np.arange(s.NY) + .5) * s.S)
    def paint(s, free, g, v):
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.is_empty: continue
            x0, y0, x1, y1 = q.bounds; i0, i1 = max(0, int((x0 - s.X0) / s.S) - 1), int((x1 - s.X0) / s.S) + 2; j0, j1 = max(0, int((y0 - s.Y0) / s.S) - 1), int((y1 - s.Y0) / s.S) + 2; gx, gy = s.GX[j0:j1, i0:i1], s.GY[j0:j1, i0:i1]
            if gx.size: free[j0:j1, i0:i1][contains_xy(q, gx.ravel(), gy.ravel()).reshape(gx.shape)] = v
        return free
    def mask(s, g): return s.paint(np.zeros((s.NY, s.NX), bool), g, True)
    def ij(s, x, y): return int((y - s.Y0) / s.S), int((x - s.X0) / s.S)
    def xy(s, j, i): return s.X0 + (i + .5) * s.S, s.Y0 + (j + .5) * s.S
class Walk:
    def __init__(s, G, free, r, eight=False):
        s.g = G; S = G.S; NY, NX = G.NY, G.NX; s.ok = nd.distance_transform_edt(free) * S >= r - .02; idn = np.full(s.ok.shape, -1); idn[s.ok] = np.arange(s.ok.sum()); s.idn = idn; I, J, D = [], [], []
        for a, b in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
            if eight and abs(a) + abs(b) == 3: continue
            u = idn[:NY - a, -b:] if b < 0 else idn[:NY - a or None, :NX - b or None]; v = idn[a:, :NX + b] if b < 0 else idn[a:, b:]; m = (u >= 0) & (v >= 0)
            if abs(a) + abs(b) == 3:
                sb = 1 if b > 0 else -1; mid = np.zeros_like(m); jj, ii = np.nonzero(m); y, x = jj, ii + (-b if b < 0 else 0); mid[jj, ii] = s.ok[y + (1 if a == 2 else 0), x + (0 if a == 2 else sb)] & s.ok[y + 1, x + sb]; m = m & mid
            I.append(u[m].astype(np.int32)); J.append(v[m].astype(np.int32)); D.append(np.full(m.sum(), math.hypot(a, b) * S))
        n = int(s.ok.sum()); s.G = coo_matrix((np.concatenate(D), (np.concatenate(I), np.concatenate(J))), shape=(n, n)).tocsr(); s.near = nd.distance_transform_edt(~s.ok, return_distances=False, return_indices=True)
    def cell(s, x, y, lim=1.2):
        j, i = s.g.ij(x, y)
        if not (0 <= j < s.g.NY and 0 <= i < s.g.NX): return None
        jj, ii = s.near[0][j, i], s.near[1][j, i]; return s.idn[jj, ii] if math.hypot(ii - i, jj - j) * s.g.S < lim else None
    def dist(s, starts, lim=1.2):
        src = sorted({c for c in (s.cell(x, y, lim) for x, y in starts) if c is not None}); out = np.full(s.ok.shape, np.inf)
        if src: out[s.ok] = dijkstra(s.G, directed=False, indices=src, min_only=True)
        return out

SOLIDW = ('wall', 'wall_ext'); NOPAINT = ('ev', 'shaft', 'pipe', 'close')
def free_of(D, G, solids):
    ALL = {**D['칸'], **D['코어']}; f = G.mask(unary_union([pg(r['poly']) for r in ALL.values() if r['kind'] not in ('ev', 'shaft', 'esc', 'solid')]).buffer(.03))
    for w in D['walls']:
        if w['kind'] != 'door': G.paint(f, seg(w).buffer(max(.05, w.get('t', .14) / 2), cap_style=2), False)
    for d in D['walls']:
        if d['kind'] == 'door' and d['typ'] not in NOPAINT and not d.get('안냄'): G.paint(f, seg(d).buffer(.18, cap_style=2), True)
    for g in solids: G.paint(f, g, False)
    return f
def ahead(b, p, v):      # 벽에 붙은 설비 앞쪽에 있는 부분만(벽·기둥 받침 뒤에 있는 것은 빼고 잼)
    p, v = np.array(p), np.array(v); u = np.array((-v[1], v[0])); p = p + v * .02; return b.intersection(Polygon([p - u * 9, p + u * 9, p + u * 9 + v * 9, p - u * 9 + v * 9]))
def solid(o): return not o.get('mark')
ZONE = ('park', 'queue', 'turn', 'ramp', 'acc', 'xwalk')      # 바닥 표시지만 소화기·소화전 앞 1 m와 겹치면 안 되는 것
def axis(w): a, b = w.get('a') or (0, 0), w.get('b') or (9, 9); return 'H' if abs(a[1] - b[1]) < .004 else 'V' if abs(a[0] - b[0]) < .004 else None
def snap(W, lim=.16):      # 같은 벽인데 조금 어긋난 줄(0.015~0.16 m)을 한 묶음으로 모아 가장 긴 벽 줄에 맞춤
    L = [w for w in W if 'a' in w and w['kind'] in ('wall', 'glass_shop') and not w.get('단차') and axis(w) and math.dist(w['a'], w['b']) > .04]; g = list(range(len(L))); n = 0
    def root(i):
        while g[i] != i: i = g[i]
        return i
    for i, a in enumerate(L):
        for j in range(i):
            b = L[j]
            if axis(a) != axis(b): continue
            c, t = (1, 0) if axis(a) == 'H' else (0, 1); l, h = sorted((a['a'][t], a['b'][t])); l2, h2 = sorted((b['a'][t], b['b'][t]))
            if abs(a['a'][c] - b['a'][c]) < lim and max(l, l2) - min(h, h2) < .3: g[root(i)] = root(j)
    C = {}
    for i, w in enumerate(L): C.setdefault(root(i), []).append(w)
    for q in C.values():
        c = 1 if axis(q[0]) == 'H' else 0; m = {}
        for w in q: k = round(w['a'][c], 2); m[k] = m.get(k, 0) + math.dist(w['a'], w['b'])
        z = next(w['a'][c] for w in q if round(w['a'][c], 2) == max(m, key=m.get))
        for w in q:
            off = abs(w['a'][c] - z)
            if off > .004: w['a'][c] = w['b'][c] = z; w['폄'] = round(off, 3); n += off > .012
    return n
def finish(P, rim, lim=.262):      # 바깥벽 안쪽 마감선(바닥판 끝에서 0.25) 안으로 밀어 넣음
    from shapely.ops import nearest_points; k = 0
    for o in P.O:
        if not solid(o) or o.get('wall') or o['kind'] in ('drum', 'escv'): continue
        for _ in range(8):
            g = Polygon(o['poly']); d = g.distance(rim)
            if d >= lim: break
            c = g.centroid; q = nearest_points(rim, c)[0]; v = np.array((c.x - q.x, c.y - q.y)); v = v / (np.linalg.norm(v) or 1); m = v * (lim - d + .004); o['poly'] = [[round(x + m[0], 3), round(y + m[1], 3)] for x, y in o['poly']]; k += 1
        o['box'] = [round(q, 3) for q in Polygon(o['poly']).bounds]
    return k
def curved(P, rm, path, dep=.45, side=1, label='이어진 긴 의자(모서리 둥글게)', col='#DCD3C3'):      # 줄을 따라 휘는 긴 의자. side = 앉아서 보는 쪽(+1 줄 왼쪽)
    l = LineString(path); g = l.buffer(dep / 2, cap_style=2, join_style=1, quad_segs=6); f = l.buffer(side * (dep / 2 + .45), single_sided=True, join_style=1); a, b = np.array(path[0]), np.array(path[1]); u = (b - a) / np.linalg.norm(b - a); return P.put(rm, f'{label} {l.length:.1f}×{dep}', 'cbench', list(g.exterior.coords)[:-1], (-u[1] * side, u[0] * side), col, .45, seat=int(l.length / .6), new=1, 무릎=[[round(x, 3), round(y, 3)] for x, y in f.exterior.coords])
def wcsigns(P, names):      # 화장실 표지 = 방마다 하나, 문 위 바깥
    for n in names:
        g = P.all()[n]['g']; ds = [d for d in P.W if d['kind'] == 'door' and d['typ'] in ('wc', 'auto', 'card', 'fire') and seg(d).distance(g) < .2]
        ds = [d for d in ds if any(g.contains(Point(d['x'] + v[0] * .4, d['y'] + v[1] * .4)) for v in (dn(d), -dn(d)))]
        if not ds: print('  화장실 문 못 찾음', n); continue
        d = max(ds, key=lambda d: d['w']); m = dn(d); m = -m if g.contains(Point(d['x'] + m[0] * .4, d['y'] + m[1] * .4)) else m; u = (m[1], -m[0]); p = np.array((d['x'], d['y'])); u = np.array(u)
        t = '장애인·가족' if '가족' in n else '남' if n.startswith('남자') or '(남' in n else '여'; P.put(P.at(*(p + m * .4)) or n, f'화장실 표지 "{t}" 0.6×0.3(문 위)', 'wcsign', [tuple(p - u * .3 + m * .1), tuple(p + u * .3 + m * .1), tuple(p + u * .3 + m * .16), tuple(p - u * .3 + m * .16)], m, '#46423E', .3, wall=True, mark=True, new=1, door=n, 높이=2.2)

class Plan:
    def __init__(s, F, name): s.F, s.name = F, name; s.R, s.K, s.W, s.O, s.KEEP, s.CHG, s.FIRE, s.MAT = {}, {}, [], [], [], [], {}, {}
    def room(s, n, g, kind, use, zid=None): s.R[n] = dict(g=g, kind=kind, 쓰임=use, zone=zid)
    def core(s, n, g, kind, use, cid=''): s.K[n] = dict(g=g, kind=kind, 쓰임=use, id=cid)
    def all(s): return {**s.R, **s.K}
    def at(s, x, y): return next((n for n, r in s.all().items() if r['g'].contains(Point(x, y))), None)
    def wall(s, a, b, kind='wall', t=.14, label='', **k): s.W.append(dict(kind=kind, a=[round(v, 3) for v in a], b=[round(v, 3) for v in b], t=t, label=label, **k))
    def line(s, pts, kind, t=.2, label=''): s.W.append(dict(kind=kind, pts=[[round(x, 3), round(y, 3)] for x, y in pts], t=t, label=label))
    def door(s, x, y, ang, w, typ, label, sv=None, double=None, exit=False, pocket=None, frm=None, to=None, **k):
        c, q = math.cos(ang) * w / 2, math.sin(ang) * w / 2; n = (-math.sin(ang), math.cos(ang)); f, t = s.at(x + n[0] * .3, y + n[1] * .3), s.at(x - n[0] * .3, y - n[1] * .3)
        d = dict(kind='door', typ=typ, x=round(x, 3), y=round(y, 3), a=[round(x - c, 3), round(y - q, 3)], b=[round(x + c, 3), round(y + q, 3)], w=w, label=label, sv=[round(v, 4) for v in sv] if sv is not None else None, double=(w > 1.15) if double is None else double, exit=exit, frm=frm or f, to=to or t, **k)
        if pocket: d['pocket'] = [[round(v, 3) for v in p] for p in pocket]
        s.W.append(d); return d
    def put(s, rm, label, kind, pts, fv, col, h=.9, **k):
        b = Polygon(pts).bounds; o = dict(room=rm, label=label, kind=kind, poly=[[round(x, 3), round(y, 3)] for x, y in pts], box=[round(v, 3) for v in b], fv=[round(v, 4) for v in fv], h=round(h, 2), col=col); o.update({a: c for a, c in k.items() if c is not None}); s.O.append(o); return o
    def rot(s, rm, label, kind, x, y, w, d, ang, col, h=.9, **k):
        """가운데 (x, y), 폭 w, 깊이 d. ang = 게임 각도(0 = 남쪽을 봄, π/2 = 동쪽을 봄)"""
        f = (math.sin(ang), -math.cos(ang)); u = (-f[1], f[0]); P = [(x + u[0] * i * w / 2 + f[0] * j * d / 2, y + u[1] * i * w / 2 + f[1] * j * d / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; return s.put(rm, label, kind, P, f, col, h, **k)
    def B(s, rm, label, kind, x0, y0, x1, y1, col, face='S', h=.9, mir=False, **k):
        if mir: x0, x1 = 80 - x1, 80 - x0; face = {'E': 'W', 'W': 'E'}.get(face, face)
        P = {'N': [(x1, y0), (x0, y0), (x0, y1), (x1, y1)], 'S': [(x0, y1), (x1, y1), (x1, y0), (x0, y0)], 'E': [(x0, y0), (x0, y1), (x1, y1), (x1, y0)], 'W': [(x1, y1), (x1, y0), (x0, y0), (x0, y1)]}[face]; return s.put(rm, label, kind, P, FV[face], col, h, **k)
    def chair(s, rm, x, y, ang, label='의자 0.44', **k): return s.rot(rm, label, 'chair', x, y, .44, .44, ang, '#8FA58C', .85, seat=1, **k)
    def keep(s, name, b, minw=0, of=None): s.KEEP.append(dict(name=name, box=[round(v, 3) for v in b], minw=minw, of=of))
    def chg(s, x, y, t): s.CHG.append(dict(n=len(s.CHG) + 1, pos=[x, y], t=t))
    # ---- 소방 자동 놓기: 자리는 여기서 고르고, 맞는지는 검사.py가 따로 다시 잼 ----
    def data(s, **k):
        z = lambda r: {**{a: b for a, b in r.items() if a not in ('g',)}, '면적': round(r['g'].area, 1), 'poly': rp(r['g'])}; seat = {}
        for o in s.O: seat[o['room']] = seat.get(o['room'], 0) + o.get('seat', 0)
        kt = {}
        for o in s.O:
            if o.get('mark') or o['kind'] in ('exitsign', 'guide', 'sign', 'wcsign'): continue
            q = kt.setdefault(o['label'].split(' — ')[0].split('"')[0].strip(), dict(이름=o['label'].split(' — ')[0].split('"')[0].strip(), 개수=0, 삼각형=TRI.get(o['kind'], 60))); q['개수'] += 1
        return dict(층=s.F, 제목=s.name, 칸={n: z(r) for n, r in s.R.items()}, 코어={n: z(r) for n, r in s.K.items()}, objs=s.O, walls=s.W, 비움=s.KEEP, 자리={a: b for a, b in seat.items() if b}, 종류표=kt, 가구삼각형_목표=sum(q['개수'] * q['삼각형'] for q in kt.values()), 바뀐곳=s.CHG, 소방=s.FIRE, 재질표=s.MAT, 사람=0, staff={}, **k)
    def cover(s, g, r, wall_only=None, minsep=0, edge=.35, init=()):
        """방 모양 g의 모든 곳이 r 안에 들게 점을 놓음(가장 먼 곳부터)"""
        x0, y0, x1, y1 = g.bounds; st = .2 if g.area < 2600 else .3; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, st), np.arange(y0 + .05, y1, st)); m = contains_xy(g.buffer(-.04), xx.ravel(), yy.ravel()); T = np.c_[xx.ravel()[m], yy.ravel()[m]]
        if not len(T): return [[round(g.representative_point().x, 2), round(g.representative_point().y, 2)]]
        C = np.array(wall_only) if wall_only is not None else None; P = [tuple(q) for q in init]
        if C is None and not init:
            e = min(edge, .2 * min(x1 - x0, y1 - y0)); inn = g.buffer(-e); inn = inn if not inn.is_empty else g; pitch = r * 1.36; nx, ny = max(1, math.ceil((x1 - x0) / pitch)), max(1, math.ceil((y1 - y0) / pitch))
            for i in range(nx):
                for j in range(ny):
                    p = (x0 + (i + .5) * (x1 - x0) / nx, y0 + (j + .5) * (y1 - y0) / ny)
                    if inn.contains(Point(p)): P.append(p)
        far = np.full(len(T), np.inf)
        for p in P: far = np.minimum(far, np.hypot(*(T - p).T))
        while far.max() > r - .05 and len(P) < 900:
            t = T[far.argmax()]
            if C is None:
                p = t
                for q in sorted(T[np.hypot(*(T - t).T) < r * .7], key=lambda q: -np.sum(far[np.hypot(*(T - q).T) < r - .06] > r - .06))[:1]: p = q
            else:
                ok = C if not P or not minsep else C[np.min([np.hypot(*(C - q).T) for q in P], axis=0) > minsep]
                if not len(ok): break
                p = max(ok, key=lambda q: np.sum((far > r - .1) & (np.hypot(*(T - q).T) < r - .1)))
                if not np.sum((far > r - .1) & (np.hypot(*(T - p).T) < r - .1)): break
            P.append(tuple(p)); far = np.minimum(far, np.hypot(*(T - np.array(p)).T))
        return [[round(float(x), 2), round(float(y), 2)] for x, y in P]
    def wallpts(s, n, step=.5, kinds=SOLIDW):
        """방 n 안쪽 벽에 붙는 점: (x, y, 안쪽 방향)"""
        g = s.all()[n]['g']; out = []
        for w in s.W:
            if w['kind'] not in kinds or w.get('설비안됨'): continue
            c = w.get('pts') or [w['a'], w['b']]
            for a, b in zip(c, c[1:]):
                a, b = np.array(a), np.array(b); L = np.linalg.norm(b - a)
                if L < .5: continue
                u = (b - a) / L; m = np.array((-u[1], u[0])); k = max(1, int((L - .4) / step)); off = w.get('t', .14) / 2
                for t in (np.linspace(.25, L - .25, k + 1) if L > .6 else [L / 2]):
                    for sg in (1, -1):
                        p = a + u * t + m * sg * (off + .02); q = p + m * sg * .4
                        if g.contains(Point(q)) and g.buffer(.12).contains(Point(p)): out.append((p[0], p[1], m[0] * sg, m[1] * sg))
        return out
    def fire(s, G, skip=(), notroom=(), must=(), fixed=(), extr=20, hydr=25, wlk=.35, block=()):
        """소화기·소화전: 벽 자리 후보 가운데 앞 1 m·문에서 떨어짐이 맞는 곳만, 걸어서 먼 방부터 채움"""
        ALL = s.all(); obs = [(o, Polygon(o['poly'])) for o in s.O if solid(o) or o['kind'] in ZONE]; doors = [(d, seg(d)) for d in s.W if d['kind'] == 'door']; plate = getattr(s, 'plate', None); sgn = [Polygon(f['poly']) for f in s.O if f['kind'] in ('shopsign', 'sign')]; wl = [(seg(w), w['kind']) for w in s.W if w['kind'] != 'door']; D = s.data(); fr = free_of(D, G, [b for o, b in obs if not o.get('wall') and solid(o)]); W = Walk(G, fr, wlk); cand = []; placed = []; narrow = set()
        OBX, WBX, DBX = [np.array([g.bounds for g in q] or [[9e9] * 4]) for q in ([b for _, b in obs], [g for g, _ in wl], [l for _, l in doors])]; near = lambda A, x0, y0, x1, y1, m: np.nonzero((A[:, 0] <= x1 + m) & (A[:, 2] >= x0 - m) & (A[:, 1] <= y1 + m) & (A[:, 3] >= y0 - m))[0]
        def okp(n, x, y, vx, vy, w, ob=.5, dr=.62, gl=.46):      # 옆 물건 0.5 · 문틀 0.6 · 유리 0.4 (좁은 방만 .31·.32·.13으로 다시 찾고 '좁음'이라 적음)
            u = np.array((-vy, vx)); p = np.array((x, y)); v = np.array((vx, vy)); body = Polygon([p - u * w / 2, p + u * w / 2, p + u * w / 2 + v * .2, p - u * w / 2 + v * .2]); q = Polygon([p - u * w / 2, p + u * w / 2, p + u * w / 2 + v * 1.22, p - u * w / 2 + v * 1.22])
            if q.difference(ALL[n]['g'].buffer(.1)).area > .01: return None
            x0, y0, x1, y1 = q.bounds; side_ = Polygon([p - u * (w / 2 + ob) + v * .02, p + u * (w / 2 + ob) + v * .02, p + u * (w / 2 + ob) + v * .34, p - u * (w / 2 + ob) + v * .34])      # 옆으로 ob 안에 물건 없음
            for t in near(OBX, x0, y0, x1, y1, 1.4):
                o, b = obs[t]
                if o.get('wall') and b.distance(body) > .05: continue
                if o['kind'] == 'part' and b.distance(body) < .05 and b.intersection(q).area < 2e-3: continue      # 붙어 있는 받침·설비 벽
                if b.intersects(side_) and o['h'] > .2 or b.intersection(q).area > 1e-3: return None
                if solid(o) and o['room'] == n and o['h'] > .2 and o['kind'] not in ('escv', 'drum') and b.distance(body) < ob:
                    f = ahead(b, p, v)
                    if not f.is_empty and f.distance(body) < ob: return None      # 깊은 가구 옆면·모서리까지 실제 거리로
                if o['kind'] == 'carpark' and (b.distance(body) < .82 or b.intersection(Polygon([p - u * w / 2, p + u * w / 2, p + u * w / 2 + v * 2.4, p - u * w / 2 + v * 2.4])).area > .01): return None
            for b in sgn:
                if b.distance(body) < .1: return None
            if plate is not None and body.difference(plate).area > 1e-3: return None
            for t in near(WBX, x0, y0, x1, y1, .6):
                g, k = wl[t]
                if g.distance(body) < 1.3 and (g.intersection(q.buffer(-.13)).length > .05 or k in ('glass_shop', 'rail') and g.distance(body) < gl): return None
            for t in near(DBX, x0, y0, x1, y1, 2):
                d, l = doors[t]
                if l.distance(body) > 2: continue
                need = (d['w'] / (2 if d['double'] else 1) + .32) if d.get('sv') and np.dot(d['sv'], (vx, vy)) > -.5 and leaf(d).centroid.within(ALL[n]['g']) else dr if d.get('sv') else .72 if d['typ'] in ('open', 'wc', 'ev', 'auto') else dr
                if l.distance(body) < need or d.get('sv') and leaf(d).distance(body) < .27: return None
                if d.get('pocket') and min(LineString(q).distance(body) for q in d['pocket']) < .12: return None
            return body
        rooms = [n for n in ALL if ALL[n]['kind'] not in ('esc', 'ev', 'stair', 'shaft', 'solid') + tuple(skip)]
        for n in rooms:
            if n in notroom: continue
            for x, y, vx, vy in s.wallpts(n, .2 if ALL[n]['g'].area < 400 else .5):
                for t, w in (('소화전', .9), ('소화기', .3)):
                    b = okp(n, x, y, vx, vy, w)
                    if b is not None: cand.append((n, t, x, y, vx, vy, w))
            if n in must and not any(c[0] == n and c[1] == '소화기' for c in cand):
                for x, y, vx, vy in s.wallpts(n, .1):
                    if okp(n, x, y, vx, vy, .3, .31, .32, .13) is not None: cand.append((n, '소화기', x, y, vx, vy, .3)); narrow.add(n)
        s.cand = cand
        def add(c):
            n, t, x, y, vx, vy, w = c; body = Polygon([(x - -vy * w / 2, y - vx * w / 2), (x + -vy * w / 2, y + vx * w / 2)] + [(x + -vy * w / 2 + vx * .2, y + vx * w / 2 + vy * .2), (x - -vy * w / 2 + vx * .2, y - vx * w / 2 + vy * .2)])
            s.put(n, '옥내소화전함 + 소화기 + 비상벨(벽 매립)' if t == '소화전' else 'ABC 소화기(벽)', 'fire' if t == '소화전' else 'ext', list(body.exterior.coords)[:4], (vx, vy), '#C8102E', 1.1, wall=True, fire=t, 좁음=True if n in narrow and t == '소화기' else None); placed.append(c)
        for c in fixed:
            if okp(*c[:1], *c[2:7]) is not None: add(c)
            else: print('  정한 자리 안 맞아 자동으로:', c[:4])
        front = lambda c: (c[2] + c[4] * .6, c[3] + c[5] * .6); msk = {n: G.mask(ALL[n]['g'].buffer(-.05)) & W.ok for n in rooms}
        for typ, lim in (('소화전', hydr), ('소화기', extr)):
            dd = W.dist([front(c) for c in placed if typ == '소화기' or c[1] == typ])
            if typ == '소화기':
                for n in must:
                    if not any(c[0] == n for c in placed):
                        cs = [c for c in cand if c[0] == n and c[1] == typ]
                        if cs:
                            ds = [d for d, _ in doors if n in (d['frm'], d['to'])]; c = min(cs, key=lambda c: min([math.hypot(c[2] - d['x'], c[3] - d['y']) for d in ds] or [0])); add(c); dd = np.minimum(dd, W.dist([front(c)]))
                        else: print('  소화기 자리 없음:', n)
            for _ in range(160):
                worst = max(((dd[m][np.isfinite(dd[m])].max() if (m & np.isfinite(dd)).any() else (99 if m.any() else 0), n) for n, m in msk.items()), default=(0, ''))
                if worst[0] <= lim - .6: break
                m = msk[worst[1]]; t = np.where(m & np.isfinite(dd), dd, -1); tj, ti = np.unravel_index(t.argmax(), t.shape) if (m & np.isfinite(dd)).any() else np.argwhere(m)[0]; tx, ty = G.xy(tj, ti); back = W.dist([(tx, ty)]); best = None
                for c in cand:
                    if c[1] != typ or any(math.hypot(c[2] - q[2], c[3] - q[3]) < 3 for q in placed): continue
                    x, y = front(c); j, i = G.ij(x, y); v = back[W.near[0][j, i], W.near[1][j, i]]
                    if v < lim - 1.5:
                        k = -v - (0 if ALL[c[0]]['kind'] in ('corridor', 'hall', 'lobby') else 5)
                        if best is None or k > best[0]: best = (k, c)
                if best is None: print('  못 채움:', typ, worst, [round(float(v), 1) for v in (tx, ty)]); msk.pop(worst[1]); continue
                add(best[1]); dd = np.minimum(dd, W.dist([front(best[1])]))
        return W
    def alarms(s, skip=(), glass=()):
        S, T, E, V = [], [], [], []; gls = unary_union([seg(w) for w in s.W if w['kind'] == 'glass_shop'] or [Point(-999, 0)])
        def off(p):      # 천장에 매단 것은 유리에서 0.45 넘게
            q = Point(p)
            for _ in range(6):
                if gls.distance(q) > .45: break
                from shapely.ops import nearest_points as np_; a = np_(gls, q)[0]; d = max(q.distance(a), 1e-3); q = Point(a.x + (q.x - a.x) / d * .5, a.y + (q.y - a.y) / d * .5)
            return [round(q.x, 2), round(q.y, 2)]
        def clear(p, g, hi):      # 천장에 매단 것도 높은 가구 위가 아니라 걷는 길 위
            if hi.distance(Point(p)) > .32 and g.buffer(-.02).contains(Point(p)): return p
            c = [(x, y) for r_ in np.arange(.2, 5, .2) for a in np.arange(0, 6.28, .3) for x, y in [(p[0] + r_ * math.cos(a), p[1] + r_ * math.sin(a))] if g.buffer(-.15).contains(Point(x, y)) and hi.distance(Point(x, y)) > .34 and gls.distance(Point(x, y)) > .45]; return [round(float(v), 2) for v in c[0]] if c else p
        for n, r in s.all().items():
            if r['kind'] in ('esc', 'ev', 'stair', 'shaft', 'solid') + tuple(skip): continue
            g = r['g']; S += [dict(room=n, p=p) for p in s.cover(g, 2.3)]; T += [dict(room=n, p=p) for p in s.cover(g, 6.)]; E += [dict(room=n, p=p) for p in s.cover(g, 5.5)]
            hi = unary_union([Polygon(o['poly']) for o in s.O if o['room'] == n and solid(o) and o['h'] >= 1.8] or [Point(-999, 0)])      # 높은 가구 뒤에 가리지 않게 0.32 넘게
            C = [(x, y) for x, y, vx, vy in s.wallpts(n, .3) if hi.distance(Point(x, y)) > .32 and g.buffer(.08).contains(Point(x, y)) and gls.distance(Point(x, y)) > .42 and not any(d['kind'] == 'door' and seg(d).distance(Point(x, y)) < .45 for d in s.W) and not any(o['kind'] in ('stage', 'car') and Polygon(o['poly']).contains(Point(x, y)) for o in s.O)]
            if not C: V += [dict(room=n, p=clear(p, g, hi), 높이=2.4, 매단=True) for p in s.cover(g, 13., None, 3.1)]; continue      # 벽 자리가 없는 방
            q = s.cover(g, 13., C, 3.1); q2 = s.cover(g, 14., None, 3.1, init=q)[len(q):]; V += [dict(room=n, p=p, 높이=2.2) for p in q] + [dict(room=n, p=clear(off(p), g, hi), 높이=2.4, 매단=True) for p in q2]
        s.FIRE.update(S=S, D=T, 비상조명=E, 시각경보기=V, 기준='스프링클러 2.3 m(내화) · 연기 감지기 6 m · 시각경보기 15 m(여기선 14 m) — 도면 틀 값, 법 맞음은 소방 전문가 확인')
    def signs(s, step=9, avoid=()):      # avoid = 고를 것 문 자리(켜도 안 부딪히게)
        for d in [d for d in s.W if d['kind'] == 'door' and d.get('exit')]:
            u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); m = np.array((-u[1], u[0])); p = np.array((d['x'], d['y'])); s.put(next((q for q in (d['frm'], d['to']) if q in s.all()), None), '피난구 유도등(문 위)', 'exitsign', [tuple(p - u * .2 - m * .04), tuple(p + u * .2 - m * .04), tuple(p + u * .2 + m * .04), tuple(p - u * .2 + m * .04)], m, '#1E9E55', .2, wall=True, mark=True)
        for n, r in s.all().items():
            if r['kind'] not in ('corridor', 'lobby', 'hall_c', 'market', 'plaza', 'ring', 'park'): continue
            C = [(x, y, a, b) for x, y, a, b in s.wallpts(n, 1.) if not any(q.distance(Point(x, y)) < .85 for q in avoid) and not any(d['kind'] == 'door' and seg(d).distance(Point(x, y)) < .5 for d in s.W) and not any(o.get('wall') and Polygon(o['poly']).distance(Point(x, y)) < .3 for o in s.O)]; got = []
            for x, y, a, b in C:
                if all(math.hypot(x - p, y - q) > step for p, q in got): got.append((x, y)); s.put(n, '통로 유도등(가까운 비상구 쪽 화살표)', 'guide', [(x + b * .15, y - a * .15), (x - b * .15, y + a * .15), (x - b * .15 + a * .06, y + a * .15 + b * .06), (x + b * .15 + a * .06, y - a * .15 + b * .06)], (a, b), '#1E9E55', .8, wall=True, mark=True)
            if not got:
                for x, y in s.cover(r['g'], 8.): s.put(n, '천장 매단 통로 유도등(양면)', 'guide', [(x - .2, y - .04), (x + .2, y - .04), (x + .2, y + .04), (x - .2, y + .04)], (0, 1), '#1E9E55', .2, wall=True, mark=True)
TRI = dict(car=30000, seatc=120, island=300, wallc=200, count=260, chair=90, stool=60, bench3=60, table=70, sink=80, stall=60, urinal=80, toilet=160, rack=72, fire=60, ext=40, plant=150)
