# B1 도면 — 기하 자료 (plan_b1.json 읽기 → 벽·문·트인 입구·유리)
# 1층 19.9 그림코드(참고_1층/그림코드_19_9)의 그리기 방식을 따라 B1 새 평면에 맞춰 다시 씀.
import json, math, os
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, substring
from shapely import affinity

H = os.path.dirname(os.path.abspath(__file__)); B1DIR = os.path.dirname(H)
PLAN = json.load(open(os.path.join(B1DIR, 'plan_b1.json'), encoding='utf-8'))


def polys(g):
    for q in getattr(g, 'geoms', [g]):
        if q.is_empty: continue
        if q.geom_type == 'Polygon': yield q
        elif q.geom_type in ('MultiPolygon', 'GeometryCollection'): yield from polys(q)


def lines(g):
    for q in getattr(g, 'geoms', [g]):
        if q.is_empty: continue
        if q.geom_type in ('LineString', 'LinearRing'): yield LineString(q.coords)
        elif q.geom_type in ('MultiLineString', 'GeometryCollection'): yield from lines(q)


def G(p): return unary_union([Polygon(q[0], q[1:]) for q in p]).buffer(0)
def B(x1, z1, x2, z2): return box(min(x1, x2), min(z1, z2), max(x1, x2), max(z1, z2))
def MX(g): return affinity.scale(g, xfact=-1, yfact=1, origin=(300, 0))
def rect(cx, cz, w, d, a=0): return affinity.rotate(box(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2), a, origin=(cx, cz))


FP = G(PLAN['외곽'])
_c = G(PLAN['복도'])
CORR = max(polys(_c), key=lambda q: q.area)           # 손님 복도 + 광장 (벽 속 조각 뺌)
RING = G(PLAN['둘레복도'])
EC = G(PLAN['직원복도_동'])
SP = {}
for o in PLAN['공간']:
    d = dict(o); d['g'] = G(o['p']); d['inside'] = FP.buffer(0.1).contains(d['g']); SP[o['id']] = d
OPENA = {k: G(v) for k, v in PLAN['트인곳'].items()}
ESC = {}
for k, v in PLAN['에스컬'].items():
    if k == 'ESC-W': ESC['ESC-W'] = G(v)
    elif k == 'ESC-E': ESC['ESC-E'] = G(v)
    elif '3 m' in k: ESC['ESC-C2'] = G(v)
    else: ESC['ESC-C'] = G(v)
TGT = {'C': CORR, 'R': RING, 'EC': EC}
CORE_KIND = ('ev', 'stair', 'pipe')
VOIDS = unary_union([v['g'] for v in SP.values() if v['k'] in CORE_KIND] + [ESC['ESC-W'], ESC['ESC-E'], ESC['ESC-C']])
ALL = unary_union([FP, RING, EC] + [v['g'] for v in SP.values()]).buffer(.05, join_style=2).buffer(-.05, join_style=2)


def short(n):
    return n.split('(')[0].strip() if len(n) > 14 else n


# ---------- 맞닿은 곧은 토막 ----------
def straight_segs(geom, min_len=0.3):
    out = []
    for l in lines(geom):
        cs = list(l.coords)
        for a, b in zip(cs, cs[1:]):
            if math.dist(a, b) < 1e-6: continue
            ang = math.atan2(b[1] - a[1], b[0] - a[0])
            if out and math.dist(out[-1][1], a) < 1e-6 and abs(((ang - out[-1][2]) + math.pi) % (2 * math.pi) - math.pi) < 0.02:
                out[-1] = (out[-1][0], b, out[-1][2])
            else:
                out.append((a, b, ang))
    return [LineString([a, b]) for a, b, _ in out if math.dist(a, b) >= min_len]


def side_normal(seg, g):
    (x1, z1), (x2, z2) = seg.coords[0], seg.coords[-1]; L = seg.length
    tx, tz = (x2 - x1) / L, (z2 - z1) / L; nx, nz = -tz, tx
    m = seg.interpolate(.5, normalized=True)
    if not g.contains(Point(m.x + nx * .2, m.y + nz * .2)): nx, nz = -nx, -nz
    return (tx, tz), (nx, nz)       # n = g 안쪽


def shared_segs(g, tg, min_len=0.5):
    e = g.boundary.intersection(tg.buffer(0.06))
    good = []
    for s in straight_segs(e, min_len):
        (tx, tz), (nx, nz) = side_normal(s, g)
        m = s.interpolate(.5, normalized=True)
        if tg.contains(Point(m.x - nx * .15, m.y - nz * .15)): good.append(s)
    return good


# ---------- 문 ----------
# DOOR: dict(c, t, n(열리는 쪽), w, kind swing|double|slide|ev|open, name, room, to, fire)
DOORS, OPENS = [], []   # OPENS: dict(seg, kind open|glass, room)


