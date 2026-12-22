# 14층 v4 검사 = v3 검사 38항목 + 광수 폰 지적(12/22 20:56~21:00) F1~F4 새 항목(v3 안.json에 돌리면 걸리고 v4는 0건)
#   F1배식구(배식대 뒤 벽 0 · 트인 길이 = 배식대 98%↑ · 직원 자리 1.2 비움 · 조리 줄에서 0.9 길로 닿음 · 머리벽 2.05↑ · 배기·셔터·가림 유리) ·
#   F2곡선벤치(유리에서 0.04~0.15 · 0.15 m마다 5도 넘게 안 꺾임 · 빈 곳 없이 이어짐(D5 앞만 비움) · 문 3 m 안 맞은편 좌석 0 · 소화 설비 앞 1 m) ·
#   F3모서리(서·동 거울 · 둥근 의자·탁자·분리수거함 · 통로 1.8↑ · 기둥 넣은 가장 좁은 길 1.5↑) ·
#   F4안서는EV(고객 EV 문 0 · 막은 벽 이어짐 · 벽 앞 벤치 · 가운데 길 1.8↑ · 글씨 0 · 전 층 목록·필요목록 파일)
#   v3와 다르게 잰 것: poly가 있는 가구는 네모 상자 대신 진짜 모양으로 잼. '주 복도 1.8'은 v3처럼 기둥 뺀 값이고 기둥 넣은 값은 F3에서 따로 잼. D10 고객 EV 문 4개 검사는 F4(문 0)로 바뀜
# 14층 v3 검사 = v2 검사 32항목 + 도안팀 v2 재검토(85점) 지적 E1~E6을 새 항목으로(v2 안.json에 돌리면 걸리고 v3는 0건)
#   E1동선(들어와 줄 서는 길 ↔ 자리에서 퇴식·퇴식에서 나가는 길 0.6 m↑ 떨어짐, 기다리는 5명이 퇴식 길 안 막음) ·
#   E2소화기접근(폭 0.8 m 길로 앞까지 · 벽 앞 열린 자리 0.8 m↑ · 옆 가구 0.15 m↑) · E3화장실끝(들어갈 수 있는 북쪽 빈 바닥 0.3 ㎡ 이하 · 배관칸마다 점검문 · wc13 자리 그대로) ·
#   E4휠체어(탁자 밖 돌출 0.02 m 이하 · 옆 의자 0.10 m↑ · 탁자 다리가 무릎 자리 밖 · 세로 길 0.9) · E5보행거리(모든 방·부속실·화장실 → 소화기 실제 길 20 m) ·
#   E6마감(가림벽 ≥ 문 폭 · 미닫이가 방 밖 벽 속으로 가면 메모 · 그림 글씨 겹침 = 14F_v4_글씨검사결과.json)
#   쓰는 법: python3 14F_v4_검사.py [안.json] — 안 주면 14F_v4_안.json
# ---- 아래는 v2 머리말 ----
# 14층 v2 검사 = v1 검사 21항목 + 도안팀 v1 검토(70점) 지적 D1~D10을 새 항목으로(v1 안.json에 돌리면 걸리고 v2는 0건)
#   새 항목: D1가림벽(문짝 끝 ↔ 가림벽 1.0·가림벽 끝 통로 1.5/0.9) · D2배식(방향·식판 = 줄 시작·출구 트임 1.2·퇴식창과 떨어짐) ·
#   D3벽붙임(탈의실 벽 가구 등 쪽이 벽 98%↑ — 허공 돌출·부양 0) · D4화장실(장애인 2실 기구·회전 원·문→원 곧게 / 코어 4실 칸·세면·소변기·통로 1.1) ·
#   D4소방(S 2.3 m·D 방마다·소화기 벽·앞 1 m·문 열림/문짝 자리 + 0.3·문틀 0.3·20 m·소화전 25 m·피난구 유도등 = 피난 문마다·통로 유도등·비상조명·시각경보기) ·
#   D4재질표(칸마다 재료·hex·마감·질감·3D 값·폰) · D5주방(ㄱ자 모서리 0.30·뒷틈 0·오븐 문 앞 0.8) ·
#   D6휴게(벤치 ↔ 탁자 무릎 0.30·탁자 ↔ 문 열림 0.3·안마 눕힘 1.85 앞 0.6·사이 0.45·수면실 가구 사이 0.45·바깥벽 0.25) ·
#   D7식당(휠체어 0.90×1.30·통로 예외 금지·탁자 줄 의자 등 사이 1.2·휠체어 뒤 1.2) · D8벤치(무릎 겹침·문 맞은편) · D10(고객 EV 문·W2·E2 복도 표지)
#   쓰는 법: python3 14F_v2_검사.py [안.json] — 안 주면 14F_v2_안.json
# ---- 아래는 v1 머리말 ----
# 14층 v1 검사 — 15층 v4 검사 방식 + 14층 조건
#   가구 겹침·방 밖·판 밖·벽 뚫음·통로·문 앞 0.9 m·문 열림·피난(계단 A·B·W2·E2 50 m)·
#   유리 원칙(지도 대조·남쪽 유리 0·a26 멈춤 자리)·안쪽 유리 0·W2·E2 꼭대기 14(a26 stair1910.js)·직원 EV W3·E3·
#   a26 바탕(판·칸 넓이·building.js survey26 14층 겉선)·EV 홀 꾸밈·식당(좌석·출구 2·퇴식창)·주방(후드·출구)·
#   샤워 0·사물함·모든 칸 용도 글자·사람 0·주 복도 1.8 m 이어짐
import json, re, sys, os
import numpy as np
import shapely
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

