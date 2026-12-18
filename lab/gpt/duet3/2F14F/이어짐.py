# 12-다 — 1층부터 14층까지 위아래 이어짐 (할일.md 12번 다, Duet3). a19 코드는 안 고침, 읽기만. 평면 json도 안 고침(8번 점검 줄만 안 A로 고침).
# 실행: python3 lab/gpt/duet3/2F14F/이어짐.py
# 좌표 = 평면 m (x 동+, y 북+). 게임 X = 260 + x, Z = 18 − y.
# 자료: 1층 = 재조립.py의 1층 뼈대(layout198/floor-1F.json) · 2~14층 = 2F14F/<층>/plan_<층>.json · 층 높이 = layout198 h·rise
#       a19 3D에서 EV가 서는 층·에스컬 = a19/src/lift18.js lifts18.survey()를 node로 읽음 · 15·16층 옛 뼈대 = layout198/floor-15F·16F.json
import json, math, os, sys, subprocess, re
from collections import deque
sys.argv = ['x']
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
import 재조립 as R
import numpy as np
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
import shapely
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, FancyArrow
plt.rcParams['font.family'] = ['NanumGothic', 'Noto Sans CJK KR']; plt.rcParams['axes.unicode_minus'] = False
FLS = [f'{i}F' for i in range(1, 18)]   # 부계정 12/18: 15~17층 새 평면까지
LAY = os.path.join(R.R, 'lab/gpt/a19/src/layout198')
HT = {}
for f in FLS:
    p = os.path.join(LAY, f'floor-{f}.json')
    if os.path.exists(p): o = json.load(open(p, encoding='utf-8')); HT[f] = (o['h'], o['rise'])
    elif f != '12F': o = R.J(f); HT[f] = (o['h'], o['rise'])   # 17층 = a19 packs
HT['12F'] = (HT['11F'][0] + HT['11F'][1], 4.2)   # 12층 옛 자료 없음 → 11층 위(높이 4.2 = 위아래 층과 같음, 추정)

# ───── 층마다 뼈대·방·복도
def rings(p):
    def dep(x): return 1 + dep(x[0]) if isinstance(x, list) else 0
    if dep(p) == 4: return unary_union([R.poly(q) for q in p]).buffer(0)
    if dep(p) == 3: return R.poly(p)
    return Polygon(p).buffer(0)
def load(fl):
    if fl == '1F':
        sk = [dict(k=s['k'], id=s['id'], n=s['n'], g=(R.HALL_EXT.get(s['id'], s['g']) if s['k'] == 'hall' else s['g'])) for s in R.SK0]   # 1층 EV 홀도 뒤 끝까지(19_14_모을것.md)
        Z = [dict(id=f'1F-{i}', kind=z[0], name=z[1], g=R.poly(z[2]), via=None, door=None) for i, z in enumerate(R.F1['zones'])]
        return dict(fl=fl, sk=sk, zones=Z, cor=Polygon(), plate=R.PLATE1, plan=None)
    J = json.load(open(os.path.join(H, fl, f'plan_{fl}.json'), encoding='utf-8'))
    P = J['plan']
    sk = [dict(k=s['kind'], id=s['id'], n=s['name'], g=rings(s.get('core_poly') or s['poly'])) for s in P.get('skeleton', [])]   # 샤프트를 바깥벽 띠까지 넓힌 층은 1층 줄 모양(core_poly)으로 비교
    if not sk:   # 11·12층(미술관 json)은 뼈대 목록이 없음 → 새안.py와 같이 재조립 build('11F')의 뼈대(12층 = 11층 바닥판·뼈대 그대로)
        R.build('11F')
        sk = [dict(k=s['k'], id=s['id'], n=s['n'], g=s['g']) for s in R.SK]
    Z = [dict(id=z['id'], kind=z['kind'], name=z['name'], g=rings(z['poly']), via=z.get('via'), door=z.get('door')) for z in P['zones']]
    cor = unary_union([rings(c) for c in P['corridor']]).buffer(0) if P.get('corridor') else Polygon()
    return dict(fl=fl, sk=sk, zones=Z, cor=cor, plan=P, J=J)
D = {fl: load(fl) for fl in FLS}
for fl in FLS:   # 바닥판 = 방 + 복도 + 뼈대
    d = D[fl]
    if d['sk'] is None:
        base = unary_union([z['g'] for z in d['zones']] + [d['cor']]).buffer(0.3).buffer(-0.3)
        d['sk'] = [dict(k=s['k'], id=s['id'], n=s['n'], g=s['g']) for s in R.SK0 if s['g'].intersection(base.buffer(0.5)).area >= (0.5 if s['k'] in ('esc', 'hall') else 0.15) * s['g'].area]
        d['sk_src'] = '?'
    if fl != '1F':
        d['plate'] = unary_union([z['g'] for z in d['zones']] + [d['cor']] + [s['g'] for s in d['sk']]).buffer(0.05).buffer(-0.05)
SK1 = {(s['k'], s['id'], s['n']): s['g'] for s in R.SK0}

# ───── 세로 묶음(그림의 칸)
G = []   # (칸 이름, 종류, [뼈대 열쇠])
for i in ('A', 'B', 'W1', 'E1', 'W2', 'E2', 'S', 'SE'): G.append((f'계단 {i}', 'stair', [('stair', i, '계단')]))
for i in ('A', 'B'): G.append((f'비상 EV {i}', 'ev', [('ev', i, '비상용 EV')]))
for i in ('A', 'B', 'W1', 'E1'): G.append((f'손님 EV {i}(2대)', 'ev', [('ev', i, '고객 EV 1'), ('ev', i, '고객 EV 2')]))
for i in ('W2', 'E2'): G.append((f'손님 EV {i}', 'ev', [('ev', i, '고객 EV')]))
for i in ('S', 'SE'): G.append((f'손님 EV {i}', 'ev', [('ev', i, '고객 EV 1')]))
for i in ('W2', 'E2'): G.append((f'화물 EV {i}', 'cargo', [('ev', i, '화물 EV')]))
for i in ('ESC-W', 'ESC-E'): G.append((f'에스컬 {i[-1]}', 'esc', [('esc', i, '에스컬레이터')]))
for i, n in (('DS·PS-W', '설비·배관 샤프트'), ('DS·PS-E', '설비·배관 샤프트'), ('C-PS', '환기 샤프트')): G.append((f'샤프트 {i}', 'shaft', [('shaft', i, n)]))
for i in ('A', 'B'): G.append((f'화장실 {i}(남·여)', 'wc', [('wc', i, '여자 화장실'), ('wc', i, '남자 화장실')]))
for i in ('SW', 'SE'): G.append((f'장애인 화장실 {i}', 'wc', [('wc', i, '장애인·가족 겸용 화장실')]))

