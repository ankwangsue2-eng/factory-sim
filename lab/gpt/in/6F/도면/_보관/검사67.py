# 6·7층 v1 검사 — 안.json 좌표만 읽어 다시 잼(안.py의 '놓았다'는 말은 안 믿음). 쓰는 법: python3 검사67.py 6F|7F [안.json]
# 한계: 걷는 격자 0.1 m라 거리 ±0.1~0.3 m, 3D 화면·문짝 움직임·곡면 집기 표면은 안 봄
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE)
import importlib; C = importlib.import_module('공통67'); import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
F = sys.argv[1]; DIR = HERE + f'../../{F}/도면/'; FN = sys.argv[2] if len(sys.argv) > 2 else DIR + f'{F}_v1_안.json'
D = json.load(open(FN)); s = C.Plan(F); A = s.A; s.doors = D['문']; s.objs = D['objs']
for o in s.objs: o['_g'] = Polygon(o['poly']); o.setdefault('id', '')
O = s.objs; ISS, VAL = {}, {}
KEYS = '겹침 방밖 판밖 문앞 의자빼기 의자마주 진열앞 계산대 모서리 휠체어 휠체어크기 못가는곳 피난 소화기거리 소화기앞 소화전 스프링클러 감지기 유도등 코어맞음 직원EV EV홀 EV앞 에스컬앞 화장실 낮은세면대 장애인화장실 빈방 창고 매장이름 방모양 용도글자 복도폭 수유실 가구높이 재질표 사람 문포켓 셔터줄 비상조명 시각경보 간판 매단판 배식대뜸 휠체어줄 거울 섬사이 피팅수 에스컬옆문 안내글 경보유리 직원문 EV앉은뒤 의자뒤길 휠체어무릎 휑함 화장실폭'.split() + ('식당좌석 식당줄 배식반납 주방설비 후드 K급 주방문 주방안화분 데크'.split() if F == '7F' else '피팅룸 신발의자 유모차 라운지 도난기둥'.split())
for k in KEYS: ISS[k] = []
bad = lambda k, t: ISS[k].append(t)
nm = lambda o: f"{o['room']}/{o['label'][:14]}{o['id']}({o['x']:.2f},{o['y']:.2f})"
sol = [o for o in O if s.issolid(o)]
inter = lambda a, b: a.intersection(b).area if a.intersects(b) else 0
# 겹침 · 방 밖(벽 두께 0.055까지)
for i in range(len(sol)):
    for j in range(i + 1, len(sol)):
        a, b = sol[i], sol[j]; ov = inter(a['_g'], b['_g'])
        if ov > 5e-4 and not (a['gid'] == b['gid'] and {a['kind'], b['kind']} == {'table', 'chair'} and ov < .03): bad('겹침', nm(a) + ' × ' + nm(b))      # 의자 앞끝 5 cm 는 탁자 밑
for o in O:
    if o['kind'] in ('shopsign', 'hang', 'shutter', 'guide'): continue
    wc = o.get('src') == 'wc13'; lim = {True: .06}.get(wc, .003); u = s.usable(o['room']).buffer(lim if not o.get('wall') else .06)
    if o['_g'].difference(u).area > 2e-3: bad('방밖', f"{nm(o)} {o['_g'].difference(u).area:.3f}")
    if o['_g'].difference(s.plate.buffer(.02)).area > 1e-3: bad('판밖', nm(o))
# 기둥
for x, y in s.col:
    for o in sol:
        if Point(x, y).distance(o['_g']) < .33: bad('겹침', '기둥 × ' + nm(o))
# 문 앞: 트인 입구 1.2, 카드 문 0.9, 방화문 1.4, 승강기 2.2(비상 1.4), 양쪽
for d in s.doors:
    dep = {'open': 1.2, 'card': .9, 'fire': 1.4, 'wc': 1.4, 'ev': 2.2, 'shaft': .7}[d['typ']]; g = C.rect(d['x'], d['y'], d['a'], d['w'], 2 * dep)
    for o in sol:
        if o.get('src') != 'wc13' and inter(o['_g'], g) > 1e-3: bad('EV앞' if d['typ'] == 'ev' else '문앞', f"{d['own']} {d['typ']}({d['x']},{d['y']}) ← {nm(o)}")
