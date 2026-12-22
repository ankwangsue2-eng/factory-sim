# 15층 v5 검사 = v4 검사 전부 + 안 서는 손님 승강기(벽·벤치·길). 쓰는 법: python3 15F_v5_검사.py [안.json]
# 15층 v4 검사 — v3 검사 + 복도 의자 더(주 복도 1.8 m 이어짐·a24 라운지와 안 겹침·직원 층 팔레트·추가 수) / v3 검사 — v2 검사 + 유리 원칙(보이는 곳만 유리: 지도 파랑 = 유리/겉 유리 띠, 빨강·주황 = 막힌 벽, 중정 쪽 파랑 = 유리) + 중정 창 벤치 통로
#   가구 겹침·방 밖·판 밖·벽 뚫음·통로(주통로 1.2 / 안 복도 1.6)·문 앞 비움·문 열림·피난(계단 A·B 50 m)·
#   바깥 유리 범위·안쪽 유리 0·옛 계단 없음·입구 홀 문·EV 홀 꾸밈·직원 EV·a25 바탕·사람 0
# 막다른 길(쉼터 끝 → 계단) = 문제 아님(광수 12/21 10:58, 나가는 길 있음) → 값만 적음, 예외 표시 없음
import json, math
import numpy as np
import shapely
from shapely.geometry import Polygon, MultiPolygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

DIR = '/home/claude/factory-sim/lab/gpt/in/15F/도면/'
import sys
SRC5 = sys.argv[1] if len(sys.argv) > 1 else DIR + '15F_v5_안.json'
D = json.load(open(SRC5)); VER = 'v4' if 'v4' in SRC5 else 'v5'
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
PLATE = Polygon(D['판'])
ROOM = {n: pg(r['poly']).buffer(0) for n, r in D['칸'].items()}
CORE = {n: pg(c['poly']).buffer(0) for n, c in D['코어'].items()}
SPACE = dict(ROOM); SPACE.update(CORE)
O = D['objs']
def geo(o): return box(*o['box'])
DOORS = [w for w in D['walls'] if w['kind'] == 'door']
WALLS = [w for w in D['walls'] if w['kind'] in ('wall', 'wall_ext', 'glass_ext', 'wall_court', 'glass_court', 'skin_ext')]
WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in WALLS]
bad = {k: [] for k in ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '바깥유리', '안쪽유리', '옛계단', '입구홀문', 'EV홀', '직원EV', 'a25바탕', '사람', '유리원칙', '복도의자')}
info = {}

# (1) 겹침(같은 방, 책상 사이 낮은 칸막이는 책상 위라 뺌) · 방 밖 · 판 밖 · 벽 뚫음
for i, a in enumerate(O):
    ga = geo(a)
    for b in O[i + 1:]:
        if a['room'] != b['room']: continue
        if (a.get('wall') and a['kind'] == 'sign') or (b.get('wall') and b['kind'] == 'sign'): continue   # 벽에 거는 액자(높이 1.6 m) = 바닥 가구와 안 겹침
        if 'partition' in (a['kind'], b['kind']) and ('desk' in (a['kind'], b['kind'])) and '칸막이 높이' in (a['label'] + b['label']): continue
        if ga.intersection(geo(b)).area > 1e-4: bad['겹침'].append((a['room'], a['label'], b['label']))
    if not SPACE[a['room']].buffer(0.02).contains(ga): bad['방밖'].append((a['room'], a['label'], round(ga.difference(SPACE[a['room']]).area, 3)))
    if not PLATE.buffer(0.02).contains(ga): bad['판밖'].append((a['room'], a['label']))
    for w, ln in WL:
        if ln.intersection(ga.buffer(-0.01)).length > 1e-3: bad['벽뚫음'].append((a['room'], a['label'], w['label']))

# (2) 통로 폭·막힘
FIXED = [o for o in O]
for a in D['aisles']:
    ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
    if a['minw'] and w + 1e-6 < a['minw']: bad['통로'].append((a['name'], '폭', round(w, 2), a['minw']))
    if a.get('need_w') and a['wx'][1] - a['wx'][0] + 1e-6 < a['need_w']: bad['통로'].append((a['name'], '벤치 옆 남은 폭', round(a['wx'][1] - a['wx'][0], 2), a['need_w']))
    sk = a.get('skip') or []
    for o in O:
        if any(s in o['label'] for s in sk): continue
        if geo(o).intersection(ab).area > 1e-4: bad['통로'].append((a['name'], o['label']))
    for w_, ln in WL:
        if ln.intersection(ab.buffer(-0.02)).length > 1e-3: bad['통로'].append((a['name'], '벽', w_['label']))
