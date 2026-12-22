# 5·4층이 같이 쓰는 도면 부품 v2 — v1에 6층 공통67_v2.py의 새 처리(바깥벽 안쪽 마감선 0.25·중정 둘레 의자·화장실 표지·경보기 자리)를 합침. 3F2F_v21_공통_안.py·검사.py·그림.py 가 부름
# 처음 글: 도면 부품(한 벌) — 바탕 읽기, 돌아간 네모, 자리 맞추기(settle), 걷는 거리(격자), 소방 자동 자리
# 좌표 = 평면(m) x, y(위 = 북). 게임 X = 260 + x, Z = 18 - y. 가구 앞쪽 = (sin a, -cos a) — a26 retail/fashion19.js·cinema/section12.js 와 같음
import json, math, heapq
import numpy as np, shapely
from scipy import ndimage as nd
from shapely.geometry import Polygon, box, Point, LineString
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import contains_xy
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
        for e in A['edges']:      # 남동 창고(42·43) 문: 휘어진 벽 옆이라 실제 폭 0.83 → 문을 y -9.02, 폭 0.94 로(양옆 짧은 벽 토막만 바뀜)
            if abs(e[0] - 312.25) < .02 and abs(abs(e[2]) - math.pi / 2) < .02:
                y = 18 - e[1]
                if abs(y + 9.67) < .05: e[1], e[3] = 18 + 9.6325, .285
                elif abs(y + 8.54) < .05: e[1], e[3] = 18 + 8.4825, .135
        for d in A['doors']:
            if abs(d[0] - 312.25) < .02 and abs(18 - d[1] + 9.117) < .02 and d[4] == 'card': d[1], d[3] = 18 + 9.02, .94
        P = json.load(open(REPO + f'lab/gpt/duet3/2F14F/{F}/plan_{F}.json'))['plan']
        s.zone, s.zk, s.zn = {}, {}, {}
        for z, i in zip(A['zones'], A['zoneIDs']):
            g = unary_union([poly(z[2])]); s.zone[i] = s.zone[i].union(g) if i in s.zone else g; s.zk[i] = {'lux': 'shop', 'jew': 'shop'}.get(z[0], z[0]); s.zn[i] = z[1]
        s.core = {}
        for k, i, n, p in A['cores']:
            side = {'A': '서', 'B': '동', 'SW': '서', 'SE': '동', 'S': '서'}.get(i, '서' if 'W' in i else '동')
            key = {'stair': f'계단 {i}', 'vest': f'{n} {i}', 'hall': n, 'shaft': '영화관 환기 샤프트' if i == 'C-PS' else f'설비·배관 샤프트({side})', 'esc': f'에스컬레이터({side})'}.get(k) or (f'{n}({side})' if k == 'wc' else f'{n} {i}')
            if key in s.core: key = f'{n}({i})'      # 4층은 동쪽 샤프트가 둘 — 이름이 같아 하나가 지워지던 것 막음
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
        s.col = [(X - 260, 18 - Zg) for X, Zg in [[273.9, -28.3], [273.9, -10.3], [291.9, -46.3], [300.9, 16.7], [309.9, -46.3], [327.9, -28.3]]]      # section12.js posts 4F·5F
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
    f = lambda y: 24.0 if 23.90 < y < 24.06 else 65.6 if 65.6 < y < 65.69 else y      # 북쪽 앵커 매장 앞 유리 양 끝이 7 cm 물러나 있던 것도 곧게
    for z in A['zones']:
        z[2] = [[[x, f(y)] for x, y in q] for q in z[2]] if isinstance(z[2][0][0], (list, tuple)) else [[x, f(y)] for x, y in z[2]]
    g_ = lambda u, v, k: next(((X, Y) for X, Y in ((15.2, 75.2), (64.8, 75.2)) if k == 'wc' and abs(u - X) < .13 and abs(v - Y) < .13), (u, v))      # 화장실 곡선 벽 끝을 EV 모서리에 맞춤
    keep, seg = [], {}
    for e in A['edges']:
        x, y, a, L = e[0] - 260, 18 - e[1], e[2], e[3]; p = [(x + k * math.cos(a) * L / 2, y + k * math.sin(a) * L / 2) for k in (-1, 1)]; q = [g_(u, f(v), e[5]) for u, v in p]
        if p == q: keep.append(e); continue
        if q[0][1] == q[1][1] and q[0][1] in (24.0, 65.6): seg.setdefault((e[4] < 0, e[4], e[5] if e[4] < 0 or q[0][1] != 24.0 else 'wall', q[0][1]), []).append(sorted(u for u, v in q)); continue
        dx, dy = q[1][0] - q[0][0], q[1][1] - q[0][1]; l = math.hypot(dx, dy)
        if l > .06: keep.append([260 + (q[0][0] + q[1][0]) / 2, 18 - (q[0][1] + q[1][1]) / 2, math.atan2(dy, dx), l, *e[4:]])
    for k, v in seg.items():
        v.sort(); m = [v[0][:]]
        for a, b in v[1:]:
            if a <= m[-1][1] + .08: m[-1][1] = max(m[-1][1], b)
            else: m.append([a, b])
        for a, b in m:
            if b - a > .02: keep.append([260 + (a + b) / 2, 18 - k[3], 0.0, b - a, k[1], k[2], '폄'])
    A['edges'] = keep
def P(o): return rect(o['x'], o['y'], o['a'], o['w'], o['d'])
def dseg(d, t=0.0): 
    c, n = rt(d['a']); h = d['w'] / 2 + t; return LineString([(d['x'] - c * h, d['y'] - n * h), (d['x'] + c * h, d['y'] + n * h)])

