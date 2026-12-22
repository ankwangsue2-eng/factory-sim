# 14층 v1 검사 — 15층 v4 검사 방식 + 14층 조건
#   가구 겹침·방 밖·판 밖·벽 뚫음·통로·문 앞 0.9 m·문 열림·피난(계단 A·B·W2·E2 50 m)·
#   유리 원칙(지도 대조·남쪽 유리 0·a26 멈춤 자리)·안쪽 유리 0·W2·E2 꼭대기 14(a26 stair1910.js)·직원 EV W3·E3·
#   a26 바탕(판·칸 넓이·building.js survey26 14층 겉선)·EV 홀 꾸밈·식당(좌석·출구 2·퇴식창)·주방(후드·출구)·
#   샤워 0·사물함·모든 칸 용도 글자·사람 0·주 복도 1.8 m 이어짐
import json, re
import numpy as np
import shapely
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

REPO = '/home/claude/factory-sim/'
DIR = REPO + 'lab/gpt/in/14F/도면/'
D = json.load(open(DIR + '14F_v1_안.json'))
A26 = json.load(open(REPO + 'lab/gpt/a26/src/layout20/floor-14F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
PLATE = Polygon(D['판'])
ROOM = {n: pg(r['poly']).buffer(0) for n, r in D['칸'].items()}
CORE = {n: pg(c['poly']).buffer(0) for n, c in D['코어'].items()}
SPACE = dict(ROOM); SPACE.update(CORE)
O = D['objs']
def geo(o): return box(*o['box'])
DOORS = [w for w in D['walls'] if w['kind'] == 'door']
HATCH = [w for w in D['walls'] if w['kind'] == 'hatch']
WALLS = [w for w in D['walls'] if w['kind'] in ('wall', 'wall_ext', 'glass_ext', 'wall_court', 'glass_court', 'skin_ext')]
WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in WALLS]
K = ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '유리원칙', '안쪽유리', 'W2E2꼭대기', '직원EV', 'a26바탕', 'EV홀', '식당', '주방', '샤워', '사물함', '용도글자', '사람', '복도')
bad = {k: [] for k in K}
info = {}
SOFT = lambda o: o.get('wall') or o.get('ceil') or o.get('mark')       # 벽 걸이·천장 후드·바닥 표시 = 바닥 가구와 안 겹침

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
        if o.get('wall') or o.get('ceil') or any(s in o['label'] for s in sk): continue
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
            if o.get('ceil') or (o.get('wall') and o['kind'] in ('sign',)): continue
            if geo(o).intersection(z).area > 1e-4: bad['문앞'].append((d['label'][:26], s, o['label']))
    if d.get('swing') and not d.get('slide'):
        nswing += 1
        z = side_box(d, d['swing'], d['w'] / 2 if d.get('double') else d['w']); z2 = z.buffer(-0.02)
        for o in O:
            if o.get('ceil'): continue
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
L24 = [box(*l[1:5]) for l in A26['lounge24'] if l[0] in ('B', 'T', 'X')]
obst = unary_union([geo(o) for o in O if o['kind'] not in ('chair', 'wheel') and not o.get('ceil') and not o.get('wall')] + L24)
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
# 식당 안에서 출구(D5·E1)까지: 가장 먼 자리
dsrc = np.concatenate([near((d['x'], d['y']), 0.5) for d in DOORS if d.get('to') == '직원 식당'])
dd2 = dijkstra(Gm, indices=dsrc, min_only=True); DM2 = np.full(M.shape, np.inf); DM2[M] = dd2
fm = M & shapely.contains_xy(ROOM['직원 식당'], XX, YY)
info['식당 가장 먼 곳 → 식당 출구(m)'] = round(float(DM2[fm][np.isfinite(DM2[fm])].max()), 1)