info['통로 수'] = len(D['aisles'])
info['안 복도 폭(m)'] = round(71.6 - 70.0, 2)

# (3) 문 앞 0.9 m 비움(양쪽) · 문 열림(여닫이 문짝 도는 자리에 가구·벽 없음)
def side_box(d, s, depth):
    w = d['w']
    if d['o'] == 'h':
        x0, x1 = d['x'] - w / 2, d['x'] + w / 2
        return box(x0, d['y'], x1, d['y'] + depth) if s == 'N' else box(x0, d['y'] - depth, x1, d['y'])
    y0, y1 = d['y'] - w / 2, d['y'] + w / 2
    return box(d['x'], y0, d['x'] + depth, y1) if s == 'E' else box(d['x'] - depth, y0, d['x'], y1)
nfront = nswing = 0
for d in DOORS:
    sides = ('N', 'S') if d['o'] == 'h' else ('E', 'W')
    for s in sides:
        z = side_box(d, s, 0.9)
        if not PLATE.buffer(0.01).contains(z): continue      # 바깥 쪽(없음)
        nfront += 1
        for o in O:
            if o['kind'] == 'gate': continue
            if geo(o).intersection(z).area > 1e-4: bad['문앞'].append((d['label'][:24], s, o['label']))
    if d.get('swing') and not d.get('slide'):
        nswing += 1
        z = side_box(d, d['swing'], d['w'] / 2 if d.get('double') else d['w'])
        z2 = z.buffer(-0.02)
        for o in O:
            if geo(o).intersection(z).area > 1e-4: bad['문열림'].append((d['label'][:24], o['label']))
        for w_, ln in WL:
            if ln.intersection(z2).length > 1e-3: bad['문열림'].append((d['label'][:24], '벽', w_['label']))
        for a in D['aisles']:
            if a['name'].startswith('안 복도') and box(*a['box']).intersection(z2).area > 1e-4: bad['문열림'].append((d['label'][:24], '안 복도 1.6 m 막음'))
info['문 앞 검사 면 수'], info['문 열림 검사 문 수'] = nfront, nswing

# (4) 피난 — 0.1 m 칸, 벽 0.06 m 막음, 문 자리는 지나감, 의자·카드 게이트(화재 때 열림)는 지나감
G = 0.1
x0, y0, x1, y1 = PLATE.bounds
xs = np.arange(x0 + G / 2, x1, G); ys = np.arange(y0 + G / 2, y1, G)
XX, YY = np.meshgrid(xs, ys)
WALKSP = unary_union([g for n, g in ROOM.items()] + [g for n, g in CORE.items() if not any(k in n for k in ('EV(', 'EV 1', 'EV 2', '샤프트', '화물'))])
wallg = unary_union([ln for _, ln in WL]).buffer(0.06)
doorg = unary_union([(LineString([d['a'], d['b']]).buffer(0.3, cap_style=2)) for d in DOORS if not ('EV 문' in d['label'] or '샤프트' in d['label'])])
openg = unary_union([LineString([(8.0, 52.75), (8.0, 55.65)]).buffer(0.3), LineString([(72.0, 52.75), (72.0, 55.65)]).buffer(0.3),
                     LineString([(26.35, 65.6), (29.25, 65.6)]).buffer(0.3), LineString([(50.75, 65.6), (53.65, 65.6)]).buffer(0.3)])
obst = unary_union([geo(o) for o in O if o['kind'] not in ('chair', 'gate')])
walk = WALKSP.difference(wallg).union(doorg.intersection(WALKSP.buffer(0.15))).union(openg.intersection(PLATE)).difference(obst)
M = shapely.contains_xy(walk, XX, YY)
H, W = M.shape
idx = -np.ones(M.shape, int); idx[M] = np.arange(M.sum())
rows, cols, wts = [], [], []
for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
    a = M[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)] if False else None