# ==================== 도면 만들기 ====================
COL = {'wood': '#C9B496', 'seat': '#8FA58C', 'steel': '#BFC6CA', 'rack': '#AEB6BA', 'toy': '#E3B98F', 'cloth': '#C8A6AE', 'shoe': '#B9A6C6', 'counter': '#B58D62', 'bench': '#D3B98A', 'plant': '#7E9270', 'kid': '#F0C66B', 'white': '#F1EEE7', 'dark': '#7A6A58', 'fire': '#C8102E'}
def leafgap(d, kind='ext'): return max({'card': (d['w'] / 2 if d['w'] > 1.2 else d['w']) + .3, 'fire': d['w'] / 2 + .3, 'ev': .8, 'wc': .7}.get(d['typ'], .3), .81 if kind == 'fire' else .41)      # RULES 6장: 문 열린 폭 + 0.3 m
WF = ('shelf', 'rack', 'cold', 'sink', 'oven', 'prep', 'gear', 'dish', 'work', 'hand')
H_ = math.pi / 2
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
            if d['typ'] == 'card':      # 여는 쪽: 창고 문 = 매장 쪽, 직원 칸(17·22·28·11)과 81·83 = 방 안쪽
                n = -math.sin(d['a']), math.cos(d['a']); inn = s.rooms[d['own']].contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)); own = str(d['own'])[3:]; d['leaf'] = (1 if inn else -1) * (1 if s.zk[d['own']] == 'staff' or own in ('81', '83') else -1)
                l = (d['w'] / 2 if d['w'] > 1.2 else d['w']) + .31; m_ = d['leaf'] * l / 2; s.keepz.append((rect(d['x'] + n[0] * m_, d['y'] + n[1] * m_, d['a'], d['w'] + .62, l), 'door:' + own + '문짝'))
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
                if b is None: b = s._zb[id(z)] = z.bounds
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
        if o['kind'] in ('isle', 'stage', 'cluster'):
            for q in s.objs:
                if q['room'] == r and s.issolid(q) and q['kind'] not in ('ext', 'fire', 'gate', 'mirror', 'net') and q['_g'].distance(g) < 1.185: return '섬 사이 1.2'
                if q['room'] == r and q['kind'] == 'mirror' and '바닥' in q['label'] and q['_g'].distance(g) < .3: return '바닥 거울 옆'
        if o['kind'] == 'shelf' and not o.get('staff'):
            for q in s.objs:
                if q['room'] == r and q['kind'] == 'swing' and q['_g'].distance(g) < .305: return '낮은 문 옆 0.3'
                if r == '2F-09' and q['room'] == r and q['kind'] == 'sofa' and q['_g'].distance(g) < .255: return '의자 옆 0.25'
        if o['kind'] == 'win':
            for q in s.objs:
                if q['room'] == r and q['kind'] in ('isle', 'stage', 'cluster') and q['_g'].distance(g) < 1.185: return '섬 사이 1.2'
        if o['kind'] not in ('ext', 'fire') and not o.get('wall'):
            for q in s.objs:
                if q['kind'] in ('ext', 'fire') and q['room'] == r and (q['_g'].distance(g) < (.51 if s.zk.get(r) in ('shop', 'store', 'staff', 'service') else .3) or s.strip(q, 1.0).intersects(g)): return '소화기 앞'
        if s.zk.get(r) == 'shop' and s.issolid(o):      # 피팅룸 옆 0.2
            for q in s.objs:
                if q['room'] == r and s.issolid(q) and (q['kind'] == 'fit') != (o['kind'] == 'fit') and q['_g'].distance(g) < (.41 if 'ext' in (o['kind'], q['kind']) or 'fire' in (o['kind'], q['kind']) else .21): return '피팅룸 옆 0.2'
        if o['kind'] in ('ext', 'fire'):
            for d in s.doors:
                if dseg(d).distance(g) < leafgap(d, o['kind']): return '문짝 폭 + 0.3'
            for q in s.objs:
                if s.issolid(q) and q['_g'].distance(g) < (.51 if s.zk.get(r) in ('shop', 'store', 'staff', 'service') else .3) and q['kind'] not in ('ext', 'fire'): return '물건 옆 0.3'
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
                x, y = loc(o, p['u'], p['v']); q = dict(room=o['room'], x=x, y=y, a=o['a'] + p.get('ra', 0), w=p['w'], d=p['d'], h=p['h'], kind=p['kind'], label=p['label'], id=p.get('id', o['id']), gid=o['gid'], col=p['col'], seat=p.get('seat', 0), new=o.get('new'), pull=p.get('pull', 0), unit=o['kind'], shop=o.get('shop'), sku=p.get('sku', ''), n=p.get('n', 0), src=o.get('src'), moved=o.get('moved', 0), mark=p.get('mark', False), wheel=p.get('wheel', 0)); q['_g'] = P(q); s.objs.append(q)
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
    def wall(s, o, front=.8, R=3, parts=None, must=True, solidwall=False, gap=.004, claims=True, keep=True, step=.08, noclaim=False, cf=None, accept=None):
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
        if R < .1: cand = cand[:2]
        for _, mx, my, nx, ny in cand:
            if solidwall and s.gl.distance(Point(mx, my)) < o['w'] / 2 + .05: why['유리벽'] = why.get('유리벽', 0) + 1; continue
            if solidwall and s.openside(mx, my, nx, ny): continue
            o['a'] = math.atan2(nx, -ny)
            for gp in ((gap,) if solidwall else (gap, .02, .04, .06, .09, .12)):
                o['x'], o['y'] = mx + nx * (o['d'] / 2 + gp), my + ny * (o['d'] / 2 + gp)
                e = s.ok(o, front, claims=claims, keep=keep)
                if e != '방 밖': break
            if not e and accept and not accept(o): e = '조건'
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
        for a, b in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):      # 나이트 걸음까지 — 비스듬한 길을 8 % 길게 재던 것을 3 % 안으로
            sl = lambda M, y, x: M[y:ok.shape[0] - a + y, max(0, -b) + x:ok.shape[1] - max(0, b) + x]
            A_ = sl(idx, 0, 0); B_ = sl(idx, a, b); m = (A_ >= 0) & (B_ >= 0)
            if a + abs(b) == 3: sg = 1 if b > 0 else -1; m &= sl(ok, 1, 0 if a == 2 else sg) & sl(ok, 1, sg) if a == 2 else sl(ok, 0, sg) & sl(ok, 1, sg)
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
                    if rm == '?' or s.zk[rm] in ('vest',) or t == '소화전' and rm == '7F-40' or t == '소화전' and s.zk[rm] == 'fnb' and pas == 0: continue      # 수유실·식당 앉는 벽은 비움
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
            for q_ in (r['privacy'], r['counter']): q_[e_] += -.27 if e_ == 2 else .27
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
            s.settle(s.mk(rm, 'sofa', '2인 소파', 1.4, .75, .75, f(8.52), 69.05, math.pi / 2 if m else -math.pi / 2, 'seat', seat=2), .5, R=.4)
            s.settle(s.mk(rm, 'pantry', '정수기·전자레인지·손 씻는 곳', .8, .5, 1.2, f(8.65), 71.0, math.pi / 2 if m else -math.pi / 2, 'white', new=3), .7, R=.35)
    def around(s, name, extra=(), skip=()):      # 중정 유리를 따라 도는 긴 의자·화분·쓰레기통(광수 12/22 "라인에 삥 둘러, 둥글게"). 앞 3 m 길이 남는 곳에만
        V = Polygon(max(big(s.corr).interiors, key=lambda r: Polygon(r).area)); V = V.buffer(-1.0).buffer(1.0); D_ = .115; cen = V.buffer(D_ + .225, quad_segs=24).exterior; L = cen.length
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
            m = 1 if c['side'] == '동' else -1; x0, x1 = (14.97, 19.03) if m < 0 else (60.97, 65.03); y0, y1 = 30.85, 46.15; xo = x0 if m < 0 else x1      # 9·8층 v2와 같은 줄(위아래 셔터가 맞음)
            for a_, b_ in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
                s.put(s.mk('복도', 'shutter', '에스컬 방화셔터 줄(연기 때 내려옴)', math.dist(a_, b_), .12, .3, (a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2, math.atan2(b_[1] - a_[1], b_[0] - a_[0]), '#8E24AA', ceil=True, new=12))
            for y, k in ((31.6, '남'), (45.4, '북')):
                s.put(s.mk('복도', 'wicket', f'에스컬 {k}쪽 옆 방화문 0.9(평소 닫힘, 안에서 밀면 큰 길 쪽으로 열림)', .9, .1, 2.1, xo, y, H_ * m, '#D32F2F', mark=True, new=12))
                for q in (-.55, .55): s.put(s.mk('복도', 'post', '방화 기둥 0.2(셔터 줄·문틀)', .2, .12, 2.65, xo, y + q, H_ * m, 'dark', mark=True, new=12))
            west = x0 < 40; rs = [(r['name'], r['door'][1]) for r in s.A['retail20'] if r['door'][0] >= 0 and (r['door'][0] < 40) == west and not r['id'].endswith('BK')] + ([('VIP 상담실', 55.52)] if s.F == '2F' and not west else [])
            for y in (y0 - 1.5, y1 + 1.5):      # 화살표 = 판이 걸린 자리에서 본 방향
                up, dn = [list(dict.fromkeys(n for n, v in rs if (v > y) == k)) for k in (True, False)]
                s.put(s.mk('복도', 'hang', f"천장 매단 안내판 \"{s.F[:-1]}층 · {' · '.join(dn)} ↓남 / {' · '.join(up)} ↑북\"", 2.4, .12, .6, (x0 + x1) / 2, y, 0, '#5B7894', ceil=True, z0=2.65, new=16, down=dn, up=up))
        for r in s.A['retail20']:
            if r['door'][0] < 0 or r['id'] == '7F-BK': continue
            d = next((d for d in s.doors if d['own'] == r['id'] and d['typ'] == 'open'), None)
            x, y, a = (d['x'], d['y'], d['a']) if d else (r['door'][0], r['door'][1], r['door'][4])
            s.put(s.mk('복도', 'shopsign', f"간판 {r['name']}", 2.4, .14, .5, x, y, a, '#8C6A43', ceil=True, z0=2.75, new=16, shop=r['id']))
    def fire_heads(s, kit=()):
        s.S, s.D, s.E, s.V = [], [], [], []; s.overhead()
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'shaft', 'outdoor'): continue
            for q in getattr(g, 'geoms', [g]):
                if q.area < 1: continue
                s.E += [dict(room=n, p=p) for p in s.cover(q, 6.5, 8.0)]
                if s.zk[n] not in ('stair', 'vest'):
                    Ub = s.usable(n).boundary; Ub = [Ub] if Ub.geom_type == 'LineString' else list(Ub.geoms); X = [bl.interpolate(i * .1) for bl in Ub for i in range(int(bl.length / .1))]; gg = s.gl.buffer(.3); hh = s.hard.buffer(.12).union(s.rim.buffer(OUTW + .08)); rb = s.rim.buffer(OUTW + .08)
                    bad_ = unary_union([gg] + ([rb] if s.F == '7F' else []) + [dseg(d).buffer(.46) for d in s.doors if d['typ'] != 'shaft' or 1] + [o['_g'].buffer(.36 if o.get('wall') else .32) for o in s.objs if (o.get('wall') or (s.issolid(o) or o['kind'] == 'mesh') and o['h'] > 1.75) and o['room'] == n])
                    ax, ay = np.array([e.x for e in X]), np.array([e.y for e in X]); m_ = contains_xy(q.buffer(.01), ax, ay) & contains_xy(hh, ax, ay) & ~contains_xy(bad_, ax, ay); ax, ay = ax[m_], ay[m_]
                    for p in s.cover(q, 11, 14):      # 유리·바깥 통유리 말고, 문틀에서 0.45·벽 부착물에서 0.35·키 큰 가구 뒤 말고
                        if any(v['room'] == n and math.dist(v['p'], p) < 4 for v in s.V): continue
                        ok_ = np.ones(len(ax), bool)
                        for v in s.V:
                            if v['room'] == n: ok_ &= np.hypot(ax - v['p'][0], ay - v['p'][1]) >= 4
                        if ok_.any(): i = np.where(ok_, np.hypot(ax - p[0], ay - p[1]), 1e9).argmin(); s.V.append(dict(room=n, p=[round(float(ax[i]), 3), round(float(ay[i]), 3)], z=2.2))
                        elif not any(v['room'] == n for v in s.V): s.V.append(dict(room=n, p=[round(p[0], 2), round(p[1], 2)], z=2.5, 자리='천장')); s.log.append(f'경보기 벽 자리 없음 → 천장 {n}')
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'stair', 'shaft', 'outdoor'): continue
            if n in s.pipes: g = g.difference(s.pipes[n])
            for q in getattr(g, 'geoms', [g]):
                if q.area < .3: continue
                s.S += [dict(room=n, p=p) for p in s.cover(q, 2.3, 3.0)]; s.D += [dict(room=n, p=p, 종류='정온식 열감지기' if s.zk[n] == 'kitchen' else '연기감지기') for p in s.cover(q, 6.0, 9.0)]
    def save(s, out, **k):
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
                 칸={n: dict(kind=s.zk[n], 이름=s.use[n][0], 구역=s.zn.get(n, ''), 쓰임=s.use[n][1], 면적=round(g.area, 1), poly=rnd(g)) for n, g in s.rooms.items() if n not in s.core},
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
      '데크': ('바깥용 나무 데크', '#8A6A4C', '무광', '골 난 나뭇결', .85, 0, '나뭇결 1장'), '유리': ('접합 강화 유리', '#BCC6C4', '유광', '-', .1, 0, '한 겹'), '월넛': ('월넛 무늬 칸막이(M5)', '#5B4636', '반무광', '나뭇결', .5, 0, '나뭇결 색만 바꿈'), '화단': ('돌 화단 + 풀', '#7E9270', '무광', '-', .9, 0, '낮은 풀 덩이 되풀이')}
