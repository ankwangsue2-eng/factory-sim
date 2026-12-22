# 6·7층 v2.1 검사 — 안.json 좌표만 읽어 다시 잼(안.py의 '놓았다'는 말은 안 믿음). 쓰는 법: python3 검사67_v21.py 6F|7F [안.json]
# 한계: 걷는 격자 0.1 m라 거리 ±0.1~0.3 m, 3D 화면·문짝 움직임·곡면 집기 표면은 안 봄
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE)
import importlib; C = importlib.import_module('공통67_v21'); import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
F = sys.argv[1]; DIR = HERE + f'../../{F}/도면/'; FN = sys.argv[2] if len(sys.argv) > 2 else DIR + f'{F}_v2.1_안.json'
D = json.load(open(FN)); s = C.Plan(F); A = s.A; s.doors = D['문']; s.objs = D['objs']
for o in s.objs: o['_g'] = Polygon(o['poly']); o.setdefault('id', '')
O = s.objs; ISS, VAL = {}, {}; s_FS = {'6F': ('다온뜰 패밀리 라운지', '수유실'), '7F': ('아치 데크', '수유실')}[F]
KEYS = '겹침 방밖 판밖 문앞 의자빼기 의자마주 진열앞 계산대 모서리 휠체어 휠체어크기 못가는곳 피난 소화기거리 소화기앞 소화전 스프링클러 감지기 유도등 코어맞음 직원EV EV홀 EV앞 에스컬앞 화장실 낮은세면대 장애인화장실 빈방 창고 매장이름 방모양 용도글자 복도폭 수유실 가구높이 재질표 사람 문포켓 셔터줄 비상조명 시각경보 간판 매단판 배식대뜸 휠체어줄 거울 섬사이 피팅수 에스컬옆문 안내글 경보유리 직원문 EV앉은뒤 의자뒤길 바깥벽속 벽어긋남 화장실표지 서지않는EV 중정둘레 긴의자곡선 거울방향 수유가림 줄나란히 줄거리 경보기겹침 소화전문 보호자눈길 직원휴게 상품겹침 상품빠짐 모서리둥글 재질오기 시설간판 EV앞랙 직원문닿음 경보기가림 간판겹침 안내판되풀이 소화전물건 상품갈래 상품모양 상품두자리 의자방향 휠체어무릎 휑함 화장실폭'.split() + ('식당좌석 식당줄 배식반납 주방설비 후드 K급 주방문 주방안화분 데크 붙박이사이 불냉장 씻기냉장 주방교차 뒷문쓰임 데크고정 데크소화기 좌석줄음 손님물건갇힘 줄쪽의자 등판높이 음식모형 주문대뒤길'.split() if F == '7F' else '피팅룸 신발의자 유모차 라운지 도난기둥 피팅앞옆 보호자벤치 신발벽'.split())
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
FR = {'shelf': .85, 'book': .8, 'rack': .75, 'cold': .75, 'sink': .75, 'oven': .75, 'prep': .7, 'gear': .7, 'dish': .7, 'hand': .55, 'change': .8, 'nurse': .75, 'fit': .95, 'showcase': .8, 'serve': .65, 'ret': .65, 'sofa': 1.0, 'bench': 1.0, 'locker': .8, 'pantry': .65, 'work': .75, 'desk': .9, 'recy': .6, 'station': .7, 'stroller': .85, 'mirror': .5}
for o in O:
    if o['kind'] in FR and o.get('src') != 'wc13' and not o.get('ring'):
        dep = .87 if o.get('staff') else FR[o['kind']]; q = s.strip(o, dep)
        if q.difference(s.usable(o['room']).buffer(.02) if o['room'] not in ('서쪽 EV 홀', '동쪽 EV 홀', '복도') else s.plate).area > .02: bad('진열앞', nm(o) + ' 앞이 벽')
        w = [inter(b['_g'], q) for b in sol if b is not o and b['gid'] != o['gid']]
        if max(w, default=0) > .01: bad('진열앞', nm(o) + ' 앞 ← ' + nm([b for b in sol if b is not o and b['gid'] != o['gid']][int(np.argmax(w))]))
    if o['kind'] == 'counter':
        for q, t in ((s.strip(o, 1.05), '손님 1.05'), (s.strip(o, .89, -1), '직원 0.89')):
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
    if k.count('bench') < (3 if F == '6F' else 2) or 'recy' not in k or 'plant' not in k or 'sign' not in k: bad('EV홀', h + str(k))
