# 평면 엔진 — 층 바닥(3D에서 계산) + 코어 + 띠 구역(스테이션) + 지하 주차 격자 + 문·길 그래프 → floors.json
# 내용(무슨 방을 어디에)은 spec.py 가 정함. 이 파일은 모양 계산만.
import json, math
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon, MultiLineString
from shapely.ops import unary_union, linemerge
from geom import *

def polys(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']

def R(x0, y0, x1, y1): return box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))
def MX(g):  # 동서 거울(x → 80 - x)
    from shapely.affinity import scale
    return scale(g, xfact=-1, yfact=1, origin=(40, 0))

# ---------- 복도 중심 고리(스테이션) ----------
CW_DEFAULT = 2.4
def make_ring(d):
    g = INNER.buffer(d, join_style=1).difference(box(10, 63.2, 70, 200))
    g = unary_union([g, box(22, 55, 58, min(62.0 + d, 63.2))])
    r = LineString(g.exterior.coords)
    if Polygon(r).exterior.is_ccw is False: r = LineString(list(r.coords)[::-1])
    # 북쪽 가운데에서 시작, 서쪽으로 감(반시계)
    s0 = r.project(Point(40, 70))
    L = r.length
    return r, s0, L

class Ring:
    def __init__(self, cw):
        self.cw = cw
        self.r, self.s0, self.L = make_ring(cw / 2)
    def s_of(self, x, y): return (self.r.project(Point(x, y)) - self.s0) % self.L
    def pt(self, s): p = self.r.interpolate((s + self.s0) % self.L); return (p.x, p.y)
    def key(self, k):
        side, v = k.split(':'); v = float(v)
        if side == 'N': return self.s_of(v, 70)
        if side == 'W': return self.s_of(10, v)
        if side == 'E': return self.s_of(70, v)
        if side == 'S':
            a = math.radians(v); return self.s_of(40 + 30 * math.cos(a), 24 + 30 * math.sin(a))
        raise ValueError(k)
    def normal(self, s):
        a = self.pt(s - 0.05); b = self.pt(s + 0.05)
        tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty) or 1
        n = (ty / l, -tx / l)   # 오른쪽
        p = self.pt(s)
        if INNER.contains(Point(p[0] + n[0] * 3, p[1] + n[1] * 3)): n = (-n[0], -n[1])
        return n
    def sector(self, s0, s1, out=40, inn=4):
        if s1 <= s0: s1 += self.L
        n = max(2, int((s1 - s0) / 0.4))
        o, i = [], []
        for k in range(n + 1):
            s = s0 + (s1 - s0) * k / n; p = self.pt(s); nn = self.normal(s)
            o.append((p[0] + nn[0] * out, p[1] + nn[1] * out)); i.append((p[0] - nn[0] * inn, p[1] - nn[1] * inn))
        return Polygon(o + i[::-1]).buffer(0)
    def line(self, s0, s1):
        if s1 <= s0: s1 += self.L
        n = max(2, int((s1 - s0) / 0.5))
        return LineString([self.pt(s0 + (s1 - s0) * k / n) for k in range(n + 1)])

NORTH_FACE = 65.6   # 북쪽 코어 A·B 앞면 (2차: 64.4 → 65.6, 17층 통로 3 m)
def corridor_zone(plate, cw):
    z = INNER.buffer(cw, join_style=1).difference(box(10, NORTH_FACE, 70, 200))
    z = unary_union([z, box(min(20.0 - cw, 14.5), 60.5, max(60.0 + cw, 65.5), NORTH_FACE)]).difference(INNER)
    return plate.intersection(z)

_MED = {}
def medial_ring(cw):
    """복도 가운데 선: 안쪽 유리선의 점마다 바깥 방향으로 복도 폭을 재서 그 절반 자리(폭이 바뀌는 북쪽 등도 가운데로)"""
    if cw in _MED: return _MED[cw]
    if cw < 5:   # 좁은 통로 층(14~17층): 안쪽 선에서 폭 절반만큼 띄운 선, 북쪽은 y 63.6(=(62+65.6)/2 근처)
        g = INNER.buffer(cw / 2, join_style=1).difference(box(10, 63.6, 70, 200))
        g = unary_union([g, box(22, 55, 58, 63.6)])
        _MED[cw] = LineString(g.exterior.coords); return _MED[cw]
    z = corridor_zone(BAND.buffer(0.01), cw).buffer(0.001)
    r = LineString(INNER.exterior.coords); L = r.length; pts = []
    for k in range(int(L / 0.5)):
        s = k * 0.5; p = r.interpolate(s); a = r.interpolate(max(s - 0.1, 0)); b = r.interpolate(min(s + 0.1, L))
        tx, ty = b.x - a.x, b.y - a.y; l = math.hypot(tx, ty) or 1; n = (ty / l, -tx / l)
        if INNER.contains(Point(p.x + n[0], p.y + n[1])): n = (-n[0], -n[1])
        w = 0.0
        while w < cw + 3 and z.contains(Point(p.x + n[0] * (w + 0.05), p.y + n[1] * (w + 0.05))): w += 0.05
        pts.append((p.x + n[0] * w / 2, p.y + n[1] * w / 2))
    ln = LineString(pts + [pts[0]]).simplify(0.05)
    _MED[cw] = ln; return ln