REPO = '/home/claude/factory-sim/'
DIR = REPO + 'lab/gpt/in/14F/도면/'
SRC_JSON = sys.argv[1] if len(sys.argv) > 1 else DIR + '14F_v4_안.json'
D = json.load(open(SRC_JSON))
VER = 'v4' if SRC_JSON.endswith('14F_v4_안.json') else os.path.basename(SRC_JSON).split('_')[1]
A26 = json.load(open(REPO + 'lab/gpt/a26/src/layout20/floor-14F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
PLATE = Polygon(D['판'])
ROOM = {n: pg(r['poly']).buffer(0) for n, r in D['칸'].items()}
CORE = {n: pg(c['poly']).buffer(0) for n, c in D['코어'].items()}
SPACE = dict(ROOM); SPACE.update(CORE)
O = D['objs']
_G = {}
def geo(o):
    if id(o) not in _G: _G[id(o)] = Polygon(o['poly']).buffer(0) if o.get('poly') else box(*o['box'])
    return _G[id(o)]
DOORS = [w for w in D['walls'] if w['kind'] == 'door']
HATCH = [w for w in D['walls'] if w['kind'] == 'hatch']
WALLS = [w for w in D['walls'] if w['kind'] in ('wall', 'wall_ext', 'glass_ext', 'wall_court', 'glass_court', 'skin_ext')]
WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in WALLS]
K = ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '유리원칙', '안쪽유리', 'W2E2꼭대기', '직원EV', 'a26바탕', 'EV홀', '식당', '주방', '샤워', '사물함', '용도글자', '사람', '복도',
     'D1가림벽', 'D2배식', 'D3벽붙임', 'D4화장실', 'D4소방', 'D4재질표', 'D5주방', 'D6휴게', 'D7식당', 'D8벤치', 'D10표시',
     'E1동선', 'E2소화기접근', 'E3화장실끝', 'E4휠체어', 'E5보행거리', 'E6마감', 'F1배식구', 'F2곡선벤치', 'F3모서리', 'F4안서는EV')
bad = {k: [] for k in K}
info = {}
SOFT = lambda o: o.get('wall') or o.get('ceil') or o.get('mark')       # 벽 걸이·천장 후드·바닥 표시 = 바닥 가구와 안 겹침
FIREK = ('fire', 'ext', 'exitsign', 'guide')
FREE = lambda o: o['kind'] in ('turn', 'guide')                         # 비워 두는 자리(휠체어 회전 원)·벽 아래 유도등 = 통로를 막지 않음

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
L24 = [box(*l[1:5]) for l in A26['lounge24'] if l[0] in ('B', 'T', 'X')]
obst = unary_union([geo(o) for o in O if o['kind'] not in ('chair', 'wheel') and not o.get('ceil') and not o.get('wall') and not FREE(o)] + L24)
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
        if o.get('curve'): c = LineString(o['curve']).interpolate(0.5, normalized=True).coords[0]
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
free = CORR.difference(unary_union([geo(o) for o in O if o['room'] == '직원 복도' and not SOFT(o)] + L24))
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

# ======================= v2 새 항목(도안팀 v1 검토 D1~D10 → 검사기) =======================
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