# 의자 뒤 0.5(표시된 pull) — 벽·붙박이·다른 묶음 의자와 안 부딪힘, 의자가 탁자를 봄
ch = [o for o in O if o['kind'] == 'chair']; mnp = 9
for o in ch:
    p = o.get('pull', 0)
    if p:
        q = C.rect(*C.loc(o, 0, -p / 2 if o.get('unit') != 'kidt' else 0), o['a'], o['w'] - .02, o['d'] + p - .02)
        if q.difference(s.usable(o['room']).buffer(.01)).area > 2e-3: bad('의자빼기', nm(o) + ' 벽')
        for b in sol:
            if b is not o and not (b['gid'] == o['gid'] and o['gid'][0] == 'g' and b['kind'] in ('table', 'kidt')) and not (b['kind'] == 'table' and b['_g'].distance(o['_g']) < .3) and inter(b['_g'], q) > 2e-3: bad('의자빼기', nm(o) + ' ← ' + nm(b))
    t = [b for b in O if b['kind'] in ('table', 'work') and b['room'] == o['room']]
    if o['room'][3:] not in ('02', '04') and min((b['_g'].distance(o['_g']) for b in t), default=9) > .25: bad('의자마주', nm(o))
# 물건 앞
FR = {'shelf': .85, 'book': .8, 'rack': .75, 'cold': .75, 'sink': .75, 'oven': .75, 'prep': .7, 'gear': .7, 'dish': .7, 'hand': .55, 'change': .8, 'nurse': .75, 'fit': .95, 'showcase': .8, 'serve': .65, 'ret': .65, 'sofa': 1.0, 'bench': 1.0, 'locker': .8, 'pantry': .65, 'work': .75, 'desk': .9, 'recy': .6, 'stroller': .85, 'mirror': .5}
for o in O:
    if o['kind'] in FR and o.get('src') != 'wc13':
        dep = .68 if o.get('staff') else FR[o['kind']]; q = s.strip(o, dep)
        if q.difference(s.usable(o['room']).buffer(.02) if o['room'] not in ('서쪽 EV 홀', '동쪽 EV 홀', '복도') else s.plate).area > .02: bad('진열앞', nm(o) + ' 앞이 벽')
        w = [inter(b['_g'], q) for b in sol if b is not o and b['gid'] != o['gid']]
        if max(w, default=0) > .01: bad('진열앞', nm(o) + ' 앞 ← ' + nm([b for b in sol if b is not o and b['gid'] != o['gid']][int(np.argmax(w))]))
    if o['kind'] == 'counter':
        for q, t in ((s.strip(o, 1.05), '손님 1.05'), (s.strip(o, .75, -1), '직원 0.75')):
            if q.difference(s.usable(o['room']).buffer(.01)).area > .01 or any(inter(b['_g'], q) > 2e-3 for b in sol if b is not o): bad('계산대', nm(o) + ' ' + t)
# ㄱ자 모서리 0.3(광수 12/20) — 직각으로 꺾여 둘 다 벽에 붙은 설비·선반
wf = [o for o in O if o['kind'] in ('rack', 'cold', 'sink', 'oven', 'prep', 'gear', 'dish', 'work', 'hand') and o.get('src') != 'wc13']
for i in range(len(wf)):
    for j in range(i + 1, len(wf)):
        a, b = wf[i], wf[j]
        if a['room'] == b['room'] and abs(math.cos(a['a'] - b['a'])) < .5 and a['_g'].distance(b['_g']) < .295: bad('모서리', f"{nm(a)} ↔ {nm(b)} {a['_g'].distance(b['_g']):.2f}")
# ---------------- 걷는 길 ----------------
s.grid(); g3, g45 = s.graph(.3), s.graph(.45); st = s.stairs(); G = s.G; per = {k: s.dist(g3, [p]) for k, p in st.items()}
arr = np.sort(np.stack(list(per.values())), axis=0); R1, R2 = {}, {}; tot = 0
HOLE = {n: s.inside(C.back(p)) for n, p in D['배관칸'].items()}
for n in s.rooms:
    if s.zk[n] in ('esc', 'ev', 'stair', 'shaft'): continue
    m = s.cellmask(n) & g3['ok']
    if n in HOLE: m &= ~HOLE[n]
    if '화장실' in n: m &= np.isfinite(arr[0])
    if not m.any(): bad('못가는곳', n + ' 바닥 없음'); continue
    v = arr[0][m]; f = np.isinf(v).mean()
    if f > .04 and np.isinf(v).sum() * G['S'] ** 2 > 1.5: bad('못가는곳', f'{n} 못 가는 바닥 {f:.0%}')
    R1[n] = round(float(v[np.isfinite(v)].max()), 1); w = arr[1][m]; R2[n] = round(float(w[np.isfinite(w)].max()), 1)
for n, v in R1.items():
    if v > 50: bad('피난', f'{n} {v}')