SET = {'shop': (('바닥', '마루'), ('벽', '흰벽'), ('진열', '나무'), ('천장', '천장')), 'fnb': (('바닥', '돌'), ('벽', '흰벽'), ('붙박이·의자', '천'), ('탁자·주문대', '나무'), ('천장', '천장')), 'service': (('바닥', '푹신'), ('벽', '흰벽'), ('소파·의자', '천'), ('탁자·책장', '나무'), ('천장', '천장')), 'kitchen': (('바닥', '에폭'), ('벽', '위생'), ('설비·후드', '스텐'), ('천장', '위생')),
       'staff': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'store': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'corridor': (('바닥', '돌'), ('중정 쪽', '유리'), ('벤치', '나무'), ('천장', '천장')), 'outdoor': (('바닥', '데크'), ('벤치', '나무'), ('화단', '화단'), ('난간', '유리'))}
M_.update({'월넛마루': ('호두색 마루', '#7A5B42', '반무광', '나뭇결', .55, 0, '나뭇결에 색 곱함'), '밤마루': ('밤색 헤링본 마루', '#8A6A4C', '반무광', '나뭇결', .55, 0, '나뭇결에 색 곱함'), '회오크': ('회색 물들인 오크 마루', '#A9A196', '무광', '나뭇결', .6, 0, '나뭇결에 색 곱함'), '콘크': ('연마 콘크리트', '#A8A7A3', '반무광', '구름 얼룩', .5, 0, '구름 무늬 256 한 장'), '짙콘크': ('짙은 연마 콘크리트', '#6F7072', '반무광', '구름 얼룩', .55, 0, '구름 무늬에 색 곱함'), '고무': ('운동용 고무 바닥', '#4B4E50', '무광', '작은 점', .9, 0, '색만'), '베이지돌': ('베이지 돌 타일 600', '#D8CDBB', '반무광', '돌무늬', .5, 0, '타일 256에 색 곱함'), '흰타일': ('흰 큰 타일 800', '#E9E8E4', '반광', '줄눈 2 mm', .35, 0, '타일 256에 색 곱함'), '장미카펫': ('짧은 털 카펫(연장미색)', '#CDB1AC', '무광', '짧은 털', .95, 0, '천 짜임에 색 곱함'), '풀카펫': ('짧은 털 카펫(풀빛)', '#7F9174', '무광', '짧은 털', .95, 0, '천 짜임에 색 곱함'), '테라조': ('밝은 테라초', '#DAD5CB', '반광', '작은 돌 조각', .4, 0, '테라초 256 한 장'),
  '회벽': ('연회색 도장', '#DDDDDA', '무광', '민무늬', .85, 0, '색만'), '모래벽': ('모래색 미장', '#DDD0BC', '무광', '잔결', .92, 0, '색만'), '솔벽': ('짙은 솔잎색 판', '#3F5548', '무광', '세로 골', .7, 0, '골 무늬 한 장'), '남벽': ('짙은 남색 판', '#2F3A4A', '무광', '세로 골', .7, 0, '골 무늬 한 장'), '합판벽': ('자작 합판', '#D9C4A0', '반무광', '나뭇결', .6, 0, '나뭇결에 색 곱함'), '벽돌벽': ('흰 칠 벽돌', '#E3DED5', '무광', '벽돌 줄눈', .9, 0, '벽돌 256 한 장'), '분벽': ('연분홍 미장', '#EBD9D3', '무광', '잔결', .92, 0, '색만'), '철망벽': ('검은 철망 + 회색 판', '#5A5D60', '무광', '그물', .6, .5, '그물 투명 그림 한 장'),
  '검철': ('검정 분체 도장 철', '#2F3032', '무광', '민무늬', .55, .6, '색만'), '월넛장': ('호두나무', '#6B4B35', '반무광', '나뭇결', .5, 0, '나뭇결에 색 곱함'), '흰철': ('흰 분체 도장 철', '#ECEBE7', '무광', '민무늬', .5, .3, '색만'), '황동': ('무광 황동 + 유리', '#B08D57', '헤어라인', '가는 결', .35, .85, '금속 재질 한 벌'), '자작': ('자작나무', '#DCC8A4', '반무광', '나뭇결', .6, 0, '나뭇결에 색 곱함'), '스틸장': ('회색 철 + 물푸레', '#9CA2A5', '반무광', '가는 결', .45, .6, '금속 재질 한 벌'), '노출천장': ('검게 칠한 트인 천장', '#3A3B3D', '무광', '민무늬', .95, 0, '색만'), '흰노출': ('희게 칠한 트인 천장', '#E4E3DF', '무광', '민무늬', .95, 0, '색만')})