# --- D1 가림벽: 탈의실 문짝 끝 ↔ 가림벽 1.0 m↑, 가림벽 양 끝 통로(큰 쪽 1.5 m↑, 트인 작은 쪽 0.9 m↑) ---
for rm in ('여직원 탈의실', '남직원 탈의실'):
    scr = [o for o in O if o['room'] == rm and o['kind'] == 'screen']
    drs = [d for d in DOORL.get(rm, []) if d.get('frm') == '직원 복도']
    if not scr: bad['D1가림벽'].append((rm, '가림벽 없음')); continue
    for sc in scr:
        g = geo(sc)
        for d in drs:
            z = swing_zone(d)
            if z is not None and z.distance(g) < 1.0 - 1e-6: bad['D1가림벽'].append((rm, '문짝 끝 ↔ 가림벽', round(z.distance(g), 2), '1.0 m 미만'))
        x0, y0, x1, y1 = sc['box']; vert = (y1 - y0) > (x1 - x0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        ends = [((cx, y0 - 0.001), (0, -1)), ((cx, y1 + 0.001), (0, 1))] if vert else [((x0 - 0.001, cy), (-1, 0)), ((x1 + 0.001, cy), (1, 0))]
        gaps = [ray_gap(p, v, rm, ignore=(sc,)) for p, v in ends]
        info[f'{rm} 가림벽 끝 통로(m)'] = gaps
        if max(gaps) < 1.5 - 1e-6: bad['D1가림벽'].append((rm, '가림벽 끝 큰 통로 1.5 m 미만', gaps))
        for gp in gaps:
            if 0.05 < gp < 0.9 - 1e-6: bad['D1가림벽'].append((rm, '가림벽 끝 트인 통로 0.9 m 미만(휠체어)', gp))
# --- D2 배식: 방향 있음 · 식판 = 줄 시작 · 줄 끝 출구 트임 1.2 · 퇴식창 ↔ 식판 1.0 ---
dn = (D.get('배식') or {}).get('방향')
rail = [o for o in O if o['room'] == '직원 식당' and o['kind'] == 'rail']
line_ = [o for o in O if o['room'] == '직원 식당' and o['kind'] == 'serve']
tray = [o for o in O if o['room'] == '직원 식당' and '식판' in o['label']]
if dn not in ('N', 'S'): bad['D2배식'].append(('배식 방향(배식.방향) 없음',))
if not (rail and line_ and tray): bad['D2배식'].append(('줄 막대·배식대·식판대 중 없음',))
else:
    r_ = rail[0]['box']; ly0 = min(o['box'][1] for o in line_); ly1 = max(o['box'][3] for o in line_); lx0 = min(o['box'][0] for o in line_)
    t_ = tray[0]['box']
    dn_ = dn or 'N'
    if dn_ == 'N' and not t_[3] <= ly0 + 0.05: bad['D2배식'].append(('식판대가 줄 시작(남쪽)이 아님', t_))
    if dn_ == 'S' and not t_[1] >= ly1 - 0.05: bad['D2배식'].append(('식판대가 줄 시작(북쪽)이 아님', t_))
    strip = (r_[0] - 0.6, lx0 - 0.02)
    def end_gap(y, s_):
        hits = [geo(o) for o in O if o['room'] == '직원 식당' and not SOFT(o) and o is not rail[0] and o['kind'] not in ('chair', 'stool')]
        best = 99
        for xx in np.linspace(strip[0], strip[1], 9):
            best = min(best, ray_gap((xx, y), (0, s_), '직원 식당', ignore=(rail[0],) + tuple(o for o in O if o['kind'] in ('chair', 'stool'))))
        return round(best, 2)
    gn, gs = end_gap(r_[3] + 0.001, 1), end_gap(r_[1] - 0.001, -1)
    info['배식 줄 끝 트임(북, 남, m)'] = (gn, gs)
    if min(gn, gs) < 1.2 - 1e-6: bad['D2배식'].append(('줄 끝이 막힘(1.2 m 미만)', gn, gs))
    if HATCH:
        hd_ = geo(tray[0]).distance(LineString([HATCH[0]['a'], HATCH[0]['b']]))
        if hd_ < 1.0: bad['D2배식'].append(('식판대가 퇴식창 1.0 m 안', round(hd_, 2)))
# --- D3 벽붙임: 탈의실 벽 가구(벽 사물함·세면대·화장대·부스·반납함)의 등 쪽 변이 벽(방 경계 0.06 m 안)에 98%↑ ---
for o in O:
    if o['room'] not in ('여직원 탈의실', '남직원 탈의실'): continue
    if not (o['kind'] in ('sink', 'vanity', 'booth', 'equip') or (o['kind'] == 'locker' and o.get('faces', 1) == 1)): continue
    bb = bnd(o['room']).buffer(0.06)
    cov = max(side_seg(o['box'], sd).intersection(bb).length / side_seg(o['box'], sd).length for sd in 'NSEW')
    if cov < 0.98: bad['D3벽붙임'].append((o['label'][:24], '벽에 붙은 길이', f'{cov:.0%}', '허공 돌출·부양'))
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
# --- D5 주방: ㄱ자 모서리 0.30 m↑ · 벽 가구 뒷틈 0 · 오븐 문 앞 0.8 ---
KF = [o for o in O if o['room'] == '주방' and o['kind'] in ('cook', 'steel', 'sink', 'cold')]
ori = {}
for o in KF:
    bk = back_of(o)
    if bk and o.get('face') in FD: bk = (OPP[o['face']], bk[1])          # 앞 방향이 적혀 있으면 그것으로
    ori[id(o)] = (('H' if bk[0] in 'NS' else 'V'), bk) if bk else None
    if bk and o['kind'] in ('sink', 'steel', 'cold') and 0.15 < bk[1] <= 0.6: bad['D5주방'].append(('벽 가구 뒤 죽은 틈', o['label'][:14], round(bk[1], 2)))
for i, a in enumerate(KF):
    for b in KF[i + 1:]:
        oa, ob = ori[id(a)], ori[id(b)]
        if not oa or not ob or oa[0] == ob[0] or (a['kind'] == 'cook' and b['kind'] == 'cook'): continue   # 같은 조리 줄 안은 모서리 아님
        dd = geo(a).distance(geo(b))
        if dd < 0.30 - 1e-6: bad['D5주방'].append(('ㄱ자 모서리 0.30 m 미만', a['label'][:10], b['label'][:10], round(dd, 2)))
for o in KF:
    if '오븐' not in o['label']: continue
    f = face_of(o); fr = front_box(o['box'], f, 0.8)
    for q in O:
        if q is o or SOFT(q) or q['room'] != '주방': continue
        if geo(q).intersection(fr).area > 1e-4: bad['D5주방'].append(('오븐 문 앞 0.8 m에 설비', q['label'][:14]))
# --- D6 휴게 ---
for rm in [n for n in ROOM if n.startswith('휴게실')]:
    fx = [o for o in O if o['room'] == rm and not SOFT(o)]
    tabs_ = [o for o in fx if o['kind'] in ('table_r', 'table')]
    for o in fx:
        if o['kind'] in ('sofa', 'bench') and o.get('seat') and tabs_:
            f = face_of(o); kz = front_box(o['box'], f, 0.30)
            for t in tabs_:
                if geo(t).intersection(kz).area > 1e-4: bad['D6휴게'].append((rm, '벤치 ↔ 탁자 무릎 0.30 m 미만', round(geo(t).distance(geo(o)), 2)))
    for d in DOORL.get(rm, []):
        z = swing_zone(d)
        for t in tabs_:
            if z is not None and z.distance(geo(t)) < 0.3 - 1e-6: bad['D6휴게'].append((rm, '탁자 ↔ 문 열림 0.3 m 미만', round(z.distance(geo(t)), 2)))
    ms = [o for o in fx if o['kind'] == 'massage']
    rb = []
    for o in ms:
        f = face_of(o); b = list(o['box']); L = (b[2] - b[0]) if f in 'EW' else (b[3] - b[1])
        if L < 1.8 - 1e-6:      # 앉은 크기만 있음 → 발 쪽으로 눕힘 1.85까지 늘림
            ext_ = 1.85 - L
            if f == 'N': b[3] += ext_
            elif f == 'S': b[1] -= ext_
            elif f == 'E': b[2] += ext_
            else: b[0] -= ext_
        rg = box(*b); rb.append(rg)
        if not ROOM[rm].buffer(0.01).contains(rg): bad['D6휴게'].append((rm, '안마의자 눕힘 1.85가 방 밖'))
        fz = front_box(b, f, 0.6)
        if not ROOM[rm].buffer(0.01).contains(fz) or any(geo(q).intersection(fz).area > 1e-4 for q in fx if q is not o): bad['D6휴게'].append((rm, '안마의자 눕힘 앞 0.6 m 안 됨'))
    for i, a in enumerate(rb):
        for b in rb[i + 1:]:
            if a.distance(b) < 0.45 - 1e-6: bad['D6휴게'].append((rm, '안마의자 사이 0.45 m 미만', round(a.distance(b), 2)))
    if '휴게실 2' in rm:
        EXW = unary_union([ln for w, ln in WL if w['kind'] in ('glass_ext', 'skin_ext', 'wall_ext')])
        for i, a in enumerate(fx):
            if a['kind'] in ('recliner', 'booth') and geo(a).distance(EXW) < 0.25 - 1e-6: bad['D6휴게'].append((rm, '바깥 유리에서 0.25 m 안', a['label'][:10], round(geo(a).distance(EXW), 3)))
            for b in fx[i + 1:]:
                if 'recliner' in (a['kind'], b['kind']) and geo(a).distance(geo(b)) < 0.45 - 1e-6: bad['D6휴게'].append((rm, '수면실 가구 사이 0.45 m 미만', a['label'][:8], b['label'][:8], round(geo(a).distance(geo(b)), 2)))
# --- D7 식당 ---
for a in D['aisles']:
    if any('휠체어' in s_ for s_ in (a.get('skip') or [])): bad['D7식당'].append(('통로 검사에서 휠체어 예외', a['name'][:20]))
WH = [o for o in O if o['room'] == '직원 식당' and o['kind'] == 'wheel']
for o in WH:
    w_, h_ = o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]
    if min(w_, h_) < 0.9 - 1e-6 or max(w_, h_) < 1.3 - 1e-6: bad['D7식당'].append(('휠체어 자리 0.90×1.30 미만', round(w_, 2), round(h_, 2)))
    else:
        tb = [t for t in O if t['room'] == '직원 식당' and t['kind'] == 'table' and geo(t).intersects(geo(o))]
        if tb:
            f_ = 'S' if (o['box'][1] + o['box'][3]) / 2 < (tb[0]['box'][1] + tb[0]['box'][3]) / 2 else 'N'
            y_ = o['box'][1] if f_ == 'S' else o['box'][3]
            gp = min(ray_gap((xx, y_ - 0.001 if f_ == 'S' else y_ + 0.001), FD[f_], '직원 식당', ignore=tuple(q for q in O if q['kind'] in ('chair',))) for xx in np.linspace(o['box'][0] + 0.02, o['box'][2] - 0.02, 5))
            if gp < 1.2 - 1e-6: bad['D7식당'].append(('휠체어 뒤 통로 1.2 m 미만', round(gp, 2)))
