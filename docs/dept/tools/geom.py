# 공통 모양 부품 — 3D 자료(jyp_data.js)에서 층 바닥을 계산. 좌표: 자료 x 동, y 북, z 위(m).
# 시뮬 좌표: X = x + 260, Z = 18 - y, Y = z  (jyp.js 의 OX=260, OZ=18)
import json, math, re
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union

import os as _os
JS = _os.environ.get('JYP_JS', '/home/claude/factory-sim/jyp_data.js')
OX, OZ = 260.0, 18.0

def load():
    t = open(JS, encoding='utf-8').read()
    return json.loads(t[t.index('{'):t.rindex('}') + 1])

D = load()
OUTER = Polygon([(p[0], p[1]) for p in D['outer']]).buffer(0)
INNER = Polygon([(p[0], p[1]) for p in D['inner']]).buffer(0)
BAND = OUTER.difference(INNER)
# 위 가장자리 높이 h(y): 바깥선·안쪽선 점 (y, z) — 둘 다 y만의 함수(확인함)
_pts = sorted([(p[1], p[2]) for p in D['outer'] + D['inner']])
_ys = np.array([p[0] for p in _pts]); _zs = np.array([p[1] for p in _pts])
def h_of_y(y):
    # 같은 y 근처 점 중 가장 낮은 값(안전 쪽)
    m = np.abs(_ys - y) < 0.6
    return float(_zs[m].min()) if m.any() else float(np.interp(y, _ys, _zs))

LEV = D['levels']   # 1F..RF 바닥 높이
NAMES_UP = [f'{i}F' for i in range(1, 18)]
LEVEL = {f: LEV[i] for i, f in enumerate(NAMES_UP)}
LEVEL['RF'] = LEV[17]
HEIGHT = {f: round(LEV[i + 1] - LEV[i], 2) for i, f in enumerate(NAMES_UP)}
# 지하(3D에 안 보임 — shape.json 값 그대로)
BLEV = {'B1': -5.0, 'B2': -11.0, 'B3': -15.5, 'B4': -19.4, 'B5': -23.9}   # 9차: B4 층 높이 3.9(차로 2.3 m 확보) → B4·B5 바닥 0.3 m 내림
BH = {'B1': 5.0, 'B2': 6.0, 'B3': 4.5, 'B4': 3.9, 'B5': 4.5}
LEVEL.update(BLEV); HEIGHT.update(BH)
ROOF_DECK = LEV[17] - 1.2   # 옥상 바닥(jyp.js ROOF_ZD)

def cut_y(top):
    """그 층 천장(top)까지 온전히 들어가는 가장 남쪽 y (위 가장자리 h(y) >= top)."""
    ys = np.arange(-12.0, 78.01, 0.05)
    ok = [y for y in ys if h_of_y(y) >= top - 0.02]
    if not ok: return None
    y0 = min(ok)
    return None if y0 <= -11.9 else round(float(y0), 2)

ARCH = D['arch']; PASS = D['passage']
def arch_x(z):
    """아치 구멍이 높이 z에서 차지하는 x 범위(없으면 None)."""
    prof = ARCH['prof']; zs = [p[1] for p in prof]
    if z < min(zs) - 1e-6 or z > max(zs) + 1e-6: return None
    half = prof[:len(prof) // 2 + 1]  # 왼쪽 반(x 작은 쪽): z 오름차순
    xs = [p[0] for p in half]; zz = [p[1] for p in half]
    xl = float(np.interp(z, zz, xs)); return (xl, 80.0 - xl)

def tb_polys():
    """테라스동 층별 바닥(자료 prisms m='tbwall')"""
    out = {}
    for p in D['prisms']:
        if p['m'] == 'tbwall':
            out[round(p['z0'], 2)] = Polygon(p['o']).buffer(0)
    return out
TB = tb_polys()

def clean(g, a=8.0):
    ps = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > a]
    return unary_union(ps) if ps else Polygon()

def plate_ring(f):
    """지상 f층 고리 바닥(테라스동 제외)"""
    L, H = LEVEL[f], HEIGHT[f]
    g = BAND
    cy = cut_y(L + H)
    if cy is not None: g = g.intersection(box(-100, cy, 200, 200))
    for z in (L + 0.01, L + H - 0.01):
        ax = arch_x(z)
        if ax: g = g.difference(box(ax[0], ARCH['ymin'], ax[1], 200))
    if f == '1F': g = g.difference(box(PASS['x0'], -100, PASS['x1'], PASS['ymax']))
    return clean(g), cy

def plate_tb(f):
    L = LEVEL[f]
    for z, p in TB.items():
        if abs(z - L) < 0.05: return p.difference(BAND).buffer(0)
    return Polygon()

def to_sim(x, y): return [round(x + OX, 2), round(OZ - y, 2)]
def poly_sim(p):
    return [to_sim(x, y) for x, y in list(p.exterior.coords)[:-1]]
