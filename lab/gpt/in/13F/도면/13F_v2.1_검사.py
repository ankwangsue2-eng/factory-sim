# 13층 v2.1 검사 — v2 검사 39항목 + 도안팀 v2 검토에서 나온 허점 V1~V7(이름이 V로 시작). v1 검사 30항목 + 도안팀 D11 허점 7가지(이름이 N으로 시작). v1에 돌려도 됨: python3 13F_v2.1_검사.py _보관/13F_v1_안.json
# (옛 설명) 13층 v1 검사 — 14층 v3 검사기에서 층과 상관없는 항목(겹침·판·통로·문·피난·화장실·소방·걷는 길)을 옮기고 문화층 항목을 더함
#   새: 객석(150+휠체어 4·앞뒤 간격·바깥 통로·화면이 가리는 자리·비스듬한 각도) · 홀출구(3곳·반대쪽·밖으로 열림) · 강좌실(문 2/1·문 ↔ 책상·의자 뒤·휠체어 자리) ·
#       요리교실(후드가 인덕션 덮음·K급·섬 둘레 길) · 고객EV(a26 lift18.js: W2·E2 = 12층 끝, 13층 문 0) · 위아래(12·14층과 코어 자리) · 복도(정문 앞 비움·1.8 m 이어짐) · 흩어짐(나가는 폭)
#   쓰는 법: python3 13F_v2.1_검사.py [안.json]
import json, re, sys, os
import numpy as np
import shapely
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

REPO = '/home/claude/factory-sim/'
DIR = REPO + 'lab/gpt/in/13F/도면/'
SRC_JSON = sys.argv[1] if len(sys.argv) > 1 else DIR + '13F_v2.1_안.json'
D = json.load(open(SRC_JSON)); MAIN = os.path.basename(SRC_JSON) == '13F_v2.1_안.json'
LAY = REPO + 'lab/gpt/a26/src/layout20/floor-%sF.json'
A26 = json.load(open(LAY % 13))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
PLATE = Polygon(D['판'])
ROOM = {n: pg(r['poly']).buffer(0) for n, r in D['칸'].items()}
CORE = {n: pg(c['poly']).buffer(0) for n, c in D['코어'].items()}
SPACE = dict(ROOM); SPACE.update(CORE)
O = D['objs']
def geo(o): return box(*o['box'])
DOORS = [w for w in D['walls'] if w['kind'] == 'door']
WALLS = [w for w in D['walls'] if w['kind'] in ('wall', 'wall_ext', 'wall_court', 'glass_court')]
WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in WALLS]
K = ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '직원EV', 'a26바탕', '위아래', '고객EV', 'EV홀', '객석', '홀출구', '강좌실', '요리교실', '안내', '복도', '흩어짐', '용도글자', '사람',
     'D4화장실', 'D4소방', 'D4재질표', 'D8벤치', 'E2소화기접근', 'E3화장실끝', 'E5보행거리', 'E6마감',
     'N1리프트·경사로', 'N2벽붙음', 'N3미닫이자리', 'N4작업대', 'N5의자뒤', 'N6EV앞·옆문', 'N7시야·헤드이격', 'N8큰길3m', 'N9재질표빠짐',
     'V1참·막간격', 'V2홀소화기', 'V3화면·강사', 'V4문앞의자·통로', 'V5시범대', 'V6곡벽', 'V7글')
bad = {k: [] for k in K}
info = {}
SOFT = lambda o: o.get('wall') or o.get('ceil') or o.get('mark') or o.get('on')      # 벽 걸이·천장·바닥 표시·무대/조리대 위 물건
FIREK = ('fire', 'ext', 'exitsign', 'guide')
FREE = lambda o: o['kind'] in ('turn', 'guide')

# (1) 겹침 · 방 밖 · 판 밖 · 벽 뚫음
for i, a in enumerate(O):
    ga = geo(a)
    for b in O[i + 1:]:
        if a['room'] != b['room'] or SOFT(a) or SOFT(b): continue
        if ga.intersection(geo(b)).area > 1e-4: bad['겹침'].append((a['room'], a['label'], b['label']))
    if not SPACE[a['room']].buffer(0.02).contains(ga): bad['방밖'].append((a['room'], a['label'], round(ga.difference(SPACE[a['room']]).area, 3)))
    if not PLATE.buffer(0.02).contains(ga): bad['판밖'].append((a['room'], a['label']))
    for w, ln in WL:
        if ln.intersection(ga.buffer(-0.01)).length > 1e-3: bad['벽뚫음'].append((a['room'], a['label'], w['label']))
# 후드 아래 조리기구: 겹침 아님이지만 후드가 모두 덮어야 함(주방 검사에서)

# (2) 통로 폭·막힘
for a in D['aisles']:
    ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
    if a['minw'] and w + 1e-6 < a['minw']: bad['통로'].append((a['name'], '폭', round(w, 2), a['minw']))
    sk = a.get('skip') or []
    for o in O:
        if o.get('wall') or o.get('ceil') or FREE(o) or any(s in o['label'] for s in sk): continue
        if geo(o).intersection(ab).area > 1e-4: bad['통로'].append((a['name'], o['label']))
    for w_, ln in WL:
        if ln.intersection(ab.buffer(-0.02)).length > 1e-3: bad['통로'].append((a['name'], '벽', w_['label']))
info['통로 수'] = len(D['aisles'])

# (3) 문 앞 0.9 m(양쪽) · 문 열림
def side_box(d, s, depth):
    w = d['w']
    if d['o'] == 'h':
        x0, x1 = d['x'] - w / 2, d['x'] + w / 2
        return box(x0, d['y'], x1, d['y'] + depth) if s == 'N' else box(x0, d['y'] - depth, x1, d['y'])
    y0, y1 = d['y'] - w / 2, d['y'] + w / 2
    return box(d['x'], y0, d['x'] + depth, y1) if s == 'E' else box(d['x'] - depth, y0, d['x'], y1)
nfront = nswing = 0
for d in DOORS:
    for s in (('N', 'S') if d['o'] == 'h' else ('E', 'W')):
        z = side_box(d, s, 0.9)
        if not PLATE.buffer(0.01).contains(z): continue
        nfront += 1
        for o in O:
            if o.get('ceil') or (o.get('wall') and o['kind'] in ('sign',) + FIREK) or FREE(o): continue
            if geo(o).intersection(z).area > 1e-4: bad['문앞'].append((d['label'][:26], s, o['label']))
    if d.get('swing') and not d.get('slide'):
        nswing += 1
        z = side_box(d, d['swing'], d['w'] / 2 if d.get('double') else d['w']); z2 = z.buffer(-0.02)
        for o in O:
            if o.get('ceil') or o['kind'] in FIREK: continue
            if geo(o).intersection(z).area > 1e-4: bad['문열림'].append((d['label'][:26], o['label']))
        for w_, ln in WL:
            if ln.intersection(z2).length > 1e-3: bad['문열림'].append((d['label'][:26], '벽', w_['label']))
info['문 앞 검사 면 수'], info['문 열림 검사 문 수'] = nfront, nswing

# (4) 피난 — 0.1 m 칸, 벽 0.06 m 막음, 문 자리는 지나감(퇴식창 아님), 의자는 지나감, a24 라운지는 장애물
G = 0.1
x0, y0, x1, y1 = PLATE.bounds
xs = np.arange(x0 + G / 2, x1, G); ys = np.arange(y0 + G / 2, y1, G)
XX, YY = np.meshgrid(xs, ys)
WALKSP = unary_union(list(ROOM.values()) + [g for n, g in CORE.items() if not any(k in n for k in ('EV', '샤프트')) or '홀' in n])
wallg = unary_union([ln for _, ln in WL]).buffer(0.06)
doorg = unary_union([LineString([d['a'], d['b']]).buffer(0.3, cap_style=2) for d in DOORS if not ('EV 문' in d['label'] or '샤프트' in d['label'])])
openg = unary_union([LineString([(26.35, 65.6), (29.25, 65.6)]).buffer(0.3), LineString([(50.75, 65.6), (53.65, 65.6)]).buffer(0.3)])
L24 = [box(*l[1:5]) for l in A26['lounge24'] if l[0] in ('C', 'S', 'T', 'WT', 'P', 'K')]
obst = unary_union([geo(o) for o in O if o['kind'] not in ('chair', 'wheel') and not o.get('on') and not o.get('ceil') and not o.get('wall') and not FREE(o) and not (D.get('난간') and o['kind'] in ('ramp', 'stage', 'steps'))] + L24 + [LineString(q).buffer(0.08) for q in D.get('난간', [])] + [pg(q['poly']) for q in D.get('막음', [])])      # v2: 경사로·무대는 걸을 수 있고 난간은 못 넘음
walk = WALKSP.difference(wallg).union(doorg.intersection(WALKSP.buffer(0.15))).union(openg.intersection(PLATE)).difference(obst)
M = shapely.contains_xy(walk, XX, YY)
Hh, Ww = M.shape
idx = -np.ones(M.shape, int); idx[M] = np.arange(M.sum())
rows, cols, wts = [], [], []
for dy, dx, c in ((0, 1, 1.0), (1, 0, 1.0), (1, 1, 2 ** 0.5), (1, -1, 2 ** 0.5)):
    ya = slice(0, Hh - dy); yb = slice(dy, Hh)
    if dx >= 0: xa, xb = slice(0, Ww - dx), slice(dx, Ww)
    else: xa, xb = slice(-dx, Ww), slice(0, Ww + dx)
    Am = M[ya, xa] & M[yb, xb]
    if dy == 1 and dx != 0: Am &= M[ya, xb] & M[yb, xa]
    ia = idx[ya, xa][Am]; ib = idx[yb, xb][Am]
    rows += [ia, ib]; cols += [ib, ia]; wts += [np.full(ia.size, c * G)] * 2