_ms = {'5F-02': ('고무', '회벽', '검철', '노출천장'), '5F-04': ('짙콘크', '솔벽', '스틸장', '노출천장'), '5F-07': ('회오크', '합판벽', '검철', '노출천장'), '5F-10': ('콘크', '벽돌벽', '흰철', '흰노출'), '5F-19': ('월넛마루', '모래벽', '월넛장', '천장'), '5F-30': ('밤마루', '남벽', '황동', '천장'), '5F-33': ('마루', '흰벽', '자작', '천장'), '5F-35': ('풀카펫', '흰벽', '월넛장', '천장'), '5F-38': ('짙콘크', '회벽', '흰철', '노출천장'), '5F-39': ('회오크', '솔벽', '자작', '천장'),
       '4F-02': ('흰타일', '흰벽', '흰철', '천장'), '4F-04': ('장미카펫', '분벽', '황동', '천장'), '4F-07': ('마루', '모래벽', '자작', '천장'), '4F-10': ('테라조', '흰벽', '스틸장', '천장'), '4F-19': ('콘크', '회벽', '검철', '흰노출'), '4F-30': ('밤마루', '벽돌벽', '월넛장', '노출천장'), '4F-33': ('짙콘크', '남벽', '스틸장', '노출천장'), '4F-35': ('흰타일', '회벽', '스틸장', '흰노출'), '4F-38': ('테라조', '합판벽', '흰철', '흰노출'), '4F-39': ('테라조', '합판벽', '흰철', '흰노출')}