k1, k2 = max(R1, key=R1.get), max(R2, key=R2.get)
VAL['가까운 계단까지 가장 먼(m, 50 이하)'] = [R1[k1], k1]; VAL['두 번째 계단까지 가장 먼(m)'] = [R2[k2], k2]
# 휠체어: 고객 EV 앞에서 폭 0.9로 닿는지
ev = [C.rect(d['x'], d['y'], d['a'], .1, .1).centroid for d in s.doors if d['typ'] == 'ev' and d['y'] > 66 and 26 < d['x'] < 54]; d9 = s.dist(g45, [(27.4 if p.x < 40 else 52.6, p.y) for p in ev])
near9 = C.nd.distance_transform_edt(~np.isfinite(d9)) * G['S']
def reach(x, y): return near9[int((y - G['Y0']) / G['S']), int((x - G['X0']) / G['S'])]
for o in O:
    if o['kind'] == 'wheel':
        if min(o['w'], o['d']) < .899 or max(o['w'], o['d']) < 1.299: bad('휠체어크기', nm(o))
        e = min(reach(*C.loc(o, 0, v)) for v in (.2, .65, .9))
        if e > .35: bad('휠체어', f'{nm(o)} {e:.2f}')
        for b in sol:
            if b['kind'] != 'table' and inter(b['_g'], o['_g']) > 2e-3: bad('휠체어', nm(o) + ' ← ' + nm(b))
    if o['kind'] in ('turn', 'nurse', 'change', 'counter', 'desk') or o['kind'] == 'fit' and '휠' in o['label']:
        e = reach(o['x'], o['y']) if o['kind'] == 'turn' else reach(*C.loc(o, 0, o['d'] / 2 + .5))
        if e > .3: bad('휠체어', f'{nm(o)} 폭 0.9 길 {e:.2f} m 앞에서 끊김')
    if o['kind'] == 'turn':
        c = Point(o['x'], o['y']).buffer(.74)
        for b in sol:
            if inter(b['_g'], c) > .004: bad('휠체어', nm(o) + ' 회전 ← ' + nm(b))
for n in s.rooms:
    if s.zk[n] in ('shop', 'fnb', 'service', 'outdoor'):
        m = s.cellmask(n) & np.isfinite(d9); a = m.sum() * G['S'] ** 2 / s.rooms[n].area; VAL.setdefault('폭 0.9로 다니는 바닥 비율', {})[n] = round(float(a), 2)
        if a < .12: bad('휠체어', f'{n} 폭 0.9 바닥 {a:.0%}')
# 소화기·소화전
ex = [o for o in O if o['kind'] in ('ext', 'fire')]
for t, L, k, src in (('소화기거리', 20, 'ext', ex), ('소화전', 25, 'fire', [o for o in ex if o['kind'] == 'fire'])):
    dd = s.dist(g3, [C.loc(o, 0, .5) for o in src]); mx = (0, '')
    for n in R1:
        if s.zk[n] == 'vest' or (k == 'fire' and s.zk[n] == 'outdoor'): continue
        m = s.cellmask(n) & g3['ok'] & np.isfinite(arr[0]); v = float(dd[m].max()); mx = max(mx, (round(v, 1), n))
        if v > L: bad(t, f'{n} {v:.1f}')
    VAL[f'{t} 가장 먼(m, {L} 이하)'] = mx
for o in ex:
    q = s.strip(o, 1.0)
    for b in sol:
        if b is not o and inter(b['_g'], q) > 2e-3: bad('소화기앞', nm(o) + ' ← ' + nm(b))
    if o['kind'] == 'fire' or o.get('wall'):
        if s.gl.distance(Point(*C.loc(o, 0, -o['d'] / 2))) < .1: bad('소화기앞', nm(o) + ' 유리벽')
    for d in s.doors:
        if C.dseg(d).distance(o['_g']) < C.leafgap(d) - .01: bad('소화기앞', f"{nm(o)} 문({d['typ']})과 {C.dseg(d).distance(o['_g']):.2f} < 문짝 폭+0.3")
    for b in sol:
        if b is not o and b['kind'] not in ('ext', 'fire') and b['room'] == o['room'] and b['_g'].distance(o['_g']) < .29: bad('소화기앞', nm(o) + ' 옆 0.3 안 ' + nm(b))
for n in s.rooms:
    if s.zk[n] in ('shop', 'fnb', 'kitchen', 'outdoor') and not any(o['room'] == n for o in ex): bad('소화기거리', n + ' 안에 없음')