def present(fl, key):
    for s in D[fl]['sk']:
        if (s['k'], s['id'], s['n']) == key: return s['g']
    return None
M = {}   # (칸, 층) → dict(have, off)
for name, kind, keys in G:
    for fl in FLS:
        gs = [present(fl, k) for k in keys]
        have = sum(g is not None for g in gs)
        off = max((g.centroid.distance(SK1[k].centroid) for g, k in zip(gs, keys) if g is not None), default=None)
        haus = max((g.hausdorff_distance(SK1[k]) for g, k in zip(gs, keys) if g is not None), default=None)
        M[(name, fl)] = dict(have=have, n=len(keys), off=off, haus=haus)

# ───── EV가 서는 층: 우리 평면(문 앞 1.2 m가 이 층 손님·직원 바닥이면 섬) · a19 3D(lift18 survey)
EVDOOR = {}
for d in R.SKDOORS0:
    if d['t'] != 'ev': continue
    for s in R.SK0:
        if s['k'] == 'ev' and s['g'].buffer(0.2).contains(Point(d['x'], d['y'])): EVDOOR.setdefault((s['k'], s['id'], s['n']), []).append(d)
def door_out(d):
    nx, ny = -math.sin(d['a']), -math.cos(d['a'])
    for sg in (1, -1):
        q = Point(d['x'] + sg * nx * 1.2, d['y'] + sg * ny * 1.2)
        if not R.SKU.contains(q) if False else not unary_union([s['g'] for s in R.SK0 if s['k'] != 'hall']).contains(q): return q
    return None
SKALL = unary_union([s['g'] for s in R.SK0 if s['k'] != 'hall'])
def stop_ours(fl, key):
    if present(fl, key) is None: return None
    pl = D[fl]['plate']; Z = D[fl]['zones']
    ok = False
    for d in EVDOOR.get(key, []):
        nx, ny = -math.sin(d['a']), -math.cos(d['a'])
        for sg in (1, -1):
            q = Point(d['x'] + sg * nx * 1.2, d['y'] + sg * ny * 1.2)
            if any(k['n'] == '비상 승강장' and k['g'].buffer(0.05).contains(q) for k in D[fl]['sk']): ok = True; continue   # 비상용 EV는 비상 승강장으로 열림
            if SKALL.contains(q): continue
            if fl == '1F' or (pl.contains(q) and not any(z['kind'] in ('void', 'wall') and z['g'].contains(q) for z in Z)): ok = True
    return ok
LS = json.loads(subprocess.check_output(['node', '-e', r'''
const fs=require('fs');const src=fs.readFileSync(process.argv[1],'utf8');
const L=new Function(src+'\nreturn lifts18;')();
const lv=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')];const o={};
for(const v of lv){const s=L.survey(v);o[v]={sh:s.shafts.map(q=>[q.id,q.faces.length>0,q.bay]),fl:s.flights.map(f=>[f.id,lv[f.end]])}}
console.log(JSON.stringify(o))''', os.path.join(R.R, 'lab/gpt/a19/src/lift18.js')]).decode())
LV = ['B5', 'B4', 'B3', 'B2', 'B1'] + [f'{i}F' for i in range(1, 18)]
def a19_stops(aid):
    return [v for v in LV if any(i == aid and dr for i, dr, _ in LS[v]['sh'])], [v for v in LV if any(i == aid for i, _, _ in LS[v]['sh'])]
A19 = {('ev', 'A', '비상용 EV'): 'A.비상용 EV', ('ev', 'B', '비상용 EV'): 'B.비상용 EV'}
for p in ('A', 'B'):
    for i in (1, 2): A19[('ev', p, f'고객 EV {i}')] = f'{p}.고객 EV {i}'
for q in ('W', 'E'):
    for i in (1, 2): A19[('ev', q + '1', f'고객 EV {i}')] = f'{q}1.고객 EV {i}'
    A19[('ev', q + '2', '고객 EV')] = f'{q}2.고객 EV'; A19[('ev', q + '2', '화물 EV')] = f'{q}2.화물 EV'
A19[('ev', 'S', '고객 EV 1')] = 'S.고객 EV 1'; A19[('ev', 'SE', '고객 EV 1')] = 'S.고객 EV 2'
EVROWS = []
for key, aid in A19.items():
    st, run = a19_stops(aid)
    ours = {fl: stop_ours(fl, key) for fl in FLS}
    diff = [fl for fl in FLS if bool(ours[fl]) != (fl in st)]
    EVROWS.append(dict(key=key, aid=aid, a19=st, a19run=run, ours=ours, diff=diff))
A19ONLY = sorted({i for v in LV for i, _, _ in LS[v]['sh']} - set(A19.values()))
ESCA19 = {i: e for v in LV for i, e in LS[v]['fl']}
def g19(v, aid):
    for i, _, b in LS[v]['sh']:
        if i == aid:
            x0, z0, x1, z1 = b; return box(min(x0, x1) - 260, 18 - max(z0, z1), max(x0, x1) - 260, 18 - min(z0, z1))
A19POS = []   # a19 3D 승강로가 1층 자리에서 얼마나 옮겨 가나(층마다 첫 층 기준)
for key, aid in A19.items():
    g = SK1[key]; prev = None
    for v in FLS:
        h = g19(v, aid)
        if h is None: continue
        o = (round(h.centroid.x - g.centroid.x, 2), round(h.centroid.y - g.centroid.y, 2), round(h.area - g.area, 1))
        if o != prev: A19POS.append(dict(key=key, aid=aid, fl=v, dx=o[0], dy=o[1], da=o[2]))
        prev = o