Gm = coo_matrix((np.concatenate(wts), (np.concatenate(rows), np.concatenate(cols))), shape=(M.sum(), M.sum())).tocsr()
def near(pt, r=0.45):
    d2 = (XX - pt[0]) ** 2 + (YY - pt[1]) ** 2
    return idx[M & (d2 < r * r)]
src = np.concatenate([near(p, 0.5) for p in D['계단문']])
dist = dijkstra(Gm, indices=src, min_only=True)
DM = np.full(M.shape, np.inf); DM[M] = dist
occM = M & shapely.contains_xy(unary_union(list(ROOM.values())), XX, YY)
far = DM[occM]; fin = far[np.isfinite(far)]
info['계단(A·B·W2·E2)까지 가장 먼 곳(m)'] = round(float(fin.max()), 1)
iy, ix = np.unravel_index(np.argmax(np.where(occM & np.isfinite(DM), DM, -1)), DM.shape)
info['가장 먼 곳 자리'] = [round(float(xs[ix]), 1), round(float(ys[iy]), 1)]
if fin.max() > 50: bad['피난'].append(('50 m 넘음', round(float(fin.max()), 1)))
per = {}
for n, g in ROOM.items():
    m = M & shapely.contains_xy(g, XX, YY)
    if m.sum() == 0: bad['피난'].append((n, '걸을 칸 없음')); continue
    ok = np.isfinite(DM[m]).mean(); per[n] = round(float(np.nanmax(np.where(np.isfinite(DM[m]), DM[m], np.nan))), 1)
    if ok < 0.95: bad['피난'].append((n, '닿지 않는 칸', round(1 - ok, 3)))
info['방별 계단까지 가장 먼(m)'] = per
for o in O:
    if o.get('seat', 0) or o['kind'] in ('bench', 'recliner'):
        c = ((o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2)
        ids = near(c, 0.9)
        if ids.size == 0 or not np.isfinite(dist[ids]).any(): bad['피난'].append((o['room'], o['label'], '자리에서 길 없음'))
# (7) 직원 EV W3·E3
for s, c, h, xc in (('서', '직원 EV W3', '직원 EV 홀(서)', 7.05), ('동', '직원 EV E3', '직원 EV 홀(동)', 72.95)):
    if c not in CORE: bad['직원EV'].append((c, '승강로 없음')); continue
    if abs(CORE[c].area - 3.95 * 2.6) > 0.3: bad['직원EV'].append((c, '넓이', round(CORE[c].area, 2)))
    if not any('직원 EV 문' in d['label'] and abs(d['x'] - xc) < 0.01 and abs(d['y'] - 59.6) < 0.01 for d in DOORS): bad['직원EV'].append((c, 'EV 문 없음'))
    if not any(d.get('to') == h for d in DOORS): bad['직원EV'].append((h, '카드 문 없음'))
    k = [o['kind'] for o in O if o['room'] == h]
    if k.count('bench') < 2 or k.count('equip') < 2 or k.count('plant') < 1: bad['직원EV'].append((h, '15층 v4 꾸밈과 다름', k))
    z = box(xc - 0.7, 59.6, xc + 0.7, 61.8)
    for o in O:
        if o['room'] == h and geo(o).intersection(z).area > 1e-4: bad['직원EV'].append((h, 'EV 문 앞 2.2 m 침범', o['label']))
    info[f'{h} 자리'] = sum(o['seat'] for o in O if o['room'] == h)

# (14) 모든 칸·코어에 용도 글자
for n, r in D['칸'].items():
    if not r.get('쓰임'): bad['용도글자'].append(n)
for n, c in D['코어'].items():
    if not c.get('쓰임'): bad['용도글자'].append(n)
info['칸·코어 수'] = (len(D['칸']), len(D['코어']))
# (15) 사람 0
if D.get('사람', 0) != 0 or any(o['kind'] in ('person', 'npc') for o in O): bad['사람'].append('사람 있음')

FD = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
def front_box(b, f, dep):
    x0, y0, x1, y1 = b
    return {'N': box(x0, y1, x1, y1 + dep), 'S': box(x0, y0 - dep, x1, y0), 'E': box(x1, y0, x1 + dep, y1), 'W': box(x0 - dep, y0, x0, y1)}[f]
def side_seg(b, sd):
    x0, y0, x1, y1 = b
    return {'N': LineString([(x0, y1), (x1, y1)]), 'S': LineString([(x0, y0), (x1, y0)]), 'E': LineString([(x1, y0), (x1, y1)]), 'W': LineString([(x0, y0), (x0, y1)])}[sd]
OPP = {'N': 'S', 'S': 'N', 'E': 'W', 'W': 'E'}
def bnd(rm): return SPACE[rm].boundary
def back_of(o, lim=0.6):
    # 등 쪽 = 방 경계(벽)에 가장 가까운 변 → (변, 거리). lim보다 멀면 섬(None)
    b = o['box']; best = None
    for sd in 'NSEW':
        sg = side_seg(b, sd); d = sg.distance(bnd(o['room'])) if sg.length else 9
        # 변 가운데 기준 거리(대각 모서리만 닿는 것 방지)
        d = max(d, sg.interpolate(0.5, normalized=True).distance(bnd(o['room'])))
        if best is None or d < best[1]: best = (sd, d)
    return best if best[1] <= lim else None
def face_of(o):
    if o.get('face') in FD: return o['face']
    bk = back_of(o, 1.0)
    return OPP[bk[0]] if bk else None
def swing_zone(d):
    if not d.get('swing') or d.get('slide'): return None
    return side_box(d, d['swing'], d['w'] / 2 if d.get('double') else d['w'])
def pocket_zone(d):
    if not d.get('slide') or d.get('dkind', 'door') != 'door' and d['kind'] != 'door': return None
    pk = d.get('pocket'); w = d['w']; x, y = d['x'], d['y']
    if not pk: return None
    if d['o'] == 'h':
        segs = {'E': [(x + w / 2, x + w / 2 + w)], 'W': [(x - w / 2 - w, x - w / 2)], 'both': [(x - w, x - w / 2), (x + w / 2, x + w)]}.get(pk, [])
        return unary_union([LineString([(a, y), (b, y)]) for a, b in segs]) if segs else None
    segs = {'N': [(y + w / 2, y + w / 2 + w)], 'S': [(y - w / 2 - w, y - w / 2)], 'both': [(y - w, y - w / 2), (y + w / 2, y + w)]}.get(pk, [])
    return unary_union([LineString([(x, a), (x, b)]) for a, b in segs]) if segs else None
def ray_gap(p, dirv, rm, ignore=()):
    ln = LineString([p, (p[0] + dirv[0] * 30, p[1] + dirv[1] * 30)])
    hits = [bnd(rm)] + [geo(o) for o in O if o['room'] == rm and o not in ignore and not SOFT(o) and not FREE(o)]
    d = 99
    for h in hits:
        x = ln.intersection(h)
        if not x.is_empty: d = min(d, Point(p).distance(x))
    return round(d, 3)
DOORL = {}
for d in DOORS: DOORL.setdefault(d.get('to'), []).append(d)

# --- D4 화장실: 장애인 2실 · 코어 4실 ---
for rm in [n for n in ROOM if n.startswith('장애인')]:
    fx = [o for o in O if o['room'] == rm]
    need = {'변기': any(o['kind'] == 'toilet' for o in fx), '세면대': any(o['kind'] == 'sink' for o in fx), '안전손잡이 2': sum(o['kind'] == 'grab' for o in fx) >= 2,
            '휠체어 회전 Ø1.5': any(o['kind'] == 'turn' and min(o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]) >= 1.5 - 1e-6 for o in fx)}
    for k_, ok_ in need.items():
        if not ok_: bad['D4화장실'].append((rm, k_ + ' 없음'))
    for t in [o for o in fx if o['kind'] == 'turn']:
        c = Point((t['box'][0] + t['box'][2]) / 2, (t['box'][1] + t['box'][3]) / 2); cg = c.buffer((t['box'][2] - t['box'][0]) / 2, 32)
        if not ROOM[rm].buffer(0.01).contains(cg): bad['D4화장실'].append((rm, '회전 원이 방 밖'))
        for o in fx:
            if o is t or o.get('wall'): continue
            if geo(o).intersection(cg).area > 1e-3: bad['D4화장실'].append((rm, '회전 원에 기구', o['label'][:12]))
        for d in DOORL.get(rm, []):
            pth = LineString([((d['a'][0] + d['b'][0]) / 2, (d['a'][1] + d['b'][1]) / 2), (c.x, c.y)]).buffer(0.45, cap_style=2)
            for o in fx:
                if o is t or o.get('wall'): continue
                if geo(o).intersection(pth).area > 1e-3: bad['D4화장실'].append((rm, '문 → 회전 원 곧은 길(0.9)에 기구', o['label'][:12]))