# ---------- 문 찾기 ----------
def shared(a, b, tol=0.06):
    s = a.boundary.intersection(b.buffer(tol))
    ls = [g for g in (getattr(s, 'geoms', [s])) if g.geom_type in ('LineString',) and g.length > 0]
    if s.geom_type == 'MultiLineString': ls = list(s.geoms)
    if not ls: return None
    m = linemerge(ls) if len(ls) > 1 else ls[0]
    cand = list(getattr(m, 'geoms', [m]))
    return max(cand, key=lambda g: g.length)

def door_on(a, b, w=1.8, at=None):
    seg = shared(a, b)
    if seg is None or seg.length < w - 0.01: return None
    if at is not None:
        d = seg.project(Point(at)); d = min(max(d, w / 2), seg.length - w / 2)
    else: d = seg.length / 2
    p = seg.interpolate(d); return (p.x, p.y, round(min(w, seg.length), 2))

def door_on_straight(a, b, w=1.8, at=None):
    """곧은 면에만 문(1층, Duet2 12/12 밤 — 벽 검사 66 문 앞 벽 막음·67 혼자 선 문틀).
    맞닿은 면을 꺾이는 곳(4° 넘게)에서 곧은 조각으로 나누고, 문 폭 + 양 끝 0.35 m(모자라면 0.2 m)가 들어가는 조각 중
    원래 자리(at, 없으면 면 가운데)에서 가장 가까운 곳에 문. 맞는 조각이 없으면 원래 door_on 그대로."""
    seg = shared(a, b)
    if seg is None or seg.length < w - 0.01: return None
    def ang(p, q): return math.atan2(q[1] - p[1], q[0] - p[0])
    def bend(p, q, r): return abs((ang(p, q) - ang(q, r) + math.pi) % (2 * math.pi) - math.pi)
    cs = [c for i, c in enumerate(seg.coords) if i == 0 or math.dist(c, seg.coords[i - 1]) > 1e-3]
    for _ in range(6):   # 끝 가시(되돌아가는 짧은 조각 — 맞닿음 여유 0.06 m 탓) 떼기
        n0 = len(cs)
        if len(cs) >= 3 and (math.dist(cs[0], cs[1]) < 0.12 or bend(cs[0], cs[1], cs[2]) > math.radians(120) or (math.dist(cs[0], cs[1]) < 0.3 and bend(cs[0], cs[1], cs[2]) > math.radians(45))): cs = cs[1:]
        if len(cs) >= 3 and (math.dist(cs[-1], cs[-2]) < 0.12 or bend(cs[-3], cs[-2], cs[-1]) > math.radians(120) or (math.dist(cs[-1], cs[-2]) < 0.3 and bend(cs[-3], cs[-2], cs[-1]) > math.radians(45))): cs = cs[:-1]
        if len(cs) == n0: break
    if len(cs) >= 2: seg = LineString(cs)
    want = Point(at) if at is not None else seg.interpolate(seg.length / 2)
    runs = []; cur = [cs[0]]
    for i in range(1, len(cs)):
        if len(cur) >= 2:
            d = abs((ang(cur[-2], cur[-1]) - ang(cur[-1], cs[i]) + math.pi) % (2 * math.pi) - math.pi)
            if d > math.radians(4): runs.append(cur); cur = [cur[-1]]
        cur.append(cs[i])
    runs.append(cur)
    p0 = door_on(a, b, w, at)
    if p0 is None: return None
    if Point(p0[:2]).buffer(0.6).intersection(a).area < 0.25: return p0   # 방이 이 자리에서 실처럼 가늘게만 닿음(코어 뒤 5 cm 띠 등) — 옮기지 않음(1층 회의 평면 때 정리, 일감판)
    acc = [0.0]
    for i in range(1, len(cs)): acc.append(acc[-1] + math.dist(cs[i - 1], cs[i]))
    def turn(sc):   # 문 폭(+0.2 m) 안에서 꺾이는 각을 모두 더함 — 둥근 모서리(작은 꺾임 여러 개)도 모서리로 봄
        t = 0.0
        for i in range(1, len(cs) - 1):
            if abs(acc[i] - sc) <= w / 2 + 0.2:
                t += abs((ang(cs[i - 1], cs[i]) - ang(cs[i], cs[i + 1]) + math.pi) % (2 * math.pi) - math.pi)
        return t
    L = seg.length; s0 = seg.project(Point(p0[:2])); lim = math.radians(20)
    if turn(s0) < lim:
        if s0 - w / 2 >= 0.3 and L - s0 - w / 2 >= 0.3: return p0   # 곧거나 완만한 면, 양 끝(옆 벽) 여유 있음 — 그대로
        for ww in sorted({w, min(w, 1.8)}, reverse=True):   # 완만한 면인데 면 끝(옆 방 벽이 닿는 T자)에 붙음 — 면 따라 밀기(넓은 문 2.4 m는 안 되면 1.8 m로)
            if L < ww + 0.7: continue
            s1 = min(max(s0, ww / 2 + 0.35), L - ww / 2 - 0.35)
            if turn(s1) < lim: p = seg.interpolate(s1); return (p.x, p.y, round(ww, 2))
    for ww, mg in [(w, 0.35), (min(w, 1.8), 0.35), (w, 0.2), (min(w, 1.8), 0.2)]:
        best = None
        for rn in runs:
            ln = LineString([rn[0], rn[-1]])
            if ln.length < ww + 2 * mg: continue
            d = min(max(ln.project(want), ww / 2 + mg), ln.length - ww / 2 - mg); p = ln.interpolate(d)
            k = p.distance(want)
            if best is None or k < best[0]: best = (k, p)
        if best: return (best[1].x, best[1].y, round(ww, 2))
    lr = max(runs, key=lambda rn: math.dist(rn[0], rn[-1]))   # 넉넉한 조각이 없으면 가장 긴 곧은 조각에 문을 줄여서(1.2 m까지, 양 끝 0.25 m)
    ln = LineString([lr[0], lr[-1]]); w2 = round(min(w, ln.length - 0.5), 2)
    if w2 >= 1.15:
        p = ln.interpolate(min(max(ln.project(want), w2 / 2 + 0.25), ln.length - w2 / 2 - 0.25)); return (p.x, p.y, w2)
    return p0