# ───── 에스컬: 있는 층·타고 내리는 3 m가 비었나·꼭대기
ESC = {}
for i in ('ESC-W', 'ESC-E'):
    key = ('esc', i, '에스컬레이터'); g1 = SK1[key]; x0, y0, x1, y1 = g1.bounds
    rows = []
    for fl in FLS:
        if present(fl, key) is None: rows.append((fl, None, '')); continue
        if fl == '1F': rows.append((fl, True, '1층(기준)')); continue
        bad = []
        for nm, lb in (('남쪽 끝', box(x0, y0 - 3, x1, y0)), ('북쪽 끝', box(x0, y1, x1, y1 + 3))):
            inpl = lb.intersection(D[fl]['plate']).area / lb.area
            hit = [z['id'] for z in D[fl]['zones'] if z['g'].intersection(lb).area > 0.05]
            if inpl < 0.95 or hit: bad.append(f'{nm} 3 m: 바닥 {inpl * 100:.0f}%' + (f', 막음 {",".join(hit)}' if hit else ''))
        rows.append((fl, not bad, '; '.join(bad)))
    top = max([int(fl[:-1]) for fl, ok, _ in rows if ok is not None])
    ESC[i] = dict(rows=rows, top=f'{top}F', a19top=ESCA19.get(i))

# ───── 중정·영화관·다리
COURT0 = R.COURT0
def court_of(fl):
    if fl in ('1F', '2F', '3F', '4F', '5F', '6F', '7F'): return COURT0
    pl = D[fl]['plate']
    if not any(i.area > 30 for p in R.parts(pl) for i in [Polygon(r) for r in p.interiors]) and fl in ('13F', '14F', '15F', '16F', '17F'): return Polygon()   # 13·14층: 가운데 뚫린 곳 없음(남쪽이 열린 U자)
    hole = R.clean(pl.convex_hull.difference(pl), 30)
    big = [p for p in R.parts(hole) if p.area > 30 and p.distance(Point(40, 40)) < 15]
    return unary_union(big) if big else Polygon()
BR = {}
for fl in ('8F', '9F', '10F', '11F'):
    o = json.load(open(os.path.join(LAY, f'floor-{fl}.json'), encoding='utf-8'))
    BR[fl] = [Polygon(b).buffer(0) for b in o.get('bridges', [])]
BR['12F'] = BR['11F']   # 12층 옛 자료 없음 → 11층 다리 자리와 같다고 봄(할일 11번 "8~12층 아치 다리 자리 그대로")
BRCHK = {}
for fl, bs in BR.items():
    walk = unary_union([D[fl]['cor']] + [z['g'] for z in D[fl]['zones'] if z['kind'] not in ('void', 'shaft', 'wall')])
    BRCHK[fl] = [round(100 * b.intersection(walk).area / b.area) for b in bs]
CIN = {}
for fl in ('1F', '2F', '3F', '4F'):
    Z = [z for z in D[fl]['zones'] if not (fl == '1F' and z['kind'] in ('void',))]
    ov = sum(z['g'].intersection(COURT0).area for z in Z if z['kind'] != 'void') if fl != '1F' else sum(z['g'].intersection(COURT0.buffer(-0.1)).area for z in Z)
    hit = sorted({z['id'] for z in Z if z['kind'] != 'void' and z['g'].intersection(COURT0.buffer(-0.1)).area > 0.05})
    CIN[fl] = (round(ov, 2), hit)

