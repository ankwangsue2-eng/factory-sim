# 6·7층이 같이 쓰는 도면 부품(한 벌) — 바탕 읽기, 돌아간 네모, 자리 맞추기(settle), 걷는 거리(격자), 소방 자동 자리
# 좌표 = 평면(m) x, y(위 = 북). 게임 X = 260 + x, Z = 18 - y. 가구 앞쪽 = (sin a, -cos a) — a26 retail/fashion19.js·cinema/section12.js 와 같음
import json, math, heapq
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon, box, Point, LineString
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import contains_xy
import shapely.ops
REPO = '/home/claude/factory-sim/'
OUTW = 0.252         # 바깥벽 안쪽 마감면(바닥판 끝에서) — a26 packs/commons.js: 0.13 안쪽에 두께 0.24 벽. 2·3층 도면과 같은 값
WALL = 0.055          # 벽 두께 0.11의 반 (a26 edges)
def poly(p): return Polygon(p[0], p[1:]).buffer(0) if isinstance(p[0][0], (list, tuple)) else Polygon(p).buffer(0)
def big(g): return g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area)
def rect(x, y, a, W, D): return translate(rotate(box(-W / 2, -D / 2, W / 2, D / 2), a, origin=(0, 0), use_radians=True), x, y)
def fr(a): return math.sin(a), -math.cos(a)
def rt(a): return math.cos(a), math.sin(a)
def loc(o, u, v):      # 가구 안 좌표 → 평면 (u = 옆, v = 앞)
    (rx, ry), (fx, fy) = rt(o['a']), fr(o['a']); return o['x'] + u * rx + v * fx, o['y'] + u * ry + v * fy
def rnd(g):
    gs = [g] if g.geom_type == 'Polygon' else list(g.geoms)
    return [[[[round(x, 3), round(y, 3)] for x, y in r.coords] for r in [q.exterior, *q.interiors]] for q in gs if q.area > .005]
def back(p): return unary_union([Polygon(q[0], q[1:]) for q in p]).buffer(0)
class Floor:
    def __init__(s, F):
        s.F = F; s.A = A = json.load(open(REPO + f'lab/gpt/a26/src/layout20/floor-{F}.json'))
        if F == '7F':      # 아치 쪽 유리벽(x 32.5·47.5): json edges에는 없고 게임이 실행 때 그림(section12.js pane 'retail glazing resumes north of the 7F arch door jamb')
            for x in (32.5, 47.5): A['edges'].append([260 + x, 18 - 71.655, math.pi / 2, 12.19, -.12, 'arch', '게임'])
        snap24(A)
        P = json.load(open(REPO + f'lab/gpt/duet3/2F14F/{F}/plan_{F}.json'))['plan']
        s.zone, s.zk, s.zn = {}, {}, {}
        for z, i in zip(A['zones'], A['zoneIDs']):
            g = unary_union([poly(z[2])]); s.zone[i] = s.zone[i].union(g) if i in s.zone else g; s.zk[i] = z[0]; s.zn[i] = z[1]
        s.core = {}
        for k, i, n, p in A['cores']:
            side = {'A': '서', 'B': '동', 'SW': '서', 'SE': '동', 'S': '서'}.get(i, '서' if 'W' in i else '동')
            key = {'stair': f'계단 {i}', 'vest': f'{n} {i}', 'hall': n, 'shaft': f'설비·배관 샤프트({side})', 'esc': f'에스컬레이터({side})'}.get(k) or (f'{n}({side})' if k == 'wc' else f'{n} {i}')
            s.core[key] = dict(g=poly(p), kind=k, id=i, side=side)
        cor = unary_union([poly(q) for q in P['corridor']]); solid = unary_union([poly(p) for p in A['solids']])
        used = unary_union([g for i, g in s.zone.items()] + [c['g'] for c in s.core.values()] + [solid])
        s.corr = unary_union([g for g in getattr(cor.difference(used.buffer(.004)).buffer(.004), 'geoms', [cor.difference(used.buffer(.004)).buffer(.004)]) if g.area > .5]); s.solid = solid
        s.plate = unary_union([used, cor]).buffer(.01).buffer(-.01)
        s.inner = Polygon(big(s.plate).exterior).buffer(-OUTW); s.rim = LineString(big(s.plate).exterior.coords)
        s.doors = []
        for X, Zg, a, w, t, own in A['doors']: s.doors.append(dict(x=round(X - 260, 3), y=round(18 - Zg, 3), a=-a if False else a, w=w, typ=t, own=own))
        s.now = []
        for r in A['retail20']:
            for f in r['fixtures']: s.now.append(dict(src='retail20', shop=r['id'], id=f[0], kind=f[1], x=f[2], y=f[3], a=f[4], w=f[5], d=f[6], h=f[7], n=f[9], sku=f[8]))
        for n, q in enumerate(A['support20']): s.now.append(dict(src='support20', shop='뒷공간', id=f'S{n}', kind=q[0], x=q[1], y=q[2], a=q[3], w=q[4], d=q[5], h=.9, n=0, sku=''))
        for n, q in enumerate(A.get('niches20') or []): s.now.append(dict(src='niches20', shop='창가', id=f'N{n}', kind='화분' if q[0] == 4 else '창가벤치', x=q[1], y=q[2], a=q[3], w=q[4], d=q[5], h=q[6], n=0, sku=''))
        for o in s.now: o['room'] = s.at(o['x'], o['y'])
        s.col = [(X - 260, 18 - Zg) for X, Zg in {'6F': [[273.9, -28.3], [273.9, -10.3], [291.9, -46.3], [300.9, 16.7], [309.9, -46.3], [327.9, -28.3]], '7F': [[273.9, -28.3], [273.9, -10.3], [291.9, -46.3], [300.9, 16.7], [309.9, -55.3], [309.9, -46.3], [327.9, -28.3]]}[F]]
        s.col = [c for c in s.col if s.corr.contains(Point(c)) and s.coldoor(*c)]
    def coldoor(s, x, y):      # section12.js clearDoor(.7) — 문 앞이면 기둥을 안 세움
        for d in s.doors:
            dx, dy, a = x - d['x'], y - d['y'], d['a']
            if abs(dx * math.cos(a) + dy * math.sin(a)) < d['w'] * .5 + .7 and abs(dx * math.sin(a) - dy * math.cos(a)) < .7 + 1.25: return False
        return True
    def at(s, x, y):
        p = Point(x, y)
        for i, g in s.zone.items():
            if s.zk[i] != 'wall' and g.contains(p): return i
        for i, c in s.core.items():
            if c['g'].contains(p): return i
        return '복도' if s.corr.contains(p) else '?'
def snap24(A):      # 같은 벽인데 y가 23.93~24.00으로 톱니처럼 어긋난 줄(두 층 모두 북쪽 y=24 벽)을 한 줄로 폄. 가장 많이 옮긴 거리 0.07 m
    f = lambda y: 24.0 if 23.90 < y < 24.06 else y
    for z in A['zones']:
        z[2] = [[[x, f(y)] for x, y in q] for q in z[2]] if isinstance(z[2][0][0], (list, tuple)) else [[x, f(y)] for x, y in z[2]]
    g_ = lambda u, v, k: next(((X, Y) for X, Y in ((15.2, 75.2), (64.8, 75.2)) if k == 'wc' and abs(u - X) < .13 and abs(v - Y) < .13), (u, v))      # 화장실 곡선 벽 끝을 EV 모서리에 맞춤
    keep, seg = [], {}
    for e in A['edges']:
        x, y, a, L = e[0] - 260, 18 - e[1], e[2], e[3]; p = [(x + k * math.cos(a) * L / 2, y + k * math.sin(a) * L / 2) for k in (-1, 1)]; q = [g_(u, f(v), e[5]) for u, v in p]
        if p == q: keep.append(e); continue
        if all(v == 24.0 for u, v in q): seg.setdefault((e[4] < 0, e[4], e[5] if e[4] < 0 else 'wall'), []).append(sorted(u for u, v in q)); continue
        dx, dy = q[1][0] - q[0][0], q[1][1] - q[0][1]; l = math.hypot(dx, dy)
        if l > .06: keep.append([260 + (q[0][0] + q[1][0]) / 2, 18 - (q[0][1] + q[1][1]) / 2, math.atan2(dy, dx), l, *e[4:]])
    for k, v in seg.items():
        v.sort(); m = [v[0][:]]
        for a, b in v[1:]:
            if a <= m[-1][1] + .08: m[-1][1] = max(m[-1][1], b)
            else: m.append([a, b])
        for a, b in m:
            if b - a > .02: keep.append([260 + (a + b) / 2, 18 - 24.0, 0.0, b - a, k[1], k[2], '폄'])
    A['edges'] = keep
def P(o): return rect(o['x'], o['y'], o['a'], o['w'], o['d'])
def dseg(d, t=0.0): 
    c, n = rt(d['a']); h = d['w'] / 2 + t; return LineString([(d['x'] - c * h, d['y'] - n * h), (d['x'] + c * h, d['y'] + n * h)])