def add_door(seg, room_g, center, w, kind, name, room, to, swing_into_room=True, fire=False):
    (tx, tz), (nx, nz) = side_normal(seg, room_g)
    L = seg.length; a = seg.coords[0]
    s = (center[0] - a[0]) * tx + (center[1] - a[1]) * tz
    s = min(max(s, w / 2 + .12), L - w / 2 - .12) if L > w + .24 else L / 2
    cx, cz = a[0] + tx * s, a[1] + tz * s
    if not swing_into_room: nx, nz = -nx, -nz
    hinge = -1 if s < L / 2 else 1     # 가까운 모서리 쪽에 경첩
    DOORS.append(dict(c=(cx, cz), t=(tx, tz), n=(nx, nz), w=w, kind=kind, name=name, room=room, to=to, fire=fire, hinge=hinge, seg=seg))


FRONT = {}   # 매장 앞면(주 입구) 토막
# 매장 앞면 설정: (탐지점, 종류, 입구 폭, 위치들)  open=통째 트임 / glass=유리 / glass_open=유리 + 입구
FRONT_CFG = {
    'B1-07': [((277, -37.5), 'open'), ((272.5, -44), 'glass'), ((272.5, -31), 'glass')],
    'B1-09': [((323, -37.5), 'open'), ((327.5, -44), 'glass'), ((327.5, -31), 'glass')],
    # 9번: 마켓 한 매장 — 복도 쪽 세 면 유리벽, 서·동 입구 3 m(북쪽 끝), 남쪽 가운데 출구 4 m(계산대 지나서)
    'B1-12': [((280, -30), 'glass_open', 3.0, ((280, -41.7),)), ((320, -30), 'glass_open', 3.0, ((320, -41.7),)),
              ((300, -16.3), 'glass_open', 4.0, ((300, -16.3),))],
    'B1-21': [((323.5, 6), 'glass_open', 4.0, (.22, .72)), ((326.5, -6), 'glass')],
    'B1-22': [((319.5, 18.2), 'open')],
    'B1-23': [((297.5, 18.2), 'open')],
    'B1-24': [((302.5, 18.2), 'open')],
    'B1-10': [((272, -20.3), 'open'), ((271.2, -17), 'open')],
    'B1-11': [((328, -20.3), 'open'), ((328.8, -17), 'open')],
}


def nearest_seg(segs, p):
    return min(segs, key=lambda s: s.distance(Point(p)))