# 물 뿌리개·감지기
for n, g in s.rooms.items():
    if s.zk[n] in ('esc', 'ev', 'stair', 'shaft', 'outdoor'): continue
    if n in D['배관칸']: g = g.difference(C.back(D['배관칸'][n]).buffer(.02))
    g = unary_union([q for q in getattr(g, 'geoms', [g]) if q.area > .3])
    for key, r, kk in (('S', 2.3, '스프링클러'), ('D', 6.0, '감지기')):
        Pp = [q['p'] for q in D['소방'][key] if q['room'] == n]
        x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .25), np.arange(y0 + .05, y1, .25)); m = C.contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); xx, yy = xx.ravel()[m], yy.ravel()[m]
        w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in Pp], axis=0).max()) if Pp else 99
        if w > r + .02: bad(kk, f'{n} {w:.2f}')
    if s.zk[n] == 'kitchen' and not any('열' in q['종류'] for q in D['소방']['D'] if q['room'] == n): bad('감지기', n + ' 열감지기')
for d in s.doors:
    if d['typ'] in ('fire', 'open') or d.get('back'):
        if not any(o['kind'] == 'exitsign' and math.hypot(o['x'] - d['x'], o['y'] - d['y']) < .2 for o in O): bad('유도등', f"{d['own']} {d['x']},{d['y']}")
# 코어: 위아래 층과
def cores(f):
    q = {}
    for k, i, n, p in json.load(open(C.REPO + f'lab/gpt/a26/src/layout20/floor-{f}.json'))['cores']: q[(k, i, n)] = C.poly(p)
    return q
me = cores(F); cnt = {}
for f in ({'6F': ('5F', '7F'), '7F': ('6F', '8F')}[F]):
    o_ = cores(f); same = 0
    for k, g in me.items():
        if k not in o_:
            if not (f == '8F' and k[1] in ('S', 'SE', 'SW')): bad('코어맞음', f'{f}에 없음 {k}')
        elif o_[k].symmetric_difference(g).area > .05: bad('코어맞음', f'{f}와 다름 {k} {o_[k].symmetric_difference(g).area:.2f}')
        else: same += 1
    cnt[f] = f'{same}/{len(me)}'
for n, c in s.core.items():
    if C.back(D['코어'][n]['poly']).symmetric_difference(c['g']).area > .05: bad('코어맞음', '안 ↔ a26 ' + n)
VAL['코어 같은 자리(그 층/이 층)'] = cnt
for i in ('W3', 'E3'):
    if not any(d['typ'] == 'ev' and d['w'] == 1.1 and s.core[f'직원 EV {i}']['g'].distance(Point(d['x'], d['y'])) < .05 for d in s.doors): bad('직원EV', i)
    q = s.core[f'직원 EV {i}']['g']
    for o in O:
        if inter(o['_g'], q) > 1e-3: bad('직원EV', nm(o))
# EV 홀·에스컬·복도 폭
for h in ('서쪽 EV 홀', '동쪽 EV 홀'):
    k = [o['kind'] for o in O if o['room'] == h]
    if k.count('bench') < 3 or 'recy' not in k or 'plant' not in k or 'sign' not in k: bad('EV홀', h + str(k))
for x0, x1 in ((15, 19), (61, 65)):
    for y0, y1 in ((28, 31), (46, 49)):
        for o in sol:
            if inter(o['_g'], box(x0, y0, x1, y1)) > 1e-3: bad('에스컬앞', nm(o))
for o in O:
    if o['room'] == '복도' and o['kind'] in ('bench', 'plant') and '데크' not in o['label'] and not (o['kind'] == 'plant' and o['y'] > 66):
        q = s.strip(o, 2.95)
        if q.difference(s.plate).area > .05 or any(inter(q, r) > .05 for n, r in s.rooms.items() if s.zk[n] not in ('corridor', 'hall')): bad('복도폭', nm(o) + ' 앞 3 m 안 됨')
VAL['북쪽 길 기둥 옆 폭(m)'] = {'a26 받침 0.635': 1.67, 'v1 몸통 0.33': round(64.3 - .33 - 62, 2), '원칙': 3.0}
# 화장실
for n, c in s.core.items():
    if c['kind'] != 'wc': continue
    fx = [o.get('fix') for o in O if o['room'] == n]
    if '장애인' in n:
        for k in ('변기', '안전손잡이', '세면대', '기저귀대', '비상 호출', '휠체어 회전'):
            if k not in fx: bad('장애인화장실', n + k)
        continue
    t = (fx.count('대변기'), fx.count('소변기'), fx.count('세면대') + fx.count('낮은 세면대')); VAL.setdefault('화장실(대·소·세면)', {})[n] = t
    if t[0] < (4 if '남' in n else 6) or ('남' in n and t[1] < 5) or t[2] < (3 if '남' in n else 2): bad('화장실', f'{n} {t}')
    if ('남' in n or F == '6F') and '낮은 세면대' not in fx: bad('낮은세면대', n)
    if n not in D['배관칸']: bad('화장실', n + ' 북쪽 빈틈')