# (5) 유리 원칙
MAP = json.load(open(REPO + 'lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json'))['층']['14']
MP = np.array([[m[0], m[1]] for m in MAP])
SEE = {'glass_ext', 'skin_ext', 'glass_court'}; ntest = 0
for w in WALLS:
    if w['kind'] == 'wall': continue
    ln = LineString(w['pts']); n = max(1, int(ln.length / 0.25))
    for i in range(n):
        p = ln.interpolate((i + 0.5) / n, normalized=True); j = int(((MP - (p.x, p.y)) ** 2).sum(1).argmin()); ntest += 1
        if (MAP[j][2] == '가능') != (w['kind'] in SEE): bad['유리원칙'].append(('지도와 다름', w['kind'], w['label'][:20], round(p.x, 2), round(p.y, 2), MAP[j][2]))
        if MAP[j][3] == '안쪽' and w['kind'] not in ('glass_court', 'wall_court'): bad['유리원칙'].append(('중정 쪽인데 종류 다름', w['kind'], round(p.x, 2), round(p.y, 2)))
info['지도 대조 점 수'] = ntest
south = [w for w in WALLS if w['kind'] in SEE and all(abs(p[1] - 47.55) < 0.05 for p in w['pts'])]
if south: bad['유리원칙'].append(('남쪽 유리 남음', [w['label'] for w in south]))
CORE_KW = ('화장실', '계단', '부속실', '샤프트', '비상', '화물', '직원 EV W', '직원 EV E', '주방', '메움')
for w in WALLS:
    if w['kind'] == 'glass_ext' and any(k in w['label'] for k in CORE_KW) and '홀' not in w['label']: bad['유리원칙'].append(('진짜 유리 뒤에 화장실·코어·주방', w['label']))
    if w['kind'] == 'skin_ext' and not any(k in w['label'] for k in CORE_KW): bad['유리원칙'].append(('사람 보는 방인데 막힌 뒷벽', w['label']))
for n in ('직원 식당', '휴게실 2(서) 여성 수면·수유', '휴게실 2(동) 남성 수면', '직원 EV 홀(서)', '직원 EV 홀(동)', '서쪽 EV 홀', '동쪽 EV 홀'):
    if not any(w['kind'] == 'glass_ext' and w['label'].startswith(n) for w in WALLS): bad['유리원칙'].append(('유리 없음', n))
for n in ('여직원 탈의실', '남직원 탈의실', '휴게실 1(서) 커피', '휴게실 1(동) 안마'):
    if any(n in w['label'] for w in WALLS if w['kind'] != 'wall'): bad['유리원칙'].append(('바깥에 안 닿아야 함(a26)', n))
# a26 남쪽 멈춤 자리(building.js start26): 바깥 y 49.049(서)·49.538(동), 중정 y 48.939(서)·49.042(동) — 그 아래 = 막힌 벽, 위 = 유리 띠
STOP = {'바깥 서': (4.0, 49.049), '바깥 동': (76.0, 49.538), '중정 서': (20.0, 48.939), '중정 동': (60.0, 49.042)}
bld = open(REPO + 'lab/gpt/a26/packs/building.js', encoding='utf-8').read()
m26 = re.search(r'start26=outer26\?\(west26\?\[([\d.]+),[\d.]+\]:\[([\d.]+),[\d.]+\]\):\s*\(west26\?\[([\d.]+),[\d.]+\]:\[([\d.]+),[\d.]+\]\)', bld)
if not m26: bad['유리원칙'].append(('a26 building.js start26 못 찾음',))
else:
    got = [float(v) for v in m26.groups()]
    for (k_, (x_, y_)), g_ in zip(STOP.items(), got):
        if abs(g_ - y_) > 1e-3: bad['유리원칙'].append(('a26 멈춤값 바뀜', k_, g_, y_))
    for k_, (x_, y_) in STOP.items():
        hit = [w for w in WALLS if w['kind'] != 'wall' and any(abs(p[0] - x_) < 0.06 and abs(p[1] - y_) < 0.06 for p in w['pts'])]
        kinds = {w['kind'] for w in hit}
        if not (kinds & {'wall_ext', 'wall_court'} and kinds & SEE): bad['유리원칙'].append(('a26 멈춤 자리에서 막힌 벽 → 유리로 안 바뀜', k_, sorted(kinds)))
    info['a26 남쪽 멈춤(바깥 서·동, 중정 서·동)'] = got