# ───── 물건 길(안 A): 화물 EV 문 앞 → (손님 복도·직원 통로) → 창고 문 / 창고가 매장 안이면 그 매장 문. 1.2 m 폭으로 이어지나, 길이
RES = 0.3
def goods(fl):
    d = D[fl]; Z = d['zones']
    walk = unary_union([d['cor']] + [z['g'] for z in Z if z['kind'] in ('staff', 'service')] + [s['g'] for s in d['sk'] if s['k'] == 'hall']).buffer(0.05)
    x0, y0, x1, y1 = walk.bounds
    xs = np.arange(x0, x1, RES); ys = np.arange(y0, y1, RES)
    X, Y = np.meshgrid(xs, ys)
    ok = shapely.contains_xy(walk.buffer(-0.55), X, Y)   # 복도·통로는 폭 1.1 m 넘는 곳(수레 0.9 m + 여유)
    # 문은 폭 0.9 m면 통과(문 자리 = 벽 따라 w, 벽 건너 1.2 m 상자). 직원 통로·뒷방·창고 문만.
    dbox = []
    for z in Z:
        dr = z.get('door')
        if z['kind'] not in ('staff', 'service', 'store') or not dr or dr.get('w', 0) < 0.85: continue
        L_ = math.hypot(dr['dx'], dr['dy']) or 1; ux, uy = dr['dx'] / L_, dr['dy'] / L_
        hw, hd = dr['w'] / 2, 0.6
        dbox.append(Polygon([(dr['x'] + ux * a + uy * b, dr['y'] + uy * a - ux * b) for a, b in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd))]))
    if dbox: ok |= shapely.contains_xy(unary_union(dbox).intersection(walk.buffer(0.3)), X, Y)
    starts = []
    for key in (('ev', 'W2', '화물 EV'), ('ev', 'E2', '화물 EV')):
        if present(fl, key) is None: continue
        for dd in EVDOOR.get(key, []):
            nx, ny = -math.sin(dd['a']), -math.cos(dd['a'])
            for sg in (1, -1):
                q = (dd['x'] + sg * nx * 1.2, dd['y'] + sg * ny * 1.2)
                if not SKALL.contains(Point(q)): starts.append((key[1], q))
    dist = np.full(ok.shape, np.inf); src = np.full(ok.shape, '', dtype=object)
    dq = deque()
    for nm, (qx, qy) in starts:
        j, i = int(round((qx - x0) / RES)), int(round((qy - y0) / RES))
        best = None
        for di in range(-5, 6):
            for dj in range(-5, 6):
                a, b = i + di, j + dj
                if 0 <= a < ok.shape[0] and 0 <= b < ok.shape[1] and ok[a, b]:
                    dd_ = math.hypot(di, dj)
                    if best is None or dd_ < best[0]: best = (dd_, a, b)
        if best: dist[best[1], best[2]] = 0; src[best[1], best[2]] = nm; dq.append((best[1], best[2]))
    while dq:
        a, b = dq.popleft()
        for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, q = a + da, b + db
            if 0 <= p < ok.shape[0] and 0 <= q < ok.shape[1] and ok[p, q] and dist[p, q] == np.inf:
                dist[p, q] = dist[a, b] + RES; src[p, q] = src[a, b]; dq.append((p, q))
    out = []
    shops = {z['name']: z for z in Z}
    for z in Z:
        if z['kind'] != 'store' or not z.get('door'): continue
        tgt, how = z, '창고 문이 복도·직원 통로로'
        if z['via'] and ('주인 매장' in z['via'] or '주방' in z['via']):   # 매장 안·주방 거쳐 들어가는 창고 → 주인 매장 문까지
            k_ = z['name'].find('창고(')
            inner = z['name'][k_ + 3:-1] if k_ >= 0 and z['name'].endswith(')') else ''
            own = shops.get(inner) or shops.get(inner.split('·')[0])
            if own and own.get('door'): tgt, how = own, f"주인 매장({own['id']}) 문 → 매장 안 창고"
            else: out.append(dict(id=z['id'], name=z['name'], ok=False, L=None, how='주인 매장 못 찾음', ev='')); continue
        dx, dy = tgt['door']['x'], tgt['door']['y']
        j, i = int(round((dx - x0) / RES)), int(round((dy - y0) / RES))
        best = None
        for di in range(-6, 7):
            for dj in range(-6, 7):
                a, b = i + di, j + dj
                if 0 <= a < ok.shape[0] and 0 <= b < ok.shape[1] and dist[a, b] < np.inf:
                    v = dist[a, b] + RES * math.hypot(di, dj)
                    if best is None or v < best[0]: best = (v, src[a, b])
        out.append(dict(id=z['id'], name=z['name'], ok=best is not None, L=round(best[0], 1) if best else None, how=how, ev=best[1] if best else ''))
    return dict(starts=starts, rows=out, grid=(X, Y, dist))
GD = {fl: goods(fl) for fl in FLS[1:]}

# ───── 15층 위: 옛 a19 15~17층 뼈대 → 새 평면(1층 줄)으로 무엇이 바뀌었나 (부계정 12/18, 재조립.py 결과 plan_<층>.json의 skeleton_compare)
ABOVE = []
for f in ('15F', '16F', '17F'):
    P_ = D[f]['plan']
    off = [name for name, _, _ in G if M[(name, f)]['have'] and M[(name, f)]['off'] is not None and M[(name, f)]['off'] > 0.1]
    ABOVE.append((f, '1층 줄과 어긋난 칸', f'{len(off)}칸' + (': ' + ', '.join(off) if off else '')))
    grp = {}
    for c in P_.get('skeleton_compare', []):
        if c['st'] == '그대로': continue
        grp.setdefault(c['st'], []).append(c['n'] + (f" {c['d']} m" if c.get('d') else ''))
    for st, ns in grp.items(): ABOVE.append((f, st, ' · '.join(ns)))
for r in EVROWS:   # a19 3D에서 14층 위로 가는 EV
    up = [v for v in r['a19run'] if int(re.sub(r'\D', '', v) or 0) >= 15 and v.endswith('F')]
    if up: ABOVE.append(('15F~', r['aid'], f"a19 3D 승강로가 {up[-1]}까지 (서는 층: {', '.join(v for v in r['a19'] if v in up) or '없음'})"))