CHs_ = [o for o in O if o['room'] == '직원 식당' and o['kind'] == 'chair']
TB_ = sorted({round((o['box'][1] + o['box'][3]) / 2, 2) for o in O if o['room'] == '직원 식당' and o['kind'] == 'table'})
for ya, yb in zip(TB_[:-1], TB_[1:]):
    lo = max(o['box'][3] for o in CHs_ if ya < (o['box'][1] + o['box'][3]) / 2 < (ya + yb) / 2)
    hi = min(o['box'][1] for o in CHs_ if (ya + yb) / 2 < (o['box'][1] + o['box'][3]) / 2 < yb)
    info[f'탁자 줄 {ya}↔{yb} 의자 등 사이(m)'] = round(hi - lo, 2)
    if hi - lo < 1.2 - 1e-6: bad['D7식당'].append(('탁자 줄 사이 의자 등 간격 1.2 m 미만', round(hi - lo, 2)))
# --- D8 벤치: 앉는 가구 무릎(앞 0.45) 겹침 · 복도 벤치가 방 문 맞은편 ---
SEATO = [o for o in O if o['kind'] in ('bench', 'sofa') and o.get('seat') and not SOFT(o) and not o.get('poly')]   # 곡선 벤치는 F2에서
for i, a in enumerate(SEATO):
    fa = face_of(a)
    if not fa: continue
    ka = front_box(a['box'], fa, 0.45)
    for b in SEATO:
        if b is a or b['room'] != a['room']: continue
        fb = face_of(b); kb = front_box(b['box'], fb, 0.45) if fb else None
        if geo(b).intersection(ka).area > 1e-4 or (kb is not None and kb.intersection(ka).area > 1e-4 and id(a) < id(b)): bad['D8벤치'].append((a['room'], '앉는 자리 무릎 겹침(ㄱ자)', a['label'][:10], b['label'][:10]))
for o in O:
    if o['room'] != '직원 복도' or o['kind'] != 'bench' or o.get('poly'): continue
    for d in DOORS:
        if d.get('frm') != '직원 복도': continue
        g = geo(o); b = o['box']
        if d['o'] == 'v': ov = min(b[3], d['y'] + d['w'] / 2) - max(b[1], d['y'] - d['w'] / 2)
        else: ov = min(b[2], d['x'] + d['w'] / 2) - max(b[0], d['x'] - d['w'] / 2)
        if ov > 0.05 and g.distance(LineString([d['a'], d['b']])) < 3.0: bad['D8벤치'].append(('복도 벤치가 방 문 맞은편(3.0 m 안)', d['label'][:14], round(g.distance(LineString([d['a'], d['b']])), 2)))
# --- D10 표시: 고객 EV 문 4개 · W2·E2 복도 쪽 미리 표지 ---
gev = [d for d in DOORS if 'EV 문' in d['label'] and abs(abs(d['x'] - 40) - 13.7) < 0.05]
if VER != 'v4' and len(gev) < 4: bad['D10표시'].append(('고객 EV 문 도면에 없음', len(gev)))
for side in ('W2', 'E2'):
    if not any(o['room'] == '직원 복도' and o['kind'] == 'sign' and side in o['label'] for o in O): bad['D10표시'].append((side, '복도(부속실 문 앞) 표지 없음'))