if not re.search(r'GLASS_F\s*=\s*new Set\(\[6,10,13,14,15,16\]\)', bld): bad['유리원칙'].append(('a26 GLASS_F에 13(14층) 없음',))
GL_LEN = {k: round(sum(w['len'] for w in WALLS if w['kind'] == k), 1) for k in ('glass_ext', 'skin_ext', 'wall_ext', 'glass_court', 'wall_court')}
info['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽'] = GL_LEN
CG = unary_union([LineString(w['pts']) for w in WALLS if w['kind'] == 'glass_court'])
for o in O:
    if '중정 유리 앞' in o['label'] and geo(o).distance(CG) > 0.2: bad['유리원칙'].append(('중정 벤치가 유리 앞 아님', o['label'], o['box']))
if any(w['kind'] == 'glass_int' for w in D['walls']): bad['안쪽유리'].append('glass_int 있음')

# (6) W2·E2 꼭대기 = 14(a26 stair1910.js) · 코어에 꼭대기층 14 · 표지
st = open(REPO + 'lab/gpt/a26/src/stair1910.js', encoding='utf-8').read()
mt = re.search(r'E2:(\d+),W2:(\d+)', st)
if not mt or mt.groups() != ('14', '14'): bad['W2E2꼭대기'].append(('a26 stair1910.js W2·E2 top ≠ 14', mt.groups() if mt else None))
for c in ('계단 W2', '계단 E2'):
    if D['코어'].get(c, {}).get('꼭대기층') != 14: bad['W2E2꼭대기'].append((c, '꼭대기층 14 아님'))
    if not any(o['room'] == c and '14층까지' in o['label'] for o in O): bad['W2E2꼭대기'].append((c, '표지 없음'))
    if not any(abs(d['x'] - (6.0 if 'W' in c else 74.0)) < 0.01 and abs(d['y'] - 49.0) < 0.01 for d in DOORS): bad['W2E2꼭대기'].append((c, '계단 문 없음(14층에서 내려가는 피난 길)'))
for c in ('계단 A', '계단 B'):
    if D['코어'][c].get('꼭대기층') != 17: bad['W2E2꼭대기'].append((c, 'A·B는 17층까지'))

# (7) 직원 EV W3·E3(11~13층 duet3에 빠진 것 — 14층엔 꼭)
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

# (8) a26 바탕: 판·칸·코어가 a26 floor-14F.json과 같음 + building.js survey26 14층 겉선과 같음
P26 = Polygon(A26['plate'][0] if not isinstance(A26['plate'][0][0], (int, float)) else A26['plate'])
if PLATE.symmetric_difference(P26).area > 0.05: bad['a26바탕'].append(('판 다름', round(PLATE.symmetric_difference(P26).area, 3)))
for n, r in D['칸'].items():
    if r.get('zone'):
        zs = [Polygon(p) for i, z in enumerate(A26['zones']) if A26['zoneIDs'][i] == r['zone'] for p in (z[2] if not isinstance(z[2][0][0], (int, float)) else [z[2]])]
        zg = unary_union(zs).buffer(0)
        if ROOM[n].symmetric_difference(zg).area > 0.05: bad['a26바탕'].append((n, '칸 모양 다름', round(ROOM[n].symmetric_difference(zg).area, 3)))
c26 = unary_union([Polygon(c[3]) for c in A26['cores']]).buffer(0)
if unary_union(list(CORE.values())).symmetric_difference(c26).area > 0.1: bad['a26바탕'].append(('코어 다름',))
i0 = bld.index('const survey26=[[14,'); j = bld.index('[', i0 + len('const survey26=[[14,')); depth = 0
for k_ in range(j, len(bld)):
    depth += {'[': 1, ']': -1}.get(bld[k_], 0)
    if depth == 0: break