for x0, x1 in ((15, 19), (61, 65)):
    for y0, y1 in ((28, 31), (46, 49)):
        for o in sol:
            if inter(o['_g'], box(x0, y0, x1, y1)) > 1e-3: bad('에스컬앞', nm(o))
for o in O:
    if o['room'] == '복도' and o['kind'] in ('bench', 'plant') and not o.get('ring') and '데크' not in o['label'] and not (o['kind'] == 'plant' and o['y'] > 66):
        q = s.strip(o, 2.95)
        if q.difference(s.plate).area > .05 or any(inter(q, r) > .05 for n, r in s.rooms.items() if s.zk[n] not in ('corridor', 'hall')): bad('복도폭', nm(o) + ' 앞 3 m 안 됨')
VAL['북쪽 길 기둥 옆 폭(m)'] = {'a26 받침 0.635': 1.67, 'v2 몸통 0.33': round(64.3 - .33 - 62, 2), '원칙': 3.0}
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
    if '낮은 세면대' not in fx: bad('낮은세면대', n)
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
T = DIR + f'{F}_v2.1_재질표.md'; tx = open(T).read() if os.path.exists(T) else ''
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
    VAL['식당 좌석'] = dict(a26=sum(D['좌석전'].values()), v2=sum(D['좌석후'].values()), 휠체어=sum(D['식당휠체어'].values()), 가게별={r: [D['좌석전'][r], D['좌석후'][r], D['식당휠체어'][r]] for r in D['좌석전']})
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
        hot_ = any(C.ktype(o) == 'hot' for o in kk)
        if not any(o.get('tag') == ('K' if hot_ else 'ABC') for o in kk): bad('K급', k)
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
    if o.get('pull') and (s.zk[o['room']] in ('fnb', 'service', 'staff', 'store')):
        free = 1.2
        for dep in (1.2, 1.1, 1.0, .9, .8, .7, .5, .3):
            q = s.strip(o, dep, -1)
            if not any(inter(b['_g'], q) > 2e-3 for b in sol + [z for z in O if z['kind'] == 'queue'] if (b['gid'] != o['gid'] or o['kind'] == 'chair' and b['kind'] == 'sofa') and b is not o and not (s.zk[o['room']] == 'staff' and b['kind'] == 'table')) and q.difference(s.usable(o['room']).buffer(.02)).area < .01: free = dep; break
            free = .3
        mnb.setdefault(o['room'], []).append(free)
        if free < {'fnb': 1.19, 'service': 1.19 if o.get('unit') != 'kidt' else .89}.get(s.zk[o['room']], .89): bad('의자뒤길', f'{nm(o)} {free}')
VAL['의자 뒤 빈 깊이 가장 좁은 곳(m, 원칙 1.2)'] = {k: min(v) for k, v in mnb.items()}
for o in O:
    if o['kind'] == 'wheel':
        t_ = [b for b in O if b['gid'] == o['gid'] and b['kind'] == 'table'][0]; kn = inter(o['_g'], t_['_g']) / .9
        if not .28 < kn < .5 or t_['d'] - kn < .34: bad('휠체어무릎', f'{nm(o)} 무릎 {kn:.2f} 맞은편 {t_["d"] - kn:.2f}')
