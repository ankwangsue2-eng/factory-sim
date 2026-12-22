# 3·2층이 같이 쓰는 도면 부품 — 5·4층 5F4F_v1_공통_부품.py(12/22 19:12 판)를 베껴 와 고침(원본은 안 고침). 3F2F_v1_공통_안.py·검사.py·그림.py 가 부름
# 처음 글: 도면 부품(한 벌) — 바탕 읽기, 돌아간 네모, 자리 맞추기(settle), 걷는 거리(격자), 소방 자동 자리
# 좌표 = 평면(m) x, y(위 = 북). 게임 X = 260 + x, Z = 18 - y. 가구 앞쪽 = (sin a, -cos a) — a26 retail/fashion19.js·cinema/section12.js 와 같음
import json, math, heapq
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon, box, Point, LineString
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import contains_xy
REPO = '/home/claude/factory-sim/'
WALL = 0.055          # 벽 두께 0.11의 반 (a26 edges)
OUTW = 0.252          # 바깥벽 안쪽 마감면(바닥판 끝에서) — a26 packs/commons.js: 0.13 안쪽에 두께 0.24 돌벽. edges 목록에는 없음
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
        P = json.load(open(REPO + f'lab/gpt/duet3/2F14F/{F}/plan_{F}.json'))['plan']
        for e in A['edges']:      # 남동 창고(42·43) 문: 휘어진 벽 옆이라 실제 폭 0.83 → 문을 y -9.02, 폭 0.94 로(양옆 짧은 벽 토막만 바뀜)
            if abs(e[0] - 312.25) < .02 and abs(abs(e[2]) - math.pi / 2) < .02:
                y = 18 - e[1]
                if abs(y + 9.67) < .05: e[1], e[3] = 18 + 9.6325, .285
                elif abs(y + 8.54) < .05: e[1], e[3] = 18 + 8.4825, .135
        for d in A['doors']:
            if abs(d[0] - 312.25) < .02 and abs(18 - d[1] + 9.117) < .02 and d[4] == 'card': d[1], d[3] = 18 + 9.02, .94
        s.zone, s.zk, s.zn = {}, {}, {}
        for z, i in zip(A['zones'], A['zoneIDs']):
            g = unary_union([poly(z[2])]); s.zone[i] = s.zone[i].union(g) if i in s.zone else g; s.zk[i] = {'lux': 'shop', 'jew': 'shop'}.get(z[0], z[0]); s.zn[i] = z[1]
        s.core = {}
        for k, i, n, p in A['cores']:
            side = {'A': '서', 'B': '동', 'SW': '서', 'SE': '동', 'S': '서'}.get(i, '서' if 'W' in i else '동')
            key = {'stair': f'계단 {i}', 'vest': f'{n} {i}', 'hall': n, 'shaft': '영화관 환기 샤프트' if i == 'C-PS' else f'설비·배관 샤프트({side})', 'esc': f'에스컬레이터({side})'}.get(k) or (f'{n}({side})' if k == 'wc' else f'{n} {i}')
            s.core[key] = dict(g=poly(p), kind=k, id=i, side=side)
        cor = unary_union([poly(q) for q in P['corridor']]); solid = unary_union([poly(p) for p in A['solids']])
        used = unary_union([g for i, g in s.zone.items()] + [c['g'] for c in s.core.values()] + [solid])
        s.corr = unary_union([g for g in getattr(cor.difference(used.buffer(.004)).buffer(.004), 'geoms', [cor.difference(used.buffer(.004)).buffer(.004)]) if g.area > .5]); s.solid = solid
        s.plate = unary_union([used, cor]).buffer(.01).buffer(-.01)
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
def P(o): return rect(o['x'], o['y'], o['a'], o['w'], o['d'])
def dseg(d, t=0.0): 
    c, n = rt(d['a']); h = d['w'] / 2 + t; return LineString([(d['x'] - c * h, d['y'] - n * h), (d['x'] + c * h, d['y'] + n * h)])

