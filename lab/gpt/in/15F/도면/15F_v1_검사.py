# 15층 v1 검사 — 가구 겹침·방 밖·판 밖·벽 뚫음·통로(주통로 1.2 / 안 복도 1.6)·문 앞 비움·문 열림·피난(계단 A·B 50 m)·
#                  바깥 유리 범위·안쪽 유리 0·옛 계단 없음·입구 홀 문·EV 홀 꾸밈·사람 0
# 막다른 길(쉼터 끝 → 계단)은 광수 질문 ③ 대기 → '예외 대기'로 값만 적음(문제 수에 안 넣음)
import json, math
import numpy as np
import shapely
from shapely.geometry import Polygon, MultiPolygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

DIR = '/home/claude/factory-sim/lab/gpt/in/15F/도면/'
D = json.load(open(DIR + '15F_v1_안.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
PLATE = Polygon(D['판'])
ROOM = {n: pg(r['poly']).buffer(0) for n, r in D['칸'].items()}
CORE = {n: pg(c['poly']).buffer(0) for n, c in D['코어'].items()}
SPACE = dict(ROOM); SPACE.update(CORE)
O = D['objs']
def geo(o): return box(*o['box'])
DOORS = [w for w in D['walls'] if w['kind'] == 'door']
WALLS = [w for w in D['walls'] if w['kind'] in ('wall', 'wall_ext', 'glass_ext', 'wall_court')]
WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in WALLS]
bad = {k: [] for k in ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '바깥유리', '안쪽유리', '옛계단', '입구홀문', 'EV홀', '사람')}
info = {}

# (1) 겹침(같은 방, 책상 사이 낮은 칸막이는 책상 위라 뺌) · 방 밖 · 판 밖 · 벽 뚫음
for i, a in enumerate(O):
    ga = geo(a)
    for b in O[i + 1:]:
        if a['room'] != b['room']: continue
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
# 막다른 길(예외 대기): 쉼터 바깥 모서리 → 계단
dd = {}
for nm, p in (('서', (4.6, 53.4)), ('동', (75.4, 53.4))):
    ids = near(p, 0.3); dd[nm] = round(float(dist[ids].min()), 1)
info['예외 대기 — 막다른 길(쉼터 끝 → 계단, m)'] = dd

# (5) 바깥 유리 범위 / 안쪽 유리 0
gl = [w for w in WALLS if w['kind'] == 'glass_ext']
MUST = ['점장실', '대회의실(18인)', '중회의실(8인)', 'MD팀(상품)', '영업지원팀', '고객관리팀', '총무·시설팀', '전망 쉼터(서) 남쪽', '전망 쉼터(서) 옆면',
        '전망 쉼터(동) 남쪽', '전망 쉼터(동) 옆면', '서쪽 EV 홀', '동쪽 EV 홀']
for m in MUST:
    if not any(w['label'].startswith(m) for w in gl): bad['바깥유리'].append(('유리 없음', m))
south = [w for w in gl if '남쪽' in w['label']]
info['남쪽 바깥 유리 길이(서, 동, m)'] = (round(sum(w['len'] for w in south if w['a'][0] < 40), 2), round(sum(w['len'] for w in south if w['a'][0] > 40), 2))
for v in info['남쪽 바깥 유리 길이(서, 동, m)']:
    if abs(v - 16.0) > 0.1: bad['바깥유리'].append(('남쪽 16 m 아님', v))
for w in south:
    if w.get('sill') != 0.45: bad['바깥유리'].append(('남쪽 턱 0.45 아님', w['label']))
for w in gl:
    if any(k in w['label'] for k in ('화장실', '통신실', '보안', '계단', '샤프트', '비상용', '화물')): bad['바깥유리'].append(('돌판이어야 함', w['label']))
for w in WALLS:
    if w['kind'] == 'wall_ext' and not any(k in w['label'] for k in ('화장실', '통신실', '보안', '계단', '샤프트', '비상용', '화물')): bad['바깥유리'].append(('돌판인데 유리 자리?', w['label']))
for k in ('선반', '턱 벤치', '기둥'):
    for s in ('서', '동'):
        if not any(o['room'] == f'전망 쉼터({s})' and k in o['label'] for o in O): bad['바깥유리'].append((f'쉼터({s}) {k} 없음',))
info['바깥 유리 길이(m)'] = round(sum(w['len'] for w in gl), 1)
info['돌판 길이(m)'] = round(sum(w['len'] for w in WALLS if w['kind'] == 'wall_ext'), 1)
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
# (9) 사람 0
if D.get('사람', 0) != 0 or any(o['kind'] in ('person', 'npc') for o in O): bad['사람'].append('사람 있음')

cnt = {k: len(v) for k, v in bad.items()}; tot = sum(cnt.values())
line = (f"검사 15F v1: 겹침 {cnt['겹침']} · 방 밖 {cnt['방밖']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · 통로 {cnt['통로']}({len(D['aisles'])}곳, 주통로 1.2/안 복도 1.6) · "
        f"문 앞 {cnt['문앞']}({nfront}면) · 문 열림 {cnt['문열림']}({nswing}문) · 피난 {cnt['피난']}(가장 먼 곳 {info['계단 A·B까지 가장 먼 곳(m)']} m ≤ 50) · "
        f"바깥 유리 {cnt['바깥유리']} · 안쪽 유리 {cnt['안쪽유리']} · 옛 계단 {cnt['옛계단']} · 입구 홀 문 {cnt['입구홀문']} · EV 홀 {cnt['EV홀']} · 사람 {cnt['사람']} → 문제 합계 {tot}"
        f" / 예외 대기: 막다른 길 쉼터 끝→계단 서 {dd['서']} m·동 {dd['동']} m(광수 질문 ③)")
print(line)
for k, v in bad.items():
    for x in v[:12]: print(' ', k, x)
print(json.dumps(info, ensure_ascii=False))
json.dump(dict(한줄=line, 문제=cnt, 합계=tot, 자세히=bad, 값=info, 예외대기=D['예외대기']), open(DIR + '15F_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