for n, v in VAL['가구가 덮은 바닥 %'].items():      # 덮은 바닥 18 % 밑이거나, 20 % 밑인데 지름 3.6 m 넘는 빈 동그라미가 있으면 휑함(통로 1.2 m가 먼저 — RULES 5장)
    if s.zk[n] in ('shop', 'fnb', 'service'):
        e = round(2 * float(C.nd.distance_transform_edt(np.pad(s.free & s.cellmask(n), 1)).max()) * G['S'], 1); VAL.setdefault('매장 안 가장 큰 빈 동그라미 지름(m)', {})[n] = e
        if (v < 18 or v < 20 and e > 3.6) and s.zk[n] == 'shop' or s.zk[n] != 'shop' and n[3:] != '36' and (v < 16 or v < 20 and e > 4.2): bad('휑함', f'{n} {v}% 빈 지름 {e}')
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
    for n in set(o['down'] + o['up']):
        ys = [q['door'][1] for q in A['retail20'] if q['name'] == n and (q['door'][0] < 40) == (o['x'] < 40)] or [{'다온뜰 패밀리 라운지': 8.1, '수유실': -1.1 if F == '6F' else 5.6, '아치 데크(바깥)': 65}.get(n, None)]
        if ys[0] is None or any((y > o['y']) != (n in o['up']) for y in ys): bad('안내글', nm(o) + ' 화살표 ' + n)
    for n in (('다온뜰 패밀리 라운지', '수유실') if F == '6F' else ('아치 데크(바깥)',)) :
        if not any(m.startswith(n) for m in o['down'] + o['up']) and not (n == '다온뜰 패밀리 라운지' and o['x'] > 40): bad('안내글', nm(o) + ' 빠짐 ' + n)
for q in D['소방']['시각경보기']:
    if s.gl.distance(Point(q['p'])) < .25 or F == '7F' and s.rim.distance(Point(q['p'])) < C.OUTW + .05: bad('경보유리', f"{q['room']} {q['p']}")
for c_ in (o for o in O if o['kind'] == 'counter'):
    ob = unary_union([s.rooms[c_['room']].buffer(.5).difference(s.usable(c_['room']))] + [b['_g'] for b in sol if b is not c_ and b['room'] == c_['room'] and b['kind'] not in ('chair', 'table')])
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
# ---- v1 도안팀 검토(7F-D1~D7, 6F-D1~D7)와 다른 층에서 배운 검사 ----
for o in sol:      # 바깥벽 안쪽 마감선 = 바닥판 끝에서 0.25
    if o.get('src') != 'wc13' and s.rim.distance(o['_g']) < .249: bad('바깥벽속', f"{nm(o)} {s.rim.distance(o['_g']):.2f}")
W_ = [(e[0], e[1], e[2], e[3], e[4], e[5]) for e in D['벽']]      # 같은 벽인데 어긋난 줄: 0.35 m 아래 짧은 토막의 두 끝이 모두 긴 곧은 벽 줄에서 0.015~0.16 벗어남
for x, y, a, L, w, k in W_:
    if L > .35: continue
    for X, Y, a2, L2, w2, k2 in W_:
        if L2 < 1.5 or min(abs(math.sin(a2)), abs(math.cos(a2))) > .02 or abs(math.sin(a - a2)) > .3: continue
        c2, s2 = math.cos(a2), math.sin(a2); off, al = abs(-(x - X) * s2 + (y - Y) * c2), abs((x - X) * c2 + (y - Y) * s2) - L2 / 2
        if .015 < off < .16 and al < .5: bad('벽어긋남', f'({x:.2f},{y:.2f}) {off:.3f}'); break
long_ = [e for e in W_ if e[3] >= .35 and min(abs(math.sin(e[2])), abs(math.cos(e[2]))) < .02]
for i, a in enumerate(long_):
    for b in long_[i + 1:]:
        c2, s2 = math.cos(a[2]), math.sin(a[2]); off, al = abs(-(b[0] - a[0]) * s2 + (b[1] - a[1]) * c2), abs((b[0] - a[0]) * c2 + (b[1] - a[1]) * s2) - (a[3] + b[3]) / 2
        if abs(math.sin(a[2] - b[2])) < .02 and .025 < off < .16 and al < .3: bad('벽어긋남', f'({a[0]:.2f},{a[1]:.2f}) ↔ ({b[0]:.2f},{b[1]:.2f}) {off:.3f}')
for n, c in s.core.items():
    if c['kind'] == 'wc' and sum(o['kind'] == 'wcsign' and o['door'] == n for o in O) != 1: bad('화장실표지', n)
    if c['kind'] == 'ev' and not any(d['typ'] == 'ev' and c['g'].distance(Point(d['x'], d['y'])) < .1 for d in s.doors): bad('서지않는EV', n + ' 문 없음 → 벽으로 막고 양옆 의자 필요')