# ======================= v3 새 항목(도안팀 v2 재검토 E1~E6 → 검사기) =======================
FURN = [o for o in O if not SOFT(o) and not FREE(o) and o['kind'] not in ('wheel',)]
def grid(ok):                      # 걷는 칸 → 그래프(위 (4)와 같은 방식)
    idx_ = -np.ones(ok.shape, int); idx_[ok] = np.arange(ok.sum()); R_, C_, W_ = [], [], []
    for dy, dx, c in ((0, 1, 1.0), (1, 0, 1.0), (1, 1, 2 ** 0.5), (1, -1, 2 ** 0.5)):
        ya = slice(0, Hh - dy); yb = slice(dy, Hh)
        xa, xb = (slice(0, Ww - dx), slice(dx, Ww)) if dx >= 0 else (slice(-dx, Ww), slice(0, Ww + dx))
        A_ = ok[ya, xa] & ok[yb, xb]
        if dy == 1 and dx != 0: A_ &= ok[ya, xb] & ok[yb, xa]
        i_, j_ = idx_[ya, xa][A_], idx_[yb, xb][A_]; R_ += [i_, j_]; C_ += [j_, i_]; W_ += [np.full(i_.size, c * G)] * 2
    return coo_matrix((np.concatenate(W_), (np.concatenate(R_), np.concatenate(C_))), shape=(ok.sum(), ok.sum())).tocsr(), idx_
# --- E1 식당: 들어와 줄 서는 길 ↔ 퇴식·퇴장 길 ---
walkF = walk.difference(unary_union([geo(o).buffer(0.02) for o in O if o['kind'] == 'chair'])).buffer(-0.2)
okF = shapely.contains_xy(walkF, XX, YY) & shapely.contains_xy(ROOM['직원 식당'].buffer(0.4), XX, YY); GF, idF = grid(okF)
PF = np.array([[x, y] for y, x in zip(YY[okF], XX[okF])])
def path(p, q):
    a = int(((PF - p) ** 2).sum(1).argmin()); b = int(((PF - q) ** 2).sum(1).argmin())
    d_, pr = dijkstra(GF, indices=a, return_predecessors=True)
    if not np.isfinite(d_[b]): return None
    t = [b]
    while t[-1] != a: t.append(pr[t[-1]])
    return LineString([tuple(PF[i]) for i in t]) if len(t) > 1 else None
if rail and tray and HATCH:
    r_ = rail[0]['box']; t_ = tray[0]['box']; qx = (r_[2] + t_[0]) / 2
    tail = LineString((D.get('배식') or {}).get('대기줄') or [(qx, t_[1]), (qx, t_[1] - 3.0)])          # 안 적혀 있으면 곧게 남쪽으로 섬
    ret = [o for o in O if o['room'] == '직원 식당' and o.get('flow') == '퇴식']
    rp = ((ret[0]['box'][0] + ret[0]['box'][2]) / 2, ret[0]['box'][3] + 0.35) if ret else (HATCH[0]['x'] - 0.4, HATCH[0]['y'])   # 놓는 사람이 서는 곳
    right_, left_ = (d5['x'] + d5['w'] / 4, d5['y'] + 0.4), (d5['x'] - d5['w'] / 4, d5['y'] + 0.4)               # 오른쪽 걷기: 들어옴 = 동쪽 반, 나감 = 서쪽 반
    pin = path(right_, tail.coords[-1] if (D.get('배식') or {}).get('대기줄') else (qx, r_[1]))
    outs = [('자리(탁자 %d) → 퇴식' % (i + 1), path(((o['box'][0] + o['box'][2]) / 2, o['box'][1] - 0.75), rp)) for i, o in enumerate([o for o in O if o['room'] == '직원 식당' and o['kind'] == 'table'])]
    outs.append(('퇴식 → D5 서쪽 반', path(rp, left_)))
    if pin is None or any(p is None for _, p in outs): bad['E1동선'].append(('길이 안 이어짐', [n for n, p in outs if p is None]))
    else:
        gap_in = {n: round(p.distance(pin), 2) for n, p in outs}; gap_q = {n: round(p.distance(tail), 2) for n, p in outs}
        info['E1 들어오는 길 ↔ 퇴식·나가는 길(가장 가까운 m)'] = min(gap_in.values()); info['E1 기다리는 줄 ↔ 퇴식·나가는 길(m)'] = min(gap_q.values())
        cr = [n for n, v in gap_in.items() if v < 0.6]; cq = [n for n, v in gap_q.items() if v < 0.6]
        if cr: bad['E1동선'].append(('들어와 줄 서는 길과 퇴식·나가는 길이 만남(0.6 m 안)', f'{len(cr)}/{len(outs)}길', cr[:3]))
        if cq: bad['E1동선'].append(('기다리는 줄이 퇴식·나가는 길을 막음', f'{len(cq)}/{len(outs)}길', cq[:3]))
        info['E1 기다리는 줄에 서는 사람(0.6 m씩)'] = int(tail.length / 0.6) + 1
        if int(tail.length / 0.6) + 1 < 5: bad['E1동선'].append(('기다리는 줄 5명 안 됨', round(tail.length, 2)))
        if not ROOM['직원 식당'].contains(tail) or tail.buffer(0.25).intersection(unary_union([geo(o) for o in FURN if o['room'] == '직원 식당' and o['kind'] != 'rail' and o is not tray[0]])).area > 0.01: bad['E1동선'].append(('기다리는 줄 자리에 가구·벽',))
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
# --- E4 휠체어 자리 ---
TBL = [o for o in O if o['room'] == '직원 식당' and o['kind'] == 'table']
for w_ in WH:
    b = w_['box']; tb = max(TBL, key=lambda t: geo(t).intersection(geo(w_)).area); tbx = tb['box']
    out_ = max(tbx[0] - b[0], b[2] - tbx[2], 0)
    if out_ > 0.02: bad['E4휠체어'].append(('탁자 밖으로 돌출', round(out_, 2)))
    dc = min(geo(c).distance(geo(w_)) for c in CHs_)
    if dc < 0.10 - 1e-6: bad['E4휠체어'].append(('옆 의자와 0.10 m 안', round(dc, 3)))
    info.setdefault('E4 휠체어 돌출·옆 의자(m)', []).append((round(out_, 2), round(dc, 2)))
    lg = tb.get('leg'); knee = geo(tb).intersection(geo(w_))
    if not lg: bad['E4휠체어'].append(('탁자 다리 자리 안 적힘(모서리 다리면 무릎에 걸림)', tb['label'][:14]))
    elif any(Point(x_, lg['y']).buffer(lg['반지름']).intersects(knee) for x_ in lg['x']) or lg['무릎높이'] < 0.68: bad['E4휠체어'].append(('탁자 다리가 무릎 자리에 걸림',))
    # 탁자 사이 세로 길
    for t in TBL:
        if t is tb or abs(t['box'][1] - tbx[1]) > 0.1: continue
        gp = max(b[0] - t['box'][2], t['box'][0] - b[2])
        if 0 < gp < 0.9 - 1e-6: bad['E4휠체어'].append(('휠체어 자리 때문에 탁자 사이 길 0.9 m 미만', round(gp, 2)))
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
# --- E6 마감 ---
for rm in ('여직원 탈의실', '남직원 탈의실'):
    d = [d for d in DOORL.get(rm, []) if d.get('frm') == '직원 복도'][0]
    for sc in [o for o in O if o['room'] == rm and o['kind'] == 'screen']:
        b = sc['box']; L_ = max(b[2] - b[0], b[3] - b[1])
        a0, a1 = (b[0], b[2]) if d['o'] == 'h' else (b[1], b[3]); c_ = d['x'] if d['o'] == 'h' else d['y']; h_ = d['w'] / 2 - 0.05     # 문틀 5 cm 뺀 실제 열림
        open_ = max(a0 - (c_ - h_), 0) + max((c_ + h_) - a1, 0)
        info[f'E6 {rm} 가림벽 길이·문 폭·곧게 보이는 틈(m)'] = (round(L_, 2), d['w'], round(open_, 2))
        if L_ < d['w'] - 1e-6: bad['E6마감'].append((rm, '가림벽이 문 폭보다 짧음', round(L_, 2), d['w']))
        if open_ > 0.031: bad['E6마감'].append((rm, '문에서 곧게 보이는 틈 0.03 m 넘음', round(open_, 2)))