# ==================== 도면 만들기 ====================
COL = {'wood': '#C9B496', 'seat': '#8FA58C', 'steel': '#BFC6CA', 'rack': '#AEB6BA', 'toy': '#E3B98F', 'cloth': '#C8A6AE', 'shoe': '#B9A6C6', 'counter': '#B58D62', 'bench': '#D3B98A', 'plant': '#7E9270', 'kid': '#F0C66B', 'white': '#F1EEE7', 'dark': '#7A6A58', 'fire': '#C8102E'}
def leafgap(d, kind='ext'): return max({'card': d['w'] + .3, 'fire': d['w'] / 2 + .3}.get(d['typ'], .3), .81 if kind == 'fire' else .41)      # RULES 6장: 문 열린 폭 + 0.3 m
HOTW = ('오븐', '찜기', '면 삶는', '육수 솥', '솥 가열대', '구이', '파스타', '뜨거운'); COLD, HOT = {'cold'}, {'oven'}
def ktype(o):
    l = o['label']
    return 'dish' if o['kind'] == 'dish' else 'cold' if o['kind'] == 'cold' or any(w in l for w in ('냉장', '제빙')) else 'hot' if o['kind'] == 'oven' or any(w in l for w in HOTW) else None
WF = ('rack', 'cold', 'sink', 'oven', 'prep', 'gear', 'dish', 'work', 'hand')
class Plan(Floor):
    def __init__(s, F):
        super().__init__(F); s.objs, s.claims, s.keepz, s.log, s._zb, s._pu, s._wc = [], [], [], [], {}, {}, {}
        s.rooms = {i: g for i, g in s.zone.items() if s.zk[i] != 'wall'}
        s.rooms['복도'] = s.corr
        for n, c in s.core.items(): s.rooms[n] = c['g']
        s.zk['복도'] = 'corridor'
        for n, c in s.core.items(): s.zk[n] = c['kind']
        s.glass = [LineString([(e[0] - 260 - math.cos(e[2]) * e[3] / 2, 18 - e[1] - math.sin(e[2]) * e[3] / 2), (e[0] - 260 + math.cos(e[2]) * e[3] / 2, 18 - e[1] + math.sin(e[2]) * e[3] / 2)]) for e in s.A['edges'] if e[4] < 0]
        s.gl = unary_union(s.glass)
        s.hard = unary_union([LineString([(e[0] - 260 - math.cos(e[2]) * e[3] / 2, 18 - e[1] - math.sin(e[2]) * e[3] / 2), (e[0] - 260 + math.cos(e[2]) * e[3] / 2, 18 - e[1] + math.sin(e[2]) * e[3] / 2)]) for e in s.A['edges'] if e[4] > 0])
        s.use = {}
    def usable(s, r):
        if not hasattr(s, '_u'): s._u = {}
        if r not in s._u: u_ = s.rooms[r].buffer(-WALL, join_style=2); s._u[r] = u_.intersection(s.inner) if r in s.zone else u_
        return s._u[r]
    def slides(s):
        for d in s.doors:
            if d['typ'] == 'wc' and d['w'] == 1.04:      # 문을 0.2 옆으로 → 벽 속 포켓 1.1 확보
                m = 1 if d['x'] < 40 else -1; d['x'] = round(d['x'] + .2 * m, 3); d['slide'] = '자동 미닫이(벽 속 포켓)'; d['pocket'] = [round(d['x'] - m * .52, 3), d['y'], round(d['x'] - m * (.52 + 1.09), 3), d['y']]
            if d['typ'] == 'open' and d['own'] == s.F + '-36':
                d['slide'] = '3연동 자동 미닫이(반투명)'; n = d['w'] / 3 + .05; c = rt(d['a']); g = s.rooms[d['own']]
                k = max((1, -1), key=lambda k: g.boundary.intersection(LineString([(d['x'] + k * c[0] * d['w'] / 2, d['y'] + k * c[1] * d['w'] / 2), (d['x'] + k * c[0] * (d['w'] / 2 + n), d['y'] + k * c[1] * (d['w'] / 2 + n))]).buffer(.12)).length)
                d['pocket'] = [round(v, 3) for v in (d['x'] + k * c[0] * d['w'] / 2, d['y'] + k * c[1] * d['w'] / 2, d['x'] + k * c[0] * (d['w'] / 2 + n), d['y'] + k * c[1] * (d['w'] / 2 + n))]
    def keep_doors(s):
        s.slides()
        s.keepz = []
        for d in s.doors:
            dep = {'open': 1.2, 'card': .95, 'fire': 1.4, 'wc': 1.4, 'ev': 2.2, 'shaft': .8, 'slide': 1.2, 'auto': 1.4}[d['typ']]
            s.keepz.append((rect(d['x'], d['y'], d['a'], d['w'], 2 * dep), 'door:' + str(d['own']) + d['typ']))
    def issolid(s, o): return not (o.get('wall') or o.get('mark') or o.get('ceil'))
    def hit(s, g, skip=(), claims=True, keep=True):
        x0, y0, x1, y1 = g.bounds
        for q in s.objs:
            b = q.get('_b')
            if b is None or q.get('_bg') is not q['_g']: b = q['_b'] = q['_g'].bounds; q['_bg'] = q['_g']
            if b[0] > x1 or b[2] < x0 or b[1] > y1 or b[3] < y0: continue
            if s.issolid(q) and q['gid'] not in skip and q['_g'].intersects(g) and q['_g'].intersection(g).area > 2e-4: return q['label'] + q['id']
        for x, y in s.col:
            if x0 - .4 < x < x1 + .4 and y0 - .4 < y < y1 + .4 and Point(x, y).distance(g) < .33 + .02: return '기둥'
        for on, L in ((keep, s.keepz), (claims, s.claims)):
            if not on: continue
            for z, n in L:
                b = s._zb.get(id(z))
                if b is None or b[4] is not z: b = s._zb[id(z)] = (*z.bounds, z)
                if b[0] > x1 or b[2] < x0 or b[1] > y1 or b[3] < y0: continue
                if L is s.keepz:
                    if z.intersection(g).area > 1e-3: return n
                elif n not in skip and z.intersection(g).area > 2e-3: return '앞자리 ' + n
        return None
    def clip(s, g, r): return g.intersection(s.rooms[r]) if r in s.zone else g      # 벽 너머 다른 방까지는 안 막음
    def strip(s, o, dep, side=1, inset=.03): return rect(*loc(o, 0, side * (o['d'] / 2 + dep / 2)), o['a'], o['w'] - 2 * inset, dep)
    def ok(s, o, front=0, backc=0, tol=2e-4, claims=True, keep=True):
        g = P(o); r = o['room']; U_ = s.usable(r)
        if r not in s._pu: s._pu[r] = prep(U_)
        if not s._pu[r].contains(g) and g.difference(U_).area > tol: return '방 밖'
        h = s.hit(g, claims=claims, keep=keep)
        if h: return h
        if o['kind'] in WF:
            for q in s.objs:
                if q['room'] == r and q['kind'] in WF and q.get('src') != 'wc13' and abs(math.cos(o['a'] - q['a'])) < .5 and q['_g'].distance(g) < .305: return 'ㄱ자 모서리 0.3'
        if o['kind'] in COLD | HOT | {'dish', 'gear'} and s.zk.get(r) == 'kitchen':      # 불 ↔ 냉장, 씻기 ↔ 냉장 0.8 m
            for q in s.objs:
                if q['room'] == r and {ktype(o), ktype(q)} in ({'hot', 'cold'}, {'dish', 'cold'}) and q['_g'].distance(g) < .81: return '불·씻기와 냉장 0.8'
        if s.zk.get(r) == 'shop' and s.issolid(o):      # 피팅룸 옆 0.2
            for q in s.objs:
                if q['room'] == r and s.issolid(q) and (q['kind'] == 'fit') != (o['kind'] == 'fit') and q['_g'].distance(g) < (.41 if 'ext' in (o['kind'], q['kind']) or 'fire' in (o['kind'], q['kind']) else .21): return '피팅룸 옆 0.2'
        if o['kind'] in ('ext', 'fire'):
            for d in s.doors:
                if dseg(d).distance(g) < leafgap(d, o['kind']): return '문짝 폭 + 0.3'
            for q in s.objs:
                if s.issolid(q) and q['_g'].distance(g) < .3 and q['kind'] not in ('ext', 'fire'): return '물건 옆 0.3'
        for dep, sd in ((front, 1), (backc, -1)):
            if dep:
                q = s.strip(o, dep, sd)
                if q.difference(s.usable(r)).area > .01: return '앞이 벽'
                h = s.hit(q, claims=False, keep=False)
                if h: return '앞: ' + h
        return None
    def put(s, o, front=0, backc=0, parts=None):
        o.setdefault('id', ''); o['gid'] = o.get('gid') or f"g{len(s.objs)}"
        for dep, sd in ((front, 1), (backc, -1)):
            if dep: s.claims.append((s.clip(s.strip(o, dep, sd), o['room']), o['gid']))
        o['front'] = front; o['backc'] = backc
        if parts:
            for p in parts:
                x, y = loc(o, p['u'], p['v']); q = dict(room=o['room'], x=x, y=y, a=o['a'] + p.get('ra', 0), w=p['w'], d=p['d'], h=p['h'], kind=p['kind'], label=p['label'], id=o['id'], gid=o['gid'], col=p['col'], seat=p.get('seat', 0), new=o.get('new'), pull=p.get('pull', 0), unit=o['kind'], src=o.get('src'), moved=o.get('moved', 0), mark=p.get('mark', False), wheel=p.get('wheel', 0)); q['_g'] = P(q); s.objs.append(q)
        else: o['_g'] = P(o); s.objs.append(o)
        return o
    def mk(s, room, kind, label, w, d, h, x, y, a, col='wood', **k): return dict(room=room, kind=kind, label=label, w=w, d=d, h=h, x=x, y=y, a=a, col=COL.get(col, col), **k)
    def settle(s, o, front=0, backc=0, R=.6, step=.03, parts=None, must=True, keep=True, claims=True, cf=None):
        x0, y0 = o['x'], o['y']; n = int(R / step) + 1; c, si = rt(o['a']); why = {}
        off = sorted(((i * i + j * j, i, j) for i in range(-n, n + 1) for j in range(-n, n + 1)))
        for _, i, j in off:
            if _ > n * n: break
            o['x'], o['y'] = x0 + (i * c + j * -si) * step, y0 + (i * si + j * c) * step
            e = s.ok(o, front, backc, claims=claims, keep=keep)
            if not e:
                o['moved'] = round(math.hypot(o['x'] - x0, o['y'] - y0), 3); return s.put(o, front if cf is None else cf, backc if cf is None else (cf if backc else 0), parts)
            why[e] = why.get(e, 0) + 1
        o['x'], o['y'] = x0, y0
        if must: s.log.append(f"못 놓음 {o['room']} {o.get('id')} {o['label']} {sorted(why.items(), key=lambda t: -t[1])[:2]}")
        return None
    def wall(s, o, front=.8, R=3, parts=None, must=True, solidwall=False, gap=.004, claims=True, keep=True, step=.08, noclaim=False, cf=None):
        """벽에 등을 붙여 (x, y)에서 가장 가까운 자리에 놓음"""
        T = Point(o['x'], o['y']); U = s.usable(o['room']); w_ = round(o['w'], 3); key = (o['room'], w_, step)
        if key not in s._wc:      # 벽 자리 목록은 방·폭마다 한 번만 셈
            C_ = []
            for pg_ in getattr(U, 'geoms', [U]):
                for ring in [pg_.exterior, *pg_.interiors]:
                    L = ring.length; n = int(L / step)
                    if n < 1: continue
                    t_ = np.arange(n) * L / n; h = w_ / 2; import shapely as sh_; f_ = lambda q: sh_.get_coordinates(sh_.line_interpolate_point(LineString(ring.coords), np.mod(q, L)))
                    p, p0, p1 = f_(t_), f_(t_ - h), f_(t_ + h); d_ = p1 - p0; l = np.hypot(d_[:, 0], d_[:, 1]); m_ = l >= w_ * .985; p, p0, p1, d_, l = p[m_], p0[m_], p1[m_], d_[m_], l[m_]; nx, ny = -d_[:, 1] / l, d_[:, 0] / l; mx, my = (p0[:, 0] + p1[:, 0]) / 2, (p0[:, 1] + p1[:, 1]) / 2
                    sg = np.where(contains_xy(U, mx + nx * .1, my + ny * .1), 1, -1); C_.append(np.c_[p, mx, my, nx * sg, ny * sg])
            s._wc[key] = np.concatenate(C_) if C_ else np.zeros((0, 6))
        A_ = s._wc[key]; D_ = np.hypot(A_[:, 0] - T.x, A_[:, 1] - T.y); I_ = np.where(D_ <= R)[0]; I_ = I_[np.argsort(D_[I_], kind='stable')]; cand = [(float(D_[i]), *map(float, A_[i, 2:])) for i in I_]
        why = {}
        for _, mx, my, nx, ny in cand:
            if solidwall and s.gl.distance(Point(mx, my)) < o['w'] / 2 + .05: why['유리벽'] = why.get('유리벽', 0) + 1; continue
            if solidwall and s.openside(mx, my, nx, ny): continue
            o['a'] = math.atan2(nx, -ny)
            for gp in ((gap,) if solidwall else (gap, .02, .04, .06, .09, .12)):
                o['x'], o['y'] = mx + nx * (o['d'] / 2 + gp), my + ny * (o['d'] / 2 + gp)
                e = s.ok(o, front, claims=claims, keep=keep)
                if e != '방 밖': break
            if not e: return s.put(o, 0 if noclaim else front if cf is None else cf, 0, parts)
            why[e] = why.get(e, 0) + 1
        o['x'], o['y'] = T.x, T.y
        if must: s.log.append(f"벽에 못 놓음 {o['room']} {o['label']} {len(cand)} {sorted(why.items(), key=lambda t: -t[1])[:3]}")
        return None
    def openside(s, mx, my, nx, ny):      # 벽 뒤가 뚫린 곳(에스컬·중정·트인 홀·난간)인지
        if s.hard.distance(Point(mx - nx * WALL, my - ny * WALL)) < .04: return False
        if s.rim.distance(Point(mx, my)) < OUTW + .06: return s.F == '7F'      # 7층 바깥 = 통유리
        p = Point(mx - nx * .25, my - ny * .25)
        if not s.plate.contains(p): return s.F == '7F' or p.distance(s.corr) < .3
        i = s.at(p.x, p.y)
        return i in ('복도', '?') and s.zk.get(i) == 'corridor' or s.zk.get(i) in ('esc', 'hall', 'outdoor')
    # ---- 걷는 격자 ----
    def grid(s, S=.1, chairs=True, extra=()):
        X0, Y0, X1, Y1 = 3.5, -12.5, 76.5, 78.5; NX, NY = int(round((X1 - X0) / S)), int(round((Y1 - Y0) / S))
        gx, gy = np.meshgrid(X0 + (np.arange(NX) + .5) * S, Y0 + (np.arange(NY) + .5) * S)
        s.G = dict(S=S, X0=X0, Y0=Y0, NX=NX, NY=NY, gx=gx, gy=gy)
        free = np.zeros((NY, NX), bool)
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'stair', 'shaft'): continue
            m = s.inside(s.usable(n)); free |= m
        # 트인 이음(복도 ↔ EV 홀) — 사이에 벽 선이 없는 곳
        W = unary_union([LineString([(e[0] - 260 - math.cos(e[2]) * e[3] / 2, 18 - e[1] - math.sin(e[2]) * e[3] / 2), (e[0] - 260 + math.cos(e[2]) * e[3] / 2, 18 - e[1] + math.sin(e[2]) * e[3] / 2)]) for e in s.A['edges']])
        allr = unary_union([g for n, g in s.rooms.items() if s.zk[n] not in ('esc', 'ev', 'stair', 'shaft')]).buffer(.01)
        free |= s.inside(allr.difference(W.buffer(WALL + .001)))
        free &= s.inside(s.inner) | s.inside(unary_union([g for n, g in s.rooms.items() if n in s.core]))
        for d in s.doors:
            if d['typ'] not in ('ev', 'shaft'): free |= s.inside(rect(d['x'], d['y'], d['a'], d['w'], .3))
        for o in s.objs:
            if s.issolid(o) and not o.get('passable') and (chairs or o['kind'] != 'chair'): free &= ~s.inside(o['_g'])
        for x, y in s.col: free &= ~s.inside(Point(x, y).buffer(.33))
        for g in extra: free &= ~s.inside(g)
        s.free = free; return free
    def inside(s, g):
        G = s.G; m = np.zeros((G['NY'], G['NX']), bool)
        if g.is_empty: return m
        x0, y0, x1, y1 = g.bounds; i0, i1 = max(0, int((x0 - G['X0']) / G['S']) - 1), int((x1 - G['X0']) / G['S']) + 2; j0, j1 = max(0, int((y0 - G['Y0']) / G['S']) - 1), int((y1 - G['Y0']) / G['S']) + 2
        a, b = G['gx'][j0:j1, i0:i1], G['gy'][j0:j1, i0:i1]; m[j0:j1, i0:i1] = contains_xy(g, a.ravel(), b.ravel()).reshape(a.shape); return m
    def graph(s, r):
        from scipy.sparse import csr_matrix
        G = s.G; S = G['S']; ok = nd.distance_transform_edt(s.free) * S >= r - .02
        idx = -np.ones(ok.shape, int); idx[ok] = np.arange(ok.sum()); I, J, V = [], [], []
        for a, b in ((0, 1), (1, 0), (1, 1), (1, -1)):
            A_ = idx[:ok.shape[0] - a, max(0, -b):ok.shape[1] - max(0, b)]; B_ = idx[a:, max(0, b):ok.shape[1] + min(0, b)]; m = (A_ >= 0) & (B_ >= 0)
            I.append(A_[m]); J.append(B_[m]); V.append(np.full(m.sum(), math.hypot(a, b) * S))
        I, J, V = map(np.concatenate, (I, J, V)); n = ok.sum()
        near = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True)
        return dict(ok=ok, idx=idx, M=csr_matrix((V, (I, J)), shape=(n, n)), near=near)
    def dist(s, gr, pts, lim=1.0):
        from scipy.sparse.csgraph import dijkstra
        G = s.G; src = []
        for x, y in pts:
            j, i = int((y - G['Y0']) / G['S']), int((x - G['X0']) / G['S']); jj, ii = gr['near'][0][j, i], gr['near'][1][j, i]
            if math.hypot(jj - j, ii - i) * G['S'] <= lim: src.append(gr['idx'][jj, ii])
        out = np.full(gr['ok'].shape, np.inf)
        if src: out[gr['ok']] = dijkstra(gr['M'], directed=False, indices=sorted(set(src)), min_only=True)
        return out
    def stairs(s):
        r = {}
        for d in s.doors:
            if d['typ'] != 'fire': continue
            for n, c in s.core.items():
                if c['kind'] == 'stair' and c['g'].distance(Point(d['x'], d['y'])) < .02:
                    v = [q for q in s.core.values() if q['kind'] == 'vest' and q['g'].distance(Point(d['x'], d['y'])) < .02]
                    p = v[0]['g'].centroid if v else c['g'].centroid; l = math.hypot(p.x - d['x'], p.y - d['y']); r[n] = (d['x'] + (p.x - d['x']) / l * .4, d['y'] + (p.y - d['y']) / l * .4)
        return r
    def cellmask(s, n): return s.inside(s.usable(n))
    # ---- 소방 ----
    def firebox(s, x, y, t, R=2.5, room=None, must=True):
        room = room or s.at(x, y); w, d = (.9, .12) if t == '소화전' else (.4, .1)
        o = s.mk(room, 'fire' if t == '소화전' else 'ext', {'소화전': '옥내소화전함 + 소화기 + 비상벨(벽)', 'ABC': 'ABC 소화기함(벽)', 'K': 'K급 소화기함(벽, 조리 줄 옆)'}[t], w, d, 1.28, x, y, 0, '#F2C200' if t == 'K' else 'fire', wall=True, tag=t)
        # 벽 부착이지만 자리는 비어 있어야 함
        o2 = dict(o, wall=False); r = s.wall(o2, front=1.0, R=R, solidwall=True, must=must, step=.1)
        if r: r['wall'] = True; s.claims.append((s.clip(rect(r['x'], r['y'], r['a'], w + .62, d + .62), r['room']), r['gid']))      # 양옆 0.3 비움
        return r
    def firenet(s, lim=19.3, hyd=24.0, only=None):
        """벽 자리마다 걷는 거리를 재서 소화기 20 m·소화전 25 m 안이 되게 채움"""
        s.grid(); gr = s.graph(.3); roomsk = [n for n in s.rooms if s.zk[n] not in ('esc', 'ev', 'stair', 'shaft', 'vest')]
        area = np.zeros_like(gr['ok'])
        for n in roomsk: area |= s.cellmask(n)
        area &= gr['ok']
        st = s.dist(gr, list(s.stairs().values())); area &= np.isfinite(st)
        for tags, L, t in ((('소화전',), hyd, '소화전'), (('소화전', 'ABC', 'K'), lim, 'ABC')):
            if only and t != only: continue
            if t == '소화전': area_ = area.copy(); [area.__iand__(~s.inside(s.rooms[n])) for n in s.rooms if s.zk[n] == 'outdoor']      # 바깥 데크는 소화기로
            else: area = area_
            for it in range(90):
                pts = [loc(o, 0, .5) for o in s.objs if o.get('tag') in tags]
                D = s.dist(gr, pts); v = np.where(area, D, 0); v[np.isinf(v)] = 999
                if v.max() <= L: break
                j, i = np.unravel_index(v.argmax(), v.shape); fx, fy = s.G['gx'][j, i], s.G['gy'][j, i]
                back_ = s.dist(gr, [(fx, fy)]); done = False
                cand = np.argwhere((back_ < L * .95) & area & (D > min(5, L)))
                cand = cand[np.argsort(-back_[cand[:, 0], cand[:, 1]])][::25]
                for pas, (cj, ci) in ((k_, c_) for k_ in ((0, 1) if t == '소화전' and s.F == '7F' else (0,)) for c_ in cand[:700]):
                    x, y = s.G['gx'][cj, ci], s.G['gy'][cj, ci]; rm = s.at(x, y)
                    if t == '소화전' and s.zk.get(rm) not in ('corridor', 'hall', 'service', 'fnb', 'shop') + (('store', 'staff') if pas else ()): continue
                    if rm == '?' or s.zk[rm] in ('vest',) or rm.endswith('F-36') or t == '소화전' and rm == '7F-40' or t == '소화전' and s.zk[rm] == 'fnb' and pas == 0: continue      # 수유실·식당 앉는 벽은 비움
                    if s.firebox(x, y, t, R=.7, room=rm, must=False): done = True; break
                if not done: s.log.append(f'{t} 자리 못 찾음 {fx:.1f},{fy:.1f} {v.max():.1f}'); area &= np.hypot(s.G['gx'] - fx, s.G['gy'] - fy) > 1.5
    def cover(s, g, r, step):
        g = big(g); x0, y0, x1, y1 = g.bounds; inner = g.buffer(-.3); inner = g.buffer(-.05) if inner.is_empty else inner; pi = prep(inner)
        pts = [(x0 + step / 2 + i * step, y0 + step / 2 + j * step) for i in range(int((x1 - x0) / step) + 1) for j in range(int((y1 - y0) / step) + 1)]; pts = [p for p in pts if pi.contains(Point(p))]
        xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .25), np.arange(y0 + .05, y1, .25)); m = contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); S = np.c_[xx.ravel()[m], yy.ravel()[m]]
        I = S[contains_xy(inner, S[:, 0], S[:, 1])]
        for _ in range(400):
            d = np.min([np.hypot(S[:, 0] - p[0], S[:, 1] - p[1]) for p in pts], axis=0) if pts else np.full(len(S), 99.)
            k = d.argmax()
            if d[k] <= r - .12: break
            q = I[np.hypot(I[:, 0] - S[k, 0], I[:, 1] - S[k, 1]).argmin()] if len(I) else S[k]; q = tuple(q)
            pts.append(q if q not in pts else tuple(S[k]))
        return [[round(float(a), 2), round(float(b), 2)] for a, b in pts]
    # ==================== 두 층이 똑같이 쓰는 칸 ====================
    def commons(s, childF=False, halls=True):
        import subprocess
        # 고객 EV 홀 2곳 — EV 문 맞은편 벽, 문 앞 2.2 m 비움
        for hall, xw, a in (('서쪽 EV 홀', 29.3, -math.pi / 2), ('동쪽 EV 홀', 50.7, math.pi / 2)):
            sg = -1 if a < 0 else 1
            for k, y in ((('recy', 66.15), ('bench', 69.15), ('plant', 71.1), ('bench', 75.75)) if s.F == '7F' else (('recy', 66.15), ('bench', 69.15), ('bench', 72.6), ('bench', 74.6), ('plant', 75.85))):      # 7층 동쪽 길 기둥(49.9, 73.3)에서 1.2 m 넘게. 서쪽도 같은 꼴로
                if k == 'bench': o = s.mk(hall, 'bench', 'EV 기다리는 벤치 3인', 1.8, .45, .85, xw + sg * (WALL + .23), y, a, 'bench', seat=3, new=1)
                elif k == 'recy': o = s.mk(hall, 'recy', '분리수거함 3칸', .9, .42, 1.0, xw + sg * (WALL + .215), y, a, '#7E8B6A', new=1)
                else: o = s.mk(hall, 'plant', '화분', .44, .44, 1.2, xw + sg * (WALL + .225), y, a, 'plant', new=1)
                s.settle(o, 0, 0, R=.5)
            o = s.mk(hall, 'sign', f'층 안내판 "{s.F} {s.A["name"]}"', 1.2, .05, 1.6, xw + sg * (WALL + .03), 72.3 if s.F == '7F' else 70.9, a, '#5B7894', wall=True, new=1); s.put(o)
        s.wcsigns()
        # 화장실 기구 = a26 cinema/wc13.js 를 돌려 얻은 자리(게임이 실행 때 만드는 것)
        t = open(REPO + 'lab/gpt/a26/cinema/wc13.js', encoding='utf-8').read()
        c = t[t.index('const wc13Rooms'):t.index('function wc13(')] + ';process.stdout.write(JSON.stringify(alignPrivacy1910(wc13Rooms.standard,"2F")))'
        for r in json.loads(subprocess.run(['node', '-e', c], capture_output=True, text=True, check=True).stdout):
            r['entrance'][1] = 65.6
            for a in (r['privacy'], r['counter']): d = (67.132 - r['privacy'][1]) if a is r['privacy'] else (67.292 - a[1]); a[1] += d; a[3] += d
            if r['sex'] == 'F':
                for p in r['stalls']: p[1] += .72; p[3] += .72
            if r.get('clean'): r['clean'][1] = r['stalls'][-1][3]; r['clean'][3] = r['clean'][1] + .7
            r['privacy'][1] -= .15; r['privacy'][3] -= .15; r['counter'][1] -= .15; r['counter'][3] = r['counter'][1] + .5
            bb = r['bounds']; e_ = 2 if bb[2] - r['privacy'][2] > r['privacy'][0] - bb[0] else 0
            for q_ in (r['privacy'], r['counter']): q_[e_] += (-1 if e_ == 2 else 1) * (.12 if r['sex'] == 'F' else .27)
            rm = f"{'남자' if r['sex'] == 'M' else '여자'} 화장실({'서' if r['num'] == 'A' else '동'})"
            def bx(b, k, lb, fix, h, f='S', col='white', **kw):
                x0, y0, x1, y1 = b; a = {'S': 0, 'N': math.pi, 'E': math.pi / 2, 'W': -math.pi / 2}[f]; w, d = (x1 - x0, y1 - y0) if f in 'SN' else (y1 - y0, x1 - x0)
                o = s.mk(rm, k, lb, w, d, h, (x0 + x1) / 2, (y0 + y1) / 2, a, col, fix=fix, src='wc13', **kw); s.put(o)
            for i, (x0, y0, x1, y1, ex) in enumerate(r['stalls']): bx((x0, y0, x1, y1), 'stall', f'대변기 칸 {i + 1}', '대변기', 2, ex)
            for i, (ux, uy, f_, ch) in enumerate(r['urinals']): bx(((ux - .25, uy - .2, ux + .1, uy + .2) if f_ == 'E' else (ux - .1, uy - .2, ux + .25, uy + .2)), 'urinal', '소변기' + ('(어린이)' if ch else ''), '소변기', 1.1, f_)
            bx(r['privacy'], 'screen', '입구 가림벽(높이 2.1)', '가림벽', 2.1)
            x0, y0, x1, y1 = r['counter']; n = len(r['basins']); u = (x1 - x0) / n; low = r['sex'] == 'M' or childF; N = n + 1 if r['sex'] == 'F' and childF else n; u = (x1 - x0) / N
            west = r['num'] == 'A'   # 낮은 세면대는 입구에서 먼 끝
            for i in range(N):
                lo = low and i == (N - 1 if abs((x1) - r['entrance'][0]) > abs(x0 - r['entrance'][0]) else 0)
                bx((x0 + i * u, y0, x0 + (i + 1) * u, y1), 'basin', '낮은 어린이 세면대(높이 0.65)' if lo else '세면대(높이 0.80)', '낮은 세면대' if lo else '세면대', .65 if lo else .8, 'N', '#F0C66B' if lo else 'white', new=2 if lo else None)
            if r.get('clean'): bx(r['clean'], 'case', '청소 칸', '청소칸', 2, 'S', '#CFC8BC')
        # 장애인·가족 화장실 2 (남쪽 서·동 거울)
        for rm, m in (('장애인·가족 겸용 화장실(서)', 0), ('장애인·가족 겸용 화장실(동)', 1)):
            fx = lambda x: 80 - x if m else x
            for k, lb, w, d, h, x, y, a, fix, kw in (
                ('toilet', '변기(벽에서 가운데 0.45)', .4, .7, .45, 24.91, -2.895, math.pi / 2, '변기', {}),
                ('grab', '벽 손잡이', .9, .06, .7, 25.1, -3.31, math.pi, '안전손잡이', dict(wall=True)), ('grab', '접이 손잡이', .7, .05, .7, 24.95, -2.45, 0, '안전손잡이', dict(wall=True)),
                ('basin', '세면대(무릎 빈칸, 물 온도 표시)', .6, .5, .8, 27.4, -2.95, -math.pi / 2, '세면대', {}),
                ('grab', '접이 기저귀대(벽, 접으면 0.12)', .8, .12, .85, 27.63, -1.95, -math.pi / 2, '기저귀대', dict(wall=True)),
                ('sign', '비상 호출(변기 옆 + 바닥 0.3)', .15, .04, .8, 25.75, -3.32, math.pi, '비상 호출', dict(wall=True)),
                ('turn', '휠체어 회전 Ø1.5(비움)', 1.5, 1.5, 0, 26.05, -1.3, 0, '휠체어 회전', dict(mark=True))):
                s.put(s.mk(rm, k, lb, w, d, h, fx(x), y, -a if m else a, 'white', fix=fix, new=2, **kw))
        s.pipes = {}
        for rm, xa, xb, yw, xd in (('남자 화장실(서)', 9.0, 12.4, 72.65, 10.37), ('여자 화장실(서)', 12.4, 15.4, 74.07, 13.0), ('남자 화장실(동)', 67.6, 71.0, 72.65, 69.63), ('여자 화장실(동)', 64.6, 67.6, 74.07, 67.0)):
            s.pipes[rm] = big(s.core[rm]['g'].intersection(box(xa - 1, yw, xb + 1, 80)))
    def wcsigns(s):      # 화장실 표지 = 방마다 하나, 문 바로 위(문·경보기·소화전과 안 겹침)
        for n, c in s.core.items():
            if c['kind'] != 'wc': continue
            d = min((d for d in s.doors if d['typ'] == 'wc'), key=lambda d: c['g'].distance(Point(d['x'], d['y'])) * 100 + abs(d['x'] - c['g'].centroid.x)); y = d['y'] + (-.1 if d['y'] > 30 else .1)
            t_ = '장애인·가족' if '장애인' in n else n[:2]; s.put(s.mk('복도', 'wcsign', f'화장실 표지 "{t_}" 그림글자', .5, .08, .3, d['x'], y, 0 if d['y'] > 30 else math.pi, '#3A3D42', ceil=True, z0=2.3, door=n, new=21))
    def restrooms_staff(s, a, b):      # 직원 휴게 두 칸 — 4인 탁자, 의자 뒤 0.9
        for rm, m in ((a, 0), (b, 1)):
            f = lambda x: 80 - x if m else x
            x0 = 6.6; s.settle(s.mk(rm, 'table', '4인 탁자 1.4×0.8', 1.4, .8, .74, f(x0), 67.55, 0, 'wood', new=3), 0, R=.1)
            for i in (-1, 1):
                for sd in (-1, 1): s.settle(s.mk(rm, 'chair', '의자', .44, .44, .85, f(x0 + .34 * i), 67.55 + sd * .64, 0 if sd > 0 else math.pi, 'seat', seat=1, pull=.5), 0, .92, R=.12)
            s.settle(s.mk(rm, 'sofa', '2인 소파', 1.4, .75, .75, f(8.52), 69.15, math.pi / 2 if m else -math.pi / 2, 'seat', seat=2), .5, R=.4)
            s.settle(s.mk(rm, 'pantry', '정수기·전자레인지·손 씻는 곳', 1.0, .5, 1.2, f(8.65), 70.95, math.pi / 2 if m else -math.pi / 2, 'white', new=3), .7, R=.35)
    def around(s, name, extra=(), skip=()):      # 중정 유리를 따라 도는 긴 의자·화분·쓰레기통(광수 12/22 "라인에 삥 둘러, 둥글게"). 앞 3 m 길이 남는 곳에만
        V = Polygon(max(big(s.corr).interiors, key=lambda r: Polygon(r).area)); V = V.buffer(-1.5).buffer(1.5); D_ = .148; cen = V.buffer(D_ + .225, quad_segs=24).exterior; L = cen.length
        wall_ = unary_union([g for n, g in s.rooms.items() if s.zk[n] not in ('corridor', 'hall')] + [s.solid]); far = unary_union([box(15, 28, 19, 49), box(61, 28, 65, 49), *extra]); cols = [Point(c).buffer(.33) for c in s.col]
        from shapely.ops import substring
        def geo(a, b): return substring(cen, a, b).buffer(.225, cap_style=2, quad_segs=24).simplify(.006)
        def good(g): return g.distance(wall_) >= 3.0 and g.distance(far) >= 1.15 and all(g.distance(c) >= 2.0 for c in cols) and not s.hit(g, claims=False)
        # 비어 있을 수 있는 구간
        n = int(L / .1); okk = [good(geo(i * .1, i * .1 + .1)) for i in range(n)]; runs = []; i = 0
        st = next((i for i in range(n) if not okk[i]), 0); order = [(st + k) % n for k in range(n)]; cur = []
        for k in order + [st]:
            if okk[k] and k != st: cur.append(k)
            else:
                if len(cur) > 12: runs.append((cur[0] * .1, len(cur) * .1))
                cur = []
        PAT = ['P', 'B', 'P', 'B', 'R', 'B', 'P', 'W', 'B']; LEN = {'B': 2.4, 'P': .44, 'R': .9, 'W': 1.0}; tot = 0
        for a0, ln in runs:
            seq, u, k = [], 0, 0
            while True:
                t_ = PAT[k % len(PAT)]
                if u + LEN[t_] + .5 > ln: break
                seq.append(t_); u += LEN[t_] + .1; k += 1
            if seq and seq[-1] in 'W': seq.pop(); u -= 1.1
            if seq and seq[-1] != 'P': seq.append('P'); u += .54
            nb = seq.count('B'); rest = max(0, ln - u); bl = 2.4 + min(.5, rest / nb if nb else 0); pos = a0 + max(0, (rest - (bl - 2.4) * nb) / 2)
            for t_ in seq:
                l = bl if t_ == 'B' else LEN[t_]; m = (pos + l / 2) % L; p = cen.interpolate(m); q = cen.interpolate((m + .05) % L); dx, dy = q.x - p.x, q.y - p.y; c_ = V.centroid; nx, ny = dy, -dx
                if nx * (p.x - c_.x) + ny * (p.y - c_.y) < 0: nx, ny = -nx, -ny
                a = math.atan2(nx, -ny); pa, pb = pos % L, (pos + l) % L; g = geo(pa, pb) if pb > pa else None
                if g is None: pos += l + .1; continue
                if t_ == 'B': o = s.mk('복도', 'cbench', name + f' {int(l / .6)}인(유리를 따라 휨)', l, .45, .45, p.x, p.y, a, 'bench', seat=int(l / .6), new=1); o['_g'] = g
                elif t_ == 'P': o = s.mk('복도', 'plant', '화분', .44, .44, 1.2, p.x, p.y, a, 'plant', new=1); o['_g'] = P(o)
                elif t_ == 'R': o = s.mk('복도', 'recy', '분리수거함 3칸', .9, .42, 1.0, p.x, p.y, a, '#7E8B6A', new=1); o['_g'] = P(o)
                else: o = s.mk('복도', 'space', '휠체어·유모차 서는 자리(비움)', 1.0, .45, 0, p.x, p.y, a, '#FFFFFF', mark=True, new=1); o['_g'] = P(o)
                g_ = o['_g']; o['gid'] = f'g{len(s.objs)}'; o['id'] = ''; o['front'] = 3.0; o['ring'] = 1; s.objs.append(o); tot += l; pos += l + .1
        s.ringlen = dict(놓은길이=round(tot, 1), 한바퀴=round(L, 1), 놓을수있는곳=[[round(a, 1), round(l, 1)] for a, l in runs]); print('중정 둘레', s.ringlen, [(round(a, 1), round(l, 1)) for a, l in runs])
    def signs(s):
        s.grid(); gr = s.graph(.3); D = s.dist(gr, list(s.stairs().values())); G = s.G
        for d in s.doors:
            if d['typ'] in ('fire', 'open') or d.get('back'):
                n = -math.sin(d['a']), math.cos(d['a']); q = [s.at(d['x'] + k * n[0] * .3, d['y'] + k * n[1] * .3) for k in (1, -1)]
                def far(rm):
                    m = s.cellmask(rm) & gr['ok']; v = D[m]; v = v[np.isfinite(v)]; return v.mean() if len(v) else 0
                if d['typ'] == 'fire': sd = 1 if s.zk.get(q[0]) in ('corridor', 'hall') or (s.zk.get(q[0]) == 'vest' and s.zk.get(q[1]) == 'stair') else -1
                else: sd = 1 if s.zk.get(q[0]) not in ('corridor', 'hall') else -1
                s.put(s.mk(q[0] if sd > 0 else q[1], 'exitsign', '피난구 유도등(문 위)', .6, .1, .2, d['x'] + sd * n[0] * .09, d['y'] + sd * n[1] * .09, d['a'] + (0 if sd < 0 else math.pi), '#1E9E55', wall=True, door=str(d['own'])))
        pts = []      # 복도 통로 유도등: 10 m 안마다, 가까운 계단 쪽 화살표
        m = s.cellmask('복도') & gr['ok'] & np.isfinite(D); c = np.argwhere(m & (nd.distance_transform_edt(s.free) * .1 > 1.2))
        P0 = np.array([[loc(o, 0, 0)[0], loc(o, 0, 0)[1]] for o in s.objs if o['kind'] == 'exitsign' and o['door'] == 'core'])
        while len(c):
            xy = np.c_[G['gx'][c[:, 0], c[:, 1]], G['gy'][c[:, 0], c[:, 1]]]; Q = np.r_[P0, np.array(pts)] if pts else P0
            dd = np.min(np.hypot(xy[:, None, 0] - Q[None, :, 0], xy[:, None, 1] - Q[None, :, 1]), axis=1); k = dd.argmax()
            if dd[k] < 7: break
            pts.append(tuple(xy[k]))
        for x, y in pts:
            j, i = int((y - G['Y0']) / .1), int((x - G['X0']) / .1); w = D[max(0, j - 12):j + 13, max(0, i - 12):i + 13]; q = np.unravel_index(np.where(np.isfinite(w), w, 1e9).argmin(), w.shape); dx, dy = q[1] - 12, q[0] - 12
            s.put(s.mk('복도', 'guide', '통로 유도등(천장, → 가까운 계단)', .4, .12, .2, x, y, math.atan2(dy, dx), '#1E9E55', ceil=True))
    def overhead(s):
        for n, c in s.core.items():
            if c['kind'] != 'esc': continue
            x0, y0, x1, y1 = c['g'].bounds; e = .15
            for a_, b_ in (((x0 - e, y0 - e), (x1 + e, y0 - e)), ((x1 + e, y0 - e), (x1 + e, y1 + e)), ((x1 + e, y1 + e), (x0 - e, y1 + e)), ((x0 - e, y1 + e), (x0 - e, y0 - e))):
                s.put(s.mk('복도', 'shutter', '에스컬 방화셔터 줄(연기 때 내려옴)', math.dist(a_, b_), .12, .3, (a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2, math.atan2(b_[1] - a_[1], b_[0] - a_[0]), '#C2185B', ceil=True, new=16))
            west = x0 < 40; rs = [(r['name'], r['door'][1]) for r in s.A['retail20'] if r['door'][0] >= 0 and (r['door'][0] < 40) == west and not r['id'].endswith('BK')] + [(n_, v) for n_, v, w_ in s.FAC if w_ in (None, west)]
            for y in (y0 - 1.5, y1 + 1.5):      # 화살표 = 판이 걸린 자리에서 본 방향
                up, dn = [list(dict.fromkeys(n for n, v in rs if (v > y) == k)) for k in (True, False)]
                s.put(s.mk('복도', 'hang', f"천장 매단 안내판 \"{s.F[:-1]}층 · {' · '.join(dn)} ↓남 / {' · '.join(up)} ↑북\"", 2.4, .12, .6, (x0 + x1) / 2, y, 0, '#5B7894', ceil=True, z0=2.65, new=16, down=dn, up=up))
            for y in (y0 + .6, y1 - .6):      # 셔터 안에 남은 사람이 나가는 문 — 셔터에 달지 않고 따로 선 방화 벽 + 문(9·10층과 같은 방식)
                s.put(s.mk('복도', 'wicket', '에스컬 옆 방화문 0.9(평소 닫힘, 안에서 밀면 열림)', .9, .1, 2.1, x0 - e if west else x1 + e, y, -math.pi / 2 if west else math.pi / 2, '#E65100', ceil=True, new=16))
        for r in s.A['retail20']:
            if r['door'][0] < 0 or r['id'] == '7F-BK': continue
            d = next((d for d in s.doors if d['own'] == r['id'] and d['typ'] == 'open'), None)
            x, y, a = (d['x'], d['y'], d['a']) if d else (r['door'][0], r['door'][1], r['door'][4])
            s.put(s.mk('복도', 'shopsign', f"간판 {r['name']}", 2.4, .14, .5, x, y, a, '#8C6A43', ceil=True, z0=2.75, new=16, shop=r['id']))
        for rm, n_ in s.FSIGN.items():
            d = next(d for d in s.doors if d['own'] == rm and d['typ'] == 'open'); s.put(s.mk('복도', 'shopsign', f'간판 {n_}', 1.6, .14, .4, d['x'], d['y'], d['a'], '#8C6A43', ceil=True, z0=2.75, new=21, shop=rm))
    def staffgate(s):      # 계산대·주문대 끝과 벽 사이가 0.5~1.6 m로 뚫렸으면 낮은 직원 문(손님이 뒤로 못 들어감)
        for c in [o for o in s.objs if o['kind'] == 'counter']:
            obs = unary_union([s.rooms[c['room']].buffer(.5).difference(s.usable(c['room']))] + [o['_g'] for o in s.objs if s.issolid(o) and o is not c and o['room'] == c['room'] and o['kind'] not in ('chair', 'table')])
            for sd in (1, -1):
                a_, b_ = loc(c, sd * (c['w'] / 2 + .01), -c['d'] / 2 + .1), loc(c, sd * (c['w'] / 2 + 1.7), -c['d'] / 2 + .1); hit_ = LineString([a_, b_]).intersection(obs)
                if hit_.is_empty: continue
                g_ = hit_.distance(Point(a_))
                if .5 < g_ < 1.69: x, y = loc(c, sd * (c['w'] / 2 + g_ / 2), -c['d'] / 2 + .1); s.put(s.mk(c['room'], 'sgate', '직원 낮은 문(높이 1.0, 저절로 닫힘)', round(g_ - .02, 2), .05, 1.0, x, y, c['a'], '#8C6A43', mark=True, new=18))
                elif 1.62 <= g_ < 1.72: pass
    def fire_heads(s, kit=()):
        s.staffgate()
        s.S, s.D, s.E, s.V = [], [], [], []; s.overhead()
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'shaft', 'outdoor'): continue
            for q in getattr(g, 'geoms', [g]):
                if q.area < 1: continue
                s.E += [dict(room=n, p=p) for p in s.cover(q, 6.5, 8.0)]
        s.alarms()
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'stair', 'shaft', 'outdoor'): continue
            if n in s.pipes: g = g.difference(s.pipes[n])
            for q in getattr(g, 'geoms', [g]):
                if q.area < .3: continue
                s.S += [dict(room=n, p=p) for p in s.cover(q, 2.3, 3.0)]; s.D += [dict(room=n, p=p, 종류='정온식 열감지기' if s.zk[n] == 'kitchen' else '연기감지기') for p in s.cover(q, 6.0, 9.0)]
    def alarms(s):
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'shaft', 'outdoor'): continue
            for q in getattr(g, 'geoms', [g]):
                if q.area < 1: continue
                if s.zk[n] not in ('stair', 'vest'):
                    Ub = s.usable(n).boundary; Ub = [Ub] if Ub.geom_type == 'LineString' else list(Ub.geoms); X = [bl.interpolate(i * .1) for bl in Ub for i in range(int(bl.length / .1))]; gg = s.gl.buffer(.3); hh = s.hard.buffer(.12).union(s.rim.buffer(OUTW + .08)); rb = s.rim.buffer(OUTW + .08)
                    bad_ = unary_union([gg] + ([rb] if s.F == '7F' else []) + [dseg(d).buffer(.46) for d in s.doors if d['typ'] != 'shaft' or 1] + [o['_g'].buffer(.36 if o.get('wall') else .32) for o in s.objs if (o.get('wall') or o['kind'] == 'shopsign' or s.issolid(o) and o['h'] > 1.75) and (o['room'] == n or o['kind'] == 'shopsign')])
                    ax, ay = np.array([e.x for e in X]), np.array([e.y for e in X]); m_ = contains_xy(q.buffer(.01), ax, ay) & contains_xy(hh, ax, ay) & ~contains_xy(bad_, ax, ay); ax, ay = ax[m_], ay[m_]
                    for p in s.cover(q, 11, 14):      # 유리·바깥 통유리 말고, 문틀에서 0.45·벽 부착물에서 0.35·키 큰 가구 뒤 말고
                        if any(v['room'] == n and math.dist(v['p'], p) < 4 for v in s.V): continue
                        ok_ = np.ones(len(ax), bool)
                        for v in s.V:
                            if v['room'] == n: ok_ &= np.hypot(ax - v['p'][0], ay - v['p'][1]) >= 4
                        if ok_.any(): i = np.where(ok_, np.hypot(ax - p[0], ay - p[1]), 1e9).argmin(); s.V.append(dict(room=n, p=[round(float(ax[i]), 3), round(float(ay[i]), 3)], z=2.2))
                        elif not any(v['room'] == n for v in s.V): s.V.append(dict(room=n, p=[round(p[0], 2), round(p[1], 2)], z=2.5, 자리='천장')); s.log.append(f'경보기 벽 자리 없음 → 천장 {n}')
    def save(s, out, **k):
        import 상품67_v21 as GD; GD.apply(s.objs, s.F)
        def cl(o): 
            q = {a: b for a, b in o.items() if a not in ('_g', '_b', '_bg', 'backc') and b not in (None, '')}
            for a in ('x', 'y', 'a', 'w', 'd', 'h'): q[a] = round(float(q[a]), 4)
            q['게임'] = [round(260 + o['x'], 3), round(18 - o['y'], 3)]; q['poly'] = [[round(x, 3), round(y, 3)] for x, y in o['_g'].exterior.coords[:-1]]
            if s.F == '6F' and s.issolid(o) and o['h'] < 1.3 and o.get('src') != 'wc13' and s.zk.get(o['room']) in ('shop', 'service', 'corridor', 'hall') and o['kind'] not in ('chair', 'plant'): q['모서리'] = 'R30 둥글게'
            if s.zk.get(o['room']) == 'outdoor' and s.issolid(o): q['고정'] = '바닥 앵커 볼트, 물 빠지는 틈, 천·쿠션 없음'
            return q
        seat, wh = {}, {}
        for o in s.objs:
            if o.get('seat'): seat[o['room']] = seat.get(o['room'], 0) + o['seat']
            if o.get('wheel'): wh[o['room']] = wh.get(o['room'], 0) + 1
        D = dict(설명=f'{s.F} v2.1 정식 도면. 바탕 = a26 floor-{s.F}.json. 좌표 = 평면(m) x,y, 게임 X = 260+x, Z = 18−y, 가구 앞 = (sin a, −cos a). 사람 0명', 층=s.F, 이름=s.A['name'], 판=rnd(s.plate), 막힌덩어리=rnd(s.solid),
                 칸={n: dict(kind=s.zk[n], 이름=s.use[n][0], 쓰임=s.use[n][1], 면적=round(g.area, 1), poly=rnd(g)) for n, g in s.rooms.items() if n not in s.core},
                 코어={n: dict(kind=c['kind'], id=c['id'], 쓰임=s.use[n][1], poly=rnd(c['g'])) for n, c in s.core.items()}, 문=s.doors, 벽=[[round(v, 3) if isinstance(v, float) else v for v in (e[0] - 260, 18 - e[1], e[2], e[3], e[4], e[5])] for e in s.A['edges']],
                 유리='벽 목록에서 두께가 0보다 작은 것 = 매장 앞 유리(a26 그대로)', 기둥=[dict(x=round(x, 2), y=y, 몸통반지름=.33, 받침='뺌(a26 0.635 → 0.33)') for x, y in s.col], objs=[cl(o) for o in s.objs], 자리=seat, 휠체어=wh,
                 소방=dict(S=s.S, D=s.D, 비상조명=s.E, 시각경보기=s.V, 셔터='objs kind=shutter'), 배관칸={n: rnd(g) for n, g in s.pipes.items()}, 사람=0, **k)
        json.dump(D, open(out, 'w'), ensure_ascii=False, separators=(',', ':')); return D