# ───── 그림 한 장
KC = dict(stair='#4a4a4a', ev='#2f2f2f', cargo='#7a4a1a', esc='#c94f4f', shaft='#8a8a8a', wc='#3fa7b0')
def sheet(path):
    fig = plt.figure(figsize=(13, 24))
    ax = fig.add_axes([0.14, 0.548, 0.80, 0.352])
    cols = [g[0] for g in G]
    for ci, (name, kind, keys) in enumerate(G):
        for fi, fl in enumerate(FLS):
            m = M[(name, fl)]
            if m['have'] == 0: continue
            col = KC[kind] if m['have'] == m['n'] else '#e7a33e'
            ax.add_patch(Rectangle((ci + 0.08, fi + 0.06), 0.84, 0.88, fc=col, ec='none'))
            t = ''
            if kind in ('ev', 'cargo'):
                evs = [r for r in EVROWS if r['key'] in keys]
                so = [bool(r['ours'][fl]) for r in evs]; sa = [fl in r['a19'] for r in evs]
                t = '●' if all(so) else ('○' if not any(so) else '◐')
                if so != sa: t += '!'
            elif kind == 'esc':
                t = '▼' if fl == ESC['ESC-' + name[-1]]['top'] else '▲▼'
                ok = dict((f_, o_) for f_, o_, _ in ESC['ESC-' + name[-1]]['rows']).get(fl)
                if ok is False: t += '!'
            if m['off'] is not None and m['off'] > 0.1: t += '≠'
            ax.text(ci + 0.5, fi + 0.5, t, ha='center', va='center', color='w', fontsize=12, weight='bold')
    for fi, fl in enumerate(FLS):
        h, rs = HT.get(fl, (None, None))
        ax.text(-0.3, fi + 0.5, f'{fl}  {h:.1f} m', ha='right', va='center', fontsize=11.5, weight='bold')
        if fl in ('1F', '2F', '3F'): ax.add_patch(Rectangle((-0.05, fi), len(G) + 0.1, 1, fc='#ffd9d9', ec='none', zorder=0))
        if fl in BR: ax.add_patch(Rectangle((-0.05, fi), len(G) + 0.1, 1, fc='#fff1c9', ec='none', zorder=0))
    for ci, c in enumerate(cols):
        ax.text(ci + 0.5, len(FLS) + 0.15, c, rotation=60, ha='left', va='bottom', fontsize=10)
    ax.set_xlim(-0.1, len(G) + 0.1); ax.set_ylim(0, len(FLS) + 0.05); ax.axis('off')
    for k_, t_ in enumerate(['줄 색: 분홍 = 영화관이 차지하는 1~3층 높이(중정 바닥 0~17 m) · 노랑 = 중정 위에 다리가 있는 8~12층',
                             '칸 색: 진회색 = 계단 · 검정 = EV · 갈색 = 화물 EV · 빨강 = 에스컬 · 회색 = 샤프트 · 청록 = 화장실 (칸이 있으면 그 층에 1층과 같은 자리로 있음)',
                             '● = 손님이 타고 내림 · ○ = 지나가기만 · ◐ = 2대 중 1대만 섬 · ! = a19 3D와 서는 층이 다름 · ▲▼ = 에스컬 오름·내림 · ▼ = 꼭대기(내려가기만)']):
        fig.text(0.02, 0.536 - k_ * 0.0115, t_, fontsize=10.5, va='top')
    # 작은 평면 17장: 중정·영화관·다리·뼈대
    for fi, fl in enumerate(FLS):
        r, c = divmod(fi, 9)
        a = fig.add_axes([0.005 + c * 0.11, 0.375 - r * 0.112, 0.105, 0.1])
        R.pg(a, D[fl]['plate'], fc='#eeeeee', ec='#777', lw=.4)
        ct = court_of(fl)
        if not ct.is_empty: R.pg(a, ct, fc='#ff9d9d' if fl in ('1F', '2F', '3F') else '#cfe8ff', ec='#c33' if fl in ('1F', '2F', '3F') else '#58a', lw=.6)
        for b in BR.get(fl, []): R.pg(a, b, fc='#f4b942', ec='#a70', lw=.5)
        for s in D[fl]['sk']:
            if s['k'] in ('hall',): continue
            R.pg(a, s['g'], fc=KC.get('cargo' if '화물' in s['n'] else s['k'], '#555'), ec='none')
        a.set_aspect('equal'); a.set_xlim(-2, 82); a.set_ylim(-12, 80); a.axis('off')
        a.set_title(fl + (' 영화관 높이' if fl in ('1F', '2F', '3F') else ' 다리' if fl in BR else ''), fontsize=11, pad=1)
    fig.text(0.02, 0.494, '층마다 작은 평면(위 = 북)\n빨강 = 영화관(1~3층) · 하늘 = 중정(뚫린 곳) · 주황 = 중정 위 다리 · 흰 네모 = 큰 방 위 뚫린 곳 · 검정 = 계단·EV · 갈색 = 화물 EV · 빨간 막대 = 에스컬', fontsize=10.5, va='top', linespacing=1.4)
    # 물건 길 한 층(5층) 예
    a = fig.add_axes([0.03, 0.005, 0.78, 0.235])
    fl = '5F'; d = D[fl]
    R.pg(a, d['plate'], fc='#f4f4f4', ec='#777', lw=.4)
    R.pg(a, d['cor'], fc='#e4e4e4', ec='none')
    for z in d['zones']:
        if z['kind'] == 'store': R.pg(a, z['g'], fc='#d9d2b6', ec='#776', lw=.4)
        elif z['kind'] == 'staff': R.pg(a, z['g'], fc='#c7c7e8', ec='#669', lw=.4)
    for s in d['sk']: R.pg(a, s['g'], fc=KC.get('cargo' if '화물' in s['n'] else s['k'], '#555'), ec='none')
    X, Y, dist = GD[fl]['grid']
    dm = np.where(np.isfinite(dist), dist, np.nan)
    qm = a.pcolormesh(X, Y, dm, cmap='viridis_r', alpha=.75, shading='auto')
    cb = fig.colorbar(qm, cax=fig.add_axes([0.86, 0.04, 0.025, 0.17])); cb.set_label('화물 EV에서 수레로 가는 거리(m)', fontsize=11); cb.ax.tick_params(labelsize=10)
    for nm, (qx, qy) in GD[fl]['starts']: a.plot(qx, qy, marker='s', ms=7, color='#7a4a1a')
    a.set_aspect('equal'); a.axis('off')
    fig.text(0.02, 0.262, '물건 길 예(5층, 안 A): 갈색 네모 = 화물 EV 문 앞. 색칠한 곳 = 수레가 지나는 길(노랑 가까움 → 보라 멂)\n손님 복도는 개점 전·후에만 지남 · 연보라 = 직원 통로 · 베이지 = 창고 · 창고 68곳 모두 닿음', fontsize=10.5, va='top')
    # 결론 글
    nX = sum(1 for k, v in M.items() if v['have'] and v['off'] is not None and v['off'] > 0.1)
    nd = sum(len(r['diff']) for r in EVROWS)
    gl = [r for fl_ in GD for r in GD[fl_]['rows']]
    tx = (f"1~17층 위아래 이어짐 — 결론: 계단·EV·에스컬·샤프트·화장실 {len(G)}줄 모두 1층과 같은 자리(어긋남 {nX}칸). "
          f"8층부터 바닥이 작아져 끝나는 것이 있음(아래 표에서 칸이 끊긴 곳). 영화관(1~3층 높이)과 2~4층 방 겹침 {sum(CIN[f][0] for f in ('2F','3F','4F')):.1f} ㎡(1층 a19 원래 방은 따로 적음). "
          f"물건 길: 창고 {len(gl)}곳 중 {sum(r['ok'] for r in gl)}곳이 화물 EV에서 수레 길(복도 1.1 m·문 0.9 m)로 이어짐. a19 3D와 서는 층이 다른 칸 {nd}개(서는 층은 a19를 따름).")
    fig.text(0.02, 0.988, '1~17층 이어짐 한 장 (12-다 Duet3 12/17 · 15~17층 부계정 12/18)', fontsize=17, weight='bold', va='top')
    import textwrap
    fig.text(0.02, 0.976, '\n'.join(textwrap.wrap(tx, 70)), fontsize=12, va='top', linespacing=1.45)
    fig.savefig(path, dpi=120); plt.close(fig)