# 방·이름·글자
for n, r in {**D['칸'], **D['코어']}.items():
    if not r['쓰임']: bad('용도글자', n)
    if n in D['칸'] and C.back(r['poly']).symmetric_difference(s.rooms[n]).area > .1: bad('방모양', n)
    if n in D['칸'] and n != '복도' and not any(o['room'] == n and o['kind'] not in ('ext', 'fire', 'exitsign') for o in O): bad('빈방', n)
    if n in D['칸'] and r['kind'] in ('shop', 'fnb', 'service', 'kitchen') and n not in ('복도',):
        cov = unary_union([o['_g'] for o in sol if o['room'] == n]).area / r['면적']; VAL.setdefault('가구가 덮은 바닥 %', {})[n] = round(100 * cov)
        if cov < .10: bad('빈방', f'{n} 덮은 바닥 {cov:.0%}')
nm26 = {q['id']: q['name'] for q in A['retail20']}
if D['매장이름'] != nm26: bad('매장이름', 'a26과 다름')
if D['사람']: bad('사람', '사람 있음')
T = DIR + f'{F}_v1_재질표.md'; tx = open(T).read() if os.path.exists(T) else ''
for n, r in D['칸'].items():
    if f"| {n} |" not in tx: bad('재질표', n)
HT = json.load(open(C.REPO + 'lab/gpt/a26/src/layout20/floor-7F.json')).get('roof20') if F == '7F' else None
if HT:
    from scipy.interpolate import LinearNDInterpolator
    Pn = np.array(HT['positions']).reshape(-1, 3); I = np.array(HT['index']).reshape(-1, 3); T3 = Pn[I]
    def head(x, y):
        a, b, c = T3[:, 0], T3[:, 1], T3[:, 2]; d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]); d = np.where(abs(d) < 1e-7, 1e9, d)
        u = ((x - a[:, 0]) * (c[:, 1] - a[:, 1]) - (y - a[:, 1]) * (c[:, 0] - a[:, 0])) / d; v = ((b[:, 0] - a[:, 0]) * (y - a[:, 1]) - (b[:, 1] - a[:, 1]) * (x - a[:, 0])) / d
        k = np.where((u >= -1e-6) & (v >= -1e-6) & (u + v <= 1.000001) & (abs(d) < 1e8))[0]
        return float(min(a[i, 2] * (1 - u[i] - v[i]) + b[i, 2] * u[i] + c[i, 2] * v[i] for i in k)) if len(k) else None
    lo = 9
    for o in sol:
        if s.zk.get(o['room']) in ('fnb', 'kitchen', 'service', 'store'):
            hs = [h for h in (head(*C.loc(o, a * o['w'] * .49, b * o['d'] * .49)) for a in (-1, 1) for b in (-1, 1)) if h]; m = min(hs, default=9); lo = min(lo, m)
            if m < max(2.0 if o['kind'] in ('banq', 'chair') else 0, o['h'] + .15): bad('가구높이', f'{nm(o)} 천장 {m:.2f}')
    VAL['7층 바깥 처마 밑 가장 낮은 천장(가구 위, m)'] = round(lo, 2)
else:
    for o in sol:
        if o['h'] > 2.6: bad('가구높이', nm(o))
cn = [o for o in O if o['kind'] == 'nurse']
if len(cn) < 2 or not any('넓은' in o['label'] for o in cn) or not any(o['kind'] == 'change' for o in O) or not any(o['kind'] == 'sink' and o['room'] == f'{F}-36' for o in O): bad('수유실', '비품')
rk = [o['label'] for o in O if o['kind'] == 'rack']
if F == '6F':
    for t in ('아동복 1', '아동복 2', '아동복 4', '아동복 5', '완구', '창고칸', '가족 휴게'):
        if not any(t in l for l in rk): bad('창고', t)
    for r in ('6F-03', '6F-06', '6F-09', '6F-29', '6F-32'):
        if not any(o['room'] == r and o['kind'] == 'fit' for o in O): bad('피팅룸', r)
        gs = [o for o in O if o['room'] == r and o['kind'] == 'gate']; w = math.hypot(gs[0]['x'] - gs[1]['x'], gs[0]['y'] - gs[1]['y']) - .12 if len(gs) == 2 else 0
        if w < 1.6: bad('도난기둥', f'{r} {w:.2f}')
    if sum('신어 보는' in o['label'] for o in O) < 2: bad('신발의자', '')
    if sum(o['kind'] in ('stroller', 'stroller2') for o in O) < 10 or not all(any(o['room'] == r and 'stroller' in o['kind'] for o in O) for r in ('6F-01', '6F-18', '6F-34')): bad('유모차', '')
    if D['자리'].get('6F-34', 0) < 40 or D['휠체어'].get('6F-34', 0) < 2: bad('라운지', str(D['자리'].get('6F-34')))