for rm, c in D['코어'].items():
    if c['kind'] != 'wc': continue
    fx = [o for o in O if o['room'] == rm]
    st = [o for o in fx if o['kind'] == 'stall']; ur = [o for o in fx if o['kind'] == 'urinal']
    if not st: bad['D4화장실'].append((rm, '대변기 칸 0(빈 상자)')); continue
    if not any(o['kind'] == 'sink' for o in fx): bad['D4화장실'].append((rm, '세면대 없음'))
    if not any(o['kind'] == 'screen' for o in fx): bad['D4화장실'].append((rm, '입구 가림벽 없음'))
    if '남자' in rm and not ur: bad['D4화장실'].append((rm, '소변기 없음'))
    for o in fx:
        if not CORE[rm].buffer(0.02).contains(geo(o)): bad['D4화장실'].append((rm, '기구가 방 밖', o['label'][:12]))
    sx = (st[0]['box'][0], st[0]['box'][2]); bx_ = CORE[rm].bounds
    if ur:
        ux = (min(o['box'][0] for o in ur), max(o['box'][2] for o in ur))
        gap = sx[0] - ux[1] if ux[1] <= sx[0] else ux[0] - sx[1]
    else:
        gap = (sx[0] - bx_[0]) if st[0].get('face') == 'W' else (bx_[2] - sx[1])
    info[f'{rm} 칸 앞 통로(m)'] = round(gap, 2)
    if gap < 1.1 - 1e-6: bad['D4화장실'].append((rm, '칸 앞 통로 1.1 m 미만', round(gap, 2)))
# --- D4 소방 ---
FX = D.get('소방') or {}
EXT_ = [o for o in O if o['kind'] in ('fire', 'ext')]
SIGN = [o for o in O if o['kind'] == 'exitsign']; GUIDE = [o for o in O if o['kind'] == 'guide']
if not FX.get('S'): bad['D4소방'].append(('스프링클러 헤드(S) 0',))
if not FX.get('D'): bad['D4소방'].append(('감지기(D) 0',))
AREAS = dict(ROOM); PIPEZ = {n: Polygon(p['poly']).buffer(0) for n, p in (D.get('배관칸') or {}).items()}      # v3: 배관 점검칸(사람 안 머묾) = 스프링클러 빼는 곳
AREAS.update({n: (g.difference(PIPEZ[n]) if n in PIPEZ else g) for n, g in CORE.items() if D['코어'][n]['kind'] in ('wc', 'hall', 'vest')})
covS = {}
for n, g in AREAS.items():
    gg = max(g.geoms, key=lambda q: q.area) if g.geom_type != 'Polygon' else g
    ss = [Point(*q['p']) for q in FX.get('S', []) if q['room'] == n]
    if FX.get('S') and not ss: bad['D4소방'].append((n, 'S 없음')); continue
    if FX.get('D') and not any(q['room'] == n for q in FX['D']): bad['D4소방'].append((n, 'D 없음'))
    if not ss: continue
    x0, y0, x1, y1 = gg.bounds; worst = 0
    P_ = [Point(x0 + i * 0.25, y0 + j * 0.25) for i in range(int((x1 - x0) / 0.25) + 1) for j in range(int((y1 - y0) / 0.25) + 1)]
    for p in P_:
        if gg.buffer(-0.05).contains(p): worst = max(worst, min(q.distance(p) for q in ss))
    covS[n] = round(worst, 2)
    if worst > 2.3 + 1e-6: bad['D4소방'].append((n, f'S에서 가장 먼 곳 {worst:.2f} m > 2.3'))
if covS: info['S 가장 먼(칸별 최대, m)'] = max(covS.values())
WALLLINE = unary_union([ln for _, ln in WL] + [g.boundary for g in SPACE.values()])
SWZ = [(d, swing_zone(d)) for d in DOORS]; PKZ = [(d, pocket_zone(d)) for d in DOORS]
for o in EXT_:
    g = geo(o); lb = o['label'][:20]
    if g.distance(WALLLINE) > 0.02: bad['D4소방'].append(('소화 설비가 벽에 안 붙음(가구·섬)', lb))
    f = face_of(o)
    if f:
        fr = front_box(o['box'], f, 1.0)
        for q in O:
            if q is o or q['kind'] in ('chair', 'stool') or SOFT(q) or FREE(q): continue
            if geo(q).intersection(fr).area > 1e-4: bad['D4소방'].append(('소화 설비 앞 1 m에 가구', lb, q['label'][:14]))
    for d, z in SWZ:
        if z is not None and z.buffer(0.3).intersection(g).area > 1e-6: bad['D4소방'].append(('문 열린 자리 + 0.3 m 안', lb, d['label'][:16]))
    for d, z in PKZ:
        if z is not None and z.buffer(0.3).intersection(g).area > 1e-6: bad['D4소방'].append(('미닫이 문짝 밀려 가는 자리 + 0.3 m 안', lb, d['label'][:16]))
    for d in DOORS:
        if LineString([d['a'], d['b']]).distance(g) < 0.3 - 1e-6: bad['D4소방'].append(('문틀 0.3 m 안', lb, d['label'][:16], round(LineString([d['a'], d['b']]).distance(g), 3)))
cen = [geo(o).centroid for o in EXT_]; far = 0
for n, g in ROOM.items():
    x0, y0, x1, y1 = g.bounds
    for i in range(int((x1 - x0) / 0.5) + 1):
        for j in range(int((y1 - y0) / 0.5) + 1):
            p = Point(x0 + i * 0.5, y0 + j * 0.5)
            if g.contains(p): far = max(far, min((e.distance(p) for e in cen), default=99))
info['소화기·소화전까지 가장 먼 곳(직선 m, 20 이하)'] = round(far, 1)
if far > 20: bad['D4소방'].append(('소화기 20 m 넘는 곳', round(far, 1)))
hyd = [geo(o).centroid for o in EXT_ if '소화전' in o['label']]
if len(hyd) < 2: bad['D4소방'].append(('옥내소화전 2개 미만', len(hyd)))
else:
    fh = max(min(h.distance(Point(x, y)) for h in hyd) for n, g in ROOM.items() for x, y in [(g.bounds[0], g.bounds[1]), (g.bounds[2], g.bounds[3]), (g.bounds[0], g.bounds[3]), (g.bounds[2], g.bounds[1])] if g.buffer(0.3).contains(Point(x, y)))
    info['소화전 25 m(구석까지 가장 먼, m)'] = round(fh, 1)
    if fh > 25: bad['D4소방'].append(('소화전 25 m 넘는 곳', round(fh, 1)))
EXD = [d for d in DOORS if d.get('exit')]
for d in EXD:
    if not any(LineString([d['a'], d['b']]).distance(geo(s_)) < 0.2 for s_ in SIGN): bad['D4소방'].append(('피난 문에 피난구 유도등 없음', d['label'][:20]))
for s_ in SIGN:
    if not any(LineString([d['a'], d['b']]).distance(geo(s_)) < 0.2 for d in EXD): bad['D4소방'].append(('피난구 유도등이 피난 문 위가 아님', s_['box']))
if len(GUIDE) < 6: bad['D4소방'].append(('통로 유도등 6개 미만', len(GUIDE)))
for k_, nm in (('비상조명', '비상조명'), ('시각경보기', '시각경보기')):
    got = {q['room'] for q in FX.get(k_, [])}
    miss = [n for n in ROOM if n not in got]
    if miss: bad['D4소방'].append((nm + ' 없는 방', len(miss)))
for k_ in ('방화문', '방화셔터', '제연', '피난'):
    if not (FX.get('기준') or {}).get(k_): bad['D4소방'].append((k_ + ' 적힌 것 없음',))
info['소방 개수'] = dict(S=len(FX.get('S', [])), D=len(FX.get('D', [])), 소화기·소화전=len(EXT_), 피난구유도등=len(SIGN), 통로유도등=len(GUIDE))
# --- D4 재질표 ---
MT = D.get('재질표') or {}
if not MT: bad['D4재질표'].append(('재질표 없음',))
else:
    for n in ROOM:
        if n not in MT: bad['D4재질표'].append((n, '재질표 줄 없음'))
    for n, rows_ in MT.items():
        for m_ in rows_:
            if any(m_.get(f) in (None, '') for f in ('재료', 'hex', '마감', '질감', 'roughness', 'metalness', '폰')): bad['D4재질표'].append((n, m_.get('부위'), '칸 빠짐'))
    if not any(('화장실' in n) for n in MT): bad['D4재질표'].append(('코어 화장실 재질 없음',))
# --- D8 벤치: 앉는 가구 무릎(앞 0.45) 겹침 · 복도 벤치가 방 문 맞은편 ---
SEATO = [o for o in O if o['kind'] in ('bench', 'sofa') and o.get('seat') and not SOFT(o)]
for i, a in enumerate(SEATO):
    fa = face_of(a)
    if not fa: continue
    ka = front_box(a['box'], fa, 0.45)
    for b in SEATO:
        if b is a or b['room'] != a['room']: continue
        fb = face_of(b); kb = front_box(b['box'], fb, 0.45) if fb else None
        if geo(b).intersection(ka).area > 1e-4 or (kb is not None and kb.intersection(ka).area > 1e-4 and id(a) < id(b)): bad['D8벤치'].append((a['room'], '앉는 자리 무릎 겹침(ㄱ자)', a['label'][:10], b['label'][:10]))