for o in O:
    if any(t in o['label'] for t in ('안 섬', '서지 않')): bad('서지않는EV', nm(o))
D.setdefault('둘레', dict(놓을수있는곳=[[0, 97.4]], 한바퀴=0, 놓은길이=0)); rg = [o for o in O if o.get('ring')]; av = sum(l for a, l in D['둘레']['놓을수있는곳'])
VAL['중정 둘레(한 바퀴·앞 3 m가 남아 놓을 수 있는 길이·놓은 길이 m)'] = [D['둘레']['한바퀴'], round(av, 1), D['둘레']['놓은길이']]
if D['둘레']['놓은길이'] < .85 * av: bad('중정둘레', '빈 곳 많음')
for x0, y0, x1, y1 in ((20 - 1, 58, 26, 64), (54, 58, 61, 64)):
    if sum(o['_g'].intersects(box(x0, y0, x1, y1)) for o in rg) < 3: bad('중정둘레', '꺾이는 모서리')
allw = unary_union([g for n, g in s.rooms.items() if s.zk[n] not in ('corridor', 'hall')] + [s.solid])
for o in rg:
    if o['_g'].distance(allw) < 2.99 or any(Point(c).distance(o['_g']) - .33 < 1.99 for c in s.col): bad('중정둘레', nm(o) + ' 앞 길')
    if o['kind'] == 'cbench':
        p = o['poly']; N_ = len(p); hd_ = [math.atan2(p[(i + 1) % N_][1] - p[i][1], p[(i + 1) % N_][0] - p[i][0]) for i in range(N_)]; tn = [abs(math.degrees(math.remainder(hd_[i] - hd_[i - 1], 2 * math.pi))) for i in range(N_)]; m = max([v for v in tn if v < 60], default=0)
        if m > 12: bad('긴의자곡선', f'{nm(o)} {m:.0f}도')
qs = {o['room']: o for o in O if o['kind'] == 'queue'}
for r, q in qs.items():
    c = next(o for o in O if o['room'] == r and o['kind'] == 'counter'); da = abs(math.degrees(math.remainder(c['a'] - q['a'], math.pi))); g_ = c['_g'].distance(q['_g'])
    if da > 5 or not .1 < g_ < .2: bad('줄나란히', f'{r} {da:.0f}도 {g_:.2f}')
    for o in O:
        if o['room'] == r and o['kind'] in ('wheel', 'chair'):
            v = o['_g'].distance(q['_g']); lim = 1.19 if o['kind'] == 'wheel' or inter(s.strip(o, 1.2, -1), q['_g']) > 2e-3 else .55
            if v < lim: bad('줄거리', f'{nm(o)} {v:.2f}')
wl_ = [o for o in O if o.get('wall') or o['kind'] in ('exitsign', 'wcsign')]
for q in D['소방']['시각경보기']:
    p = Point(q['p'])
    if q.get('자리') == '천장': continue
    m = min(C.dseg(d).distance(p) for d in s.doors)
    if m < .4: bad('경보기겹침', f"{q['room']} {q['p']} 문 {m:.2f}")
    for o in wl_:
        if o['room'] == q['room'] and o['_g'].distance(p) < .3: bad('경보기겹침', f"{q['room']} {q['p']} ← {nm(o)}")
V_ = D['소방']['시각경보기']
for i, a in enumerate(V_):
    for b in V_[i + 1:]:
        if a['room'] == b['room'] and math.dist(a['p'], b['p']) < 3: bad('경보기겹침', f"둘이 붙음 {a['room']} {a['p']}")
for o in O:
    if o['kind'] == 'fire':
        m = min(C.dseg(d).distance(o['_g']) for d in s.doors)
        if m < .8: bad('소화전문', f'{nm(o)} {m:.2f}')
        for b in wl_ + [z for z in O if z['kind'] == 'shopsign']:
            if b is not o and b['room'] == o['room'] and inter(b['_g'], o['_g']) > 1e-4: bad('소화전문', nm(o) + ' 표지 ' + nm(b))