else:
    for t in ('카페 재고', '식당가 공용', '디저트 재고', '식자재'):
        if not any(t in l for l in rk): bad('창고', t)
    VAL['식당 좌석'] = dict(a26=sum(D['좌석전'].values()), v1=sum(D['좌석후'].values()), 휠체어=sum(D['식당휠체어'].values()), 가게별={r: [D['좌석전'][r], D['좌석후'][r], D['식당휠체어'][r]] for r in D['좌석전']})
    for r, k in D['주방짝'].items():
        kk = [o for o in O if o['room'] == k]; rr = [o for o in O if o['room'] == r]; c = [o['kind'] for o in kk]
        sc = sum(o.get('seat', 0) for o in rr)
        if sc != D['좌석후'][r] or not any(o['kind'] == 'wheel' for o in rr): bad('식당좌석', f'{r} {sc}')
        if not any(o['kind'] == 'queue' for o in rr): bad('식당줄', r)
        for q in (o for o in rr if o['kind'] == 'queue'):
            for b in sol:
                if inter(b['_g'], q['_g']) > 2e-3: bad('식당줄', nm(q) + ' ← ' + nm(b))
        if not (any(o['kind'] == 'serve' for o in rr) and any(o['kind'] == 'ret' for o in rr) or any('한쪽 끝 배식' in o['label'] for o in rr)): bad('배식반납', r)
        for t in ('sink', 'cold', 'prep', 'dish', 'hand'):
            if t not in c: bad('주방설비', f'{k} {t}')
        for o in kk:
            if o['kind'] == 'oven' and not any(h['kind'] == 'hood' and h['_g'].buffer(.01).contains(o['_g']) for h in kk): bad('후드', nm(o))
        if not any(o.get('tag') == 'K' for o in kk): bad('K급', k)
        if sum(d['own'] == k for d in s.doors) < 2: bad('주방문', k)
        if any(o['kind'] in ('plant', 'bench', 'planter') for o in kk): bad('주방안화분', k)
    if D['자리'].get('7F-18', 0) < 12 or not D['휠체어'].get('7F-18'): bad('데크', '')
# ---- 10층 도안팀 D1~D10에서 배운 검사 ----
walls_ = s.hard.union(unary_union([r.boundary for r in s.rooms.values()]))
for d in s.doors:
    if d['typ'] == 'wc' and d['w'] < 1.1 or d['own'] == f'{F}-36':
        p = d.get('pocket')
        if not p: bad('문포켓', f"{d['own']} {d['x']}"); continue
        L_ = LineString([p[:2], p[2:]]); need = d['w'] / (3 if '3연동' in d['slide'] else 1)
        if L_.length < need - .01 or L_.intersection(walls_.buffer(.1)).length < L_.length - .02 or any(C.dseg(e).distance(L_) < .02 for e in s.doors if e is not d): bad('문포켓', f"{d['own']} {d['x']} 포켓 {L_.length:.2f}")
        if d['typ'] == 'wc':
            z = next(c['g'] for n, c in s.core.items() if '장애인' in n and c['g'].distance(Point(d['x'], d['y'])) < .05); b_ = z.bounds
            if min(p[2] - b_[0], b_[2] - p[2]) < .02: bad('문포켓', f"장애인 화장실 {d['x']} 벽 끝 넘음")
sh = [o for o in O if o['kind'] == 'shutter']
if len(sh) != 8: bad('셔터줄', f'{len(sh)}개')
for o in sh:
    z = o['_g'].buffer(.3)
    for b in sol:
        if inter(b['_g'], z) > 1e-3: bad('셔터줄', nm(b))
    for x, y in s.col:
        if Point(x, y).buffer(.33).intersects(z): bad('셔터줄', '기둥')