for o in O:
    if o['room'] != '손님 복도' or o['kind'] != 'bench': continue
    for d in DOORS:
        if d.get('frm') != '손님 복도': continue
        g = geo(o); b = o['box']
        if d['o'] == 'v': ov = min(b[3], d['y'] + d['w'] / 2) - max(b[1], d['y'] - d['w'] / 2)
        else: ov = min(b[2], d['x'] + d['w'] / 2) - max(b[0], d['x'] - d['w'] / 2)
        if ov > 0.05 and g.distance(LineString([d['a'], d['b']])) < 3.0: bad['D8벤치'].append(('복도 벤치가 방 문 맞은편(3.0 m 안)', d['label'][:14], round(g.distance(LineString([d['a'], d['b']])), 2)))

# ======================= 13층 항목 =======================
# (A) a26 바탕·위아래
if PLATE.symmetric_difference(Polygon(A26['plate'][0])).area > 0.05: bad['a26바탕'].append('판 다름')
for n, r in D['칸'].items():
    if r.get('zone') is None: continue
    zg = unary_union([Polygon(p) for i, z in enumerate(A26['zones']) if A26['zoneIDs'][i] == r['zone'] for p in z[2]]).buffer(0)
    rec = unary_union([box(*q['box']) for q in D.get('문들임', []) if n in q['문']] or [box(0, 0, 0, 0)])      # 문 들임(적어 둔 것만) 빼고 맞춤
    if ROOM[n].symmetric_difference(zg).difference(rec.buffer(0.01)).area > 0.05 or rec.area > 1.01: bad['a26바탕'].append((n, '칸 모양 다름'))
if unary_union(list(CORE.values())).symmetric_difference(unary_union([Polygon(c[3]) for c in A26['cores']]).buffer(0)).area > 0.1: bad['a26바탕'].append('코어 다름')
def cores(f):
    o = {}
    for k_, i_, n_, p_ in json.load(open(LAY % f))['cores']:
        key = (k_, i_, n_); g = Polygon(p_).buffer(0); o[key] = o[key].union(g) if key in o else g
    return o
C13 = cores(13); cmp_ = {}
for f in (12, 14):
    Cf = cores(f)
    for key, g in C13.items():
        if key[0] not in ('stair', 'ev', 'shaft', 'wc'): continue
        if key not in Cf:
            if not (f == 14 and key[1] in ('W2', 'E2') and '고객' in key[2]): bad['위아래'].append((f'{f}층에 없음', key[1], key[2]))
            continue
        df = g.symmetric_difference(Cf[key]).area
        if df > 0.6: bad['위아래'].append((f'{f}층과 자리 다름', key[1], key[2], round(df, 2)))
        cmp_[f] = cmp_.get(f, 0) + 1
info['위아래 층과 맞춘 코어 수'] = cmp_
# (B) 고객 EV — a26 lift18.js 운행표
lf = open(REPO + 'lab/gpt/a26/src/lift18.js', encoding='utf-8').read()
m2 = re.search(r"shaft\(q\+'2\.고객 EV',bay\([^)]*\),0,(\d+),", lf); m1 = re.search(r"shaft\(p\+'\.고객 EV '\+\(i\+1\),bay\([^)]*\),0,(\d+),", lf); m3 = re.search(r"shaft\(q\+'3\.직원 EV',bay\([^)]*\),(\d+),(\d+),", lf)
nm = lambda i: f'{int(i) - 4}층' if int(i) > 4 else f'지하 {5 - int(i)}층'
info['a26 운행: W2·E2 고객 EV 끝 / A·B 승강로 끝 / 직원 EV'] = (nm(m2[1]), nm(m1[1]), nm(m3[1]) + '~' + nm(m3[2]))
if m2[1] != '16': bad['고객EV'].append(('W2·E2 끝 층이 12층이 아님', m2[1]))
for s in ('W2', 'E2'):
    c = CORE[f'고객 EV {s} 꼭대기']
    if any(LineString([d['a'], d['b']]).distance(c) < 0.05 and 'EV' in d['label'] for d in DOORS): bad['고객EV'].append((s, '13층에 EV 문 있음'))
    if not any('12층까지' in o['label'] and s in o['label'] for o in O): bad['고객EV'].append((s, '안내 표지 없음'))
if sum('고객 EV 문' in d['label'] for d in DOORS) != 4: bad['고객EV'].append('A·B 고객 EV 문 4개 아님')
for h in ('서쪽 EV 홀', '동쪽 EV 홀'):
    k_ = [o['kind'] for o in O if o['room'] == h]
    if k_.count('bench') < 1 or k_.count('plant') < 1 or k_.count('equip') < 1: bad['EV홀'].append((h, k_))
# (C) 객석
H_ = [o for o in O if o['kind'] == 'seat']; WHH = [o for o in O if o['room'] == '문화홀' and o['kind'] == 'wheel']; q_ = D['객석']
led = [o for o in O if o.get('led')][0]; stg = [o for o in O if o['kind'] == 'stage'][0]['box']
if len(H_) != 150: bad['객석'].append(('150석 아님', len(H_)))
if len(WHH) < 2: bad['객석'].append(('휠체어 자리 2 미만(1%)', len(WHH)))
rowy = sorted({round((o['box'][1] + o['box'][3]) / 2, 3) for o in H_}, reverse=True); sd = H_[0]['box'][3] - H_[0]['box'][1]
gap_row = round(min(a - b for a, b in zip(rowy, rowy[1:])) - sd, 2); info['객석 줄 사이 빈 틈(m)'] = gap_row
if gap_row < 0.40 - 1e-6: bad['객석'].append(('줄 사이 0.40 m 미만', gap_row))
g0 = round(stg[1] - max(o['box'][3] for o in H_), 2); info['무대 ↔ 첫 줄(m)'] = g0
if g0 < 1.2: bad['객석'].append(('무대 ↔ 첫 줄 1.2 m 미만', g0))
eye, top = q_['눈높이'], q_['머리위']
HR = 0.125      # N7: 어른 머리 반지름 0.125(v1은 0.10)
def see(o, tx, ty):      # 자리 o에서 (tx, ty) 쪽을 볼 때 앞사람 머리(반지름 HR) 위로 보이기 시작하는 높이 · 비스듬한 각 · 거리
    x = (o['box'][0] + o['box'][2]) / 2; y = (o['box'][1] + o['box'][3]) / 2 if o['kind'] == 'seat' else o['box'][3] - 0.35
    sl = LineString([(x, y), (tx, ty)]); hz = 0.6
    for p in H_:
        px, py = (p['box'][0] + p['box'][2]) / 2, (p['box'][1] + p['box'][3]) / 2
        if p is o or py <= y + 0.3 or sl.distance(Point(px, py)) > HR: continue
        hz = max(hz, eye + (top - eye) / Point(x, y).distance(Point(px, py)) * sl.length)
    return hz, float(np.degrees(np.arctan2(abs(tx - x), ty - y))), sl.length
SCR = [o for o in O if o.get('led')]; ang = []; hid = []; mainhid = 0; st = []; sub_used = 0
for o in H_ + WHH:
    v = []
    for s_ in SCR:
        h_, a_, d_ = see(o, (s_['box'][0] + s_['box'][2]) / 2, s_['box'][1]); v.append((h_ <= s_['led'][0] + 0.02 and a_ <= (45 if s_.get('sub') else 60), s_.get('sub', False), a_, h_, d_))
        if not s_.get('sub'): ang.append(a_); mainhid += h_ > s_['led'][0] + 0.02
    ok_m = [q for q in v if not q[1]][0][0]; ok_s = any(q[0] for q in v if q[1])
    sub_used += (not ok_m) and ok_s
    if not (ok_m or ok_s): hid.append(o['box'])
    st.append(see(o, 40.0, stg[1] + 0.8)[0] - q_.get('무대높이', 0.6))
info['화면 비스듬한 각(최대 °)'] = round(max(ang), 1); info['큰 화면 아래가 앞사람에게 조금 가리는 자리'] = int(mainhid); info['그중 옆 보조 화면이 다 보이는 자리'] = int(sub_used)
info['무대 가운데 선 사람이 보이기 시작하는 높이(무대 바닥 위 m) — 가운데 값 / 가장 나쁜 자리'] = (round(float(np.median(st)), 2), round(max(st), 2)); info['무대 위 사람 가슴(1.2 m)부터 못 보는 자리'] = int(sum(v > 1.2 for v in st))
lx, ly = (led['box'][0] + led['box'][2]) / 2, led['box'][1]
far_ = max(Point((o['box'][0] + o['box'][2]) / 2, o['box'][1]).distance(Point(lx, ly)) for o in H_); info['가장 먼 자리 ÷ 화면 높이'] = round(far_ / (led['led'][1] - led['led'][0]), 1)
hid125 = len(hid)
def count_at(r_):      # 다른 머리 크기로도 같은 셈(참고)
    global HR
    old, HR, n_, c_ = HR, r_, 0, 0
    for o in H_ + WHH:
        ok = False
        for s_ in SCR:
            h_, a_, d_ = see(o, (s_['box'][0] + s_['box'][2]) / 2, s_['box'][1]); ok |= h_ <= s_['led'][0] + 0.02 and a_ <= (45 if s_.get('sub') else 60)
        n_ += not ok; c_ += see(o, 40.0, stg[1] + 0.8)[0] - q_.get('무대높이', 0.6) > 1.2
    HR = old; return n_, c_