S14 = Polygon(json.loads(bld[j:k_ + 1]))
info['a26 survey26 14층 겉선과 판 차이(㎡)'] = round(PLATE.symmetric_difference(S14).area, 3)
if PLATE.symmetric_difference(S14).area > 0.5 or PLATE.hausdorff_distance(S14) > 0.15: bad['a26바탕'].append(('building.js survey26 14층 겉선과 다름', round(PLATE.hausdorff_distance(S14), 3)))
info['바탕'] = D['바탕']

# (9) EV 홀 꾸밈(15층과 같음)
for h in ('서쪽 EV 홀', '동쪽 EV 홀'):
    k = [o['kind'] for o in O if o['room'] == h]
    if k.count('bench') < 3 or k.count('plant') < 1 or k.count('equip') < 2: bad['EV홀'].append((h, k))
info['EV 홀 자리(서, 동)'] = (sum(o['seat'] for o in O if o['room'] == '서쪽 EV 홀'), sum(o['seat'] for o in O if o['room'] == '동쪽 EV 홀'))

# (10) 식당
S = D['식당좌석']
if (S['의자'] + S['창가'], S['휠체어']) != (86, 2): bad['식당'].append(('좌석 86 + 휠체어 2 아님', S))
if S['의자'] + S['창가'] + S['휠체어'] < 62: bad['식당'].append(('가장 붐빌 때 62석 모자람',))
ex = [d for d in DOORS if d.get('to') == '직원 식당']
diag = Polygon(D['칸']['직원 식당']['poly']).minimum_rotated_rectangle
dlen = max(LineString([p, q]).length for p in diag.exterior.coords for q in diag.exterior.coords)
sep = max(((a['x'] - b['x']) ** 2 + (a['y'] - b['y']) ** 2) ** 0.5 for a in ex for b in ex) if len(ex) > 1 else 0
info['식당 출구 수 · 두 문 사이 · 대각선 절반(m)'] = (len(ex), round(sep, 1), round(dlen / 2, 1))
if len(ex) < 2 or sep + 1e-6 < dlen / 2: bad['식당'].append(('출구 2개·떨어짐 안 됨', len(ex), round(sep, 2), round(dlen / 2, 2)))
hat = HATCH[0]; d5 = [d for d in ex if 'D5' in d['label']][0]
hd = ((hat['x'] - d5['x']) ** 2 + (hat['y'] - d5['y']) ** 2) ** 0.5
info['퇴식창 ↔ D5(m)'] = round(hd, 1)
if hd <= 3.0: bad['식당'].append(('퇴식창이 D5에서 3 m 안', round(hd, 2)))
if not any(o['kind'] == 'serve' for o in O if o['room'] == '직원 식당'): bad['식당'].append(('배식대 없음',))

# (11) 주방: 후드가 조리기구 덮음, 출구 2(D10 + 뒷문), K급 소화기 2
hood = [o for o in O if o['kind'] == 'hood'][0]; hb = geo(hood)
for o in O:
    if o['room'] == '주방' and o['kind'] == 'cook' and '오븐' not in o['label'] and not hb.contains(geo(o)): bad['주방'].append(('후드 밖 조리기구', o['label']))
kx = [d for d in DOORS if d.get('to') == '주방' or d.get('frm') == '주방']
if len(kx) < 2: bad['주방'].append(('주방 출구 2개 아님', len(kx)))
if sum(1 for o in O if o['room'] == '주방' and o.get('tag') == 'K') < 2: bad['주방'].append(('K급 소화기 2 아님',))
# 주방 뒷문이 EV 문(x 53.7, y 66.75~68.0 / 70.3~71.55) 정면이 아님
bd = [d for d in DOORS if '뒷문' in d['label']][0]
for yc in (67.375, 70.925):
    if abs(bd['y'] - yc) < (bd['w'] / 2 + 0.625): bad['주방'].append(('뒷문이 EV 문 정면', yc))

