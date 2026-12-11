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