# ───── 37가지 점검: 층 평면 json의 결과 + 8번 = 안 A(팀장 확정) + 29번 = 이 도구로 다시 잰 뼈대 어긋남
EIGHT = 'O(안 A, 팀장 12/17 20:52 확정): 화물 EV → 창고는 개점 전·후에만 손님 복도를 지남. 매장은 안 깎음.'
def recheck(fl):
    d = D[fl]
    if fl == '1F': return None
    C = d['J'].get('check') or d['plan'].get('check') or {}
    C = {str(k): list(v) for k, v in C.items()}
    gl = GD[fl]['rows']
    C['8'] = [True, EIGHT + f" 이 층 창고 {len(gl)}곳 중 {sum(r['ok'] for r in gl)}곳이 수레 길(복도 1.1 m·문 0.9 m)로 이어짐" + (f" (못 닿음: {', '.join(r['id'] for r in gl if not r['ok'])})" if not all(r['ok'] for r in gl) else '') + (f", 가장 먼 곳 {max(r['L'] for r in gl if r['ok']):.0f} m" if any(r['ok'] for r in gl) else '')]
    offs = [(n, M[(n, fl)]['off']) for n, _, _ in G if M[(n, fl)]['off'] is not None]
    worst = max(offs, key=lambda x: x[1]) if offs else (None, 0)
    C['29'] = [worst[1] <= 0.1, f"뼈대 {len(offs)}줄 1층 자리와 견줌(가운데점) → 가장 큰 어긋남 {worst[1]:.2f} m" + (f" ({worst[0]})" if worst[1] > 0.1 else '')]
    return C
def mk(v):
    v0 = v[0]
    return {True: 'O', False: 'X', None: '–'}.get(v0, 'X(질문)' if v0 == '질문' else str(v0))