# (12) 샤워 0 · (13) 사물함
if any('샤워' in o['label'] and '옛 샤워' not in o['label'] for o in O) or any(o['kind'] == 'shower' for o in O): bad['샤워'].append('샤워 남음')
L = D['사물함']
if (L['여직원 탈의실']['기본'], L['남직원 탈의실']['기본']) != (64, 40): bad['사물함'].append(('기본 104칸(여 64·남 40) 아님', L))
for r in ('여직원 탈의실', '남직원 탈의실'):
    if not any(o['room'] == r and '옛 샤워' in o['label'] and o['kind'] == 'sink' for o in O): bad['사물함'].append((r, '옛 샤워 자리 세면대 없음'))
    if L[r]['여분'] <= 0: bad['사물함'].append((r, '옛 샤워 자리 여분 사물함 없음'))
info['사물함(여 기본+여분, 남 기본+여분)'] = (L['여직원 탈의실']['기본'], L['여직원 탈의실']['여분'], L['남직원 탈의실']['기본'], L['남직원 탈의실']['여분'])

# (14) 모든 칸·코어에 용도 글자
for n, r in D['칸'].items():
    if not r.get('쓰임'): bad['용도글자'].append(n)
for n, c in D['코어'].items():
    if not c.get('쓰임'): bad['용도글자'].append(n)
info['칸·코어 수'] = (len(D['칸']), len(D['코어']))
# (15) 사람 0
if D.get('사람', 0) != 0 or any(o['kind'] in ('person', 'npc') for o in O): bad['사람'].append('사람 있음')

# (16) 주 복도 1.8 m 이어짐(가구·a24 라운지 빼고 0.9 m 깎아도 한 덩어리)
CORR = ROOM['직원 복도']
free = CORR.difference(unary_union([geo(o) for o in O if o['room'] == '직원 복도'] + L24))
core = free.buffer(-0.895)
pts = {'서쪽 팔(a24 라운지 앞)': (12.0, 48.52), '서쪽 다리': (18.3, 57.0), 'EV 홀 앞(서)': (27.8, 64.0), '식당 앞': (40.0, 64.0), 'EV 홀 앞(동)': (52.2, 64.0), '동쪽 다리': (61.7, 57.0), '동쪽 팔(a24 라운지 앞)': (68.0, 48.52)}
comps = list(core.geoms) if core.geom_type == 'MultiPolygon' else [core]
which = {}
for n, p in pts.items():
    hit = [i for i, c in enumerate(comps) if c.buffer(0.03).contains(Point(p))]
    which[n] = hit[0] if hit else None
    if not hit: bad['복도'].append(('1.8 m 통로가 안 지나감', n, p))
if len({v for v in which.values() if v is not None}) > 1: bad['복도'].append(('1.8 m 통로가 끊김', which))
info['주 복도 1.8 m 이어짐(검사 점)'] = len(pts)

cnt = {k: len(v) for k, v in bad.items()}; tot = sum(cnt.values())
line = (f"검사 14F v1: 겹침 {cnt['겹침']} · 방 밖 {cnt['방밖']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · 통로 {cnt['통로']}({len(D['aisles'])}곳) · 문 앞 {cnt['문앞']}({nfront}면) · 문 열림 {cnt['문열림']}({nswing}문) · "
        f"피난 {cnt['피난']}(가장 먼 곳 {info['계단(A·B·W2·E2)까지 가장 먼 곳(m)']} m ≤ 50) · 유리 원칙 {cnt['유리원칙']}(지도 대조 {ntest}점·a26 멈춤 4곳) · 안쪽 유리 {cnt['안쪽유리']} · W2·E2 꼭대기 {cnt['W2E2꼭대기']} · "
        f"직원 EV {cnt['직원EV']} · a26 바탕 {cnt['a26바탕']} · EV 홀 {cnt['EV홀']} · 식당 {cnt['식당']} · 주방 {cnt['주방']} · 샤워 {cnt['샤워']} · 사물함 {cnt['사물함']} · 용도 글자 {cnt['용도글자']} · 사람 {cnt['사람']} · 복도 1.8 m {cnt['복도']} → 문제 합계 {tot}")
print(line)
for k, v in bad.items():
    for x in v[:15]: print(' ', k, x)
print(json.dumps(info, ensure_ascii=False))
json.dump(dict(한줄=line, 문제=cnt, 합계=tot, 자세히=bad, 값=info), open(DIR + '14F_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