M_.update({'베이지카펫': ('베이지 울 카펫', '#D8CBB6', '무광', '짧은 털 결', .97, 0, '카펫 결 256 한 장에 색 곱함'), '재카펫': ('재회색 울 카펫', '#A7A29A', '무광', '짧은 털 결', .97, 0, '카펫 결에 색 곱함'), '남카펫': ('짙은 남색 카펫', '#2B3442', '무광', '짧은 털 결', .97, 0, '카펫 결에 색 곱함'), '트래버틴': ('트래버틴 큰 판', '#DCCFB8', '반무광', '가로 돌결', .45, 0, '돌결 512 한 장'), '흰대리석': ('흰 대리석 큰 판', '#ECE8E1', '유광', '가는 회색 결', .25, 0, '대리석 512 한 장'), '검대리석': ('짙은 밤색 대리석', '#3A302B', '유광', '금빛 결', .25, 0, '대리석에 색 곱함'), '월넛벽': ('호두나무 판벽', '#6B4B35', '반무광', '세로 나뭇결', .5, 0, '나뭇결에 색 곱함'), '스웨벽': ('모래색 스웨이드 벽지', '#CDBBA2', '무광', '부드러운 결', .95, 0, '색만'), '청동': ('청동 + 유리', '#7A5C3E', '헤어라인', '가는 결', .35, .85, '금속 재질 한 벌'), '부클레': ('크림 부클레 천', '#E6DDCD', '무광', '몽글한 실 결', .95, 0, '천 결 256 한 장'), '밤벽': ('밤색 세로 골 판', '#5A4436', '무광', '세로 골', .7, 0, '골 무늬 한 장'), '연장미벽': ('재 섞인 장미색 도장', '#D9C6C0', '무광', '민무늬', .88, 0, '색만')})
_ms = {'3F-02': ('회오크', '연장미벽', '황동', '천장'), '3F-04': ('트래버틴', '모래벽', '월넛장', '천장'), '3F-07': ('밤마루', '분벽', '흰철', '천장'), '3F-10': ('재카펫', '월넛벽', '황동', '천장'), '3F-19': ('마루', '모래벽', '월넛장', '천장'), '3F-30': ('콘크', '흰벽', '자작', '흰노출'), '3F-33': ('테라조', '스웨벽', '월넛장', '천장'), '3F-35': ('회오크', '모래벽', '검철', '천장'), '3F-38': ('짙콘크', '회벽', '스틸장', '노출천장'), '3F-39': ('짙콘크', '회벽', '스틸장', '노출천장'),
       '2F-02': ('검대리석', '스웨벽', '청동', '천장'), '2F-04': ('남카펫', '월넛벽', '청동', '천장'), '2F-07': ('트래버틴', '남벽', '황동', '천장'), '2F-09': ('흰대리석', '연장미벽', '황동', '천장'), '2F-20': ('흰대리석', '월넛벽', '청동', '천장'), '2F-31': ('밤마루', '밤벽', '월넛장', '천장'), '2F-34': ('트래버틴', '스웨벽', '월넛장', '천장'), '2F-36': ('베이지카펫', '남벽', '황동', '천장'), '2F-39': ('월넛마루', '회벽', '검철', '천장'), '2F-40': ('월넛마루', '회벽', '검철', '천장')}