for dy, dx, c in ((0, 1, 1.0), (1, 0, 1.0), (1, 1, 2 ** 0.5), (1, -1, 2 ** 0.5)):
    ya = slice(0, H - dy); yb = slice(dy, H)
    xa = slice(max(0, -dx), W - max(0, dx)); xb = slice(max(0, dx), W - max(0, -dx)) if dx >= 0 else slice(0, W + dx)
    if dx < 0: xa, xb = slice(-dx, W), slice(0, W + dx)
    A = M[ya, xa] & M[yb, xb]
    if dy == 1 and dx != 0:   # 대각선은 양옆 칸도 열려 있어야(벽 모서리 뚫기 막음)
        A &= M[ya, xb] & M[yb, xa]
    ia = idx[ya, xa][A]; ib = idx[yb, xb][A]
    rows += [ia, ib]; cols += [ib, ia]; wts += [np.full(ia.size, c * G)] * 2
Gm = coo_matrix((np.concatenate(wts), (np.concatenate(rows), np.concatenate(cols))), shape=(M.sum(), M.sum())).tocsr()
def near(pt, r=0.45):
    d2 = (XX - pt[0]) ** 2 + (YY - pt[1]) ** 2
    m = M & (d2 < r * r)
    return idx[m]
src = np.concatenate([near(p, 0.5) for p in D['계단문']])
dist = dijkstra(Gm, indices=src, min_only=True)
DM = np.full(M.shape, np.inf); DM[M] = dist
occ = unary_union([g for n, g in ROOM.items()])
occM = M & shapely.contains_xy(occ, XX, YY)
far = DM[occM]; fin = far[np.isfinite(far)]
info['계단 A·B까지 가장 먼 곳(m)'] = round(float(fin.max()), 1)
iy, ix = np.unravel_index(np.argmax(np.where(occM & np.isfinite(DM), DM, -1)), DM.shape)
info['가장 먼 곳 자리'] = [round(float(xs[ix]), 1), round(float(ys[iy]), 1)]
if fin.max() > 50: bad['피난'].append(('50 m 넘음', round(float(fin.max()), 1)))
# 방마다 닿는지(방 안 걸을 수 있는 칸의 95% 이상, 앉는 자리는 모두)
per = {}
for n, g in ROOM.items():
    m = M & shapely.contains_xy(g, XX, YY)
    if m.sum() == 0: bad['피난'].append((n, '걸을 칸 없음')); continue
    ok = np.isfinite(DM[m]).mean(); per[n] = round(float(np.nanmax(np.where(np.isfinite(DM[m]), DM[m], np.nan))), 1)
    if ok < 0.95: bad['피난'].append((n, '닿지 않는 칸', round(1 - ok, 3)))