def coreuse(s, tops):
    for n, c in s.core.items():
        s.use[n] = (n, {'stair': '피난 계단' + tops.get(c['id'], ''), 'vest': '부속실·승강장(방화문, 급기 가압)', 'ev': '직원 전용 승강기(지하 1~10층)' if '직원' in n else '화물 승강기' if '화물' in n else '비상용 승강기' if '비상' in n else '고객 승강기', 'wc': '화장실', 'shaft': '설비·배관 샤프트(점검문)', 'esc': '에스컬레이터(양 끝 3 m 비움)', 'hall': '고객 EV 홀 — 벤치·분리수거함·화분·층 안내판'}[c['kind']])

# ==================== 재질표·종류표 ====================
M_ = {'나무': ('밝은 오크', '#C9B496', '반무광', '나뭇결', .55, 0, '나뭇결 512 한 장 같이 씀'), '천': ('회녹 천', '#8FA58C', '무광', '천 짜임', .95, 0, '색만'), '스텐': ('스테인리스', '#BFC6CA', '헤어라인', '가는 결', .4, .85, '금속 재질 한 벌'), '흰벽': ('흰 도장', '#EEEBE5', '무광', '민무늬', .85, 0, '색만'), '천장': ('흰 석고 + 매입등', '#F4F3EF', '무광', '민무늬', .95, 0, '색만'),
      '돌': ('그리지 돌 타일 600', '#CFC8BC', '무광', '돌무늬·줄눈 3 mm', .6, 0, '타일 256 한 장'), '마루': ('밝은 오크 마루', '#C9B496', '반무광', '나뭇결', .55, 0, '나뭇결 같이 씀'), '푹신': ('푹신한 아이 바닥(이음새 녹여 붙임)', '#D9CDB8', '무광', '잔무늬', .8, 0, '색만'), '에폭': ('미끄럼 방지 에폭시', '#9C9A95', '반무광', '잔모래', .85, 0, '색만'), '위생': ('위생 패널', '#F2F0EB', '반광', '민무늬', .4, 0, '색만'), '비닐': ('비닐 타일', '#BDB8AE', '무광', '민무늬', .8, 0, '색만'), '랙': ('회색 철제 선반', '#AEB6BA', '무광', '민무늬', .6, .4, '상자 그림판'),
      '데크': ('바깥용 나무 데크', '#8A6A4C', '무광', '골 난 나뭇결', .85, 0, '나뭇결 1장'), '유리': ('접합 강화 유리', '#BCC6C4', '유광', '-', .1, 0, '한 겹'), '월넛': ('방수 HPL 월넛 무늬(M5-WP)', '#5B4636', '반무광', '나뭇결', .5, 0, '나뭇결 색만 바꿈'), '화단': ('돌 화단 + 풀', '#7E9270', '무광', '-', .9, 0, '낮은 풀 덩이 되풀이')}