# 수유실: 문이 열렸을 때 문 앞 0.3~3 m 에서 수유칸 앞면·갈이대가 보이나
R36 = f'{F}-36'; d_ = next(d for d in s.doors if d['own'] == R36); n_ = (-math.sin(d_['a']), math.cos(d_['a'])); sg = -1 if s.rooms[R36].contains(Point(d_['x'] + n_[0] * .4, d_['y'] + n_[1] * .4)) else 1
eye = [(d_['x'] + math.cos(d_['a']) * u + sg * n_[0] * v, d_['y'] + math.sin(d_['a']) * u + sg * n_[1] * v) for u in (-d_['w'] / 2, -.3, 0, .3, d_['w'] / 2) for v in (.12, .6, 1.5, 3)]
blk = unary_union([o['_g'] for o in O if o['room'] == R36 and o['kind'] == 'screen']); wal = s.rooms[R36].union(C.rect(d_['x'], d_['y'], d_['a'], d_['w'], .3)).union(s.corr).buffer(.01)
for o in O:
    if o['room'] == R36 and o['kind'] in ('nurse', 'change'):
        T_ = [C.loc(o, u * o['w'], o['d'] / 2 + .02) for u in (-.45, -.2, 0, .2, .45)]; see = sum(LineString([e, t]).within(wal) and not LineString([e, t]).intersects(blk) and LineString([e, t]).intersects(C.dseg(d_)) for e in eye for t in T_)
        if see and (o['kind'] == 'nurse' and '문 달림' not in o['label'] or o['kind'] == 'change' and see > 4): bad('수유가림', f'{nm(o)} 보이는 줄 {see}/100')
for r in ((f'{F}-21', f'{F}-16') if F == '6F' else ('7F-22', '7F-14')):
    so, pa = (next(o for o in O if o['room'] == r and o['kind'] == k) for k in ('sofa', 'pantry'))
    if so['_g'].distance(pa['_g']) < .34: bad('직원휴게', f"{r} 소파↔싱크 {so['_g'].distance(pa['_g']):.2f}")
    if D['자리'].get(r, 0) < 6: bad('직원휴게', r + ' 6석 아래')
for d in s.doors:      # 직원 EV 앞 1.5
    if d['typ'] == 'ev' and d['w'] == 1.1 and d['y'] > 59 and d['y'] < 60:
        g = C.rect(d['x'], d['y'], d['a'], 1.1, 3.0)
        for o in O:
            if (s.issolid(o) or o['kind'] == 'mesh') and inter(o['_g'], g) > 1e-3: bad('EV앞랙', nm(o))
seen = {}
for o in O:
    if (o['kind'] in ('shelf', 'isle', 'showcase') or o['kind'] == 'stage' and F == '7F') and not o.get('staff') and not o.get('상품'): bad('상품빠짐', nm(o))
    for g in o.get('상품') or []:
        if g['이름'] in seen and seen[g['이름']] != o['room']: bad('상품겹침', f"매장끼리 {g['이름']}")
        seen[g['이름']] = o['room']
for ot in (DIR.replace(F, f_) + f'{f_}_{v_}_안.json' for f_, v_ in (('6F', 'v2.1'), ('7F', 'v2.1'), ('5F', 'v2'), ('4F', 'v2'), ('5F', 'v2.1'), ('4F', 'v2.1')) if f_ != F):
    if os.path.exists(ot):
        for o in json.load(open(ot))['objs']:
            for g in o.get('상품') or []:
                if isinstance(g, dict) and g.get('이름') in seen: bad('상품겹침', '다른 층과 ' + g['이름'])
bd_, cn_ = {}, {}
for o in O:
    G_ = o.get('상품') or []
    if not G_: continue
    k = (o['room'], frozenset(g['이름'] for g in G_))
    if k in bd_: bad('상품겹침', '같은 묶음 ' + nm(o))
    bd_[k] = 1
    if len({g['모양'] for g in G_}) < len(G_): bad('상품모양', nm(o))
    for g in G_: cn_[(o['room'], g['이름'])] = cn_.get((o['room'], g['이름']), 0) + 1
    if F == '6F':
        l, gs = o['label'], {g['갈래'] for g in G_}
        w_ = {'H'} if '행거' in l else {'K'} if '벌크' in l else {'D'} if '인형벽' in l else {'S'} if '신발' in l else {'W'} if o['kind'] == 'shelf' and o['room'] in ('6F-01', '6F-18') else {'I'} if o['room'] in ('6F-01', '6F-18') else {'B'} if o['room'] == '6F-03' else {'F'}
        if gs != w_: bad('상품갈래', f'{nm(o)} {gs} ≠ {w_}')