info['방별 계단까지 가장 먼(m)'] = per
for o in O:
    if o.get('seat', 0) or o['kind'] == 'bench':
        c = ((o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2)
        ids = near(c, 0.9)
        if ids.size == 0 or not np.isfinite(dist[ids]).any(): bad['피난'].append((o['room'], o['label'], '자리에서 길 없음'))
# 막다른 길 = 문제 아님(광수 12/21): 쉼터 바깥 모서리 → 계단 거리만 적음
dd = {}
for nm, p in (('서', (4.6, 53.4)), ('동', (75.4, 53.4))):
    ids = near(p, 0.3); dd[nm] = round(float(dist[ids].min()), 1)
info['쉼터 끝 → 계단 거리(m, 막다른 길 = 문제 아님)'] = dd

# (5) 바깥 유리 범위 / 안쪽 유리 0 / v3 유리 원칙
gl = [w for w in WALLS if w['kind'] == 'glass_ext']
MUST = ['점장실', '대회의실(18인)', '중회의실(8인)', '전망 쉼터(서) 옆면', '전망 쉼터(동) 옆면', '서쪽 EV 홀', '동쪽 EV 홀', '직원 EV 홀(서)', '직원 EV 홀(동)']
for n in ('MD팀(상품)', '영업지원팀', '고객관리팀', '총무·시설팀'):
    if any(n in w['label'] for w in WALLS if w['kind'] in ('glass_ext', 'wall_ext', 'skin_ext')): bad['바깥유리'].append(('a25에선 바깥에 안 닿아야 함', n))
for m in MUST:
    if not any(w['label'].startswith(m) for w in gl): bad['바깥유리'].append(('유리 없음', m))
CORE_KW = ('화장실', '통신실', '보안', '계단', '샤프트', '비상용', '화물', '직원 EV(', '메움')
for w in gl:
    if any(k in w['label'] for k in CORE_KW): bad['바깥유리'].append(('진짜 유리 뒤에 화장실·코어', w['label']))
for w in WALLS:
    if w['kind'] == 'skin_ext' and not any(k in w['label'] for k in CORE_KW): bad['바깥유리'].append(('방인데 막힌 뒷벽?', w['label']))
# 남쪽(y 52.7) 유리 0 — 경사 지붕에 막힘(광수 12/21 13:08)
south = [w for w in WALLS if w['kind'] in ('glass_ext', 'skin_ext') and all(abs(p[1] - 52.7) < 0.05 for p in (w.get('pts') or [w['a'], w['b']]))]
if south: bad['유리원칙'].append(('남쪽 유리 남음', [w['label'] for w in south]))
info['남쪽 막힌 벽 길이(서, 동, m)'] = tuple(round(sum(LineString(w['pts']).intersection(box(*bx)).length for w in WALLS if w['kind'] == 'wall_ext'), 2)
                                       for bx in ((3.9, 52.69, 20.1, 52.71), (59.9, 52.69, 76.1, 52.71)))
for v in info['남쪽 막힌 벽 길이(서, 동, m)']:
    if abs(v - 16.0) > 0.1: bad['유리원칙'].append(('남쪽 막힌 벽 16 m 아님', v))
# 지도와 하나하나 대조(0.25 m마다): 파랑 → 유리(glass_ext/skin_ext/glass_court), 빨강·주황 → 막힌 벽(wall_ext/wall_court)
MAP = json.load(open(DIR + '유리가능지도_점_14F_17F.json'))['층']['15']
MP = np.array([[m[0], m[1]] for m in MAP])
SEE = {'glass_ext', 'skin_ext', 'glass_court'}; ntest = 0; mism = 0.0
for w in WALLS:
    if w['kind'] == 'wall': continue
    ln = LineString(w['pts']); n = max(1, int(ln.length / 0.25))
    for i in range(n):
        p = ln.interpolate((i + 0.5) / n, normalized=True); j = int(((MP - (p.x, p.y)) ** 2).sum(1).argmin())
        ntest += 1
        if (MAP[j][2] == '가능') != (w['kind'] in SEE): mism += ln.length / n; bad['유리원칙'].append(('지도와 다름', w['kind'], w['label'][:20], round(p.x, 2), round(p.y, 2), MAP[j][2]))
        if MAP[j][3] == '안쪽' and w['kind'] not in ('glass_court', 'wall_court'): bad['유리원칙'].append(('중정 쪽인데 종류 다름', w['kind'], round(p.x, 2), round(p.y, 2)))
info['지도 대조 점 수'] = ntest
GL_LEN = {k: round(sum(w['len'] for w in WALLS if w['kind'] == k), 1) for k in ('glass_ext', 'skin_ext', 'wall_ext', 'glass_court', 'wall_court')}
info['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽'] = GL_LEN
if abs(GL_LEN['glass_court'] - 49.6) > 1.0: bad['유리원칙'].append(('중정 쪽 유리 길이가 지도 49.6 m와 다름', GL_LEN['glass_court']))
# 쉼터: 턱 벤치·기대는 선반이 옆 유리 앞(0.6 m 안), 유리 쪽 지도 파랑 구간 안
for s_, xg in (('서', 4.05), ('동', 75.95)):
    for k in ('선반', '턱 벤치'):
        ob = [o for o in O if o['room'] == f'전망 쉼터({s_})' and k in o['label']]
        if not ob: bad['유리원칙'].append((f'쉼터({s_}) {k} 없음',)); continue
        o = ob[0]; near_x = min(abs(o['box'][0] - xg), abs(o['box'][2] - xg))
        gside = [w for w in gl if w['label'].startswith(f'전망 쉼터({s_}) 옆면')][0]
        ylo = min(p[1] for p in gside['pts'])
        if near_x > 0.6 or o['box'][1] < ylo - 1e-3: bad['유리원칙'].append((f'쉼터({s_}) {k}가 옆 유리 앞 아님', o['box'], ylo))
# 중정 창 벤치: 유리 앞(0.2 m 안), 유리 구간 안
CG = unary_union([LineString(w['pts']) for w in WALLS if w['kind'] == 'glass_court'])
cbs = [o for o in O if '중정 유리 앞' in o['label']]
info['중정 창 벤치(개, 자리)'] = (len(cbs), sum(o['seat'] for o in cbs))
for o in cbs:
    if geo(o).distance(CG) > 0.2: bad['유리원칙'].append(('중정 벤치가 유리 앞 아님', o['label'], o['box']))
if any(w['kind'] == 'glass_int' for w in D['walls']): bad['안쪽유리'].append('glass_int 있음')
# (6) 옛 계단 없음 · 판 밖 조각 없음
if any('W2' in n or 'E2' in n for n in D['코어'] if '계단' in n): bad['옛계단'].append('W2/E2 계단 남음')
if PLATE.bounds[1] < 52.7 - 1e-3: bad['옛계단'].append(('판이 y 52.7 아래로 나감', PLATE.bounds[1]))
if any(abs(d['y'] - 49) < 0.01 or abs(d['y'] - 47.5) < 0.01 for d in DOORS): bad['옛계단'].append('옛 계단 문 남음')
# (7) 입구 홀 → 안 복도 문
hd = [d for d in DOORS if d.get('frm') == '입구 홀·출입 게이트' and d.get('to') == '안 복도']
if not hd: bad['입구홀문'].append('없음')
else:
    gate = [o for o in O if o['kind'] == 'gate'][0]
    if not (gate['box'][0] - 0.01 <= hd[0]['x'] <= gate['box'][2] + 0.01): bad['입구홀문'].append('게이트 바로 위 아님')
# (8) EV 홀 꾸밈(16·17층과 같은 종류)
for h in ('서쪽 EV 홀', '동쪽 EV 홀'):
    k = [o['kind'] for o in O if o['room'] == h]
    if k.count('bench') < 3 or k.count('plant') < 1 or k.count('equip') < 2: bad['EV홀'].append((h, k))
info['EV 홀 자리(서, 동)'] = (sum(o['seat'] for o in O if o['room'] == '서쪽 EV 홀'), sum(o['seat'] for o in O if o['room'] == '동쪽 EV 홀'))
# (8-2) 직원 EV 홀: 벤치·분리수거함·화분 있음, EV 문 앞 2.2 m(문 폭 + 양옆 0.15) 비움, 카드 문 있음
for s, xc in (('서', 7.05), ('동', 72.95)):
    h = f'직원 EV 홀({s})'
    k = [o['kind'] for o in O if o['room'] == h]
    if k.count('bench') < 1 or k.count('plant') < 1 or k.count('equip') < 1: bad['직원EV'].append((h, '꾸밈 모자람', k))
    z = box(xc - 0.7, 59.6, xc + 0.7, 61.8)
    for o in O:
        if o['room'] == h and geo(o).intersection(z).area > 1e-4: bad['직원EV'].append((h, 'EV 문 앞 2.2 m 침범', o['label']))
    if not any(d.get('to') == h for d in DOORS): bad['직원EV'].append((h, '카드 문 없음'))
    if not any('직원 EV 문' in d['label'] and abs(d['x'] - xc) < 0.01 for d in DOORS): bad['직원EV'].append((h, '직원 EV 문 없음'))
    info[f'{h} 자리·꾸밈'] = dict(벤치=k.count('bench'), 분리수거함=k.count('equip'), 화분=k.count('plant'), 자리=sum(o['seat'] for o in O if o['room'] == h))
# (8-3) a25 바탕: 직원 EV 승강로·홀이 있고, 팀 방 넓이가 a25와 같음
for n in ('직원 EV(서)', '직원 EV(동)'):
    if n not in CORE: bad['a25바탕'].append((n, '없음'))
for n, a in (('MD팀(상품)', 32.6), ('고객관리팀', 32.6), ('영업지원팀', 18.2), ('총무·시설팀', 18.2), ('직원 EV 홀(서)', 15.1), ('직원 EV 홀(동)', 15.2)):
    if n not in ROOM or abs(ROOM[n].area - a) > 0.3: bad['a25바탕'].append((n, round(ROOM[n].area, 1) if n in ROOM else None, a))
info['바탕'] = D.get('바탕')
# (9) 사람 0
if D.get('사람', 0) != 0 or any(o['kind'] in ('person', 'npc') for o in O): bad['사람'].append('사람 있음')

# (10) v4 복도 의자 더
V4 = [o for o in O if o.get('v4')]
info['v4 추가(개, 자리)'] = (len(V4), sum(o['seat'] for o in V4))
if len(V4) == 0: bad['복도의자'].append('추가 없음')
for o in V4:
    if o['room'] != '직원 복도': bad['복도의자'].append(('직원 복도 밖', o['label']))
    want = {'chair': '#5B7894', 'bench': '#DCD3C3', 'table': '#DCD3C3'}.get(o['kind'])
    if want and o['col'].upper() != want.upper(): bad['복도의자'].append(('팔레트 아님', o['label'], o['col']))
# a24 창가 라운지(lounge24, a25 그대로 둠 — 도면 objs 밖)와 겹침 0
L24 = json.load(open('/home/claude/factory-sim/lab/gpt/a25/src/layout20/lounge24_layout.json'))['15']
L24B = [box(*f[2:6]) for f in L24['F']] + [box(*f[2:6]) for f in L24.get('EAST_ADD', [])] + [box(80 - b.bounds[2], b.bounds[1], 80 - b.bounds[0], b.bounds[3]) for b, f in ((box(*f[2:6]), f) for f in L24['F']) if f[0] == 'T']
L24K = [box(*k[1:5]) for k in L24['KEEP']] + [box(*k[1:5]) for k in L24.get('EAST_KEEP', [])] + [box(80 - k[3], k[2], 80 - k[1], k[4]) for k in L24['KEEP'] if '복도 입구' in k[0]]
for o in V4:
    for g in L24B + L24K:
        if geo(o).intersection(g).area > 1e-4: bad['복도의자'].append(('a24 라운지·비움 자리와 겹침', o['label'], [round(v, 2) for v in g.bounds]))
# 주 복도 1.8 m 이어짐: 복도 − 가구(의자 포함) − a24 라운지를 0.9 m 깎아도 서쪽 팔 ↔ 다리 ↔ 북쪽 ↔ 동쪽 팔이 한 덩어리
CORR = ROOM['직원 복도']
FURN = unary_union([geo(o) for o in O if o['room'] == '직원 복도'] + [b for b in L24B])
free = CORR.difference(FURN)
core = free.buffer(-0.895)
pts = {'서쪽 팔(MD팀 앞)': (12.0, 53.62), '서쪽 다리': (18.9, 58.9), 'EV 홀 앞(서)': (27.8, 64.0), '입구 홀 앞': (40.0, 64.0), 'EV 홀 앞(동)': (52.2, 64.0), '동쪽 다리': (61.1, 58.9), '동쪽 팔(고객관리팀 앞)': (68.0, 53.62)}
comps = list(core.geoms) if core.geom_type == 'MultiPolygon' else [core]
which = {}
for n, p in pts.items():
    hit = [i for i, c in enumerate(comps) if c.buffer(0.03).contains(Point(p))]
    which[n] = hit[0] if hit else None
    if not hit: bad['복도의자'].append(('1.8 m 통로가 안 지나감', n, p))
if len({v for v in which.values() if v is not None}) > 1: bad['복도의자'].append(('1.8 m 통로가 끊김', which))
info['주 복도 1.8 m 이어짐(검사 점)'] = len(pts)
for a in D['aisles']:
    if a.get('gap'):
        info['북쪽 복도 남은 폭(중정 가구 ↔ 북쪽 벽, m)'] = round(a['gap'][1] - a['gap'][0], 2)
        if a['gap'][1] - a['gap'][0] < 1.8: bad['복도의자'].append(('북쪽 복도 1.8 m 안 됨', a['gap']))
# ---- v5: 안 서는 손님 승강기(광수 12/22 21:17) — 문 0 · 벽 이어짐 · 벽 앞 벤치 2 · 가운데 길 1.8 · 샤프트 점검문·안 복도 문·복도 앞 비움 · 글씨 0
bad['안서는EV'] = []
_g = lambda o: box(*o['box'])
if not D.get('안서는EV'): bad['안서는EV'].append('입구 없는 벽이 안 적힘(게임에는 닫힌 문·글씨)')
for xe, h in ((26.3, '서쪽 EV 홀'), (53.7, '동쪽 EV 홀')):
    sl = LineString([(xe, 66.0), (xe, 72.4)]); cv = sum(LineString([w['a'], w['b']]).intersection(sl.buffer(0.01)).length for w in D['walls'] if w['kind'] == 'wall')
    if cv < 6.35: bad['안서는EV'].append((h, '벽이 안 이어짐', round(cv, 2)))
    if any(w['kind'] == 'door' and abs(w['x'] - xe) < 0.05 and 66 < w['y'] < 72.5 for w in D['walls']): bad['안서는EV'].append((h, '손님 승강기 문 있음'))
    fl = [o for o in D['objs'] if o['room'] == h and not o.get('wall')]; nr = [o for o in fl if _g(o).distance(sl) < 0.1]; ot = [o for o in fl if _g(o).distance(sl) > 1]
    if sum(o['kind'] == 'bench' for o in nr) < 2: bad['안서는EV'].append((h, '막은 벽 앞 벤치 없음'))
    if nr:
        gp = min(_g(a).distance(_g(b)) for a in nr for b in ot); info[f'v5 {h} 벤치 사이 길(m)'] = round(gp, 2)
        if gp < 1.8: bad['안서는EV'].append((h, '길 1.8 m 미만', round(gp, 2)))
        dr = [LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] == 'door']; dd_ = min(_g(a).distance(d) for a in nr for d in dr if d.distance(sl) < 4); info[f'v5 {h} 새 가구 ↔ 가장 가까운 문(m)'] = round(dd_, 2)
        if dd_ < 0.9: bad['안서는EV'].append((h, '문에서 0.9 m 안', round(dd_, 2)))