# ==================== 도면 만들기 ====================
COL = {'wood': '#C9B496', 'seat': '#8FA58C', 'steel': '#BFC6CA', 'rack': '#AEB6BA', 'toy': '#E3B98F', 'cloth': '#C8A6AE', 'shoe': '#B9A6C6', 'counter': '#B58D62', 'bench': '#D3B98A', 'plant': '#7E9270', 'kid': '#F0C66B', 'white': '#F1EEE7', 'dark': '#7A6A58', 'fire': '#C8102E'}
def leafgap(d): return {'card': (d['w'] / 2 if d['w'] > 1.2 else d['w']) + .3, 'fire': d['w'] / 2 + .3, 'open': .8, 'wc': .8, 'ev': .8}.get(d['typ'], .3)      # RULES 6장: 문 열린 폭 + 0.3 m
WF = ('shelf', 'rack', 'cold', 'sink', 'oven', 'prep', 'gear', 'dish', 'work', 'hand')
class Plan(Floor):
    def __init__(s, F):
        super().__init__(F); s.objs, s.claims, s.keepz, s.log = [], [], [], []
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
        if r not in s._u:
            s._u[r] = s.rooms[r].buffer(-WALL, join_style=2)
            if s.zk[r] in ('shop', 'store', 'staff', 'service'): g = s._u[r].difference(LineString(s.plate.exterior.coords).buffer(OUTW)).buffer(-.004).buffer(.004); s._u[r] = big(g) if g.geom_type != 'Polygon' else g
        return s._u[r]
    def slides(s):
        for d in s.doors:
            if d['typ'] == 'wc' and d['w'] == 1.04:      # 문을 0.2 옆으로 → 벽 속 포켓 1.1 확보
                m = 1 if d['x'] < 40 else -1; d['x'] = round(d['x'] + .2 * m, 3); d['slide'] = '자동 미닫이(벽 속 포켓)'; d['pocket'] = [round(d['x'] - m * .52, 3), d['y'], round(d['x'] - m * (.52 + 1.09), 3), d['y']]
    def keep_doors(s):
        s.slides()
        s.keepz = []
        for d in s.doors:
            dep = {'open': 1.5, 'card': .95, 'fire': 1.4, 'wc': 1.4, 'ev': 2.2, 'shaft': .8, 'slide': 1.2, 'auto': 1.4}[d['typ']]
            s.keepz.append((rect(d['x'], d['y'], d['a'], d['w'], 2 * dep), 'door:' + str(d['own']) + d['typ']))
            if d['typ'] == 'card':      # 문짝이 열리는 쪽(창고 밖)은 양옆 0.3, 끝 0.3 더 비움
                for sd in (1, -1):
                    nx, ny = -math.sin(d['a']) * sd, math.cos(d['a']) * sd; rm = s.at(d['x'] + nx * .5, d['y'] + ny * .5); l = (d['w'] / 2 if d['w'] > 1.2 else d['w']) + .33
                    if s.zk.get(rm) == 'shop': s.keepz.append((rect(d['x'] + nx * l / 2, d['y'] + ny * l / 2, d['a'], d['w'] + .66, l), 'door:' + str(d['own']) + '문짝'))
    def issolid(s, o): return not (o.get('wall') or o.get('mark') or o.get('ceil'))
    def hit(s, g, skip=(), claims=True, keep=True):
        for q in s.objs:
            if s.issolid(q) and q['gid'] not in skip and q['_g'].intersects(g) and q['_g'].intersection(g).area > 2e-4: return q['label'] + q['id']
        for x, y in s.col:
            if Point(x, y).distance(g) < .33 + .02: return '기둥'
        if keep:
            for z, n in s.keepz:
                if z.intersection(g).area > 1e-3: return n
        if claims:
            for z, n in s.claims:
                if n not in skip and z.intersection(g).area > 2e-3: return '앞자리 ' + n
        return None
    def freezone(s, r, gid, claims, keep):
        """빠른 거르기: 이 방에서 비어 있는 바닥(물건·문 앞·앞자리 뺀 것). 물건 수가 그대로면 다시 안 셈"""
        k = (r, gid if any(n == gid for z, n in s.claims) else None, claims, keep, len(s.objs), len(s.claims), len(s.keepz), id(s.objs[-1]) if s.objs else 0)
        if not hasattr(s, '_fz'): s._fz = {}
        if k not in s._fz:
            if len(s._fz) > 40: s._fz.clear()
            U = s.usable(r); so = [q['_g'] for q in s.objs if s.issolid(q) and q['_g'].intersects(U)] + [Point(c).buffer(.35) for c in s.col if Point(c).distance(U) < 1]
            b = U.difference(unary_union(so)) if so else U
            a = b.difference(unary_union([Polygon()] + [z for z, n in s.keepz if keep and z.intersects(U)] + [z for z, n in s.claims if claims and n != gid and z.intersects(U)]))
            s._fz[k] = (prep(a.buffer(.012)), prep(b.buffer(.02)))
        return s._fz[k]
    def quick(s, o, front, backc, claims, keep):
        a, b = s.freezone(o['room'], o.get('gid'), claims, keep)
        if not a.contains(rect(o['x'], o['y'], o['a'], max(o['w'] - .02, .01), max(o['d'] - .02, .01))): return False
        for dep, sd in ((front, 1), (backc, -1)):
            if dep and not b.contains(rect(*loc(o, 0, sd * (o['d'] / 2 + dep / 2)), o['a'], max(o['w'] - .12, .02), dep - .06)): return False
        return True
    def strip(s, o, dep, side=1, inset=.03): return rect(*loc(o, 0, side * (o['d'] / 2 + dep / 2)), o['a'], o['w'] - 2 * inset, dep)
    def ok(s, o, front=0, backc=0, tol=2e-4, claims=True, keep=True):
        g = P(o); r = o['room']
        if g.difference(s.usable(r)).area > tol: return '방 밖'
        h = s.hit(g, claims=claims, keep=keep)
        if h: return h
        if o['kind'] in WF:
            for q in s.objs:
                if q['room'] == r and q['kind'] in WF and q.get('src') != 'wc13' and abs(math.cos(o['a'] - q['a'])) < .5 and q['_g'].distance(g) < .305: return 'ㄱ자 모서리 0.3'
        if o['kind'] in ('isle', 'stage', 'cluster'):
            for q in s.objs:
                if q['room'] == r and s.issolid(q) and q['kind'] not in ('ext', 'fire', 'gate', 'mirror') and q['_g'].distance(g) < 1.185: return '섬 사이 1.2'
        if o['kind'] == 'win':
            for q in s.objs:
                if q['room'] == r and q['kind'] in ('isle', 'stage', 'cluster') and q['_g'].distance(g) < 1.185: return '섬 사이 1.2'
        if o['kind'] not in ('ext', 'fire') and not o.get('wall'):
            for q in s.objs:
                if q['kind'] in ('ext', 'fire') and q['room'] == r and (q['_g'].distance(g) < .3 or s.strip(q, 1.0).intersects(g)): return '소화기 앞'
        if o['kind'] in ('ext', 'fire'):
            for d in s.doors:
                if dseg(d).distance(g) < leafgap(d): return '문짝 폭 + 0.3'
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
            if dep: s.claims.append((s.strip(o, dep, sd), o['gid']))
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
            e = s.ok(o, front, backc, claims=claims, keep=keep) if s.quick(o, front, backc, claims, keep) else '자리 참'
            if not e:
                o['moved'] = round(math.hypot(o['x'] - x0, o['y'] - y0), 3); return s.put(o, front if cf is None else cf, backc if cf is None else (cf if backc else 0), parts)
            why[e] = why.get(e, 0) + 1
        o['x'], o['y'] = x0, y0
        if must: s.log.append(f"못 놓음 {o['room']} {o.get('id')} {o['label']} {sorted(why.items(), key=lambda t: -t[1])[:2]}")
        return None
    def wall(s, o, front=.8, R=3, parts=None, must=True, solidwall=False, gap=.004, claims=True, keep=True, step=.08, noclaim=False, cf=None):
        """벽에 등을 붙여 (x, y)에서 가장 가까운 자리에 놓음"""
        import shapely
        T = Point(o['x'], o['y']); U = s.usable(o['room']); cand = []
        if not hasattr(s, '_rg'): s._rg = {}
        for pi_, pg_ in enumerate(getattr(U, 'geoms', [U])):
            for ri_, ring in enumerate([pg_.exterior, *pg_.interiors]):
                L = ring.length; n = int(L / step); k = (o['room'], pi_, ri_, step)
                if n < 1: continue
                if k not in s._rg: tt = np.arange(n) * L / n; s._rg[k] = (tt, shapely.get_coordinates(shapely.line_interpolate_point(ring, tt)))
                tt, pp = s._rg[k]; dd = np.hypot(pp[:, 0] - T.x, pp[:, 1] - T.y)
                if R < .1:
                    if ring.distance(T) > R: continue
                    k0 = int(ring.project(T) / L * n); idx = np.array(sorted({(k0 + q) % n for q in (-1, 0, 1)}))
                else: idx = np.nonzero(dd <= R)[0]
                if not len(idx): continue
                h = o['w'] / 2; a = shapely.get_coordinates(shapely.line_interpolate_point(ring, (tt[idx] - h) % L)); b = shapely.get_coordinates(shapely.line_interpolate_point(ring, (tt[idx] + h) % L))
                dx, dy = b[:, 0] - a[:, 0], b[:, 1] - a[:, 1]; l = np.hypot(dx, dy); m = l >= o['w'] * .985
                idx, a, b, dx, dy, l = idx[m], a[m], b[m], dx[m], dy[m], l[m]
                if not len(idx): continue
                nx, ny = -dy / l, dx / l; mx, my = (a[:, 0] + b[:, 0]) / 2, (a[:, 1] + b[:, 1]) / 2
                fl = ~contains_xy(U, mx + nx * .1, my + ny * .1); nx = np.where(fl, -nx, nx); ny = np.where(fl, -ny, ny)
                cand += [(float(dd[q]), float(mx[w]), float(my[w]), float(nx[w]), float(ny[w])) for w, q in enumerate(idx)]
        cand.sort(); why = {}
        for _, mx, my, nx, ny in cand:
            if solidwall and s.gl.distance(Point(mx, my)) < o['w'] / 2 + .05: why['유리벽'] = why.get('유리벽', 0) + 1; continue
            if solidwall and s.openside(mx, my, nx, ny): continue
            o['a'] = math.atan2(nx, -ny)
            for gp in ((gap,) if solidwall else (gap, .02, .04, .06, .09, .12)):
                o['x'], o['y'] = mx + nx * (o['d'] / 2 + gp), my + ny * (o['d'] / 2 + gp)
                e = s.ok(o, front, claims=claims, keep=keep) if s.quick(o, front, 0, claims, keep) else '자리 참'
                if e not in ('방 밖', '자리 참'): break
            if not e: return s.put(o, 0 if noclaim else front if cf is None else cf, 0, parts)
            why[e] = why.get(e, 0) + 1
        o['x'], o['y'] = T.x, T.y
        if must: s.log.append(f"벽에 못 놓음 {o['room']} {o['label']} {len(cand)} {sorted(why.items(), key=lambda t: -t[1])[:3]}")
        return None
    def openside(s, mx, my, nx, ny):      # 벽 뒤가 뚫린 곳(에스컬·중정·트인 홀·난간)인지
        if s.hard.distance(Point(mx - nx * WALL, my - ny * WALL)) < .04: return False
        p = Point(mx - nx * .45, my - ny * .45)
        if not s.plate.contains(p): return p.distance(s.corr) < .3 or (5 <= mx <= 75 and my <= 67)      # 남쪽 곡면 = 게임 안에서는 유리 난간으로 그려짐 → 소방 설비 안 붙임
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
        if r: r['wall'] = True; s.claims.append((rect(r['x'], r['y'], r['a'], w + .62, d + .62), r['gid']))      # 양옆 0.3 비움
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
            rooms_ = [n for n in s.rooms if (s.zk[n] in ('corridor', 'hall', 'service', 'fnb', 'shop') if t == '소화전' else s.zk[n] not in ('esc', 'ev', 'stair', 'shaft', 'vest', 'outdoor'))]; WP = []
            for n in rooms_:      # 단단한 벽 자리(0.35마다) 전부
                U = s.usable(n)
                for pg_ in getattr(U, 'geoms', [U]):
                    for ring in [pg_.exterior, *pg_.interiors]:
                        for k in range(int(ring.length / .35)):
                            p, q = ring.interpolate(k * .35), ring.interpolate(k * .35 + .05); l = math.hypot(q.x - p.x, q.y - p.y) or 1; nx, ny = -(q.y - p.y) / l, (q.x - p.x) / l
                            if not U.contains(Point(p.x + nx * .1, p.y + ny * .1)): nx, ny = -nx, -ny
                            if s.gl.distance(p) < .35 or s.openside(p.x, p.y, nx, ny): continue
                            j, i = int((p.y + ny * .6 - s.G['Y0']) / s.G['S']), int((p.x + nx * .6 - s.G['X0']) / s.G['S'])
                            if gr['ok'][j, i]: WP.append((n, p.x, p.y, j, i))
            for it in range(40):
                pts = [loc(o, 0, .5) for o in s.objs if o.get('tag') in tags]
                D = s.dist(gr, pts); v = np.where(area, D, 0); v[np.isinf(v)] = 999
                if v.max() <= L: break
                j, i = np.unravel_index(v.argmax(), v.shape); fx, fy = s.G['gx'][j, i], s.G['gy'][j, i]; back_ = s.dist(gr, [(fx, fy)]); done = False
                for n, x, y, cj, ci in sorted((w for w in WP if back_[w[3], w[4]] < L * .93), key=lambda w: -back_[w[3], w[4]]):
                    if s.firebox(x, y, t, R=.09, room=n, must=False): done = True; break
                if not done: s.log.append(f'{t} 자리 못 찾음 {fx:.1f},{fy:.1f} {v.max():.1f}'); area &= np.hypot(s.G['gx'] - fx, s.G['gy'] - fy) > 3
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
            for k, y in (('recy', 66.15), ('bench', 69.15), ('bench', 72.6), ('bench', 74.6), ('plant', 75.85)):
                if k == 'bench': o = s.mk(hall, 'bench', 'EV 기다리는 벤치 3인', 1.8, .45, .85, xw + sg * (WALL + .23), y, a, 'bench', seat=3, new=1)
                elif k == 'recy': o = s.mk(hall, 'recy', '분리수거함 3칸', .9, .42, 1.0, xw + sg * (WALL + .215), y, a, '#7E8B6A', new=1)
                else: o = s.mk(hall, 'plant', '화분', .44, .44, 1.2, xw + sg * (WALL + .225), y, a, 'plant', new=1)
                s.settle(o, 0, 0, R=.5)
            o = s.mk(hall, 'sign', f'층 안내판 "{s.F} {s.A["name"]}"', 1.2, .05, 1.6, xw + sg * (WALL + .03), 70.9, a, '#5B7894', wall=True, new=1); s.put(o)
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
    def restrooms_staff(s, a, b):      # 짧은 휴게 두 칸 — 의자 3개 줄이던 간격 0.12 → 탁자 2.1 m로 0.24
        for rm, m in ((a, 0), (b, 1)):
            f = lambda x: 80 - x if m else x
            x0 = 6.95; s.settle(s.mk(rm, 'table', '6인 탁자 2.1×0.8', 2.1, .8, .74, f(x0), 67.0, 0, 'wood', new=3), 0, R=.2)
            for i in range(3):
                for sd in (-1, 1): s.settle(s.mk(rm, 'chair', '의자', .44, .44, .85, f(x0 - .68 + .68 * i), 67.0 + sd * .64, 0 if sd > 0 else math.pi, 'seat', seat=1, pull=.5), 0, R=.12)
            s.settle(s.mk(rm, 'sofa', '2인 소파', 1.4, .75, .75, f(8.52), 69.45, math.pi / 2 if m else -math.pi / 2, 'seat', seat=2), .5, R=.12)
            s.settle(s.mk(rm, 'pantry', '정수기·전자레인지·손 씻는 곳', 1.0, .5, 1.2, f(8.65), 70.95, math.pi / 2 if m else -math.pi / 2, 'white', new=3), .6, R=.45)
    def benches(s, pts, lab, tag, front=3.0):
        for x, y in pts:
            o = s.mk('복도', 'bench', lab, 1.8, .45, .45, x, y, 0, 'bench', seat=3, new=tag); s.wall(o, front=front, R=2.5)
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
                s.put(s.mk('복도', 'wicket', f'에스컬 {k}쪽 옆 방화문 0.9(평소 닫힘, 안에서 밀면 큰 길 쪽으로 열림)', .9, .1, 2.1, xo, y, math.pi / 2 * m, '#D32F2F', mark=True, new=12))
                for q in (-.55, .55): s.put(s.mk('복도', 'post', '방화 기둥 0.2(셔터 줄·문틀)', .2, .12, 2.65, xo, y + q, math.pi / 2 * m, 'dark', mark=True, new=12))
            for y in (y0 - 1.5, y1 + 1.5):
                side = [(d['y'], s.use[d['own']][0].split('(')[0].strip()) for d in s.doors if d['typ'] == 'open' and d['own'] in s.use and (abs(d['x'] - 40) < 3 or (d['x'] < 40) == (x0 < 40))]
                nn = list(dict.fromkeys(n for v, n in sorted(side) if v > y)); ss = list(dict.fromkeys(n for v, n in sorted(side, reverse=True) if v < y))
                s.put(s.mk('복도', 'hang', f"천장 매단 안내판 {s.F[0]}층 · {' · '.join(nn)} ↑(북) / {' · '.join(ss)} ↓(남)", 2.4, .12, .6, (x0 + x1) / 2, y, 0, '#5B7894', ceil=True, z0=2.65, new=16, 북쪽=nn, 남쪽=ss, 화살표='도면 기준. 남쪽을 보고 읽는 면은 앞(↑)과 뒤(↓)를 뒤집어 씀'))
        for r in s.A['retail20']:
            if r['door'][0] < 0 or r['id'] == '7F-BK': continue
            d = next((d for d in s.doors if d['own'] == r['id'] and d['typ'] == 'open'), None)
            x, y, a = (d['x'], d['y'], d['a']) if d else (r['door'][0], r['door'][1], r['door'][4])
            s.put(s.mk('복도', 'shopsign', f"간판 {r['name']}", 2.4, .14, .5, x, y, a, '#8C6A43', ceil=True, z0=2.75, new=16, shop=r['id']))
    def vwall(s, n, p):      # 시각경보기 = 유리·트인 곳 말고 단단한 벽에서 가장 가까운 점
        h = s.usable(n).boundary.intersection(s.hard.buffer(WALL + .03)).difference(s.gl.buffer(.25))
        h = unary_union([g for g in getattr(h, 'geoms', [h]) if g.length > .3] or [s.usable(n).boundary]); return h.interpolate(h.project(Point(p)))
    def fire_heads(s, kit=()):
        s.S, s.D, s.E, s.V = [], [], [], []; s.overhead()
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'shaft', 'outdoor'): continue
            for q in getattr(g, 'geoms', [g]):
                if q.area < 1: continue
                s.E += [dict(room=n, p=p) for p in s.cover(q, 6.5, 8.0)]
                if s.zk[n] not in ('stair', 'vest'):
                    for p in s.cover(q, 11, 14): e = s.vwall(n, p); s.V.append(dict(room=n, p=[round(e.x, 2), round(e.y, 2)], z=2.2))
        for n, g in s.rooms.items():
            if s.zk[n] in ('esc', 'ev', 'stair', 'shaft', 'outdoor'): continue
            if n in s.pipes: g = g.difference(s.pipes[n])
            for q in getattr(g, 'geoms', [g]):
                if q.area < .3: continue
                s.S += [dict(room=n, p=p) for p in s.cover(q, 2.3, 3.0)]; s.D += [dict(room=n, p=p, 종류='정온식 열감지기' if s.zk[n] == 'kitchen' else '연기감지기') for p in s.cover(q, 6.0, 9.0)]
    def save(s, out, **k):
        def cl(o): 
            q = {a: b for a, b in o.items() if a not in ('_g', 'backc') and b not in (None, '')}
            for a in ('x', 'y', 'a', 'w', 'd', 'h'): q[a] = round(float(q[a]), 4)
            q['게임'] = [round(260 + o['x'], 3), round(18 - o['y'], 3)]; q['poly'] = [[round(x, 3), round(y, 3)] for x, y in o['_g'].exterior.coords[:4]]; return q
        seat, wh = {}, {}
        for o in s.objs:
            if o.get('seat'): seat[o['room']] = seat.get(o['room'], 0) + o['seat']
            if o.get('wheel'): wh[o['room']] = wh.get(o['room'], 0) + 1
        D = dict(설명=f'{s.F} v1 정식 도면. 바탕 = a26 floor-{s.F}.json. 좌표 = 평면(m) x,y, 게임 X = 260+x, Z = 18−y, 가구 앞 = (sin a, −cos a). 사람 0명', 층=s.F, 이름=s.A['name'], 판=rnd(s.plate), 막힌덩어리=rnd(s.solid),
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
      '데크': ('바깥용 나무 데크', '#8A6A4C', '무광', '골 난 나뭇결', .85, 0, '나뭇결 1장'), '유리': ('접합 강화 유리', '#BCC6C4', '유광', '-', .1, 0, '한 겹'), '월넛': ('월넛 무늬 칸막이(M5)', '#5B4636', '반무광', '나뭇결', .5, 0, '나뭇결 색만 바꿈'), '화단': ('돌 화단 + 풀', '#7E9270', '무광', '-', .9, 0, '낮은 풀 덩이 되풀이')}