for k, v in cn_.items():
    if v > 2: bad('상품두자리', f'{k} {v}')
VAL['상품'] = dict(진열대=sum(bool(o.get('상품')) for o in O), 가지=len(seen))
if '푹신한 아이 바닥' in '\n'.join(l for l in tx.split('\n') if '휴게 |' in l and '직원' in l): bad('재질오기', '직원 휴게')
for k in (('야외용 합성목', '방수 소화기함') if F == '7F' else ('R30',)):
    if k not in tx: bad('재질오기', k + ' 없음')
for t in s_FS: 
    if not any(o['kind'] == 'shopsign' and t in o['label'] for o in O): bad('시설간판', t)
if F == '6F':
    for o in sol:
        if o['h'] < 1.3 and o.get('src') != 'wc13' and s.zk.get(o['room']) in ('shop', 'service') and o['kind'] not in ('chair', 'plant') and 'R30' not in o.get('모서리', ''): bad('모서리둥글', nm(o))
    for o in O:
        if '신어 보는' in o['label']:
            m = next((m for m in O if m['kind'] == 'mirror' and abs(math.degrees(math.remainder(m['a'] - o['a'] - math.pi, 2 * math.pi))) < 5 and C.rect(*C.loc(o, 0, .225 + .65), o['a'], .5, 1.3).intersects(m['_g']) and .99 < m['_g'].distance(o['_g']) < 1.21), None)
            if not m: bad('거울방향', nm(o))
        if o['kind'] == 'fit':
            for b in sol:
                if b is not o and b['room'] == o['room']:
                    if inter(s.strip(o, 1.2), b['_g']) > 2e-3: bad('피팅앞옆', nm(o) + ' 앞 ' + nm(b))
                    if b['_g'].distance(o['_g']) < .199 and b['kind'] != 'fit': bad('피팅앞옆', nm(o) + ' 옆 ' + nm(b))
        if o['kind'] == 'book' and o['room'] == '6F-34' and o['h'] > .6: bad('보호자눈길', nm(o))
    for r in ('6F-06', '6F-09', '6F-29', '6F-32', '6F-18'):
        if sum(o['room'] == r and '보호자 벤치' in o['label'] for o in O) < (2 if r == '6F-18' else 1): bad('보호자벤치', r)
    k = sum(o['room'] == '6F-03' and o['kind'] == 'shelf' for o in O); VAL['신발 매장 벽 진열(a26 8, v1 4)'] = k
    if k < 6: bad('신발벽', str(k))