for n in s.rooms:
    if s.zk[n] in ('esc', 'ev', 'shaft', 'outdoor'): continue
    if not any(q['room'] == n for q in D['소방']['비상조명']): bad('비상조명', n)
    if s.zk[n] not in ('stair', 'vest') and not any(q['room'] == n for q in D['소방']['시각경보기']): bad('시각경보', n)
for q in A['retail20']:
    if q['door'][0] > 0 and not any(o['kind'] == 'shopsign' and q['name'] in o['label'] for o in O): bad('간판', q['name'])
if sum(o['kind'] == 'hang' for o in O) < 4: bad('매단판', '')
for d in s.doors:      # EV 문 앞 — 앉은 사람 무릎 0.45 빼고 2.2
    if d['typ'] == 'ev' and d['w'] in (1.25, 1.1) and d['y'] < 80:
        g = C.rect(d['x'], d['y'], d['a'], d['w'], 4.4)
        for o in O:
            if o['kind'] in ('bench', 'sofa') and inter(unary_union([o['_g'], s.strip(o, .45)]), g) > 2e-3: bad('EV앉은뒤', nm(o))
mnb = {}
for o in ch:      # 의자 뒤: 다음 물건까지 1.1(뒤로 뺀 뒤 0.6) — 1.2 원칙과의 차이는 값으로 적음
    if o.get('pull') and o.get('unit') != 'kidt' and s.zk[o['room']] in ('fnb', 'service'):
        free = 1.2
        for dep in (1.2, 1.1, 1.0, .9, .8, .7, .5, .3):
            q = s.strip(o, dep, -1)
            if not any(inter(b['_g'], q) > 2e-3 for b in sol if b['gid'] != o['gid']) and q.difference(s.usable(o['room']).buffer(.02)).area < .01: free = dep; break
            free = .3
        mnb.setdefault(o['room'], []).append(free)
        if free < 1.19: bad('의자뒤길', f'{nm(o)} {free}')
VAL['의자 뒤 빈 깊이 가장 좁은 곳(m, 원칙 1.2)'] = {k: min(v) for k, v in mnb.items()}
for o in O:
    if o['kind'] == 'wheel':
        t_ = [b for b in O if b['gid'] == o['gid'] and b['kind'] == 'table'][0]; kn = inter(o['_g'], t_['_g']) / .9
        if not .28 < kn < .5 or t_['d'] - kn < .34: bad('휠체어무릎', f'{nm(o)} 무릎 {kn:.2f} 맞은편 {t_["d"] - kn:.2f}')
for n, v in VAL['가구가 덮은 바닥 %'].items():      # 덮은 바닥 18 % 밑이거나, 20 % 밑인데 지름 3.6 m 넘는 빈 동그라미가 있으면 휑함(통로 1.2 m가 먼저 — RULES 5장)
    if s.zk[n] == 'shop':
        e = round(2 * float(C.nd.distance_transform_edt(np.pad(s.free & s.cellmask(n), 1)).max()) * G['S'], 1); VAL.setdefault('매장 안 가장 큰 빈 동그라미 지름(m)', {})[n] = e
        if v < 18 or v < 20 and e > 3.6: bad('휑함', f'{n} {v}% 빈 지름 {e}')
# 화장실: 가림벽 옆 1.2, 세면대 깊이 0.5
for n, c in s.core.items():
    if c['kind'] == 'wc' and '장애인' not in n:
        sc = next(o for o in O if o['room'] == n and o['kind'] == 'screen'); xs = [p[0] for p in sc['poly']]; b_ = c['g'].bounds; y_ = sc['y']; w = max(min(xs) - b_[0], b_[2] - max(xs)) - .055
        VAL.setdefault('화장실 가림벽 옆 폭(m)', {})[n] = round(w, 2)
        if w < 1.15: bad('화장실폭', f'{n} {w:.2f}')
        if any(o['d'] < .49 for o in O if o['room'] == n and o['kind'] == 'basin'): bad('화장실폭', n + ' 세면대 깊이')
for o in O:
    if o['kind'] in ('serve', 'ret') and s.hard.distance(o['_g']) > .16: bad('배식대뜸', f"{nm(o)} 벽까지 {s.hard.distance(o['_g']):.2f}")
    if o['kind'] == 'wheel' and any(inter(o['_g'], q['_g']) > 1e-3 for q in O if q['kind'] == 'queue'): bad('휠체어줄', nm(o))
    if '신어 보는' in o['label'] and min((m['_g'].distance(o['_g']) for m in O if m['kind'] == 'mirror'), default=9) > 1.5: bad('거울', nm(o))