# ---------- 지하 주차 격자 ----------
def stalls_in(zone, rows, y0, y1, sw=2.5, sd=5.0):
    """rows: [(x0,x1)] 각 줄(깊이 5 m, x 방향), 칸은 y 방향 2.5 m. zone 안에 완전히 든 칸만."""
    out = []
    zb = zone.buffer(0.01)
    for (xa, xb) in rows:
        y = y0
        while y + sw <= y1 + 1e-6:
            c = box(xa, y, xb, y + sw)
            if zb.contains(c): out.append(c)
            y += sw
    return out
def stalls_rows_y(zone, cols, ya, yb, sw=2.5):
    """y 방향 깊이 줄(가로 칸): cols x 범위를 2.5씩, 깊이 ya~yb"""
    out = []; zb = zone.buffer(0.01)
    for (xa, xb) in cols:
        x = xa
        while x + sw <= xb + 1e-6:
            c = box(x, ya, x + sw, yb)
            if zb.contains(c): out.append(c)
            x += sw
    return out

# ---------- 출력(시뮬 좌표) ----------
def ring_sim(coords): return [to_sim(x, y) for x, y in list(coords)[:-1]]
def poly_out(p):
    p = p.simplify(0.02)
    return {'outer': ring_sim(p.exterior.coords), 'holes': [ring_sim(h.coords) for h in p.interiors]}
def geom_out(g): return [poly_out(p) for p in polys(g)]

def fill_segments(c, zone, segs):
    """segs: [(k0, k1, [(끝 비율, 이름, 용도, 분류)...])] — 띠 구역(zone)을 고리 순서로 잘라 방을 만듦"""
    rooms = []
    for k0, k1, parts in segs:
        s0, s1 = c.ring.key(k0), c.ring.key(k1)
        if s1 <= s0: s1 += c.ring.L
        a = 0.0
        for fr, name, use, cat in parts:
            sa, sb = s0 + (s1 - s0) * a, s0 + (s1 - s0) * fr; a = fr
            g = zone.intersection(c.ring.sector(sa % c.ring.L, sb % c.ring.L)).difference(c.core_union)
            for i, p in enumerate(sorted(polys(g), key=lambda q: -q.area)):
                if p.area < 6: continue
                rooms.append(dict(name=name if i == 0 else f'{name}-{i+1}', use=use, cat=cat, geom=p))
    return rooms