cnt = {k: len(v) for k, v in bad.items()}; tot = sum(cnt.values())
line = (f"검사 15F {VER}(v3 + 복도 의자 더 {info['v4 추가(개, 자리)'][0]}개·자리 {info['v4 추가(개, 자리)'][1]}): 겹침 {cnt['겹침']} · 방 밖 {cnt['방밖']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · 통로 {cnt['통로']}({len(D['aisles'])}곳, 주통로 1.2/안 복도 1.6) · "
        f"문 앞 {cnt['문앞']}({nfront}면) · 문 열림 {cnt['문열림']}({nswing}문) · 피난 {cnt['피난']}(가장 먼 곳 {info['계단 A·B까지 가장 먼 곳(m)']} m ≤ 50) · "
        f"바깥 유리 {cnt['바깥유리']} · 안쪽 유리 {cnt['안쪽유리']} · 옛 계단 {cnt['옛계단']} · 입구 홀 문 {cnt['입구홀문']} · EV 홀 {cnt['EV홀']} · 직원 EV {cnt['직원EV']} · a25 바탕 {cnt['a25바탕']} · 사람 {cnt['사람']} · 유리 원칙 {cnt['유리원칙']}(지도 대조 {info['지도 대조 점 수']}점) · 복도 의자 {cnt['복도의자']}(주 복도 1.8 m 이어짐·a24 라운지 안 겹침·팔레트) · [새] 안 서는 승강기 {cnt['안서는EV']} → 문제 합계 {tot}"
        f" / 막다른 길 = 문제 아님(쉼터 끝→계단 서 {dd['서']} m·동 {dd['동']} m, 나가는 길 있음)")
print(line)
for k, v in bad.items():
    for x in v[:12]: print(' ', k, x)
print(json.dumps(info, ensure_ascii=False))
json.dump(dict(한줄=line, 문제=cnt, 합계=tot, 자세히=bad, 값=info, 막다른길=D.get('막다른길'), 못넣은것=D.get('못넣은것')), open(DIR + ('15F_v5_검사결과.json' if VER == 'v5' else '_보관/15F_v4_검사결과(v5검사기).json'), 'w'), ensure_ascii=False, indent=1, default=str)