SET = {'shop': (('바닥', '마루'), ('벽', '흰벽'), ('진열', '나무'), ('천장', '천장')), 'fnb': (('바닥', '돌'), ('벽', '흰벽'), ('붙박이·의자', '천'), ('탁자·주문대', '나무'), ('천장', '천장')), 'service': (('바닥', '푹신'), ('벽', '흰벽'), ('소파·의자', '천'), ('탁자·책장', '나무'), ('천장', '천장')), 'kitchen': (('바닥', '에폭'), ('벽', '위생'), ('설비·후드', '스텐'), ('천장', '위생')),
       'staff': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'store': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'corridor': (('바닥', '돌'), ('중정 쪽', '유리'), ('벤치', '나무'), ('천장', '천장')), 'outdoor': (('바닥', '데크'), ('벤치', '나무'), ('화단', '화단'), ('난간', '유리'))}
FLOORC = {'6F': ('해 겨자(디자인_기준서)', '#C29A45'), '7F': ('하늘 정원 청록(디자인_기준서)', '#4F807C')}
MB = {'7F-01': ('돌', '흰벽', '분홍천', '나무'), '7F-02': ('짙은돌', '흙벽', '남색천', '편백'), '7F-03': ('짙은돌', '흰벽', '붉은천', '짙은나무'), '7F-05': ('짙은돌', '흙벽', '붉은천', '짙은나무'), '7F-08': ('마루', '흙벽', '천', '나무'), '7F-29': ('돌', '흰벽', '남색천', '나무'), '7F-32': ('마루', '흙벽', '갈색천', '짙은나무'), '7F-34': ('짙은돌', '흙벽', '갈색천', '짙은나무'), '7F-35': ('테라코타', '흰벽', '천', '짙은나무'), '7F-39': ('마루', '흰벽', '천', '나무'), '7F-40': ('마루', '흰벽', '천', '나무')}
M_.update({'분홍천': ('연분홍 닦이는 천', '#D9B7A5', '무광', '천 짜임', .9, 0, '색만'), '남색천': ('쪽빛 닦이는 천', '#46586B', '무광', '천 짜임', .9, 0, '색만'), '붉은천': ('팥색 닦이는 천', '#8C4A3F', '무광', '천 짜임', .9, 0, '색만'), '갈색천': ('밤색 인조가죽', '#7A5B42', '반무광', '잔주름', .7, 0, '색만'), '짙은돌': ('짙은 회색 돌 타일 600(미끄럼 방지)', '#6E6A64', '무광', '돌무늬', .75, 0, '타일 256에 색 곱함'), '테라코타': ('흙빛 타일 300', '#B5784F', '무광', '줄눈 3 mm', .75, 0, '타일 256에 색 곱함'), '흙벽': ('고운 흙 미장', '#DCCDB4', '무광', '잔결', .95, 0, '색만'), '편백': ('밝은 편백', '#DDBF92', '반무광', '곧은 결', .55, 0, '나뭇결에 색 곱함'), '짙은나무': ('짙은 호두나무', '#6B4B35', '반무광', '나뭇결', .55, 0, '나뭇결에 색 곱함'),
  '아이마루': ('밝은 단풍 마루(미끄럼 방지)', '#DCC49C', '무광', '나뭇결', .75, 0, '나뭇결에 색 곱함'), '민트벽': ('옅은 하늘 도장', '#DCE8E6', '무광', '민무늬', .85, 0, '색만'), '노랑벽': ('옅은 겨자 도장', '#EFE2BE', '무광', '민무늬', .85, 0, '색만'), '복숭아벽': ('옅은 복숭아 도장', '#F1DDD0', '무광', '민무늬', .85, 0, '색만'), '푸른벽': ('옅은 청회 도장', '#D5DDE3', '무광', '민무늬', .85, 0, '색만'), '연두벽': ('옅은 연두 도장', '#E2E8D2', '무광', '민무늬', .85, 0, '색만'), '회바닥': ('밝은 회색 비닐 롤(이음새 녹임)', '#CDCBC5', '무광', '민무늬', .8, 0, '색만'),
  '야외목': ('야외용 합성목 상판 + 분체 도장 알루미늄 다리(바닥 앵커)', '#8A6A4C', '무광', '골 난 나뭇결', .85, 0, '데크 나뭇결 같이 씀'), '방수함': ('옥외 방수 소화기함(스테인리스, IP55)', '#C8102E', '반무광', '민무늬', .5, .3, '색만')})