def build_doors():
    done_front = set()
    for d in PLAN['문화살표']:
        rid, to = d['방'], d['쪽']; o = SP[rid]; g = o['g']
        tg = TGT[to] if to in TGT else SP[to]['g']
        segs = shared_segs(g, tg)
        if not segs: print('문 토막 없음', rid, to); continue
        k = o['k']; p = (d['x'], d['z'])
        if to == 'C' and (k in ('shop', 'stall', 'service') or rid in FRONT_CFG):
            if rid in done_front: continue
            done_front.add(rid)
            cfg = FRONT_CFG.get(rid, [(p, 'open')])
            for i, c in enumerate(cfg):
                s = nearest_seg(segs, c[0])
                if i == 0: FRONT[rid] = s
                L = s.length; s2 = substring(s, .1, L - .1)
                if c[1] == 'open': OPENS.append(dict(seg=s2, kind='open', room=rid))
                elif c[1] == 'glass': OPENS.append(dict(seg=s2, kind='glass', room=rid))
                else:
                    w = c[2]; cuts = []
                    for f in c[3]:
                        m_ = s.project(Point(f)) if isinstance(f, tuple) else f * L
                        cuts.append((m_ - w / 2, m_ + w / 2))
                    cuts.sort()
                    t0 = .1
                    for a_, b_ in cuts:
                        OPENS.append(dict(seg=substring(s, t0, a_), kind='glass', room=rid))
                        OPENS.append(dict(seg=substring(s, a_, b_), kind='open', room=rid))
                        t0 = b_
                    OPENS.append(dict(seg=substring(s, t0, L - .1), kind='glass', room=rid))
            continue
        if k == 'hall' and to == 'C':
            s = max(segs, key=lambda q: q.length); OPENS.append(dict(seg=substring(s, .1, s.length - .1), kind='open', room=rid)); continue
        s = nearest_seg(segs, p)
        CART = k in ('dock', 'store') and to in ('R', 'EC')          # ⑨ 대차 다니는 창고·하역 문: 양개 1.8 m
        BACK = k in ('shop', 'stall', 'kitchen', 'fnb') and to == 'R'   # ⑨ 주방·매장 뒷문: 1.2 m (대차)
        INNER = (k in ('store', 'kitchen') and to in SP and SP[to]['k'] == 'shop')   # 보충 창고·손질실 → 매장
        need = 1.9 if (rid == 'B1-48' or CART) else (1.5 if (BACK or INNER) else (1.3 if k != 'ev' else 1.4))
        big = [q for q in segs if q.length >= need]
        if s.length < need and big: s = nearest_seg(big, p)
        if k == 'ev':
            w = 1.6 if ('비상' in o['n'] or '화물' in o['n']) else 1.1
            if s.length < w + .3: s = max(segs, key=lambda q: q.length)
            if '2대' in o['n'] and s.length >= 4.0:
                for f in (.27, .73):
                    q = s.interpolate(f, normalized=True); add_door(s, g, (q.x, q.y), w, 'ev', o['n'], rid, to)
            else:
                add_door(s, g, p, w, 'ev', o['n'], rid, to)
            continue
        if k == 'wc' and to == 'C':
            if '장애인' in o['n']: add_door(s, g, p, 1.2, 'slide', '자동 미닫이 1.2 m', rid, to)
            else: add_door(s, g, p, 1.8, 'open', '트인 입구 1.8 m', rid, to)
            continue
        if k == 'lobby' and to == 'C':
            add_door(s, g, p, 1.2, 'swing', '방화문 1.2 m (갑종)', rid, to, True, True); continue
        if k == 'stair':
            add_door(s, g, p, 1.0, 'swing', '방화문 1.0 m (갑종)', rid, to, True, True); continue
        if k == 'pipe':
            add_door(s, g, p, .9, 'swing', '점검문 0.9 m', rid, to, False, True); continue
        if rid == 'B1-48':      # 마켓 보충 창고: 둘레 복도·마켓 양쪽 양개문(대차)
            add_door(s, g, p, 1.8, 'double', '양개 방화문 1.8 m' if to == 'R' else '양개 직원 문 1.8 m (마켓 보충)', rid, to, to != 'R', to == 'R'); continue
        if CART:
            if s.length >= 2.1: add_door(s, g, p, 1.8, 'double', '양개 문 1.8 m (대차)', rid, to, False, True)
            else: add_door(s, g, p, 1.2, 'swing', '문 1.2 m (대차, 곡벽 토막)', rid, to, False, True)
            continue
        if BACK:
            add_door(s, g, p, 1.2, 'swing', '뒷문 1.2 m (대차)', rid, to, False, True); continue
        if INNER:
            add_door(s, g, p, 1.2, 'swing', '직원 문 1.2 m (대차)', rid, to, True); continue
        if rid in ('B1-30a', 'B1-30b'):
            add_door(s, g, p, .9, 'swing', '문 0.9 m', rid, to, True); continue
        if g.within(FP.buffer(.1)) and to == 'R':        # 건물 안 → 직원 둘레 복도: 피난 방향(밖)으로
            add_door(s, g, p, .9, 'swing', '뒷문 0.9 m', rid, to, False, True); continue
        if to == 'B1-36':
            add_door(s, g, p, 1.0, 'swing', '출고 문 1.0 m', rid, to, False); continue
        w = .9 if g.within(FP.buffer(.1)) else 1.0
        add_door(s, g, p, w, 'swing', '문 %.1f m' % w, rid, to, True)


build_doors()

# ---------- 벽 ----------
_bounds = [v['g'].boundary for v in SP.values()]
WALL_IN = unary_union([b.buffer(.1, join_style=2) for b in _bounds])
WALL_OUT = unary_union([FP.exterior.buffer(.2, join_style=2)] + [r.buffer(.2, join_style=2) for q in polys(ALL) for r in [q.exterior] + list(q.interiors)])
_holes = []
for o in OPENS: _holes.append(o['seg'].buffer(.26, cap_style=2))
for d in DOORS:
    cx, cz = d['c']; tx, tz = d['t']; w = d['w']
    _holes.append(LineString([(cx - tx * w / 2, cz - tz * w / 2), (cx + tx * w / 2, cz + tz * w / 2)]).buffer(.26, cap_style=2))
HOLES = unary_union(_holes)
# 에스컬 둘레·광장은 벽 없음. 복도 ↔ 직원 복도(동) 사이도 벽 없음
WALLS = unary_union([WALL_IN, WALL_OUT]).difference(HOLES)
# 바깥 0.4 m 벽 부분(그림용)
OUTER_WALL = FP.exterior.buffer(.2, join_style=2).difference(HOLES)


def door_clear(d, r=1.0):
    """문 앞뒤 비울 자리(여닫이 호 + 앞 r m)"""
    cx, cz = d['c']; tx, tz = d['t']; w = d['w']
    l = LineString([(cx - tx * w / 2, cz - tz * w / 2), (cx + tx * w / 2, cz + tz * w / 2)])
    return l.buffer(max(r, w if d['kind'] in ('swing', 'double') else r), cap_style=2)


if __name__ == '__main__':
    print('문', len(DOORS), '트인/유리', len(OPENS), '앞면', len(FRONT))
    for d in DOORS: print(d['room'], d['to'], d['kind'], d['w'], [round(v, 2) for v in d['c']])