else:
    for r in D['주방짝']:
        T_ = [o for o in O if o['room'] == r and o['kind'] == 'table']; m = min((a['_g'].distance(b['_g']) for i, a in enumerate(T_) for b in T_[i + 1:]), default=9); VAL.setdefault('탁자 사이 가장 좁은 곳(m)', {})[r] = round(m, 2)
        if m < .495: bad('붙박이사이', f'{r} {m:.2f}')
        if D['좌석후'][r] + D['식당휠체어'][r] < D['좌석전'][r]: bad('좌석줄음', r)
    for r, k in D['주방짝'].items():
        kk = [o for o in O if o['room'] == k and s.issolid(o)]; ty = [(C.ktype(o), o) for o in kk]
        for ta, tb, key in (('hot', 'cold', '불냉장'), ('dish', 'cold', '씻기냉장')):
            for a in (o for t, o in ty if t == ta):
                for b in (o for t, o in ty if t == tb):
                    if a['_g'].distance(b['_g']) < .8: bad(key, f"{nm(a)} ↔ {nm(b)} {a['_g'].distance(b['_g']):.2f}")
        hd = next(d for d in s.doors if d['own'] == k and not d.get('back')); bd = next(d for d in s.doors if d['own'] == k and d.get('back')); f = lambda o: C.loc(o, 0, o['d'] / 2 + .4); g = lambda t: next((o for q, o in ty if q == t), None)
        def ins(d): n = (-math.sin(d['a']) * .8, math.cos(d['a']) * .8); p = (d['x'] + n[0], d['y'] + n[1]); return p if s.rooms[k].contains(Point(p)) else (d['x'] - n[0], d['y'] - n[1])
        di, co, ho = g('dish'), g('cold'), g('hot') or next(o for o in kk if o['kind'] == 'prep')
        if di and co and LineString([ins(bd), f(co), f(ho)]).intersects(LineString([ins(hd), f(di)])): bad('주방교차', k)
        if '닫은 뒤' not in bd.get('쓰는때', ''): bad('뒷문쓰임', k)
    for o in sol:
        if o['room'] == '7F-18' and '앵커' not in o.get('고정', ''): bad('데크고정', nm(o))
    e = [o for o in O if o['room'] == '7F-18' and o['kind'] == 'ext']
    if not e or any('방수' not in o['label'] or '바닥 볼트' not in o['label'] for o in e) or min(o['_g'].distance(b['_g']) for o in e for b in sol if b['room'] == '7F-18' and b is not o) < .6: bad('데크소화기', '')
    m = s.cellmask('7F-18') & s.free; cov = unary_union([o['_g'] for o in sol if o['room'] == '7F-18']).area / s.rooms['7F-18'].area; e = round(2 * float(C.nd.distance_transform_edt(np.pad(m, 1)).max()) * G['S'], 1); VAL['아치 데크 덮음 %·빈 동그라미 m'] = [round(100 * cov, 1), e]
    if cov < .15 or e > 4: bad('데크', f'휑함 {cov:.0%} {e}')
# ---- v2 도안팀 재검토(V1~V3)에서 배운 검사 ----
for o in O:
    if o['kind'] == 'sgate':
        for b in sol:
            if b['room'] == o['room'] and b['kind'] != 'counter' and b['_g'].distance(o['_g']) < (.2 if b['kind'] != 'shelf' and not b.get('staff') else .005): bad('직원문닿음', f"{nm(o)} ↔ {nm(b)} {b['_g'].distance(o['_g']):.2f}")
        for b in O:
            if b['kind'] in ('fire', 'ext') and b['room'] == o['room'] and (b['_g'].distance(o['_g']) < .3 or inter(s.strip(b, 1.0), o['_g'].buffer(.03)) > 1e-3): bad('소화전물건', f'{nm(b)} ← {nm(o)}')
    if o['kind'] == 'chair' and o.get('unit') == 'kidt':
        t_ = min((b for b in O if b['gid'] == o['gid'] and b['kind'] == 'table'), key=lambda b: math.hypot(b['x'] - o['x'], b['y'] - o['y'])); f_ = C.fr(o['a']); dx, dy = t_['x'] - o['x'], t_['y'] - o['y']
        if (dx * f_[0] + dy * f_[1]) / math.hypot(dx, dy) < .95: bad('의자방향', nm(o))
    elif o['kind'] == 'chair' and o.get('unit') in ('tab4', 'tab2', 'banq2', 'tabw'):
        t_ = next(b for b in O if b['gid'] == o['gid'] and b['kind'] == 'table')
        if not s.strip(o, .4).intersects(t_['_g']): bad('의자방향', nm(o))
for q in D['소방']['시각경보기']:
    if q.get('자리') == '천장': continue
    p = Point(q['p'])
    for o in O:
        if (o['room'] == q['room'] and s.issolid(o) and o['h'] >= 1.8 or o['kind'] == 'shopsign') and o['_g'].distance(p) < .3: bad('경보기가림', f"{q['room']} {q['p']} ← {nm(o)} {o['_g'].distance(p):.2f}")
sg_ = [o for o in O if o['kind'] in ('shopsign', 'wcsign', 'hang')]
for i, a in enumerate(sg_):
    for b in sg_[i + 1:]:
        if a['_g'].distance(b['_g']) < .05: bad('간판겹침', nm(a) + ' × ' + nm(b))
for o in hg:
    L_ = o['down'] + o['up']; h_ = [n.split('·')[0].split('(')[0].strip() for n in L_ if '수유실' in n]
    if len(set(L_)) < len(L_) or len(h_) > 1: bad('안내판되풀이', nm(o))