MS6 = {'6F-01': ('회바닥', '노랑벽'), '6F-03': ('회바닥', '푸른벽'), '6F-06': ('아이마루', '복숭아벽'), '6F-09': ('마루', '푸른벽'), '6F-18': ('푹신', '노랑벽'), '6F-29': ('아이마루', '연두벽'), '6F-32': ('마루', '민트벽')}
def MSET(n, r):
    k = r['kind']
    if n in MB: a, b, c, d = MB[n]; return (('바닥', a), ('벽', b), ('붙박이·의자', c), ('탁자·주문대', d), ('천장', '천장'))
    if n in MS6: a, b = MS6[n]; return (('바닥', a), ('벽', b), ('진열(모서리 R30)', '나무'), ('천장', '천장'))
    if k == 'staff' and '휴게' in r['이름']: return (('바닥', '비닐'), ('벽', '흰벽'), ('소파·의자', '갈색천'), ('탁자', '나무'), ('천장', '천장'))
    if k == 'outdoor': return (('바닥', '데크'), ('탁자·벤치', '야외목'), ('화단', '화단'), ('난간', '유리'), ('소화기함', '방수함'))
    return SET[k]
def tables(D, DIR, F, styles):
    L = [f'# {F} v2.1 재질표 (안.py가 만듦)', '', '매장 벽·포인트 색은 a26 매장 색 그대로(표 끝 칸). 나머지는 팀이 고른 값.', '', '| 칸 | 이름 | 부위 | 재료 | 색 | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 | a26 매장 색 |', '|---|---|---|---|---|---|---|---:|---:|---|---|']
    for n, r in D['칸'].items():
        for b, m in MSET(n, r): q = M_[m]; L.append(f"| {n} | {r['이름']} | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | {styles.get(n, '')} |")
    L.append(f"| 층 색 | - | 안내판·층 숫자 | 도장 | {FLOORC[F][1]} | 무광 | {FLOORC[F][0]} | 0.6 | 0 | 색만 | |")
    for b, m in (('계단·부속실 바닥', '에폭'), ('계단·부속실 벽', '흰벽'), ('배관 샤프트 벽', '흰벽'), ('화장실·EV 홀 바닥', '돌'), ('화장실 벽', '위생'), ('화장실 칸막이·가림벽', '월넛'), ('화장실 세면대 상판', '돌'), ('화장실·EV 홀 천장', '천장'), ('EV 홀 벤치', '나무')): q = M_[m]; L.append(f"| 코어 | - | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | |")
    open(DIR + f'{F}_v2.1_재질표.md', 'w').write('\n'.join(L) + '\n')
    K = {}
    for o in D['objs']:
        if o.get('fire') or o['kind'] in ('exitsign', 'guide', 'turn', 'wheel', 'queue'): continue
        k = (o['label'].split('(')[0], round(o['w'], 1), round(o['d'], 1)); K[k] = K.get(k, 0) + 1
    import 상품67_v21 as GD
    L = [f'# {F} v2.1 가구·설비 개수표 (안.py가 만듦)', '', f'모두 {sum(K.values())}개, 크기까지 다른 종류 {len(K)}가지. 같은 모양은 3D에서 한 번 만들어 되풀이.', '', '| 이름 | 폭×깊이(m) | 개수 |', '|---|---|---:|'] + [f'| {k[0]} | {k[1]}×{k[2]} | {n} |' for k, n in sorted(K.items(), key=lambda t: -t[1])]
    open(DIR + f'{F}_v2.1_종류표.md', 'w').write('\n'.join(L) + '\n' + GD.table(D['objs'], F, {n: r['이름'] for n, r in D['칸'].items()}))