info['시야: 머리 반지름 0.10 / 0.125일 때 (어느 화면도 온전히 못 보는 자리, 가슴 아래 가리는 자리)'] = (count_at(0.10), count_at(0.125))
if max(ang) > 60: bad['객석'].append(('화면이 60° 넘게 비스듬한 자리', int(sum(a > 60 for a in ang)), round(max(ang), 1)))
info['어느 화면도 온전히 못 보는 자리(154 가운데, 기준 5% = 7자리 이하)'] = len(hid); info['그 자리들'] = hid      # 5% = 이 검사에서 정한 값(평바닥이라 0은 안 됨)
if len(hid) > 0.05 * len(H_ + WHH): bad['N7시야·헤드이격'].append(('어느 화면도 온전히 못 보는 자리 5% 넘음', len(hid)))
if led['led'][1] > q_['천장']: bad['객석'].append('화면이 천장보다 높음')
if not any('조정석' in o['label'] for o in O): bad['객석'].append('조정석 없음')
# 줄 끝 → 통로: 한 줄에 이어진 의자 8개 이하
# (D) 홀 출구
hx = [d for d in DOORS if d.get('to') == '문화홀']; info['문화홀 출구 폭(m)'] = [d['w'] for d in hx]
hb = ROOM['문화홀'].bounds; diag = ((hb[2] - hb[0]) ** 2 + (hb[3] - hb[1]) ** 2) ** 0.5
sep = max([((a['x'] - b['x']) ** 2 + (a['y'] - b['y']) ** 2) ** 0.5 for a in hx for b in hx] + [0]); info['문화홀 두 출구 사이 최대 · 대각선 절반(m)'] = (round(sep, 1), round(diag / 2, 1))
if len(hx) < 2 or sep < diag / 2: bad['홀출구'].append(('출구 2곳·떨어짐 안 됨', len(hx), round(sep, 1)))
for d in hx:
    inn = {'S': 'S', 'W': 'W', 'E': 'E'}.get(d.get('swing'))
    ok = (d['o'] == 'h' and inn == 'S') or (d['o'] == 'v' and ((d['x'] < 40 and inn == 'W') or (d['x'] > 40 and inn == 'E')))
    if not ok: bad['홀출구'].append((d['label'][:14], '나가는 쪽으로 안 열림'))
dsrc = np.concatenate([near((d['x'], d['y']), 0.5) for d in hx]); hd = dijkstra(Gm, indices=dsrc, min_only=True); HM = np.full(M.shape, np.inf); HM[M] = hd
hm = M & shapely.contains_xy(ROOM['문화홀'], XX, YY) & np.isfinite(HM); info['문화홀 가장 먼 곳 → 홀 출구(m)'] = round(float(HM[hm].max()), 1)
if info['문화홀 가장 먼 곳 → 홀 출구(m)'] > 20: bad['홀출구'].append('홀 안에서 출구까지 20 m 넘음')
# (E) 강좌실 1~4
for n in ('강좌실 1', '강좌실 2', '강좌실 3', '강좌실 4'):
    ds = [d for d in DOORS if d.get('to') == n]; fx = [o for o in O if o['room'] == n and not SOFT(o)]; wh = [o for o in O if o['room'] == n and o['kind'] == 'wheel']
    if len(ds) < (2 if ROOM[n].area > 40 else 1): bad['강좌실'].append((n, '문 모자람', len(ds)))
    dist_ = min(LineString([d['a'], d['b']]).distance(geo(o)) for d in ds for o in fx if o['kind'] in ('table', 'chair', 'desk')); info[f'{n} 문 ↔ 가장 가까운 책상·의자(m)'] = round(dist_, 2)
    if dist_ < 0.9 - 1e-6: bad['강좌실'].append((n, '문 ↔ 책상·의자 0.9 m 미만', round(dist_, 2)))
    if not wh: bad['강좌실'].append((n, '휠체어 자리 없음'))
    for w in wh:
        if any(geo(w).intersection(geo(o)).area > 1e-4 for o in fx if o['kind'] == 'chair'): bad['강좌실'].append((n, '휠체어 자리에 의자'))
        if not ROOM[n].buffer(0.01).contains(geo(w)): bad['강좌실'].append((n, '휠체어 자리 방 밖'))
        # 휠체어 폭 0.8 m 길로 문까지
        fr = ROOM[n].difference(unary_union([geo(o).buffer(0.01) for o in fx])).buffer(-0.39); cp = list(fr.geoms) if hasattr(fr, 'geoms') else [fr]
        hit = [c for c in cp if c.distance(geo(w)) < 0.42 and any(c.distance(LineString([d['a'], d['b']])) < 0.42 for d in ds)]
        if not hit: bad['강좌실'].append((n, '휠체어 자리 ↔ 문 0.8 m 길 없음'))
    if not any(o['kind'] == 'sign' and '화면' in o['label'] for o in O if o['room'] == n): bad['강좌실'].append((n, '화면·칠판 없음'))
# (F) 요리 교실
hood = geo([o for o in O if o['kind'] == 'hood'][0]); ck = [o for o in O if o['kind'] == 'cook']
for o in ck:
    if hood.buffer(-0.1).contains(geo(o)) is False: bad['요리교실'].append(('후드 밖 인덕션', o['box']))
if not any(o.get('tag') == 'K' for o in O if o['room'] == '요리 교실'): bad['요리교실'].append('K급 소화기 없음')
if not any(o['kind'] == 'sink' for o in O if o['room'] == '요리 교실'): bad['요리교실'].append('개수대 없음')
if not any(q['room'] == '요리 교실' and '열' in q['종류'] for q in D['소방']['D']): bad['요리교실'].append('열감지기 아님')
if not any(o['kind'] == 'wheel' for o in O if o['room'] == '요리 교실'): bad['요리교실'].append('휠체어 자리 없음')
# (G) 안내
IFO = [o for o in O if o['room'] == '문화센터 안내·대기']
if not any(o['kind'] == 'counter' for o in IFO) or sum(o.get('staff', 0) for o in IFO) < 1 or not any(o['kind'] == 'wheel' for o in IFO): bad['안내'].append('접수대·직원 자리·휠체어 자리 중 없음')
# (H) 복도: 1.8 m 이어짐(문 열린 자리도 뺌) · 정문 앞
CORR = ROOM['손님 복도']
sw = [swing_zone(d) for d in DOORS]; sw = unary_union([z for z in sw if z is not None])
free = CORR.difference(unary_union([geo(o) for o in O if o['room'] == '손님 복도' and not SOFT(o)] + L24)).difference(sw)
core_ = free.buffer(-0.895); comps = list(core_.geoms) if hasattr(core_, 'geoms') else [core_]
pts = {'서쪽 팔': (12.0, 47.3), '서쪽 다리': (17.2, 55.0), '서쪽 EV 홀 앞': (27.8, 63.8), '정문 앞': (40.0, 63.3), '동쪽 EV 홀 앞': (52.2, 63.8), '동쪽 다리': (62.8, 55.0), '동쪽 팔': (68.0, 47.3)}
wh_ = {n: next((i for i, c in enumerate(comps) if c.buffer(0.05).contains(Point(p))), None) for n, p in pts.items()}
if None in wh_.values() or len(set(wh_.values())) > 1: bad['복도'].append(('1.8 m 길이 끊김(문이 열려 있어도)', wh_))
# (I) 흩어짐: 한꺼번에 나올 때 — 사람 = 자리 수(강사·직원 포함), 1 m 폭에 1초 1.3명(팀 계산값)
ppl = {n: sum(o.get('seat', 0) for o in O if o['room'] == n) + 2 for n in ('문화홀', '강좌실 1', '강좌실 2', '강좌실 3', '강좌실 4', '요리 교실')}; ppl['요리 교실'] += 6
t_ = {n: round(p / (1.3 * sum(d['w'] - 0.1 for d in DOORS if d.get('to') == n))) for n, p in ppl.items()}; st_w = 4 * 1.4
info['방에서 다 나오는 시간(초, 1 m에 1.3명/초)'] = t_; info['층 사람 합·계단 문 4곳 지나는 시간(초)'] = (sum(ppl.values()), round(sum(ppl.values()) / (1.3 * st_w)))
mw = {}
for nm_, ln in (('정문 앞 복도', LineString([(40, 60), (40, 67)])), ('서쪽 다리', LineString([(12, 53), (22, 53)])), ('동쪽 다리', LineString([(58, 53), (68, 53)])), ('정문 옆 벤치 앞', LineString([(33.0, 60), (33.0, 67)]))):
    g = free.intersection(ln); mw[nm_] = round(max((q.length for q in (g.geoms if hasattr(g, 'geoms') else [g])), default=0), 2)
info['흩어지는 길 폭(m, 문 열린 채)'] = mw
for n_, w_ in mw.items():
    if w_ < 2.4: bad['흩어짐'].append((n_, '2.4 m 미만', w_))
    if w_ < 3.0 - 1e-6: bad['N8큰길3m'].append((n_, '문 열린 채 3.0 m 미만', w_))