for d in DOORS:
    z = pocket_zone(d)
    if z is None or d.get('to') not in ROOM or d.get('pocket') == 'both': continue
    if z.difference(ROOM[d['to']].buffer(0.02)).length > 0.05 and not d.get('벽속메모'): bad['E6마감'].append((d['label'][:14], '문짝이 방 밖 벽 속으로 들어가는데 메모 없음', round(z.difference(ROOM[d['to']].buffer(0.02)).length, 2)))
gj = os.path.join(os.path.dirname(os.path.abspath(SRC_JSON)), f'14F_{VER}_글씨검사결과.json')
if os.path.exists(gj):
    tj = json.load(open(gj)); info['E6 그림 글씨 겹침·넘침'] = {k_: (len(v['겹침']), len(v['넘침'])) for k_, v in tj['그림'].items()}
    for k_, v in tj['그림'].items():
        if v['겹침']: bad['E6마감'].append((k_, '글씨 겹침', len(v['겹침']), v['겹침'][:3]))
        if v['넘침']: bad['E6마감'].append((k_, '글씨가 가구 상자 밖', len(v['넘침']), v['넘침'][:3]))
elif VER == 'v4': info['E6 그림 글씨'] = '14F_v4_글씨검사.py를 아직 안 돌림'

# ======================= v4 새 항목(광수 폰 지적 F1~F4) =======================
OPN = [w for w in D['walls'] if w['kind'] == 'opening']
sv = [o for o in O if o['kind'] == 'serve' and o['room'] == '직원 식당'][0]['box']
bw = sum(ln.intersection(box(43.6, sv[1] + 0.05, 43.8, sv[3] - 0.05)).length for w, ln in WL if w['kind'] == 'wall')
if bw > 0.01: bad['F1배식구'].append(('배식대 뒤가 막힌 벽', round(bw, 2)))
if not OPN: bad['F1배식구'].append(('열린 배식구 없음',))
else:
    op = OPN[0]; ov = min(op['b'][1], sv[3]) - max(op['a'][1], sv[1])
    if ov < 0.98 * (sv[3] - sv[1]): bad['F1배식구'].append(('트인 길이가 배식대보다 짧음', round(ov, 2)))
    if op['head'] < 2.05: bad['F1배식구'].append(('머리벽이 낮음', op['head']))
    for k_ in ('shutter', 'guard'):
        if not op.get(k_): bad['F1배식구'].append((k_ + ' 안 적힘',))
    ms_ = [o for o in O if '메뉴 화면' in o['label']][0]
    if ms_.get('zc', 2.1) - ms_.get('size', [1.2, .675])[1] / 2 < op['head']: bad['F1배식구'].append(('메뉴 화면이 머리벽 아래로 내려옴',))
kx1 = max([sv[2]] + [o['box'][2] for o in O if o['room'] == '주방' and o.get('serve') == 'staff'])
staff = box(kx1, sv[1], kx1 + 1.2, sv[3])
for o in O:
    if o['room'] == '주방' and not SOFT(o) and geo(o).intersection(staff).area > 1e-4: bad['F1배식구'].append(('직원 서는 자리 1.2 m에 물건', o['label'][:16]))