def fillshop(s, r, want=.25, lab='낮은 섬 진열(높이 1.2 아래)', col='wood', size=((1.8, 1.2), (1.5, 1.2), (1.2, 1.2), (1.5, .9), (1.2, .7), (.9, .6), (.6, .6)), gap=1.2):
    g = s.rooms[r]; x0, y0, x1, y1 = g.bounds; a0 = next((o['a'] for o in s.objs if o['room'] == r and o['kind'] == 'isle'), 0); n = 0
    cov = lambda: unary_union([o['_g'] for o in s.objs if o['room'] == r and s.issolid(o)]).area / g.area
    for _ in range(3):      # 있는 섬 줄을 옆으로 잇기
        for b in [b for b in s.objs if b['room'] == r and b['kind'] == 'isle']:
            for sd in (1, -1):
                if cov() >= want: return n
                w = 1.0; x, y = loc(b, sd * (b['w'] / 2 + w / 2 + .005), 0); o = s.mk(r, 'isle', lab, w, b['d'], min(b['h'], 1.2), x, y, b['a'], col, new=17); q = P(o)
                if not s.usable(r).contains(q.buffer(1.0)) or s.ok(o): continue
                if any(s.issolid(c) and c['room'] == r and .02 < c['_g'].distance(q) < gap - .02 and abs(math.sin(c['a'] - o['a'])) > .05 or s.issolid(c) and c['room'] == r and .02 < c['_g'].distance(q) < gap - .02 and c['kind'] != 'isle' for c in s.objs): continue
                if any(c['kind'] == 'isle' and c['room'] == r and .02 < c['_g'].distance(q) < gap - .02 for c in s.objs): continue
                s.put(o); n += 1
    import shapely
    full = cov() >= want; U = s.usable(r); In = U.buffer(-.9); obs = [b for b in s.objs if s.issolid(b) and b['room'] == r]; ob = unary_union([b['_g'] for b in obs])
    X, Y = np.meshgrid(np.arange(x0 + .8, x1, .15), np.arange(y0 + .8, y1, .15)); X, Y = X.ravel(), Y.ravel(); m = contains_xy(In, X, Y); X, Y = X[m], Y[m]; D_ = shapely.distance(shapely.points(X, Y), ob)
    for w, d in size:
        for x, y, dd in list(zip(X, Y, D_)):
            if full: return n
            if dd < gap + d / 2 - .01 or Point(x, y).distance(ob) < gap + d / 2 - .01: continue
            nb = min((b for b in obs if b['kind'] in ('isle', 'stage')), key=lambda b: math.hypot(b['x'] - x, b['y'] - y), default=None)
            o = s.mk(r, 'isle', lab, w, d, 1.1, float(x), float(y), nb['a'] if nb else a0, col, new=17); q = P(o)
            if not In.contains(q) and not U.contains(q.buffer(.9)): continue
            if q.distance(ob) < gap or s.ok(o): continue
            s.put(o); n += 1; obs.append(o); ob = ob.union(q); full = cov() >= want
    return n