if max(t_.values()) > 60: bad['흩어짐'].append(('60초 넘게 걸리는 방', t_))
# ======================= 도안팀 D11 — v1 검사기가 못 보던 것 =======================
def knee(o): return unary_union([geo(o), front_box(o['box'], face_of(o), 0.45)]) if o['kind'] in ('bench', 'sofa') and face_of(o) else geo(o)
SOLID = [o for o in O if not SOFT(o) and not FREE(o)]
# N1 리프트 금지 · 경사로 1/12 · 폭 · 참 · 높이 이어짐 · 아래 도는 자리 1.5
for o in O:
    if o['kind'] == 'lift' or '승강대' in o['label'] or '리프트' in o['label']: bad['N1리프트·경사로'].append(('휠체어 리프트 있음(광수 12/19 금지)', o['label']))
RP = [o for o in O if o['kind'] == 'ramp']; stgO = [o for o in O if o['kind'] == 'stage'][0]
if stgO['h'] > 0.02 and not RP: bad['N1리프트·경사로'].append('무대에 오르는 경사로 없음')
if RP:
    run = [o for o in RP if o['up']]; flat = [o for o in RP if not o['up']]; L_ = 0
    for o in run:
        b = o['box']; ln_, wd = (b[2] - b[0], b[3] - b[1]) if o['up'] in 'EW' else (b[3] - b[1], b[2] - b[0]); L_ += ln_
        if (o['z'][1] - o['z'][0]) / ln_ > 1 / 12 + 1e-6: bad['N1리프트·경사로'].append((o['label'], '1/12보다 가파름'))
        if wd < 1.2 - 1e-6: bad['N1리프트·경사로'].append((o['label'], '폭 1.2 미만'))
    for o in flat:
        if min(o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]) < 1.2: bad['N1리프트·경사로'].append((o['label'], '참 1.2 미만'))
    run.sort(key=lambda o: o['z'][0])
    if run[0]['z'][0] != 0 or abs(run[-1]['z'][1] - stgO['h']) > 1e-6 or any(a['z'][1] != b['z'][0] for a, b in zip(run, run[1:])): bad['N1리프트·경사로'].append('높이가 안 이어짐')
    if geo(run[-1]).distance(geo(stgO)) > 0.01: bad['N1리프트·경사로'].append('경사로 끝이 무대에 안 닿음')
    b0 = run[0]['box']; low = Point(b0[0] if run[0]['up'] == 'E' else b0[2], (b0[1] + b0[3]) / 2)
    ob_ = unary_union([geo(o) for o in SOLID if o['room'] == '문화홀']); fl = ROOM['문화홀'].difference(ob_).buffer(-0.74)
    dd = fl.distance(low); info['경사로 전체 길이(m)·기울기·아래 도는 자리 가운데까지(m)'] = (round(L_, 2), f'1/{L_ / stgO["h"]:.1f}', round(dd, 2))
    if dd > 0.95: bad['N1리프트·경사로'].append(('경사로 아래 Ø1.5 도는 자리 없음', round(dd, 2)))
# N2 벽에 붙었다고 적은 것은 80%↑가 진짜 벽(또는 문 위) 0.12 m 안 · 매단 것은 매다는 법과 아래 끝 2.1 m
WREAL = unary_union([ln for _, ln in WL] + [LineString([d['a'], d['b']]) for d in DOORS] + [geo(o) for o in O if o['kind'] == 'screen'])
for o in O:
    b = o['box']
    if '접이' in o['label'] and geo(o).distance(WREAL) <= 0.25: continue      # 접는 손잡이 = 한쪽 끝만 벽에
    if o.get('wall') and not o.get('seatlight'):
        lng = b[2] - b[0] >= b[3] - b[1]; th = min(b[2] - b[0], b[3] - b[1]) / 2
        mid = LineString([(b[0], (b[1] + b[3]) / 2), (b[2], (b[1] + b[3]) / 2)]) if lng else LineString([((b[0] + b[2]) / 2, b[1]), ((b[0] + b[2]) / 2, b[3])])
        P_ = [mid.interpolate(t, normalized=True) for t in np.linspace(0.05, 0.95, 19)]
        ok = np.mean([p.distance(WREAL) <= th + 0.12 for p in P_])
        if ok < 0.8: bad['N2벽붙음'].append((o['room'], o['label'][:24], f'벽에 닿는 길이 {ok * 100:.0f}%'))
    if o.get('sub') and o.get('ceil') and (not o.get('hang') or o['led'][0] < 2.1 or o['led'][1] > D['객석']['천장']): bad['N2벽붙음'].append((o['label'][:24], '매다는 법·높이'))
# N3 미닫이 문짝 자리: 그 방의 곧은 벽 안 · 유도등/표지/소화 설비를 가리지 않음
for d in DOORS:
    if not d.get('slide') or d.get('pocket') in (None, 'both'): continue
    z = pocket_zone(d); wall_ = z.intersection(SPACE[d['to']].boundary.buffer(0.035)).length / z.length
    if wall_ < 0.98: bad['N3미닫이자리'].append((d['label'][:20], f'방 벽 안에 {wall_ * 100:.0f}%만'))
    for o in O:
        if o.get('wall') and o['kind'] in FIREK + ('sign',) and not o.get('seatlight') and geo(o).intersection(z.buffer(0.2, cap_style=2)).area > 1e-6: bad['N3미닫이자리'].append((d['label'][:20], '문짝이 가림', o['label'][:14], o['box']))
# N4 요리 교실: 마주 보는 작업대 사이 1.2 · 가전 문 열고도 0.75 · 소화기 앞 1.0(휠체어 자리 포함) · 휠체어에서 인덕션 0.6
CK = [o for o in O if o['room'] == '요리 교실']; WT = [o for o in CK if o['kind'] in ('steel', 'sink', 'cold') and not SOFT(o)]; mn = 99
OPN = lambda o: o.get('opens') or (0.55 if '오븐' in o['label'] else 0.60 if '세척기' in o['label'] else 0.65 if '냉장고' in o['label'] else 0)
for o in WT:
    f = 'NS' if o.get('island') else face_of(o)
    for f_ in f:
        fr = front_box(o['box'], f_, 3.0)
        for q in WT:
            if q is o or geo(q).intersection(fr).area < 1e-4 or o.get('demo') or q.get('demo'): continue      # 강사 시범대는 V5에서 따로
            g_ = geo(o).distance(geo(q)); mn = min(mn, g_)
            if g_ < 1.2 - 1e-6: bad['N4작업대'].append(('작업대 사이 1.2 미만', o['label'][:12], q['label'][:12], round(g_, 2)))
            if OPN(o) and g_ - OPN(o) < 0.75: bad['N4작업대'].append(('문 열면 남는 폭 0.75 미만', o['label'][:12], round(g_ - OPN(o), 2)))
info['요리 교실 마주 보는 작업대 사이(m)'] = round(mn, 2)
for w in [o for o in CK if o['kind'] == 'wheel']:
    dk = min(geo(w).distance(geo(o)) for o in CK if o['kind'] == 'cook')
    if dk > 0.6: bad['N4작업대'].append(('휠체어에서 인덕션까지 0.6 넘음', round(dk, 2)))
for o in EXT_:
    f = face_of(o)
    for w in [q for q in O if q['kind'] == 'wheel']:
        if f and geo(w).intersection(front_box(o['box'], f, 1.0)).area > 1e-4: bad['N4작업대'].append(('소화기 앞 1.0에 휠체어 자리', o['label'][:14], w['room']))
# N5 의자 뒤 0.75(등 방향 = 가장 가까운 탁자 반대쪽) · 휠체어 자리 ↔ 의자 0.30 · 무대 계단·경사로 위 참 1.0
CH_ = [o for o in O if o['kind'] == 'chair']; TB = [o for o in O if o['kind'] in ('table', 'desk', 'counter')]; bk = {}
for c in CH_:
    b = c['box']; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; bd = c.get('faceto')
    if not bd:
        def sideof(t):
            x0_, y0_, x1_, y1_ = t['box']
            if x0_ <= cx <= x1_: return 'N' if cy < y0_ else 'S'
            if y0_ <= cy <= y1_: return 'E' if cx < x0_ else 'W'
            return None
        cand = sorted((geo(t).distance(geo(c)), i, t) for i, t in enumerate(TB) if t['room'] == c['room'] and sideof(t))
        if not cand or cand[0][0] > 0.6: continue
        bd = sideof(cand[0][2])
    back = OPP[bd]; z = front_box(b, back, 2.0); gap = 2.0
    for q in [q for q in SOLID if q['room'] == c['room'] and q is not c]:
        if geo(q).intersection(z).area > 1e-4: gap = min(gap, geo(q).distance(geo(c)))
    x_ = geo(c).distance(z.intersection(bnd(c['room']))) if z.intersects(bnd(c['room'])) else 9
    gap = min(gap, x_); bk[c['room']] = min(bk.get(c['room'], 9), round(gap, 2))
    if gap < 0.75 - 1e-3: bad['N5의자뒤'].append((c['room'], c['label'], '의자 뒤', round(gap, 2), c['box'][:2]))
info['방별 의자 뒤 가장 좁은 곳(m, 0.75↑)'] = bk; wc_ = {}
for w in [o for o in O if o['kind'] == 'wheel' and o['room'] != '문화홀']:
    m_ = min([geo(w).distance(geo(c)) for c in CH_ + [q for q in O if q['kind'] in ('bench', 'counter')] if c['room'] == w['room']] or [9]); wc_[w['room']] = round(m_, 2)
    if m_ < 0.30 - 1e-3: bad['N5의자뒤'].append((w['room'], '휠체어 자리 ↔ 옆 의자·벤치 0.30 미만', round(m_, 3)))
    fl = ROOM[w['room']].difference(unary_union([geo(o) for o in SOLID if o['room'] == w['room']])).buffer(-0.75)
    if fl.is_empty or fl.distance(geo(w)) > 1.0: bad['N5의자뒤'].append((w['room'], '휠체어 도는 자리 Ø1.5 없음'))