if F == '7F':
    back_ = C.nd.distance_transform_edt(~np.isfinite(arr[0])) * G['S']
    for r in D['주방짝']:
        c = next(o for o in O if o['room'] == r and o['kind'] == 'counter'); rx, ry = C.rt(c['a']); fx, fy = C.fr(c['a'])
        for o in O:
            if o['room'] == r and (o['kind'] in ('station', 'wheel', 'chair', 'banq', 'showcase', 'stage') or '차례 기다리는' in o['label']):
                dx, dy = o['x'] - c['x'], o['y'] - c['y']; u, v = dx * rx + dy * ry, dx * fx + dy * fy
                if o['kind'] == 'station' or '차례' in o['label'] or o['kind'] == 'stage':
                    if -2.6 < v < 0 and abs(u) < c['w'] / 2 + 1.6: bad('손님물건갇힘', nm(o))
                elif -c['d'] / 2 - .9 < v < 0 and abs(u) < c['w'] / 2: bad('손님물건갇힘', nm(o))
            if o['room'] == r and o['kind'] == 'chair':      # 의자 뒤쪽 반(옆 60도까지)에 줄이 있으면 1.2
                q = qs[r]['_g']; n_ = q.exterior.interpolate(q.exterior.project(Point(o['x'], o['y']))); vx, vy = n_.x - o['x'], n_.y - o['y']; bx, by = C.fr(o['a']); cs = -(vx * bx + vy * by) / max(1e-6, math.hypot(vx, vy))
                if cs > .5 and q.distance(o['_g']) < 1.19: bad('줄쪽의자', f"{nm(o)} {q.distance(o['_g']):.2f}")
            if o['room'] == r and o['kind'] == 'banq' and ('등판' in o['label'] or s.gl.distance(o['_g']) < .25) and (o['h'] < 1.09 or '등판' not in o['label']): bad('등판높이', nm(o))
        if not any(o['room'] == r and o.get('상품') for o in O): bad('음식모형', r)
        e = back_
        for w in (-.3, 0, .3):
            p = C.loc(c, w * c['w'], -c['d'] / 2 - .45)
            if e[int((p[1] - G['Y0']) / G['S']), int((p[0] - G['X0']) / G['S'])] > .2: bad('주문대뒤길', f'{r}')
if F == '7F':      # 줄이 꽉 섰을 때도 모든 자리에서 문까지 폭 0.9
    s.grid(extra=[o['_g'] for o in O if o['kind'] == 'queue']); gq = s.graph(.45); dq = s.dist(gq, [(27.4, 67.4), (52.6, 67.4)]); nq = C.nd.distance_transform_edt(~np.isfinite(dq)) * G['S']
    for o in O:
        if s.zk[o['room']] == 'fnb' and o['kind'] in ('wheel', 'chair', 'serve', 'ret'):
            p = C.loc(o, 0, .2) if o['kind'] == 'wheel' else C.loc(o, 0, -.75) if o['kind'] == 'chair' else C.loc(o, 0, .7); e = nq[int((p[1] - G['Y0']) / G['S']), int((p[0] - G['X0']) / G['S'])]
            if e > .45: bad('식당줄', f'{nm(o)} 줄이 서면 길 {e:.2f} m 끊김')
c = {k: len(v) for k, v in ISS.items()}; N = sum(c.values())
VAL['계단까지 방마다(m)'] = R1; VAL['두 번째 계단 방마다(m)'] = R2; VAL['개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'S': len(D['소방']['S']), 'D': len(D['소방']['D'])}; VAL['앉는 자리(층 전체)'] = sum(D['자리'].values())
R = dict(한줄=f'검사 {F} v2.1: {len(c)}가지 → 문제 {N}건', 문제=c, 자세히={k: v for k, v in ISS.items() if v}, 값=VAL)
if FN.endswith('_v2.1_안.json'): json.dump(R, open(DIR + f'{F}_v2.1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
print(R['한줄'], {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in VAL.items() if '방마다' not in k}, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:int(os.environ.get('NN', 8))]: print(k, '|', t)