def wallfill(s, r, kinds, front=.9, ws=(1.2, .9), d=.35, h=2.1, step=.15, solid=False, **kw):      # 빈 벽을 따라 벽 진열을 이어 붙임
    n = 0; U = s.usable(r)
    for w in ws:
        for pg_ in getattr(U, 'geoms', [U]):
            ring = pg_.exterior; L = ring.length
            for i in range(int(L / step)):
                m = i * step; p0, p1 = ring.interpolate((m - w / 2) % L), ring.interpolate((m + w / 2) % L); dx, dy = p1.x - p0.x, p1.y - p0.y; l = math.hypot(dx, dy)
                if l < w * .985: continue
                nx, ny = -dy / l, dx / l; mx, my = (p0.x + p1.x) / 2, (p0.y + p1.y) / 2
                if not U.contains(Point(mx + nx * .1, my + ny * .1)): nx, ny = -nx, -ny
                if s.gl.distance(Point(mx, my)) < w / 2 + .1: continue
                k, lab, col = kinds[n % len(kinds)]
                for gp in (.004, .03, .06, .1):
                    o = s.mk(r, k, lab, w, d, h, mx + nx * (d / 2 + gp), my + ny * (d / 2 + gp), math.atan2(nx, -ny), col, **kw); e = s.ok(o, front)
                    if e != '방 밖': break
                if not e: s.put(o, front); n += 1
    return n