MSH = {k: (('바닥', a), ('벽', b), ('진열', c), ('천장', d)) for k, (a, b, c, d) in _ms.items()}
_b = [('피팅룸 커튼', '두꺼운 겹 커튼(바닥에서 5 cm)', '#A69886', '비치지 않음'), ('피팅 가림판', '매장 벽과 같은 색 불투명 판 2.1 m', '-', '바닥에 고정'), ('전신 거울', '은경 유리 + 샴페인 금속 테', '#CFE0E8', '비침은 어두운 판 한 장으로'), ('낮은 신발 거울', '은경 유리 + 호두나무 받침, 양면 12도 기울임', '#CFE0E8', '높이 0.6'), ('발 재는 기계', '회색 분체 도장 + 유리 발판', '#BFC6CA', '화면은 빈 색'), ('도난 방지 기둥', '투명 아크릴 + 회색 받침', '#D9DDDF', '로고 없음'), ('직원용 낮은 문 1.0', '계산대와 같은 나무, 두 짝', '-', '저절로 닫힘'), ('계산대', '나무 몸통 + 돌 상판', '#B58D62', '매장 진열 재질에 맞춤')]
SPM = {'3F': [], '2F': [('11', 'VIP 상담실 바닥', '베이지 울 카펫', '#D8CBB6', '참고 그림 R03'), ('11', 'VIP 상담실 벽', '호두나무 판벽', '#6B4B35', ''), ('11', '소파·상담 의자', '크림 부클레 천 + 청동 다리', '#E6DDCD', ''), ('11', '입구 가림벽 2.0·가림판 1.75', '호두나무 판, 속 찬 판', '#5B4636', '비치지 않음'), ('11', '보안 수납장·보안 보관장', '짙은 밤색 가죽 씌운 쇠 장 + 청동 손잡이', '#5B5148', '잠금 표시만'), ('11', '찻잔대', '대리석 상판 + 호두나무', '#6B4B35', ''), ('04', '유리 진열장·시계 진열장', '접합 강화 유리 + 청동 테 + 스웨이드 바닥', '#7A5C3E', '유리는 한 겹')], '둘 다': [('매장', *q) for q in _b] + [('복도', '중정 긴 의자', '둥글게 휜 오크 + 샴페인 금속 다리', '#D3B98A', '유리 곡선을 따라감')]}
FLC = {'3F': '#B07D74', '2F': '#A88B5E'}
VIPM = (('바닥', '베이지카펫'), ('벽', '월넛벽'), ('소파·의자', '부클레'), ('탁자·장', '월넛장'), ('천장', '천장'))
def tables(D, DIR, F, styles):
    L = [f'# {F} v2.1 재질표 (안.py가 만듦)', '', '매장 벽·포인트 색은 a26 매장 색 그대로(표 끝 칸). 나머지는 팀이 고른 값.', '', '| 칸 | 이름 | 부위 | 재료 | 색 | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 | a26 매장 색 |', '|---|---|---|---|---|---|---|---:|---:|---|---|']
    for n, r in D['칸'].items():
        for b, m in (MSH[n] if n in MSH else VIPM if 'VIP' in r['이름'] else (('바닥', '비닐'), ('벽', '흰벽'), ('소파·의자', '천'), ('탁자', '나무'), ('천장', '천장')) if '휴게' in r['이름'] else SET[r['kind']]): q = M_[m]; L.append(f"| {n} | {r['이름']} | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | {styles.get(n, '')} |")
    for b, m in (('화장실·EV 홀 바닥', '돌'), ('화장실 벽', '위생'), ('화장실 칸막이·가림벽', '월넛'), ('화장실 세면대 상판', '돌'), ('화장실·EV 홀 천장', '천장'), ('EV 홀 벤치', '나무')): q = M_[m]; L.append(f"| 코어 | - | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | |")
    X_ = {'stair': (('바닥·디딤판', '회색 테라초 + 미끄럼 막이', '#A9A49A'), ('손잡이', '샴페인 금속(양쪽)', '#A88B5E')), 'vest': (('바닥', '회색 테라초', '#A9A49A'), ('문', '회색 분체도장 방화문', '#8F8C86')), 'ev': (('문·카', '샴페인 스테인리스', '#B8A98C'),), 'esc': (('디딤판', '알루미늄 홈', '#9A9A98'), ('옆판', '투명 유리 + 검은 손잡이', '#DDE6E8')), 'hall': (('벽', '흰 도장 + 층색 띠', '#EEEBE5 / ' + FLC[F]),), 'wc': (('바닥·세면대 상판', '그리지 돌 타일', '#CFC8BC'), ('칸막이·가림벽', '월넛 무늬(M5)', '#5B4636')), 'shaft': (('점검문', '회색 분체도장', '#8F8C86'),)}
    L += ['', f'층색 = {FLC[F]}(디자인_기준서.md) — 안내판 바탕·EV 홀 띠', '', '| 코어 칸 | 부위 | 재료 | 색 |', '|---|---|---|---|'] + [f'| {n} | {b} | {m} | {c} |' for n, r in D['코어'].items() for b, m, c in X_[r['kind']]]
    open(DIR + f'{F}_v2.1_재질표.md', 'w').write('\n'.join(L) + '\n')
    L = ['', '## 특별한 가구·칸의 재질', '', '| 칸 | 무엇 | 재료 | 색 | 메모 |', '|---|---|---|---|---|'] + [f'| {F}-{q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} |' for q in SPM[F] + SPM['둘 다']]
    open(DIR + f'{F}_v2.1_재질표.md', 'a').write('\n'.join(L) + '\n')
    K = {}
    for o in D['objs']:
        if o.get('fire') or o['kind'] in ('exitsign', 'guide', 'turn', 'wheel', 'queue'): continue
        k = (o['label'].split('(')[0], round(o['w'], 1), round(o['d'], 1)); K[k] = K.get(k, 0) + 1
    L = [f'# {F} v2.1 가구·설비 개수표 (안.py가 만듦)', '', f'모두 {sum(K.values())}개, 크기까지 다른 종류 {len(K)}가지. 같은 모양은 3D에서 한 번 만들어 되풀이.', '', '| 이름 | 폭×깊이(m) | 개수 |', '|---|---|---:|'] + [f'| {k[0]} | {k[1]}×{k[2]} | {n} |' for k, n in sorted(K.items(), key=lambda t: -t[1])]
    open(DIR + f'{F}_v2.1_종류표.md', 'w').write('\n'.join(L) + '\n')