info['휠체어 자리 ↔ 옆 의자(m)'] = wc_; sb = stgO['box']
for o in [q for q in O if q['kind'] == 'steps'] + [q for q in RP if q.get('up') and q['z'][1] == stgO['h']]:
    b = o['box']; z = box(sb[0], b[1], sb[0] + 1.0, b[3]) if b[2] <= sb[0] + 0.01 else box(sb[2] - 1.0, b[1], sb[2], b[3])
    for q in O:
        if q.get('on') == '무대' and geo(q).intersection(z).area > 1e-4: bad['N5의자뒤'].append((o['label'][:14], '올라선 자리 1.0 m에 물건', q['label'], round(geo(q).distance(geo(o)), 2)))
# N6 EV 문 앞 2.2 m(앉은 무릎 0.45 포함) · 홀 옆문 열린 자리에서 0.6
for d in DOORS:
    if '고객 EV 문' in d['label'] or '직원 EV 문' in d['label']:
        sd_ = ('E' if d['x'] < 40 else 'W') if d['o'] == 'v' else 'N'; z = side_box(d, sd_, 2.2)
        for o in SOLID:
            if knee(o).intersection(z).area > 1e-4: bad['N6EV앞·옆문'].append((d['label'][:10], 'EV 문 앞 2.2(무릎 포함)', o['room'], o['label'][:8]))
    if d.get('to') == '문화홀' and d.get('frm') != '손님 복도':
        z = swing_zone(d)
        for o in SOLID:
            if o['room'] == d['frm'] and knee(o).distance(z) < 0.6 - 1e-6: bad['N6EV앞·옆문'].append((d['label'][:9], '열린 문에서 0.6 안', o['label'][:8], round(knee(o).distance(z), 2)))
# N7 스프링클러·감지기 벽에서 0.30
for k_ in 'SD':
    ds_ = [(round(Point(*q['p']).distance(SPACE[q['room']].boundary), 3), q) for q in FX.get(k_, [])]; info[f'{k_} 벽에서 가장 가까운(m)'] = min(v for v, _ in ds_)
    for v, q in ds_:
        if v < 0.30 - 0.006: bad['N7시야·헤드이격'].append((k_, q['room'], '벽에서 0.30 안', v))
for k_ in ('스크린', '문', '바깥벽·막힌 칸', 'a24 라운지(그대로)'):
    if k_ not in MT: bad['N9재질표빠짐'].append(k_)
# --- E2 소화기 접근 ---
free8 = walk.difference(unary_union([geo(o) for o in O if o['kind'] == 'chair'])).buffer(-0.39)       # 폭 0.78 m 몸통이 지나는 자리
comp8 = list(free8.geoms) if hasattr(free8, 'geoms') else [free8]
main8 = max(comp8, key=lambda q: q.area)
for o in EXT_:
    f = face_of(o); b = o['box']; g = geo(o); lb = o['label'][:26]
    if not f: bad['E2소화기접근'].append((lb, '앞 방향 없음')); continue
    fr = front_box(b, f, 1.1)
    if not main8.buffer(0.02).intersects(fr): bad['E2소화기접근'].append((lb, '앞까지 폭 0.8 m 길이 없음(틈 너머)'))
    near_ = [q for q in O if q['room'] == o['room'] and q is not o and q['kind'] not in FIREK + ('chair', 'stool') and not SOFT(q) and not FREE(q)]
    side = min((geo(q).distance(g) for q in near_), default=9)
    if side < 0.15 - 1e-6: bad['E2소화기접근'].append((lb, '옆 가구 0.15 m 안', round(side, 2)))
    # 벽을 따라 소화기를 품은 폭 0.8 m × 깊이 1.0 m 빈 자리
    lo, hi = (b[1], b[3]) if f in 'EW' else (b[0], b[2]); ok_ = False
    for k_ in range(int((0.8 - (hi - lo)) / 0.02) + 2 if hi - lo < 0.8 else 1):
        a0 = hi - 0.8 + k_ * 0.02 if hi - lo < 0.8 else lo; a1 = a0 + max(0.8, hi - lo)
        if hi - lo < 0.8 and a0 > lo + 1e-6: break
        z = {'E': box(b[0], a0, b[0] + 1.0, a1), 'W': box(b[2] - 1.0, a0, b[2], a1), 'N': box(a0, b[1], a1, b[1] + 1.0), 'S': box(a0, b[3] - 1.0, a1, b[3])}[f]
        if not any(geo(q).intersection(z).area > 1e-4 for q in near_): ok_ = True; break
    if not ok_: bad['E2소화기접근'].append((lb, '벽 앞 열린 자리 0.8 m 안 됨'))
# --- E3 코어 화장실 북쪽 끝 ---
E3v = {}
for rm, c in D['코어'].items():
    if c['kind'] != 'wc': continue
    fx = [o for o in O if o['room'] == rm and o['kind'] in ('stall', 'urinal', 'equip')]
    if not fx: continue
    ye = max(o['box'][3] for o in fx)
    inner_ = CORE[rm].difference(unary_union([ln for w, ln in WL if w['kind'] == 'wall'] + [LineString([d['a'], d['b']]) for d in DOORS]).buffer(0.05))      # 문은 닫힌 것으로
    parts = list(inner_.geoms) if hasattr(inner_, 'geoms') else [inner_]
    dd_ = [d for d in DOORS if abs(d['y'] - 65.6) < 0.01 and CORE[rm].buffer(0.05).contains(Point(d['x'], d['y']))]
    ent = Point(dd_[0]['x'], 65.9) if dd_ else Point(CORE[rm].centroid.x, 65.9)
    main_ = next((p for p in parts if p.contains(ent)), max(parts, key=lambda q: q.area))
    left = main_.intersection(box(0, ye, 80, 80)).area; E3v[rm] = round(left, 2)
    if left > 0.3: bad['E3화장실끝'].append((rm, f'기구 끝(y {ye:.2f}) 북쪽에 벽 없이 열린 빈 바닥 {left:.2f} ㎡'))
    for q in parts:
        if q is main_ or q.area < 0.3: continue
        if not any(d['w'] >= 0.6 - 1e-6 and LineString([d['a'], d['b']]).distance(q) < 0.1 for d in DOORS): bad['E3화장실끝'].append((rm, '문 없는 막힌 칸', round(q.area, 2)))
info['E3 화장실 북쪽 열린 빈 바닥(㎡)'] = E3v; info['E3 합계(㎡)'] = round(sum(E3v.values()), 2)
WR = D.get('화장실_코어', {}).get('방', {})
n_fix = {rm: (sum(o['kind'] == 'stall' for o in O if o['room'] == rm), sum(o['kind'] == 'urinal' for o in O if o['room'] == rm)) for rm in WR}
if WR and any(v != ((4, 5) if '남자' in k_ else (6, 0)) for k_, v in n_fix.items()): bad['E3화장실끝'].append(('a26 wc13 칸 수와 다름', n_fix))
# --- E5 소화기까지 실제로 걷는 길 ---
SRC5 = []
for o in EXT_:
    f = face_of(o) or 'S'; c = front_box(o['box'], f, 0.5).centroid; SRC5.append(near((c.x, c.y), 0.35))
SRC5 = np.unique(np.concatenate(SRC5)); d5_ = dijkstra(Gm, indices=SRC5, min_only=True); DM5 = np.full(M.shape, np.inf); DM5[M] = d5_
E5v = {}
for n, g in SPACE.items():
    if n in CORE and D['코어'][n]['kind'] not in ('wc', 'vest', 'hall'): continue
    g_ = g.difference(PIPEZ[n]) if n in PIPEZ else g
    m = M & shapely.contains_xy(g_, XX, YY) & np.isfinite(DM5)
    if not m.any(): continue
    E5v[n] = round(float(DM5[m].max()), 1)
    if E5v[n] > 20: bad['E5보행거리'].append((n, f'소화기까지 걸어서 {E5v[n]} m > 20'))
info['E5 소화기까지 걸어서 가장 먼(m, 20 이하)'] = max(E5v.values()); info['E5 방별(m)'] = dict(sorted(E5v.items(), key=lambda t: -t[1])[:8])

# ======================= V1~V7 — 도안팀 v2 검토(86점)가 찾은 검사기 허점 =======================
def gap(a, b): return round(geo(a).distance(geo(b)), 3)
for o in [q for q in RP if not q['up']]:      # V1: 180도 도는 참은 가는 쪽 깊이 1.50
    dep = o['box'][2] - o['box'][0]; info['V1 경사로 참 깊이(m, 1.50↑)'] = round(dep, 2)
    if dep < 1.5 - 1e-6: bad['V1참·막간격'].append(('180도 참 깊이 1.50 미만', round(dep, 2)))
if RP:
    rr = sorted([q for q in RP if q['up']], key=lambda q: q['z'][0]); w0 = rr[0]['box'][0] - stgO['box'][2]; info['V1 경사로 아래 들어가는 폭(m, 1.50↑)'] = round(w0, 2)
    if w0 < 1.5 - 1e-6: bad['V1참·막간격'].append(('경사로 아래 폭 1.50 미만', round(w0, 2)))