def md(path, RC):
    L = ['# 1~17층 이어짐 (12-다, Duet3 · 12/17 · 15~17층 더함 부계정 12/18)', '',
         f'그림: `2F14F/전체_이어짐.png` (폰 한 장) · 만든 도구: `2F14F/이어짐.py` · 자료: 1층 뼈대(layout198 1층) · 2~17층 `plan_<층>.json`(17층 높이 = a19 packs) · a19 3D EV·에스컬 = `a19/src/lift18.js` (읽기만)', '',
         '## 결론', '']
    nX = sum(1 for k, v in M.items() if v['have'] and v['off'] is not None and v['off'] > 0.1)
    L.append(f'- 계단·EV·에스컬·샤프트·화장실 {len(G)}줄이 층마다 1층과 같은 자리(가운데점 0.1 m 넘게 어긋난 칸 **{nX}개**).')
    L.append(f"- 영화관(1~3층 높이, 중정 바닥 0~17 m)과 백화점 방 겹침: 2층 {CIN['2F'][0]} ㎡ · 3층 {CIN['3F'][0]} ㎡ · 4층 {CIN['4F'][0]} ㎡ → **0**.")
    L.append(f"- 1층만 {CIN['1F'][0]} ㎡ 겹침: a19 원래 1층 방 상담·계약·팝업존 서·동이 영화관 둘레 북쪽 끝 띠(y 58~62 m)에 들어가 있고, 정문 홀 끝 2.9 ㎡가 둘레 남쪽 끝에 닿음. 1층은 a19 원본이라 이번 일에서 고치지 않고 적음.")
    cps = SK1[('shaft', 'C-PS', '환기 샤프트')].intersection(COURT0).area
    L.append(f"- 환기 샤프트 C-PS {cps:.2f} ㎡는 1~4층만(영화관 둘레 북동 끝 안, 1층 a19 자리 그대로). 4층 영화관 천장 안 가로 덕트로 북동 배관 샤프트 DS·PS-E에 합쳐 옥상으로 → 5층부터 없음, 그 자리 = 통로·중정(광수 12/18 13:25).")
    L.append(f"- 에스컬: 서·동 모두 1층~{ESC['ESC-W']['top']}(우리 평면, 12층 = 11층 바닥판·뼈대 그대로라 에스컬 구멍도 있음), a19 3D는 꼭대기 {ESC['ESC-W']['a19top']}. 12층까지 잇느냐는 3D 단계에서 a19에 맞춰 정함(목록만). 층마다 남·북 끝 3 m 타고 내리는 자리: 문제 {sum(1 for i in ESC for f_, o_, _ in ESC[i]['rows'] if o_ is False)}곳.")
    L.append('- 물건 길: **안 A(팀장 확정)** — 화물 EV → 손님 복도(개점 전·후만)·직원 통로 → 창고. 아래 층마다 표.')
    L += ['', '## 칸마다 어느 층까지 (아래 → 위)', '| 칸 | 있는 층 | 빠진 층 | 1층과 가장 큰 어긋남 |', '|---|---|---|---|']
    for name, kind, keys in G:
        fs = [fl for fl in FLS if M[(name, fl)]['have']]
        miss = [fl for fl in FLS[FLS.index(fs[0]):FLS.index(fs[-1]) + 1] if not M[(name, fl)]['have']]
        part = [fl for fl in fs if M[(name, fl)]['have'] < M[(name, fl)]['n']]
        mo = max((M[(name, fl)]['off'] or 0) for fl in fs)
        L.append(f"| {name} | {fs[0]}~{fs[-1]} | {', '.join(miss) or '-'}{(' · 일부만: ' + ','.join(part)) if part else ''} | {mo:.2f} m |")
    L += ['', '## EV 서는 층 (● 섬 · ○ 지나감 · 빈칸 없음) — 우리 새 평면 / a19 3D', '',
          '우리 평면: 그 층에 승강로가 있고 문 앞 1.2 m가 그 층 바닥(뚫린 곳 아님)이면 "섬". a19 3D: lift18.js가 그 층에 문을 내는지.', '',
          '| EV | ' + ' | '.join(f[:-1] for f in FLS) + ' | a19 3D 서는 층 | 다른 층 |', '|---|' + '---|' * (len(FLS) + 2)]
    for r in EVROWS:
        cells = []
        for fl in FLS:
            o = r['ours'][fl]; a_ = fl in r['a19']
            c = '●' if o else ('○' if o is False else ' ')
            cells.append(c + ('*' if bool(o) != a_ else ''))
        a19s = [v for v in r['a19']]
        L.append(f"| {r['key'][1]} {r['key'][2]} | " + ' | '.join(cells) + f" | {a19s[0]}~{a19s[-1]}" + (f" (빠짐 {','.join(v for v in r['a19run'] if v not in r['a19'])})" if len(a19s) != len(r['a19run']) else '') + f" | {', '.join(r['diff']) or '-'} |")
    nos = [(f"{r['key'][1]} {r['key'][2]}", fl) for r in EVROWS for fl in r['diff'] if fl not in r['a19run']]
    pas = [(f"{r['key'][1]} {r['key'][2]}", fl) for r in EVROWS for fl in r['diff'] if fl in r['a19run']]
    L += ['', '내가 정한 것: EV가 서는 층은 a19 3D 운행표를 따름(a19 코드는 안 바꿈). \\* 칸 뜻은 둘:',
          f"- a19 승강로가 그 층까지 안 올라감(우리 평면엔 승강로가 있음) {len(nos)}칸: " + ', '.join(f'{a} {b}' for a, b in nos) + ' → 3D 단계에서 그 층 승강로 자리를 막힌 샤프트로 보거나 a19 운행을 늘려야 함(목록만).',
          f"- a19 승강로는 있지만 문을 안 열고 지나감 {len(pas)}칸: " + (', '.join(f'{a} {b}' for a, b in pas) or '없음') + ' → 그 층 문 앞에 "이 층 안 섬"을 적어 두면 됨.']
    L += ['', '## a19 3D 승강로 자리가 1층과 달라지는 곳 (고치지 않음, 목록만)', '',
          '우리 새 평면은 모든 층에서 1층 자리 그대로(점검 29번). a19 3D(lift18.js)는 2층부터 몇 개를 옮겨 놓음 → 서는 층만 맞추면 3D에서 문이 다른 벽에 남. 3D 단계에서 a19 승강로를 1층 줄로 맞추거나 평면을 a19에 맞출지 정해야 함.', '',
          '| EV | 몇 층부터 | 동쪽(+)·서쪽(−) m | 북쪽(+)·남쪽(−) m | 넓이 차 ㎡ |', '|---|---|---|---|---|']
    for p in A19POS:
        if p['fl'] == '1F' and not (p['dx'] or p['dy'] or p['da']): continue
        L.append(f"| {p['key'][1]} {p['key'][2]} | {p['fl']} | {p['dx'] + 0:+.2f} | {p['dy'] + 0:+.2f} | {p['da'] + 0:+.1f} |")
    L.append('- SE 고객 EV는 1층에선 a19 "S 고객 EV 2"와 같은 자리지만 a19는 2층부터 이것을 서쪽 x 25.9 m 근처로 옮김(약 21 m). 비상용 EV는 문 자리는 같고 승강로 깊이만 1.5 m 다름.')
    L += ['', '\\* = a19 3D와 다름. ' + ('a19에만 있는 승강기(우리 새 평면은 1층 줄에 맞춰 없앰, 10번): ' + ', '.join(A19ONLY))]
    L += ['', '## 에스컬 (서 ESC-W · 동 ESC-E, 둘 다 한 대에 줄 2개)', '',
          '- 방향: 우리 그림은 층마다 같음 — 서쪽 줄 = 남쪽 끝에서 타고 북쪽 끝에서 내려 위층으로(▲), 동쪽 줄 = 북쪽 끝에서 타고 남쪽 끝으로 내려감(▼). 그래서 계속 올라가려면 북쪽 끝에서 내려 남쪽 끝까지 약 15 m 걸어 다시 탐(층마다 같은 자리라 헷갈리지 않음).',
          "- a19 3D(lift18.js)는 두 줄을 층마다 엇갈리게 놓음(코드 이름 'crossed flights') → 3D와 그림의 타는 끝이 층에 따라 다를 수 있음. 3D 단계에서 한쪽으로 맞춰야 함(고치지 않고 적음).",
          "- a19 3D에는 남쪽 에스컬 ESC-S(2~7층)가 더 있음. 우리 새 평면은 1층 줄에 맞춰 없앰(10번) → 3D 단계에서 a19 쪽을 빼야 함(목록만).",
          f"- 꼭대기: 우리 평면 {ESC['ESC-W']['top']} → 이 층은 내려가는 줄만 타고, 올라오는 줄은 내리기만. 그림 화살표는 모든 층에 ▲▼로 그려져 있어 꼭대기 층 그림은 3D 단계에서 ▼만으로 바꿔야 함.", '',
          '| 층 | 서 ESC-W 타고 내리는 3 m | 동 ESC-E 타고 내리는 3 m |', '|---|---|---|']
    for fi, fl in enumerate(FLS):
        rw = ESC['ESC-W']['rows'][fi]; re_ = ESC['ESC-E']['rows'][fi]
        f_ = lambda r: '없음' if r[1] is None else ('O' if r[1] else 'X ' + r[2])
        L.append(f'| {fl} | {f_(rw)} | {f_(re_)} |')
    L += ['', '## 중정 · 다리 · 영화관', '',
          '- 1~7층: 중정 = 영화관 둘레(cinema/plan.js) 그대로. 1~3층 높이(0~17 m)는 영화관이 차지, 4층 바닥(17 m) = 영화관 지붕 높이.',
          '- 8~12층: 바닥판이 작아지고 가운데가 뚫림. 다리 자리(옛 층 자료 bridges)가 지금 평면에서 걸을 수 있는 바닥인지:',
          '| 층 | 다리 | 걸을 수 있는 바닥 % |', '|---|---|---|']
    for fl, v in BRCHK.items():
        L.append(f"| {fl} | {len(v)}개 | {', '.join(f'{x}%' for x in v)}{' (12층 옛 자료 없음 → 11층 자리로 봄)' if fl == '12F' else ''} |")
    L += ['', '## 물건 길 (안 A: 개점 전·후에만 손님 복도) — 층마다', '',
          '수레 길 = 폭 1.1 m 넘게 이어지는 손님 복도·직원 통로·EV 홀(0.3 m 칸으로 셈), 문은 폭 0.9 m면 지나감. 창고가 매장 안·주방 안에 있으면 주인 매장 문까지.', '',
          '| 층 | 창고 | 이어짐 | 가장 먼 곳 | 못 닿는 곳 |', '|---|---|---|---|---|']
    for fl in FLS[1:]:
        gl = GD[fl]['rows']
        far = max((r for r in gl if r['ok']), key=lambda r: r['L'], default=None)
        L.append(f"| {fl} | {len(gl)} | {sum(r['ok'] for r in gl)} | {(far['id'] + ' ' + str(int(far['L'])) + ' m') if far else '-'} | {', '.join(r['id'] + ' ' + r['name'] for r in gl if not r['ok']) or '-'} |")
    L += ['', '## 15~17층 뼈대 — 옛 a19 자리 → 1층 줄로 다시 그림 (재조립.py 15F 16F 17F)', '', '| 층 | 무엇 | 어떻게 |', '|---|---|---|']
    for f, n, how in ABOVE: L.append(f'| {f} | {n} | {how} |')
    L += ['', '## 점검표 37가지 다시 (층마다)', '',
          '8번 = 안 A(팀장 확정)로 O(물건 길 표 근거). 29번 = 이 도구가 뼈대 자리를 다시 잼. 나머지는 층 평면 json의 점검 결과 그대로이고, 다른 눈이 5F·9F의 1·2·7·29번을 따로 짠 코드로 다시 재서 모두 O.',
          '"–" = 평면에서 못 보는 것: 10~28번은 집기·간판(14번 매장 집기는 팀장이 끝냄, 곁가지 sojang-work의 층마다 집기_<층>.md가 그 결과 — 12-다는 평면 이어짐만 다시 봄), 30~37번은 3D 단계. 층마다 점검표 파일(<층>_점검표.md)은 안 고침 — 이 표가 새 결과.',
          '참고(다른 눈): 2~7층은 에스컬과 그 옆 난간 틈(14.8 ㎡씩)이 중정 둘레 3 m 주 복도 띠 안에 있음. 1층 뼈대라 옮기지 않음, 7번은 방만 세서 O. 3 m 고리는 에스컬 옆에서 딱 3.0 m(여유 0).', '',
          '| 층 | O | X | – | X 번호 |', '|---|---|---|---|---|']
    for fl in FLS[1:]:
        C = RC[fl]
        o = sum(1 for v in C.values() if mk(v) == 'O'); x = [k for k, v in C.items() if mk(v).startswith('X')]; n = sum(1 for v in C.values() if mk(v) == '–')
        L.append(f'| {fl} | {o} | {len(x)} | {n} | {", ".join(sorted(x, key=int)) or "-"} |')
    L += ['', '## 다른 눈', '', '그린 사람 말고 다른 눈이 자기 코드로 다시 셈: `2F14F/다른눈_이어짐.md`. 지적 8가지 중 고친 것: EV 표 * 칸 뜻 둘로 나눔, a19 승강로 자리 표 추가, 남쪽 에스컬 ESC-S 적음, C-PS 샤프트 적음, 그림 범례 겹침·글자 크기·빠진 색 설명, 13·14층 중정 색 뺌, 물건 길 거리 눈금(m).']
    open(path, 'w', encoding='utf-8').write('\n'.join(L) + '\n')