def cov(s, r): return unary_union([o['_g'] for o in s.objs if o['room'] == r and (s.issolid(o) or o.get('scene'))]).area / s.rooms[r].area
def fillwall(s, r, lab, col, d=.4, h=2.1, new=6):
    """단단한 벽(유리·트인 곳 말고)의 빈 자리에 벽 진열을 이어 붙임. 앞 1.0"""
    U = s.usable(r); n = 0
    for w in (1.2, .9, .6):
        for pg_ in getattr(U, 'geoms', [U]):
            ring = pg_.exterior; L = ring.length
            for i in range(int(L / .15)):
                p = ring.interpolate(i * .15)
                if s.gl.distance(p) < w / 2 + .1: continue
                o = s.mk(r, 'shelf', lab, w, d, h, p.x, p.y, 0, col, new=new)
                if s.wall(o, front=1.0, R=.03, must=False, solidwall=True, step=.03): n += 1
    return n
def fillwin(s, r, want=.22, top=99, d=.6, away=0):
    """휑한 매장만: 앞 유리 안쪽에 낮은 쇼윈도 단(0.4)을 1.2 넘게 띄워 놓음 — 유리는 그대로, 안이 보임"""
    U = s.usable(r); n = 0
    for w in (1.5, 1.2):
        for pg_ in getattr(U, 'geoms', [U]):
            ring = pg_.exterior; L = ring.length
            for i in range(int(L / .2)):
                if cov(s, r) >= want or n >= top: return n
                p = ring.interpolate(i * .2)
                if s.gl.distance(p) > .1 or s.hard.distance(p) < .6: continue
                o = s.mk(r, 'win', '쇼윈도 낮은 단(높이 0.4, 모형 2)', w, d, .4, p.x, p.y, 0, '#E8DDD0', new=6)
                if away and any(q['own'] == r and q['typ'] == 'open' and dseg(q).distance(p) < away + w / 2 for q in s.doors): continue
                q = [b for b in s.objs if b['room'] == r and b['kind'] == 'win']
                if q and min(b['_g'].distance(p) for b in q) < 1.2 + w / 2: continue
                if s.wall(o, front=1.0, R=.03, must=False, step=.03): n += 1
    return n
def fillshop(s, r, items, want=.25, a0=None):
    """남은 빈자리(둘레 1.2 이상)에 낮은 섬을 줄 맞춰 채움. items = [(이름, 폭, 깊이, 높이)] 큰 것부터"""
    n = 0
    if a0 is None: a0 = next((o['a'] for o in s.objs if o['room'] == r and o['kind'] == 'isle'), 0)
    U = s.usable(r); c0 = cov(s, r); c, si = rt(a0); cx, cy = U.centroid.x, U.centroid.y; R_ = math.hypot(U.bounds[2] - U.bounds[0], U.bounds[3] - U.bounds[1]) / 2
    vv, uu = np.meshgrid(np.arange(-R_, R_, .1), np.arange(-R_, R_, .1), indexing='ij'); vv, uu = vv.ravel(), uu.ravel(); X, Y = cx + uu * c - vv * si, cy + uu * si + vv * c
    for lab, w, d, h in items:
        while c0 < want:
            bad = unary_union([o['_g'].buffer(1.19) for o in s.objs if o['room'] == r and s.issolid(o) and o['kind'] not in ('ext', 'fire', 'gate', 'mirror')]); free = U.buffer(-1.15).difference(bad); hit = False
            m = contains_xy(free.buffer(-min(w, d) / 2 + .02), X, Y)
            isl = [o['_g'] for o in s.objs if o['room'] == r and o['kind'] in ('isle', 'stage')]; cand = []
            for x, y in zip(X[m], Y[m]):
                o = s.mk(r, 'isle', lab, w, d, h, float(x), float(y), a0, 'cloth', new=new_); g = P(o)
                if not free.buffer(.01).contains(g) or s.ok(o): continue
                cand.append((round(min((q.distance(g) for q in isl), default=0), 1), len(cand), o))      # 있는 섬 바로 옆(1.2)부터 붙여 줄을 맞춤
                if cand[-1][0] <= 1.3: break
            if cand: s.put(min(cand, key=lambda t: t[:2])[2]); n += 1; hit = True; c0 = cov(s, r)
            if not hit: break
    return n