if not any(o['kind'] == 'hood' and geo(o).intersection(box(43.7, sv[1], 44.4, sv[3])).area > 2 for o in O): bad['F1배식구'].append(('배식구 위 배기 없음',))
fk = ROOM['주방'].difference(unary_union([geo(o) for o in O if o['room'] == '주방' and not SOFT(o)])).buffer(-0.449)
ck = [p for p in (fk.geoms if hasattr(fk, 'geoms') else [fk]) if p.contains(Point(47.0, 75.6))]
if not ck or staff.buffer(-0.05).difference(ck[0].buffer(0.45, join_style=2)).area > 0.02: bad['F1배식구'].append(('조리 줄 → 배식 자리 폭 0.9 길 없음',))
isl = [o['box'][0] for o in O if o.get('island') and o['room'] == '주방']
info['F1 배식대 뒤 끝 ↔ 작업대 섬(직원 자리 + 카트 길, m)'] = round(min(isl) - kx1, 2)
LINE_ = [o for o in O if o.get('curve')]
if not LINE_: bad['F2곡선벤치'].append(('유리를 따라 이어진 곡선 벤치 없음(네모 벤치)', sum(o['kind'] == 'bench' and o['room'] == '직원 복도' for o in O)))
else:
    U = unary_union([geo(o) for o in LINE_]); gaps = []; mx_ = 0
    for o in LINE_:
        lc = LineString(o['curve']); c = np.array([lc.interpolate(q).coords[0] for q in np.arange(0, o['len'], 0.15)])
        gaps += [CG.distance(Point(*p)) - o['dep'] / 2 for p in c]
        v = np.diff(c, axis=0); an = np.degrees(np.abs(np.diff(np.unwrap(np.arctan2(v[:, 1], v[:, 0]))))); mx_ = max(mx_, float(an.max()) if len(an) else 0)
    info['F2 유리와 틈(가장 좁은·넓은 m)·0.15 m마다 꺾임(가장 큰 도)'] = (round(min(gaps), 3), round(max(gaps), 3), round(mx_, 1))
    if min(gaps) < 0.04 or max(gaps) > 0.15: bad['F2곡선벤치'].append(('유리와 나란하지 않음', round(min(gaps), 3), round(max(gaps), 3)))
    if mx_ > 5: bad['F2곡선벤치'].append(('각진 곳', round(mx_, 1)))
    ln = LineString([w for w in WALLS if w['kind'] == 'glass_court'][0]['pts']); miss = []
    for q in np.arange(0.9, ln.length - 0.8, 0.1):
        p = ln.interpolate(q)
        if U.distance(p) > 0.2 and not 38.9 < p.x < 41.1: miss.append((round(p.x, 1), round(p.y, 1)))
    if miss: bad['F2곡선벤치'].append(('이어지지 않은 곳', miss[:3]))
    info['F2 벤치 길이·화분 상자 길이(m)·자리'] = (round(sum(o['len'] for o in LINE_ if o['kind'] == 'bench'), 1), round(sum(o['len'] for o in LINE_ if o['kind'] == 'planter'), 1), sum(o['seat'] for o in LINE_))
    for o in LINE_:
        for d in DOORS:
            if o['kind'] == 'bench' and d.get('frm') == '직원 복도' and geo(o).intersection(LineString([d['a'], d['b']]).buffer(3.0, cap_style=2)).area > 0.02: bad['F2곡선벤치'].append(('문 맞은편 3 m 안 자리', d['label'][:14], o['box']))
    for e in EXT_:
        if any(geo(o).intersection(front_box(e['box'], face_of(e), 1.0)).area > 1e-4 for o in LINE_): bad['F2곡선벤치'].append(('소화 설비 앞', e['label'][:16]))
CK = [o for o in O if o['room'] == '직원 복도' and (o['kind'] in ('ring', 'table_b') or '모서리 벽' in o['label'])]
for sd, t_ in (('서', lambda o: o['box'][2] < 40), ('동', lambda o: o['box'][0] > 40)):
    k_ = [o['kind'] for o in CK if t_(o)]
    if (k_.count('ring'), k_.count('table_b'), k_.count('equip')) != (1, 2, 1): bad['F3모서리'].append((sd + '쪽 모서리 빔', k_))
W_ = sorted([o['box'] for o in CK if o['box'][2] < 40]); E_ = sorted([[round(80 - o['box'][2], 3), o['box'][1], round(80 - o['box'][0], 3), o['box'][3]] for o in CK if o['box'][0] > 40])
dm = max([abs(a_ - b_) for p, q in zip(W_, E_) for a_, b_ in zip(p, q)], default=0); info['F3 서·동 거울 차이(가장 큰 m)'] = round(dm, 3)
if len(W_) != len(E_) or dm > 0.10: bad['F3모서리'].append(('좌우 다름', round(dm, 2)))
COLG = [Point(31.9, 64.3).buffer(0.635), Point(49.9, 64.3).buffer(0.635)]      # 기둥 + 둥근 의자(a26 section12 posts '14F')
low = [geo(o) for o in O if o['room'] == '직원 복도' and not SOFT(o)]
WLN = unary_union([ln for _, ln in WL])
def near_(g, others): return round(min(g.distance(q) for q in others), 2)
crt = [q for q in low if q.distance(CG) < 0.2]
w1 = [near_(g, crt) for g in COLG]; info['F3 기둥 의자 ↔ 유리 쪽 벤치·화분(서, 동 m)'] = w1
if min(w1) < 1.5 - 1e-6: bad['F3모서리'].append(('기둥 넣은 길 1.5 m 미만', w1))
for o in CK:
    if o['kind'] == 'table_b': continue
    g = geo(o); v = {'벤치까지': near_(g, crt)}
    if o['kind'] == 'ring': v.update({'벽까지': round(g.distance(WLN), 2), '분리수거함까지': near_(g, [geo(q) for q in CK if q['kind'] == 'equip'])})
    info['F3 ' + ('둥근 의자' if o['kind'] == 'ring' else '분리수거함') + ('(서)' if o['box'][0] < 40 else '(동)')] = v
    if min(v.values()) < 1.8: bad['F3모서리'].append(('둘레 길 1.8 m 미만', o['kind'], v))