SET = {'shop': (('바닥', '마루'), ('벽', '흰벽'), ('진열', '나무'), ('천장', '천장')), 'fnb': (('바닥', '돌'), ('벽', '흰벽'), ('붙박이·의자', '천'), ('탁자·주문대', '나무'), ('천장', '천장')), 'service': (('바닥', '푹신'), ('벽', '흰벽'), ('소파·의자', '천'), ('탁자·책장', '나무'), ('천장', '천장')), 'kitchen': (('바닥', '에폭'), ('벽', '위생'), ('설비·후드', '스텐'), ('천장', '위생')),
       'staff': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'store': (('바닥', '비닐'), ('벽', '흰벽'), ('선반', '랙'), ('천장', '천장')), 'corridor': (('바닥', '돌'), ('중정 쪽', '유리'), ('벤치', '나무'), ('천장', '천장')), 'outdoor': (('바닥', '데크'), ('벤치', '나무'), ('화단', '화단'), ('난간', '유리'))}
FC = {'3F': '#B07D74', '2F': '#A88B5E'}      # 층 색 docs/dept/기준.json
def tables(D, DIR, F, styles):
    L = [f'# {F} v1 재질표 (안.py가 만듦)', '', '매장 벽·포인트 색은 a26 매장 색 그대로(표 끝 칸). 나머지는 팀이 고른 값.', '', '| 칸 | 이름 | 부위 | 재료 | 색 | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 | a26 매장 색 |', '|---|---|---|---|---|---|---|---:|---:|---|---|']
    for n, r in D['칸'].items():
        for b, m in (SET['service'] if '휴게' in r['이름'] and r['kind'] == 'staff' else SET[r['kind']]): q = M_[m]; L.append(f"| {n} | {r['이름']} | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | {styles.get(n, '')} |")
    for b, m in (('화장실·EV 홀 바닥', '돌'), ('화장실 벽', '위생'), ('화장실 칸막이·가림벽', '월넛'), ('화장실 세면대 상판', '돌'), ('화장실·EV 홀 천장', '천장'), ('EV 홀 벤치', '나무')): q = M_[m]; L.append(f"| 코어 | - | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | |")
    CM = {'wc': (('바닥', '돌'), ('벽', '위생'), ('칸막이', '월넛'), ('세면대 상판', '돌')), 'hall': (('바닥', '돌'), ('벽', '흰벽'), ('벤치', '나무'), ('천장', '천장')), 'stair': (('바닥', '에폭'), ('벽', '흰벽'), ('난간', '스텐')), 'vest': (('바닥', '에폭'), ('벽', '흰벽')), 'ev': (('문', '스텐'), ('카 벽', '스텐')), 'esc': (('옆판', '스텐'), ('난간', '유리')), 'shaft': (('벽', '흰벽'),)}
    for n, r in D['코어'].items():
        for b, m in CM[r['kind']]: q = M_[m]; L.append(f"| {n} | 코어 | {b} | {q[0]} | {q[1]} | {q[2]} | {q[3]} | {q[4]} | {q[5]} | {q[6]} | |")
    L += ['', f'층 색(안내판·EV 홀 띠·유도 표지 바탕) = {FC[F]} (docs/dept/기준.json)']
    open(DIR + f'{F}_v1_재질표.md', 'w').write('\n'.join(L) + '\n')
    K = {}
    for o in D['objs']:
        if o.get('fire') or o['kind'] in ('exitsign', 'guide', 'turn', 'wheel', 'queue'): continue
        k = (o['label'].split('(')[0], round(o['w'], 1), round(o['d'], 1)); K[k] = K.get(k, 0) + 1
    L = [f'# {F} v1 가구·설비 개수표 (안.py가 만듦)', '', f'모두 {sum(K.values())}개, 크기까지 다른 종류 {len(K)}가지. 같은 모양은 3D에서 한 번 만들어 되풀이.', '', '| 이름 | 폭×깊이(m) | 개수 |', '|---|---|---:|'] + [f'| {k[0]} | {k[1]}×{k[2]} | {n} |' for k, n in sorted(K.items(), key=lambda t: -t[1])]
    open(DIR + f'{F}_v1_종류표.md', 'w').write('\n'.join(L) + '\n')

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
def fillwin(s, r, want=.22):
    """휑한 매장만: 앞 유리 안쪽에 낮은 쇼윈도 단(0.4)을 1.2 넘게 띄워 놓음 — 유리는 그대로, 안이 보임"""
    U = s.usable(r); n = 0
    for w in (1.5, 1.2):
        for pg_ in getattr(U, 'geoms', [U]):
            ring = pg_.exterior; L = ring.length
            for i in range(int(L / .2)):
                if cov(s, r) >= want: return n
                p = ring.interpolate(i * .2)
                if s.gl.distance(p) > .1 or s.hard.distance(p) < .6: continue
                o = s.mk(r, 'win', '쇼윈도 낮은 단(높이 0.4, 모형 2)', w, .6, .4, p.x, p.y, 0, '#E8DDD0', new=6)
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
            no = [q['_g'].buffer(1.18) for q in s.objs if q['room'] == r and s.issolid(q) and q['kind'] not in ('ext', 'fire', 'gate', 'mirror')] + [z for z, n in s.keepz + s.claims if n != o['gid'] and z.distance(o['_g']) < 6]; fz = prep(s.usable(r).buffer(-1.0).difference(unary_union(no)).buffer(.01))
            for da, dx, dy in sorted(((da, dx, dy) for da in angs for dx in np.arange(-1.2, 1.21, .15) for dy in np.arange(-1.2, 1.21, .15)), key=lambda q: math.hypot(q[1], q[2])):
                o.update(w=w, d=d, x=q0['x'] + dx, y=q0['y'] + dy, a=q0['a'] if da is None else da)
                if fz.contains(P(o)) and not s.ok(o) and s.usable(r).buffer(-1.0).contains(P(o)): ok = True; break
            if not ok: o.update(q0); s.objs.append(o); continue
            o['_g'] = P(o); s.objs.append(o); break