wk = [o for o in O if o['kind'] == 'wicket']
if len(wk) != 4: bad('에스컬옆문', f'{len(wk)}개')
for o in wk:
    q = s.strip(o, 1.0)
    if any(inter(b['_g'], q) > 1e-3 for b in sol) or any(Point(x, y).buffer(.33).intersects(q) for x, y in s.col): bad('에스컬옆문', nm(o) + ' 앞 막힘')
hg = [o for o in O if o['kind'] == 'hang']; nmset = {n for o in hg for n in o['down'] + o['up']}
for q in A['retail20']:
    if q['door'][0] > 0 and not q['id'].endswith('BK') and q['name'] not in nmset: bad('안내글', q['name'])
gdoor = {q['name']: q['door'][1] for q in A['retail20']}
for o in hg:
    if any(gdoor[n] > 38.5 for n in o['down'] if sum(q['name'] == n for q in A['retail20']) == 1) or any(gdoor[n] < 38.5 for n in o['up']): bad('안내글', nm(o) + ' 화살표')
for q in D['소방']['시각경보기']:
    if s.gl.distance(Point(q['p'])) < .15: bad('경보유리', f"{q['room']} {q['p']}")
for c_ in (o for o in O if o['kind'] == 'counter'):
    ob = unary_union([s.rooms[c_['room']].boundary.buffer(.05)] + [b['_g'] for b in sol if b is not c_ and b['room'] == c_['room'] and b['kind'] not in ('chair', 'table')])
    for sd in (1, -1):
        L_ = LineString([C.loc(c_, sd * (c_['w'] / 2 + .01), -c_['d'] / 2 + .1), C.loc(c_, sd * (c_['w'] / 2 + 1.6), -c_['d'] / 2 + .1)]); h_ = L_.intersection(ob)
        if not h_.is_empty and h_.distance(Point(L_.coords[0])) > .52 and not any(o['kind'] == 'sgate' and o['_g'].distance(L_) < .1 for o in O): bad('직원문', nm(c_))
nis = [o for o in O if o['kind'] == 'isle' and o.get('new') == 17]
for o in nis:      # 새로 넣은 섬과 다른 가구 사이 1.2 (맞붙인 것 빼고)
    for b in sol:
        q = b['_g'].distance(o['_g'])
        if b is not o and b['room'] == o['room'] and .03 < q < 1.17: bad('섬사이', f'{nm(o)} ↔ {nm(b)} {q:.2f}')
if F == '6F':
    for r in ('6F-03', '6F-06', '6F-09', '6F-29', '6F-32'):
        a = sum(f[1].endswith('탈의실') for q in A['retail20'] if q['id'].split('·')[0] == r for f in q['fixtures']); b = sum(o['room'] == r and o['kind'] == 'fit' for o in O)
        if b < a: bad('피팅수', f'{r} a26 {a} → {b}')
if F == '6F' and not any(o['kind'] == 'locker' for o in O): bad('라운지', '짐 보관함')
if F == '7F':      # 줄이 꽉 섰을 때도 모든 자리에서 문까지 폭 0.9
    s.grid(extra=[o['_g'] for o in O if o['kind'] == 'queue']); gq = s.graph(.45); dq = s.dist(gq, [(27.4, 67.4), (52.6, 67.4)]); nq = C.nd.distance_transform_edt(~np.isfinite(dq)) * G['S']
    for o in O:
        if s.zk[o['room']] == 'fnb' and o['kind'] in ('wheel', 'chair', 'serve', 'ret'):
            p = C.loc(o, 0, .2) if o['kind'] == 'wheel' else C.loc(o, 0, -.75) if o['kind'] == 'chair' else C.loc(o, 0, .7); e = nq[int((p[1] - G['Y0']) / G['S']), int((p[0] - G['X0']) / G['S'])]
            if e > .45: bad('식당줄', f'{nm(o)} 줄이 서면 길 {e:.2f} m 끊김')
c = {k: len(v) for k, v in ISS.items()}; N = sum(c.values())
VAL['계단까지 방마다(m)'] = R1; VAL['두 번째 계단 방마다(m)'] = R2; VAL['개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'S': len(D['소방']['S']), 'D': len(D['소방']['D'])}; VAL['앉는 자리(층 전체)'] = sum(D['자리'].values())
R = dict(한줄=f'검사 {F} v1: {len(c)}가지 → 문제 {N}건', 문제=c, 자세히={k: v for k, v in ISS.items() if v}, 값=VAL)
if FN.endswith('_v1_안.json'): json.dump(R, open(DIR + f'{F}_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
print(R['한줄'], {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in VAL.items() if '방마다' not in k}, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:int(os.environ.get('NN', 8))]: print(k, '|', t)