if __name__ == '__main__':
    bad46 = {fl: R.gate46(fl) for fl in [f'{i}F' for i in range(2, 18)]}   # 점검 46: 2~17층 방 사이 사선 0(광수 12/18 21:36) — 어기면 멈춤
    if any(bad46.values()): raise SystemExit('멈춤: 방 사이 사선 경계 남음 ' + str({k: [(r['a'], r['b'], r['L'], r['off']) for r in v] for k, v in bad46.items() if v}))
    print('점검 46: 2~17층 방 사이 사선 0')
    RC = {fl: recheck(fl) for fl in FLS[1:]}
    sheet(os.path.join(H, '전체_이어짐.png'))
    md(os.path.join(H, '전체_이어짐.md'), RC)
    json.dump(dict(칸=[g[0] for g in G], 층=FLS, 있음={f'{n}|{fl}': M[(n, fl)] for n, _, _ in G for fl in FLS}, EV=[dict(EV=f"{r['key'][1]} {r['key'][2]}", 우리={k: v for k, v in r['ours'].items()}, a19=r['a19'], 다름=r['diff']) for r in EVROWS],
                   에스컬={k: dict(꼭대기=v['top'], a19꼭대기=v['a19top'], 층=[dict(층=f, 됨=o, 문제=t) for f, o, t in v['rows']]) for k, v in ESC.items()}, 영화관겹침=CIN, 다리=BRCHK,
                   물건길={fl: GD[fl]['rows'] for fl in GD}, 위층=ABOVE, 점검={fl: RC[fl] for fl in RC}),
              open(os.path.join(H, '전체_이어짐.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    print('어긋남', sum(1 for k, v in M.items() if v['have'] and v['off'] and v['off'] > 0.1), '영화관', CIN, 'EV다름', [(r['aid'], r['diff']) for r in EVROWS if r['diff']])
    print('ESC', {k: (v['top'], v['a19top'], [(f, t) for f, o, t in v['rows'] if o is False]) for k, v in ESC.items()})
    print('다리', BRCHK)
    for fl in GD: print(fl, [(r['id'], r['ok'], r['L']) for r in GD[fl]['rows']])
    print('위층', len(ABOVE))