def leafside(s, d):
    """여닫이 문짝이 도는 부채꼴이 물건과 가장 먼 쪽(+1/-1)과 그 거리"""
    lw = d['w'] / 2 if d['w'] > 1.2 else d['w']; c_ = rt(d['a']); best = []
    for sd in (1, -1):
        nn = -math.sin(d['a']) * sd, math.cos(d['a']) * sd; g = []
        for h_, k_ in ([(-1, 1), (1, -1)] if d['w'] > 1.2 else [(-1, 1)]):
            hx, hy = d['x'] + h_ * c_[0] * d['w'] / 2, d['y'] + h_ * c_[1] * d['w'] / 2; g.append(Polygon([(hx, hy)] + [(hx + lw * (math.cos(t) * k_ * c_[0] + math.sin(t) * nn[0]), hy + lw * (math.cos(t) * k_ * c_[1] + math.sin(t) * nn[1])) for t in np.linspace(0, math.pi / 2, 12)]))
        g = unary_union(g); m = Point(d['x'] + nn[0] * .5, d['y'] + nn[1] * .5); rm = s.at(m.x, m.y)
        best.append((round(min([o['_g'].distance(g) for o in s.objs if s.issolid(o) and o['room'] == rm] + [9]), 3), sd, rm))
    b = max(best, key=lambda t: (min(t[0], .5), t[2] != '복도')); return b[1], b[0], b[2]