new_ = 6
def growisle(s, r, want=.215, angs=(None,)):
    """아직 휑하면 새로 채운 섬을 정해진 크기로 키움(사이 1.2 지킴)"""
    for o in [o for o in s.objs if o['room'] == r and o['kind'] == 'isle' and (o.get('new') == 6 and o.get('unit') is None or len(angs) > 1 and sum(q['gid'] == o['gid'] for q in s.objs) == 1)]:
        for w, d in ((2.4, 1.2), (1.8, 1.2), (1.8, .9), (1.5, 1.2), (1.5, .9), (1.2, 1.2), (1.2, .9)):
            if cov(s, r) >= want: return
            if w * d <= o['w'] * o['d'] + .01: continue
            q0 = dict(o); s.objs.remove(o); ok = False
            for da, dx, dy in sorted(((da, dx, dy) for da in angs for dx in np.arange(-1.2, 1.21, .15) for dy in np.arange(-1.2, 1.21, .15)), key=lambda q: math.hypot(q[1], q[2])):
                o.update(w=w, d=d, x=q0['x'] + dx, y=q0['y'] + dy, a=q0['a'] if da is None else da)
                if not s.ok(o) and s.usable(r).buffer(-1.0).contains(P(o)): ok = True; break
            if not ok: o.update(q0); s.objs.append(o); continue
            o['_g'] = P(o); s.objs.append(o); break

def peek(s, r, objs, fits, keep=False):
    """커튼을 열었을 때 문·앞 유리 밖·계산대에서 피팅룸 안이 보이는 줄의 비율 (v1 검사기와 같은 눈 자리, 눈높이 1.5)"""
    if not hasattr(s, '_hb'): s._hb = s.hard.buffer(.05); shapely.prepare(s._hb)
    ob = unary_union([o['_g'] for o in objs if o['h'] >= 1.5 and o['kind'] != 'fit'] + [Point(0, 0)]); vis = []; d = next(d for d in s.doors if d['own'] == r and d['typ'] == 'open'); c_ = rt(d['a'])
    if not hasattr(s, '_eye'): s._eye = {}
    if r not in s._eye:
        P1 = [(d['x'] + c_[0] * k * .4, d['y'] + c_[1] * k * .4) for k in (-2, -1, 0, 1, 2)]; gl = s.gl.intersection(s.usable(r).boundary.buffer(.2)); P2 = []
        for l_ in getattr(gl, 'geoms', [gl]):
            for i in range(int(l_.length / .3)):
                p = l_.interpolate(i * .3); z = [Point(p.x + dx * 1.2, p.y + dy * 1.2) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))]; z = [q for q in z if s.corr.contains(q)]
                if z: P2.append((z[0].x, z[0].y))
        s._eye[r] = P1 + P2
    E = s._eye[r] + [loc(o, u, .6) for o in objs if o['kind'] == 'counter' for u in (-.6, 0, .6)]; n = m = 0
    for f in fits:
        shell = unary_union([LineString([loc(f, a, b), loc(f, a2, b2)]) for a, b, a2, b2 in ((-f['w'] / 2, f['d'] / 2, -f['w'] / 2, -f['d'] / 2), (-f['w'] / 2, -f['d'] / 2, f['w'] / 2, -f['d'] / 2), (f['w'] / 2, -f['d'] / 2, f['w'] / 2, f['d'] / 2))] + [o['_g'].buffer(-.03) for o in fits if o is not f])
        L_ = shapely.linestrings([[p, (f['x'], f['y'])] for p in E]); see = ~(shapely.intersects(L_, shell) | shapely.intersects(L_, ob) | shapely.intersects(L_, s._hb)); vis += list(L_[see]); n += int(see.sum()); m += len(E)
    return (n, m, np.array(vis, dtype=object)) if keep else n / max(m, 1)
def hole(s, r):
    """매장 안에서 가장 큰 빈 동그라미(지름, 가운데) — 0.1 m 격자"""
    U = s.usable(r); x0, y0, x1, y1 = U.bounds; X, Y = np.meshgrid(np.arange(x0, x1, .1), np.arange(y0, y1, .1)); X, Y = X.ravel(), Y.ravel(); m = contains_xy(U, X, Y); X, Y = X[m], Y[m]
    ob = unary_union([o['_g'] for o in s.objs if o['room'] == r and (s.issolid(o) or o['kind'] in ('queue', 'turn', 'golf'))] + [U.boundary, unary_union([rect(d['x'], d['y'], d['a'], d['w'], .1) for d in s.doors if d['own'] == r])]); D = shapely.distance(shapely.points(X, Y), ob); return X, Y, D
def fillholes(s, r, lab, lim=3.7):
    n = 0; skip = []
    for _ in range(12):
        X, Y, D = hole(s, r); D = D.copy()
        for x, y in skip: D[np.hypot(X - x, Y - y) < .6] = 0
        k = D.argmax()
        if 2 * D[k] < lim: return n
        a0 = next((o['a'] for o in s.objs if o['room'] == r and o['kind'] == 'isle'), 0); hit = False
        for w, d in ((2.4, 1.2), (1.8, 1.2), (1.8, .9), (1.5, .9), (1.2, .9), (1.2, .6), (.9, .6), (.6, .6)):
            for da in (0, .4, .8, 1.2, H_):
                o = s.mk(r, 'isle', lab, w, d, 1.0, float(X[k]), float(Y[k]), a0 + da, 'cloth', new=6)
                if s.settle(o, R=.6, step=.1, must=False): hit = True; break
            if hit: break
        if hit: n += 1
        else: skip.append((X[k], Y[k]))
    return n