CT = [o for o in O if o['kind'] == 'curtain']; RL = [LineString(q) for q in D.get('난간', [])]; HG = [o for o in O if o.get('ceil') and o['kind'] == 'sign']
cs = min([gap(a, b) for a in CT for b in HG] or [9]); cr = min([geo(a).distance(r) for a in CT for r in RL] or [9]); info['V1 막 ↔ 매단 화면 · 막 ↔ 난간(m, 0.10↑)'] = (round(cs, 3), round(cr, 3))
if cs < 0.10: bad['V1참·막간격'].append(('막 ↔ 매단 화면 0.10 미만', round(cs, 3)))
if cr < 0.10: bad['V1참·막간격'].append(('막 ↔ 난간 0.10 미만', round(cr, 3)))
if E5v['문화홀'] > 17: bad['V2홀소화기'].append(('문화홀에서 소화기까지 걸어서 17 m 넘음(20 m에 바짝)', E5v['문화홀']))
sx0, sy0, sx1, sy1 = stgO['box']; near_st = [o for o in EXT_ if o['room'] == '문화홀' and geo(o).distance(geo(stgO)) < 3.0 and (o['box'][1] + o['box'][3]) / 2 > sy0]
if not near_st: bad['V2홀소화기'].append('무대 쪽(무대 앞선 북쪽, 3 m 안) 소화기 없음')
CL = ('강좌실 1', '강좌실 2', '강좌실 3', '강좌실 4'); v3 = {}; v4 = {}
for n in CL:
    fx = [o for o in O if o['room'] == n]; sc = [o for o in fx if o['kind'] == 'sign' and '화면' in o['label']]; tb = [o for o in fx if o['kind'] in ('table', 'desk')]; ch = [o for o in fx if o['kind'] == 'chair']
    v3[n] = min(gap(s_, t) for s_ in sc for t in tb)
    if v3[n] < 1.0: bad['V3화면·강사'].append((n, '탁자 ↔ 벽 화면 1.0 미만', v3[n]))
    for c in ch:
        if '강사' in c['label'] and min(gap(c, t) for t in tb) > 0.3: bad['V3화면·강사'].append((n, '강사 의자 앞에 탁자 없음', min(gap(c, t) for t in tb)))
        if c.get('seat') and min(gap(c, s_) for s_ in sc) < 1.0: bad['V3화면·강사'].append((n, '학생 의자 ↔ 화면 1.0 미만', min(gap(c, s_) for s_ in sc)))
    for w in [o for o in fx if o['kind'] == 'wheel']:      # 휠체어가 탁자에 들어가는 쪽 0.9 m 앞에 마주 앉은 의자
        for t in tb:
            if geo(w).intersection(geo(t)).area < 1e-4: continue
            wb, tb_ = w['box'], t['box']; hx_ = wb[2] - wb[0] > wb[3] - wb[1]
            if hx_: z = box(wb[2], wb[1], wb[2] + 0.9, wb[3]) if wb[0] < tb_[0] else box(wb[0] - 0.9, wb[1], wb[0], wb[3])
            else: z = box(wb[0], wb[3], wb[2], wb[3] + 0.9) if wb[1] < tb_[1] else box(wb[0], wb[1] - 0.9, wb[2], wb[1])
            for c in ch:
                q = geo(c).intersection(z)
                if not q.is_empty and (q.bounds[3] - q.bounds[1] if hx_ else q.bounds[2] - q.bounds[0]) > 0.15: bad['V3화면·강사'].append((n, '휠체어 무릎 앞에 마주 앉은 의자', c['box'][:2]))
    # V4: 문 폭 앞에 있는 의자를 0.30 빼고 앉아도 0.90 · 등을 맞댄 의자 사이 1.20 · 같은 줄 의자 팔꿈치 0.10
    for d in DOORL.get(n, []):
        z = side_box(d, 'E' if d['x'] > 40 else 'W', 3.0)
        for c in ch:
            if geo(c).intersection(z).area > 1e-4:
                g_ = round(geo(c).distance(LineString([d['a'], d['b']])) - 0.30, 2); v4[d['label'][:9]] = min(v4.get(d['label'][:9], 9), g_)
                if g_ < 0.90 - 1e-6: bad['V4문앞의자·통로'].append((d['label'][:9], '앉으면 남는 폭 0.90 미만', g_))
    st_ = [c for c in ch if c.get('seat')]
    for i, a in enumerate(st_):
        ta = min(tb, key=lambda t: gap(a, t))
        for b_ in st_[i + 1:]:
            t2 = min(tb, key=lambda t: gap(b_, t)); A_, B_ = a['box'], b_['box']; oy = min(A_[3], B_[3]) - max(A_[1], B_[1]); g_ = gap(a, b_)
            if ta is t2:
                if g_ < 0.10 - 1e-6: bad['V4문앞의자·통로'].append((n, '옆 의자와 0.10 미만', g_))
            elif oy > 0.05 and g_ < 1.20 - 1e-6 and geo(ta).distance(geo(t2)) > g_ + 0.5: bad['V4문앞의자·통로'].append((n, '등을 맞댄 의자 사이 1.20 미만', g_))
info['V3 탁자 ↔ 벽 화면(m, 1.0↑)'] = v3; info['V4 앉은 채 문 앞에 남는 폭(m, 0.90↑, 없는 문 = 앞에 의자 0)'] = v4
dm = [o for o in O if o.get('demo')]
if not dm: bad['V5시범대'].append('강사가 학생 쪽을 보고 서는 시범대 없음')
for o in dm:
    z = front_box(o['box'], o['demo'], 0.8).buffer(-0.005); g_ = min(gap(o, q) for q in WT if q is not o and '개수대' in q['label']); info['V5 시범대 ↔ 개수대(m, 0.80↑)'] = g_
    if not ROOM['요리 교실'].buffer(0.01).contains(z) or any(geo(q).intersection(z).area > 1e-4 for q in WT if q is not o): bad['V5시범대'].append('강사 서는 곳 0.80 안 됨')
    if g_ < 0.80 - 1e-6: bad['V5시범대'].append(('개수대와 0.80 미만', g_))
EXTL = unary_union([ln for w, ln in WL if w['kind'] in ('wall_ext', 'wall_court', 'glass_court')]); v6 = []
for c in CH_:
    if c['room'].startswith('짧은 휴게'):
        g_ = round(geo(c).distance(EXTL), 3); v6.append(g_)
        if g_ < 0.75 - 1e-3: bad['V6곡벽'].append((c['room'], '휜 바깥벽까지 곧은 거리 0.75 미만', g_))
info['V6 짧은 휴게 의자 ↔ 휜 바깥벽(m, 0.75↑)'] = min(v6)
for o in O:
    if '표 확인' in o['label']: bad['V6곡벽'].append(('직원 없는 표 확인 탁자(이름)', o['label']))
for n, p in (D.get('배관칸') or {}).items():
    w_ = [d['w'] for d in DOORS if d.get('frm') == n and '배관' in d['label']]
    if not w_ or f'점검문 {w_[0]}' not in p['쓰임']: bad['V7글'].append((n, '점검문 폭과 설명이 다름', w_, p['쓰임']))
# --- E6 마감: 미닫이 벽 속 자리 · 겹치는 문짝 · 그림 글씨 ---
pz = [(d, pocket_zone(d)) for d in DOORS if d.get('pocket') not in (None, 'both')]
for i, (d, z) in enumerate(pz):
    for e in DOORS:
        if e is d: continue
        if z.buffer(0.01).intersection(LineString([e['a'], e['b']])).length > 0.05: bad['E6마감'].append((d['label'][:14], '문짝 자리에 다른 문', e['label'][:14]))
    for e, y in pz[i + 1:]:
        if z.buffer(0.01).intersection(y).length > 0.05: bad['E6마감'].append(('미닫이 문짝끼리 겹침', d['label'][:14], e['label'][:14]))
gj = os.path.join(DIR, '13F_v2.1_글씨검사결과.json')
if MAIN and os.path.exists(gj):
    tj = json.load(open(gj)); info['그림 글씨 겹침·넘침'] = {k_: (len(v['겹침']), len(v['넘침'])) for k_, v in tj['그림'].items()}
    for k_, v in tj['그림'].items():
        if v['겹침']: bad['E6마감'].append((k_, '글씨 겹침', len(v['겹침']), v['겹침'][:3]))
        if v['넘침']: bad['E6마감'].append((k_, '글씨 넘침', len(v['넘침']), v['넘침'][:3]))
cnt = {k: len(v) for k, v in bad.items()}; tot = sum(cnt.values())
line = f"검사 13F {D['안']}: " + ' · '.join(f"{re.sub(r'^[DE][0-9]+', '', k)} {v}" for k, v in cnt.items()) + f" → 문제 합계 {tot}"
print(line)
for k, v in bad.items():
    for x in v[:40]: print(' ', k, x)
print(json.dumps(info, ensure_ascii=False))
OUTJ = SRC_JSON.replace('_안.json', '_검사결과.json') if MAIN else SRC_JSON.replace('_안.json', '_새검사기로잰결과.json')
json.dump(dict(한줄=line, 검사기='13F_v2.1_검사.py', 대상=os.path.basename(SRC_JSON), 문제=cnt, 합계=tot, 자세히=bad, 값=info), open(OUTJ, 'w'), ensure_ascii=False, indent=1, default=str)