info['F3 다리 복도 폭(벽 ↔ 벤치, 서·동 m)'] = [near_(LineString([(x_, 49.7), (x_, 57.9)]), [q for q in crt if (q.bounds[0] < 40) == (x_ < 40)]) for x_ in (16.6, 63.4)]
if gev: bad['F4안서는EV'].append(('안 서는 고객 EV에 문이 있음', len(gev)))
for xe, h in ((26.3, '서쪽 EV 홀'), (53.7, '동쪽 EV 홀')):
    solid = LineString([(xe, 66.0), (xe, 72.4)]); cov = solid.intersection(unary_union([ln for w, ln in WL if w['kind'] == 'wall']).buffer(0.01)).length
    if cov < 6.35: bad['F4안서는EV'].append((h, '벽이 안 이어짐', round(cov, 2)))
    bs_ = [o for o in O if o['room'] == h and o['kind'] == 'bench' and geo(o).distance(solid) < 0.1]
    if len(bs_) < 2: bad['F4안서는EV'].append((h, '막은 벽 앞 벤치 없음', len(bs_)))
    ot = [geo(o) for o in O if o['room'] == h and not SOFT(o) and o not in bs_ and geo(o).distance(solid) > 1]
    if bs_:
        g_ = min(geo(b).distance(q) for b in bs_ for q in ot); info[f'F4 {h} 벤치 사이 길(m)'] = round(g_, 2)
        if g_ < 1.8: bad['F4안서는EV'].append((h, '가운데 길 1.8 m 미만', round(g_, 2)))
if any('안 섬' in o['label'] for o in O): bad['F4안서는EV'].append(('안 섬 글씨 남음',))
if VER == 'v4':
    for f_ in ('재질글씨그림/필요목록_v4.md', '안서는승강기_목록.md'):
        if not os.path.exists(DIR + '../' + f_): bad['F4안서는EV'].append((f_ + ' 없음',))

cnt = {k: len(v) for k, v in bad.items()}; tot = sum(cnt.values())
NM = {'D1가림벽': 'D1 가림벽', 'D2배식': 'D2 배식', 'D3벽붙임': 'D3 벽붙임', 'D4화장실': 'D4 화장실', 'D4소방': 'D4 소방', 'D4재질표': 'D4 재질표', 'D5주방': 'D5 주방 모서리', 'D6휴게': 'D6 휴게', 'D7식당': 'D7 식당 휠체어·줄', 'D8벤치': 'D8 벤치', 'D10표시': 'D10 표시'}
NE = {'E1동선': 'E1 배식·퇴식 길', 'E2소화기접근': 'E2 소화기 접근', 'E3화장실끝': 'E3 화장실 북쪽 끝', 'E4휠체어': 'E4 휠체어 자리', 'E5보행거리': 'E5 소화기 걷는 길', 'E6마감': 'E6 가림벽·메모·글씨'}
NF = {'F1배식구': 'F1 열린 배식구', 'F2곡선벤치': 'F2 곡선 벤치', 'F3모서리': 'F3 모서리', 'F4안서는EV': 'F4 안 서는 EV'}
line = (f"검사 14F {VER}: 겹침 {cnt['겹침']} · 방 밖 {cnt['방밖']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · 통로 {cnt['통로']}({len(D['aisles'])}곳) · 문 앞 {cnt['문앞']}({nfront}면) · 문 열림 {cnt['문열림']}({nswing}문) · "
        f"피난 {cnt['피난']}(가장 먼 곳 {info['계단(A·B·W2·E2)까지 가장 먼 곳(m)']} m ≤ 50) · 유리 원칙 {cnt['유리원칙']}(지도 대조 {ntest}점·a26 멈춤 4곳) · 안쪽 유리 {cnt['안쪽유리']} · W2·E2 꼭대기 {cnt['W2E2꼭대기']} · "
        f"직원 EV {cnt['직원EV']} · a26 바탕 {cnt['a26바탕']} · EV 홀 {cnt['EV홀']} · 식당 {cnt['식당']} · 주방 {cnt['주방']} · 샤워 {cnt['샤워']} · 사물함 {cnt['사물함']} · 용도 글자 {cnt['용도글자']} · 사람 {cnt['사람']} · 복도 1.8 m {cnt['복도']}"
        f" | 새(도안 v1 검토) " + ' · '.join(f"{NM[k]} {cnt[k]}" for k in NM) + " | 새(도안 v2 재검토) " + ' · '.join(f"{NE[k]} {cnt[k]}" for k in NE) + " | 새(광수 폰 지적) " + ' · '.join(f"{NF[k]} {cnt[k]}" for k in NF) + f" → 문제 합계 {tot}")
print(line)
for k, v in bad.items():
    for x in v[:40]: print(' ', k, x)
print(json.dumps(info, ensure_ascii=False))
OUTJ = DIR + '14F_v4_검사결과.json' if VER == 'v4' else os.path.join(os.path.dirname(os.path.abspath(SRC_JSON)), f'14F_{VER}_검사결과(v4검사기).json')
json.dump(dict(한줄=line, 검사기='14F_v4_검사.py', 대상=os.path.basename(SRC_JSON), 문제=cnt, 합계=tot, 자세히=bad, 값=info), open(OUTJ, 'w'), ensure_ascii=False, indent=1, default=str)
print('저장', OUTJ)
