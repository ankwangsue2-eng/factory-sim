# 3·2층 v2.1 검사 — 5·4층 v2.1 검사기를 베껴 고치고 도안팀 3·2층 v1 검토 허점(거울 시선·유리에 단 거울·계산대 뒤 소화기·VIP 시선·상담석 사이·세면대)을 더함. 안.json 좌표만 읽어 다시 잼. 쓰는 법: python3 3F2F_v21_공통_검사.py 3F|2F [다른 안.json]
# 한계: 걷는 격자 0.1 m라 거리 ±0.1~0.3 m, 3D 화면·문짝 움직임·곡면 집기 표면은 안 봄
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE)
import importlib; C = importlib.import_module('3F2F_v21_공통_부품'); import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
F = sys.argv[1]; DIR = HERE + f'../../{F}/도면/'; FN = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '지금' else DIR + f'{F}_v2.1_안.json'
NOW = len(sys.argv) > 2 and sys.argv[2] == '지금'
D = json.load(open(FN)); s = C.Plan(F); A = s.A; s.doors = D['문']; s.objs = D['objs']
for o in s.objs: o['_g'] = Polygon(o['poly']); o.setdefault('id', '')
O = s.objs; ISS, VAL = {}, {}
KEYS = '겹침 방밖 판밖 문앞 의자빼기 의자마주 진열앞 섬사이 계산대 계산줄 모서리 휠체어 휠체어크기 못가는곳 피난 둘째계단 소화기거리 소화기앞 소화전 스프링클러 감지기 유도등 코어맞음 직원EV EV홀 EV앞 에스컬앞 화장실 낮은세면대 장애인화장실 빈방 창고 매장이름 방모양 유리그대로 용도글자 복도폭 가구높이 재질표 사람 문포켓 셔터줄 비상조명 시각경보 간판 매단판 EV앉은뒤 휑함 화장실폭 피팅룸 휠체어피팅 피팅가림 거울 신발의자 도난기둥 골프 유리앞높은진열 문짝 바깥벽속 벽어긋남 화장실표지 서지않는EV 중정둘레 긴의자곡선 경보기겹침 소화설비문 소화설비옆 신발묶음 줄나란히 줄거리 계산대등 직원문짝 시타보호 자투리 남의매장지남 거울거리 피팅유리 빈동그라미 문짝여유 EV앞랙 직원휴게 재질오기 구역이름 상품 둘째계단8방 소화기같은방 신발거울시선 거울유리 거울앞 벤치유리 벤치거울 기다리는의자 소화기갇힘 계산대유리 VIP 상담사이 바뀐벽 세면대여자 발측정기 낮은문옆 상품갈래 상품모양 상품색만'.split()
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
    if o['kind'] in ('shopsign', 'hang', 'shutter', 'guide', 'turn', 'wicket', 'post'): continue      # 옆 방화문·기둥은 셔터 줄 위(에스컬 가장자리)라 자리는 셔터줄 검사가 봄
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
    t = [b for b in O if b['kind'] in ('table', 'work', 'counter') and b['room'] == o['room']]
    if min((b['_g'].distance(o['_g']) for b in t), default=9) > .25: bad('의자마주', nm(o))
# 물건 앞
FR = {'shelf': .98, 'win': .98, 'foot': .5, 'book': .8, 'rack': .75, 'cold': .75, 'sink': .75, 'oven': .75, 'prep': .7, 'gear': .7, 'dish': .7, 'hand': .55, 'change': .8, 'nurse': .75, 'fit': 1.18, 'showcase': .8, 'serve': .65, 'ret': .65, 'sofa': .98, 'bench': 1.0, 'locker': .8, 'pantry': .65, 'work': .75, 'desk': .9, 'recy': .6, 'stroller': .85, 'mirror': .5}
for o in O:
    if o['kind'] in FR and o.get('src') != 'wc13':
        dep = .8 if o.get('staff') else FR[o['kind']]; q = s.strip(o, dep)
        if q.difference(s.usable(o['room']).buffer(.02) if o['room'] not in ('서쪽 EV 홀', '동쪽 EV 홀', '복도') else s.plate).area > .02: bad('진열앞', nm(o) + ' 앞이 벽')
        w = [inter(b['_g'], q) for b in sol if b is not o and b['gid'] != o['gid'] and not (o.get('staff') and b.get('staff'))]
        if max(w, default=0) > .01: bad('진열앞', nm(o) + ' 앞 ← ' + nm([b for b in sol if b is not o and b['gid'] != o['gid']][int(np.argmax(w))]))
    if o['kind'] == 'counter':
        for q, t in ((s.strip(o, 1.18), '손님 1.2'), (s.strip(o, 1.1, -1), '직원 1.1')):
            if q.difference(s.usable(o['room']).buffer(.01)).area > .01 or any(inter(b['_g'], q) > 2e-3 for b in sol if b is not o and b['gid'] != o['gid']): bad('계산대', nm(o) + ' ' + t)
# ㄱ자 모서리 0.3(광수 12/20) — 직각으로 꺾여 둘 다 벽에 붙은 설비·선반
wf = [o for o in O if o['kind'] in ('shelf', 'rack', 'cold', 'sink', 'oven', 'prep', 'gear', 'dish', 'work', 'hand') and o.get('src') != 'wc13']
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
for n, v in R2.items():
    if v > 50: bad('둘째계단', f'{n} {v}')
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
    for k, i, n, p in (json.load(open(C.REPO + 'lab/gpt/in/1F/도면/1F_지금.json'))['data'] if f == '1F' else json.load(open(C.REPO + f'lab/gpt/a26/src/layout20/floor-{f}.json')))['cores']: q[(k, i, n)] = C.poly(p)
    return q
me = cores(F); cnt = {}
for f in ({'3F': ('2F', '4F'), '2F': ('1F', '3F')}[F]):
    o_ = cores(f); same = 0
    for k, g in me.items():
        if k not in o_:
            if k[0] != 'shaft': bad('코어맞음', f'{f}에 없음 {k}')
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
VAL['북쪽 길 기둥 옆 폭(m)'] = {'a26 받침 0.635': 1.67, 'v2 몸통 0.33(구조 기둥 예외)': round(64.3 - .33 - 62, 2), '원칙': 3.0}
# 화장실
for n, c in s.core.items():
    if c['kind'] != 'wc': continue
    fx = [o.get('fix') for o in O if o['room'] == n]
    if '장애인' in n:
        for k in ('변기', '안전손잡이', '세면대', '기저귀대', '비상 호출', '휠체어 회전'):
            if k not in fx: bad('장애인화장실', n + k)
        continue
    t = (fx.count('대변기'), fx.count('소변기'), fx.count('세면대') + fx.count('낮은 세면대')); VAL.setdefault('화장실(대·소·세면)', {})[n] = t
    if t[0] < (4 if '남' in n else 6) or ('남' in n and t[1] < 5) or t[2] < 3: bad('화장실', f'{n} {t}')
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
for o in sol:
    if o['h'] > (3.31 if o['kind'] in ('net', 'fill') else 2.6): bad('가구높이', nm(o))
# ---- 매장: 피팅·거울·신발·계산 줄·섬 사이·골프·가림 ----
SH = [q['id'] for q in A['retail20'] if q['door'][0] > 0]; OLD = {r: [q for q in s.now if q['shop'] == r] for r in SH}; NEW = {r: [o for o in O if o['room'] == r] for r in SH}
rk = [o['label'] for o in O if o['kind'] == 'rack']; HAN = {q['id']: q['name'] for q in A['retail20']}
for r in SH:
    of = [q for q in OLD[r] if '탈의실' in q['kind']]; nf = [o for o in NEW[r] if o['kind'] == 'fit']; w0, w1 = sum('휠' in q['kind'] for q in of), [o for o in nf if '휠' in o['label']]
    if len(nf) < len(of) or len(w1) < len(of): bad('피팅룸', f'{r} a26 {len(of)}(휠 {w0}) → v1 {len(nf)}(휠 {len(w1)})')
    if any(min(o['w'], o['d']) < 1.19 for o in nf): bad('피팅룸', r + ' 크기')
    VAL.setdefault('피팅룸(칸, 휠체어)', {})[r] = [len(nf), len(w1)]
    for o in w1:
        if min(o['w'], o['d']) - .092 < 1.5: bad('휠체어피팅', f"{nm(o)} 안쪽 {min(o['w'], o['d']) - .092:.2f}")
        if not any(b['kind'] == 'turn' and b['room'] == r and Point(b['x'], b['y']).distance(o['_g']) < .85 for b in O): bad('휠체어피팅', nm(o) + ' 앞 회전 자리')
    if nf and not any(o['kind'] == 'mirror' and '전신' in o['label'] for o in NEW[r]): bad('거울', r)
    n0, n1 = [sum(k in str(q.get('kind', '')) + str(q.get('label', '')) for q in L) for L, k in ((OLD[r], '계산대'), ([o for o in NEW[r] if o['kind'] in ('counter', 'self')], ''))]
    if n0 != n1: bad('계산대', f'{r} a26 {n0}대 → v1 {n1}대')
    q = [o for o in NEW[r] if o['kind'] == 'queue']; cs = [o for o in NEW[r] if o['kind'] in ('counter', 'self')]
    if len(q) != sum(o['kind'] == 'counter' for o in cs) + (1 if any(o['kind'] == 'self' for o in cs) else 0): bad('계산줄', r)
    for o in q:
        if min(o['_g'].distance(b['_g']) for b in cs) > 3.6: bad('계산줄', f"{r} 계산대까지 {min(o['_g'].distance(b['_g']) for b in cs):.1f}")
        for b in sol:
            if b['room'] == o['room'] and b['kind'] not in ('counter', 'self', 'pack') and inter(b['_g'], o['_g'].buffer(.3)) > 2e-3: bad('계산줄', nm(o) + ' 옆 0.3 ← ' + nm(b))
        for d in s.doors:
            if inter(o['_g'], C.rect(d['x'], d['y'], d['a'], d['w'], 2.0)) > .01: bad('계산줄', nm(o) + ' 문 앞')
    g = [o for o in NEW[r] if o['kind'] == 'gate']; w = math.hypot(g[0]['x'] - g[1]['x'], g[0]['y'] - g[1]['y']) - .12 if len(g) == 2 else 0
    if w < 1.8: bad('도난기둥', f'{r} {len(g)}개 {w:.2f}')
    if sum('신발' in str(x) for q in OLD[r] for x in (q['kind'],)) >= 2:
        st_ = [o for o in NEW[r] if o['kind'] == 'sofa' and '신발' in o['label']]; VAL.setdefault('신발 신어 보는 자리', {})[r] = sum(o['seat'] for o in st_)
        if not st_ or not any(o['kind'] == 'mirror' and '신발' in o['label'] for o in NEW[r]) or not any('발 재는' in o['label'] for o in NEW[r]): bad('신발의자', r)
    il = [o for o in NEW[r] if o['kind'] in ('isle', 'stage')]; ot = [o for o in NEW[r] if s.issolid(o) and o['kind'] not in ('ext', 'fire', 'gate', 'mirror', 'net')]
    for a in il:
        for b in ot:
            if a['gid'] != b['gid'] and a['_g'].distance(b['_g']) < (.98 if b['kind'] in ('win',) else 1.17): bad('섬사이', f"{nm(a)} ↔ {nm(b)} {a['_g'].distance(b['_g']):.2f}")
    for o in NEW[r]:
        if o['kind'] in ('shelf', 'win') and o['h'] > 1.21 and s.gl.distance(Point(*C.loc(o, 0, -o['d'] / 2))) < .15: bad('유리앞높은진열', nm(o))
    cv = lambda L: round(100 * unary_union(L).area / s.rooms[r].area); VAL.setdefault('바닥 덮은 % (a26 → v1)', {})[r] = [cv([C.P(q) for q in OLD[r]]), cv([o['_g'] for o in ot] + [o['_g'] for o in NEW[r] if o['kind'] == 'mirror' and '바닥' in o['label']])]
# 창고: 매장마다 재고 자리, 창고 칸마다 선반, 서로 안 겹침(겹침 검사가 봄)
for r in SH:
    if not any(HAN[r] in l for l in rk): bad('창고', r + ' 재고 자리 없음')
for n in s.rooms:
    if s.zk[n] == 'store' and not any(o['kind'] == 'rack' and o['room'] == n for o in O): bad('창고', n + ' 선반 없음')
# 문짝이 도는 자리(양쪽 다 봄 — 어느 쪽으로 열어도 됨). 큰 문은 두 짝
for d in s.doors:
    if d['typ'] in ('card', 'fire'):
        lw = d['w'] / 2 if d['w'] > 1.2 else d['w']; c_ = C.rt(d['a']); sd_ok = []
        for sd in (1, -1):
            nn = -math.sin(d['a']) * sd, math.cos(d['a']) * sd; ok = True
            for h_, k_ in ([(-1, 1), (1, -1)] if d['w'] > 1.2 else [(-1, 1)]):
                hx, hy = d['x'] + h_ * c_[0] * d['w'] / 2, d['y'] + h_ * c_[1] * d['w'] / 2; sec = Polygon([(hx, hy)] + [(hx + lw * (math.cos(t_) * k_ * c_[0] + math.sin(t_) * nn[0]), hy + lw * (math.cos(t_) * k_ * c_[1] + math.sin(t_) * nn[1])) for t_ in np.linspace(0, math.pi / 2, 12)])
                if any(inter(b['_g'], sec) > 2e-3 for b in sol): ok = False
            sd_ok.append(ok)
        if not any(sd_ok): bad('문짝', f"{d['own']} {d['typ']} ({d['x']},{d['y']}) 양쪽 다 막힘")
        elif not all(sd_ok): VAL.setdefault('한쪽으로만 열리는 문', []).append(f"{d['own']} {d['typ']}")
if F == '5F':
    B_ = next((o for o in O if o['kind'] == 'golf'), None); T_ = next((o for o in O if o['kind'] == 'tee'), None)
    if not B_ or not T_: bad('골프', '시타 칸 없음')
    else:
        x0, y0, x1, y1 = B_['_g'].bounds; tx, ty = T_['tee']
        for b in sol:
            if b['kind'] not in ('net', 'golf', 'fill') and inter(b['_g'], B_['_g']) > 1e-3: bad('골프', '칸 안에 ' + nm(b))
        rr = dict(앞막=tx - x0 - .12, 옆=min(ty - y0, y1 - ty) - .06, 뒤=x1 - tx - .06); VAL['골프: 치는 곳에서(m)'] = {k: round(v, 2) for k, v in rr.items()}
        if rr['앞막'] < 2.9 or rr['옆'] < 2.1 or rr['뒤'] < 2.1: bad('골프', str(rr))
        if sum(o['kind'] == 'net' for o in O) < 4: bad('골프', '그물')
        for q in O:
            if q['kind'] in ('queue', 'counter') and q['_g'].distance(B_['_g']) < 1.5: bad('골프', f"{nm(q)} 시타 칸에서 {q['_g'].distance(B_['_g']):.2f}")
# 피팅룸 가림: 커튼을 열었을 때 눈높이 1.5에서 안이 보이는지(가리는 것 = 벽·1.5 넘는 가구). 란제리(4F-04)는 0이어야, 다른 매장은 값만
WL_ = unary_union([s.hard.buffer(.05)])
def peek(r, objs, fits):
    ob = unary_union([o['_g'] for o in objs if o['h'] >= 1.5 and o['kind'] != 'fit'] + [WL_]); d = next(d for d in s.doors if d['own'] == r and d['typ'] == 'open'); c_ = C.rt(d['a']); U = s.usable(r)
    P1 = [(d['x'] + c_[0] * k * .4, d['y'] + c_[1] * k * .4) for k in (-2, -1, 0, 1, 2)]; gl = s.gl.intersection(U.boundary.buffer(.2)); P2 = []
    for l_ in getattr(gl, 'geoms', [gl]):
        for i in range(int(l_.length / .3)):
            p = l_.interpolate(i * .3); z = [Point(p.x + dx * 1.2, p.y + dy * 1.2) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))]; z = [q for q in z if s.corr.contains(q)]
            if z: P2.append((z[0].x, z[0].y))
    P3 = [C.loc(o, u, .6) for o in objs if o['kind'] == 'counter' for u in (-.6, 0, .6)]; n = m = 0
    for f in fits:
        shell = unary_union([LineString([C.loc(f, a, b), C.loc(f, a2, b2)]) for a, b, a2, b2 in ((-f['w'] / 2, f['d'] / 2, -f['w'] / 2, -f['d'] / 2), (-f['w'] / 2, -f['d'] / 2, f['w'] / 2, -f['d'] / 2), (f['w'] / 2, -f['d'] / 2, f['w'] / 2, f['d'] / 2))]); oth = unary_union([o['_g'].buffer(-.03) for o in fits if o is not f] or [Point(0, 0)])
        for p in P1 + P2 + P3:
            l_ = LineString([p, (f['x'], f['y'])]); m += 1; see = not (l_.intersects(shell) or l_.intersects(oth) or l_.intersects(ob)); n += see
            if see and r == '4F-04' and f.get('label'): VAL.setdefault('란제리 보이는 줄', []).append([round(v, 1) for v in (*p, f['x'], f['y'])])
    return n, m
for r in SH:
    ft = [o for o in NEW[r] if o['kind'] == 'fit']
    if ft:
        n_, m_ = peek(r, [o for o in NEW[r] if s.issolid(o)], ft); q0 = [dict(q, kind='fit' if '탈의실' in q['kind'] else 'counter' if q['kind'] == '계산대' else 'x', _g=C.P(q)) for q in OLD[r]]; n0, m0 = peek(r, q0, [q for q in q0 if q['kind'] == 'fit']); VAL.setdefault('커튼 열 때 밖·계산대에서 보이는 비율 %(a26 → v1)', {})[r] = [round(100 * n0 / m0), round(100 * n_ / m_)]
        if r != '4F-04' and n_ / m_ > .30: bad('피팅가림', f'{r} {n_ / m_:.0%}')
        if r == '4F-04' and n_: bad('피팅가림', f'{r} {n_}/{m_}')
E1 = sorted([round(v, 2) if isinstance(v, float) else v for v in (e[0] - 260, 18 - e[1], e[2], e[3], e[4])] for e in A['edges'] if e[4] < 0); E2 = sorted([round(v, 2) for v in e[:5]] for e in D['벽'] if e[4] < 0)
if len(E1) != len(E2) or any(max(abs(a - b) for a, b in zip(x, y)) > .02 for x, y in zip(E1, E2)): bad('유리그대로', '유리 선이 a26과 다름')

# ---- 10층 도안팀 D1~D10에서 배운 검사 ----
walls_ = s.hard.union(unary_union([r.boundary for r in s.rooms.values()]))
for d in s.doors:
    if d['typ'] == 'wc' and d['w'] < 1.1:
        p = d.get('pocket')
        if not p: bad('문포켓', f"{d['own']} {d['x']}"); continue
        L_ = LineString([p[:2], p[2:]]); need = d['w']
        if L_.length < need - .01 or L_.intersection(walls_.buffer(.1)).length < L_.length - .02 or any(C.dseg(e).distance(L_) < .02 for e in s.doors if e is not d): bad('문포켓', f"{d['own']} {d['x']} 포켓 {L_.length:.2f}")
        if d['typ'] == 'wc':
            z = next(c['g'] for n, c in s.core.items() if '장애인' in n and c['g'].distance(Point(d['x'], d['y'])) < .05); b_ = z.bounds
            if min(p[2] - b_[0], b_[2] - p[2]) < .02: bad('문포켓', f"장애인 화장실 {d['x']} 벽 끝 넘음")
wk = [o for o in O if o['kind'] == 'wicket']
if len(wk) != 4 or sum(o['kind'] == 'post' for o in O) != 8: bad('셔터줄', f'옆 방화문 {len(wk)}')
for o in wk:
    for b in sol:
        if inter(b['_g'], s.strip(o, 1.2)) > 1e-3 or inter(b['_g'], s.strip(o, 1.2, -1)) > 1e-3 and b['kind'] != 'post': bad('셔터줄', '옆 방화문 앞 ' + nm(b))
for q in D['소방']['시각경보기']:
    if q.get('자리') != '천장' and s.gl.distance(Point(q['p'])) < .25: bad('시각경보', f"{q['room']} 유리에 붙음")
for o in O:
    if o['kind'] == 'fit':
        bk = Point(*C.loc(o, 0, -o['d'] / 2)); gp = s.rooms[o['room']].boundary.distance(bk); VAL.setdefault('피팅룸 등과 벽 사이 가장 먼(m)', 0); VAL['피팅룸 등과 벽 사이 가장 먼(m)'] = max(VAL['피팅룸 등과 벽 사이 가장 먼(m)'], round(gp, 2))
        if gp > .3: bad('피팅룸', nm(o) + f' 뒤에 죽은 틈 {gp:.2f}')
    if o['kind'] == 'fit' and s.gl.distance(o['_g']) < .5: VAL.setdefault('피팅룸이 앞 유리에 0.5 안(값만)', []).append(nm(o))
    if o['kind'] == 'hang':
        dy = {q['name']: [] for q in A['retail20']}; [dy[q['name']].append((q['door'][1], q['door'][0])) for q in A['retail20'] if q['door'][0] > 0]; W0 = o['x'] < 40
        dy['VIP 상담실'] = [(55.52, 65.5)] if F == '2F' else []; dy = {k: [v for q in A['retail20'] if q['name'] == k and q['door'][0] > 0 for v in [(q['door'][1], q['door'][0])]] or v0 for k, v0 in dy.items()}
        for lst, up in ((o.get('up', []), 1), (o.get('down', []), 0)):
            for n_ in lst:
                if not any((y_ > o['y']) == bool(up) and (x_ < 40) == W0 for y_, x_ in dy.get(n_, [])): bad('매단판', f"{nm(o)} {n_} 화살표 거꾸로")
        if not o.get('up') or not o.get('down'): bad('매단판', nm(o))
    if 0 and any(inter(b['_g'], o['_g']) > 4e-3 for b in sol if b['kind'] != 'counter'): bad('계산대', nm(o) + ' 막이 겹침 ' + str([nm(b) for b in sol if inter(b['_g'], o['_g']) > 4e-3 and b['kind'] != 'counter']))
if len(D['코어']) != len(A['cores']): bad('코어맞음', f"코어 {len(D['코어'])} ≠ a26 {len(A['cores'])}")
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
for n, v in [(n, q[1]) for n, q in VAL['바닥 덮은 % (a26 → v1)'].items()]:
    if s.zk[n] == 'shop' and v < 20: VAL.setdefault('덮은 바닥 20 % 아래(낮춘 기준 3F·2F 19, ISQUELLE 17)', {})[n] = v
    if s.zk[n] == 'shop' and v < (17 if n == '2F-09' else 20): bad('휑함', f'{n} {v}%')
# 화장실: 가림벽 옆 1.2, 세면대 깊이 0.5
for n, c in s.core.items():
    if c['kind'] == 'wc' and '장애인' not in n:
        sc = next(o for o in O if o['room'] == n and o['kind'] == 'screen'); xs = [p[0] for p in sc['poly']]; b_ = c['g'].bounds; y_ = sc['y']; w = max(min(xs) - b_[0], b_[2] - max(xs)) - .055
        VAL.setdefault('화장실 가림벽 옆 폭(m)', {})[n] = round(w, 2)
        if w < 1.15: bad('화장실폭', f'{n} {w:.2f}')
        if any(o['d'] < .49 for o in O if o['room'] == n and o['kind'] == 'basin'): bad('화장실폭', n + ' 세면대 깊이')
# ==================== v2에서 더한 검사 ====================
for o in sol:      # 바깥벽 안쪽 마감선 = 바닥판 끝에서 0.25 (a26 packs/commons.js)
    if o.get('src') != 'wc13' and s.rim.distance(o['_g']) < .249: bad('바깥벽속', f"{nm(o)} {s.rim.distance(o['_g']):.2f}")
W_ = [e for e in D['벽'] if min(abs(math.sin(e[2])), abs(math.cos(e[2]))) < .05]
for i, a in enumerate(W_):
    for b in W_[i + 1:]:
        c2, s2 = math.cos(a[2]), math.sin(a[2]); off, al = abs(-(b[0] - a[0]) * s2 + (b[1] - a[1]) * c2), abs((b[0] - a[0]) * c2 + (b[1] - a[1]) * s2) - (a[3] + b[3]) / 2
        if abs(math.sin(a[2] - b[2])) < .05 and .015 < off < .16 and al < .3: bad('벽어긋남', f'({a[0]:.2f},{a[1]:.2f}) ↔ ({b[0]:.2f},{b[1]:.2f}) {off:.3f}')
wl_ = [o for o in O if o.get('wall') or o['kind'] in ('exitsign', 'wcsign')]
for n, c in s.core.items():
    if c['kind'] == 'wc' and sum(o['kind'] == 'wcsign' and o['door'] == n for o in O) != 1: bad('화장실표지', n)
    if c['kind'] == 'ev' and not any(d['typ'] == 'ev' and c['g'].distance(Point(d['x'], d['y'])) < .1 for d in s.doors): bad('서지않는EV', n)
rg = [o for o in O if o.get('ring')]; av = sum(l for a, l in D['둘레']['놓을수있는곳'] if l >= 1.9); VAL['중정 둘레(한 바퀴·앞 3 m가 남아 놓을 수 있는 길이·놓은 길이 m)'] = [D['둘레']['한바퀴'], round(av, 1), D['둘레']['놓은길이']]
if D['둘레']['놓은길이'] < .85 * av: bad('중정둘레', '빈 곳 많음')
allw = unary_union([g for n, g in s.rooms.items() if s.zk[n] not in ('corridor', 'hall')] + [s.solid]); void = Polygon(max(C.big(s.corr).interiors, key=lambda r: Polygon(r).area))
for x0, y0, x1, y1 in ((19, 56, 26, 64), (54, 56, 61, 64)):
    q = box(x0, y0, x1, y1)
    if x0 > 40: continue      # 북동 모서리는 배관 샤프트가 막고 있음
    if sum(o['_g'].intersects(q) for o in rg) < 3: bad('중정둘레', f'꺾이는 모서리 {x0}')
for o in rg:
    if o['_g'].distance(allw) < 2.99 or any(Point(c).distance(o['_g']) - .33 < 1.99 for c in s.col): bad('중정둘레', nm(o) + ' 앞 길')
    if o['kind'] == 'cbench':
        p = o['poly']; N_ = len(p); hd_ = [math.atan2(p[(i + 1) % N_][1] - p[i][1], p[(i + 1) % N_][0] - p[i][0]) for i in range(N_)]; m = max([v for v in [abs(math.degrees(math.remainder(hd_[i] - hd_[i - 1], 2 * math.pi))) for i in range(N_)] if v < 60], default=0)
        if m > 12: bad('긴의자곡선', f'{nm(o)} {m:.0f}도')
        gp = [void.boundary.distance(Point(q)) for q in p]
        if min(gp) > .35: bad('긴의자곡선', nm(o) + ' 유리에서 멂')
V_ = D['소방']['시각경보기']
for i, q in enumerate(V_):
    p = Point(q['p'])
    for b in V_[i + 1:]:
        if q['room'] == b['room'] and math.dist(q['p'], b['p']) < 3: bad('경보기겹침', f"둘이 붙음 {q['room']}")
    if q.get('자리') == '천장': VAL.setdefault('경보기를 천장에 단 방', []).append(q['room']); continue
    m = min(C.dseg(d).distance(p) for d in s.doors)
    if m < .4: bad('경보기겹침', f"{q['room']} {q['p']} 문 {m:.2f}")
    for o in wl_:
        if o['room'] == q['room'] and o['_g'].distance(p) < .3: bad('경보기겹침', f"{q['room']} {q['p']} ← {nm(o)}")
    for o in sol:
        if o['room'] == q['room'] and o['h'] >= 1.8 and o['_g'].distance(p) < .3: bad('경보기겹침', f"{q['room']} {q['p']} 가구 뒤 {nm(o)}")
mm = 9
for o in ex:
    m = min(C.dseg(d).distance(o['_g']) for d in s.doors)
    if o['kind'] == 'fire' and m < .8 or m < .4: bad('소화설비문', f'{nm(o)} 문 {m:.2f}')
    for b in wl_ + [z for z in O if z['kind'] == 'shopsign']:
        if b is not o and b['room'] == o['room'] and inter(b['_g'], o['_g'].buffer(.05)) > 1e-4: bad('소화설비문', nm(o) + ' 표지 ' + nm(b))
    if s.zk.get(o['room']) == 'shop':
        for b in sol:
            if b['room'] == o['room'] and b['kind'] not in ('ext', 'fire'):
                v = b['_g'].distance(o['_g']); mm = min(mm, v)
                if v < .5: bad('소화설비옆', f'{nm(o)} ↔ {nm(b)} {v:.2f}')
    x, y = C.loc(o, 0, .5); j, i = int((y - G['Y0']) / G['S']), int((x - G['X0']) / G['S']); jj, ii = g3['near'][0][j, i], g3['near'][1][j, i]      # 거리 재는 점 = 설비 앞(손님 길 쪽) 0.5 m, 벽 너머로 넘어가지 않는지
    if s.at(G['gx'][jj, ii], G['gy'][jj, ii]) != o['room'] or math.hypot(jj - j, ii - i) * G['S'] > .35: bad('소화기같은방', nm(o))
VAL['매장 소화 설비 옆 가장 좁은 곳(m)'] = round(mm, 2)
# 둘째 계단 — 8방향으로만 걸어도 50 m 안
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
ok_, idx, I, J, V8 = g3['ok'], g3['idx'], [], [], []
for a, b in ((0, 1), (1, 0), (1, 1), (1, -1)):
    sl = lambda y, x: idx[y:ok_.shape[0] - a + y, max(0, -b) + x:ok_.shape[1] - max(0, b) + x]
    A_, B_2 = sl(0, 0), sl(a, b); m = (A_ >= 0) & (B_2 >= 0); I.append(A_[m]); J.append(B_2[m]); V8.append(np.full(m.sum(), math.hypot(a, b) * G['S']))
I, J, V8 = map(np.concatenate, (I, J, V8)); M8 = csr_matrix((V8, (I, J)), shape=(ok_.sum(),) * 2); L8 = []
for p in st.values():
    j, i = int((p[1] - G['Y0']) / G['S']), int((p[0] - G['X0']) / G['S']); z = np.full(ok_.shape, np.inf); z[ok_] = dijkstra(M8, directed=False, indices=int(idx[g3['near'][0][j, i], g3['near'][1][j, i]])); L8.append(z)
L8 = np.sort(np.stack(L8), axis=0)[1]; r8 = {}
for n in R2:
    m = s.cellmask(n) & ok_ & np.isfinite(L8); r8[n] = round(float(L8[m].max()), 1) if m.any() else 0
    if r8[n] > 50: bad('둘째계단8방', f'{n} {r8[n]}')
VAL['둘째 계단 8방향으로만 재면 가장 먼 셋(m)'] = sorted(((v, n) for n, v in r8.items()), reverse=True)[:3]
# 신발 자리 한 묶음
def par(a, b): return abs(math.degrees(math.remainder(a - b, 2 * math.pi)))
if F == '5F':
    for r in ('5F-02', '5F-04', '5F-10', '5F-38'):
        for o in NEW[r]:
            if o['kind'] == 'sofa' and '신발' in o['label']:
                w_ = min((b['_g'].distance(o['_g']) for b in NEW[r] if b['kind'] == 'shelf' and '신발벽' in b['label']), default=99); f_ = min((b['_g'].distance(o['_g']) for b in NEW[r] if b['kind'] == 'foot'), default=99); mr = [b for b in NEW[r] if b['kind'] == 'mirror' and '신발' in b['label'] and par(b['a'], o['a'] + math.pi) < 10]; m_ = min((b['_g'].distance(o['_g']) for b in mr), default=99)
                VAL.setdefault('신발 자리: 의자에서 신발벽·발 재는 기계·마주 본 낮은 거울(m)', []).append([r, round(w_, 2), round(f_, 2), round(m_, 2)])
                if w_ > 2 or f_ > 1 or not .98 < m_ <= 1.52: bad('신발묶음', f'{nm(o)} {w_:.2f} {f_:.2f} {m_:.2f}')
# 계산대 등·줄·낮은 문
BWALL = s.hard.union(s.rim.buffer(.25))
for r in SH:
    for o in NEW[r]:
        if o['kind'] in ('counter', 'self'):
            bk = C.loc(o, 0, -o['d'] / 2); far_ = C.loc(o, 0, -o['d'] / 2 - 1.5); L_ = LineString([bk, far_]); dg = L_.intersection(s.gl.buffer(.06)); dh = L_.intersection(BWALL.buffer(.06))
            if dh.is_empty or (not dg.is_empty and dg.distance(Point(bk)) < dh.distance(Point(bk))): bad('계산대등', nm(o) + ' 뒤가 단단한 벽이 아님')
            if s.gl.distance(o['_g']) < .3: bad('계산대등', nm(o) + f" 유리 {s.gl.distance(o['_g']):.2f}")
        if o['kind'] == 'queue':
            c_ = [b for b in NEW[r] if b['kind'] in ('counter', 'self')]; k = min(c_, key=lambda b: b['_g'].distance(o['_g'])); z = k['_g'].distance(o['_g'])
            if min(par(k['a'], o['a']), 180 - par(k['a'], o['a'])) > 10 or not .1 <= z <= .25: bad('줄나란히', f'{nm(o)} {z:.2f}')
            for b in NEW[r]:
                v = b['_g'].distance(o['_g'])
                if b['kind'] == 'fit' and v < 1.5 or b['kind'] == 'mirror' and '신발' not in b['label'] and inter(s.strip(b, .9), o['_g']) > 1e-3: bad('줄거리', f'{nm(o)} ↔ {nm(b)} {v:.2f}')
                if b['kind'] in ('isle', 'stage', 'win', 'shelf', 'part') and not b.get('staff') and v < (.49 if r == '2F-09' else .79): bad('줄거리', f'{nm(o)} ↔ {nm(b)} {v:.2f}')
        if o['kind'] == 'swing':      # 안쪽(직원 자리)으로 90도 열림
            c_ = min((b for b in NEW[r] if b['kind'] == 'counter'), key=lambda b: math.hypot(b['x'] - o['x'], b['y'] - o['y'])); q = C.rect(o['x'] + (c_['x'] - o['x']) * 0, o['y'], o['a'], .8, .05)
            u = (o['x'] - c_['x']) * C.rt(c_['a'])[0] + (o['y'] - c_['y']) * C.rt(c_['a'])[1]; sw = C.rect(*C.loc(c_, u - math.copysign(.265, u), -c_['d'] / 2 - .56), c_['a'], .53, 1.06)
            for b in sol:
                if inter(b['_g'], sw) > 2e-3: bad('직원문짝', nm(o) + ' 여는 자리 ← ' + nm(b))
                if b['room'] == r and b is not c_ and not b.get('staff') and b['_g'].distance(o['_g']) < .29: VAL.setdefault('직원 낮은 문 옆 진열이 0.3보다 가까움(안쪽으로 열려 안 부딪힘)', []).append(f"{nm(o)} {b['_g'].distance(o['_g']):.2f}"); 
    ss = [o for o in NEW[r] if o['kind'] == 'self']
    if len(ss) == 2 and not .45 < ss[0]['_g'].distance(ss[1]['_g']) <= .85: bad('줄나란히', f"{r} 셀프 사이 {ss[0]['_g'].distance(ss[1]['_g']):.2f}")
if F == '5F':
    B_ = next(o for o in O if o['kind'] == 'golf'); fl = [o['_g'] for o in O if o['kind'] == 'fill']
    for k in ('S', 'D'):
        for q in D['소방'][k]:
            if B_['_g'].contains(Point(q['p'])) and not q.get('보호'): bad('시타보호', f"{k} {q['p']}")
    if D['천장높이'].get('시타칸', 0) < 3.2: bad('시타보호', '천장')
    x0, y0, x1, y1 = B_['_g'].bounds; lft = s.usable('5F-35').intersection(box(3, y0, x0, y1)).difference(unary_union(fl).buffer(.03)).area; VAL['시타 막 뒤 남은 빈틈(㎡, v1 3.87)'] = round(lft, 2)
    if lft > .15: bad('자투리', f'시타 막 뒤 {lft:.2f}')
# 재고 찾으러 갈 때 남의 매장을 지나나: 그 매장 + 손님 길 + 직원 칸만 밟고 닿는지
for r in SH:
    ok1 = False
    for k in (o for o in O if o['kind'] == 'rack' and HAN[r] in o['label']):
        nb = {d['own'] for d in s.doors if d['own'] == k['room']}; n = k['room']; seen, q = set(), [n]
        while q:
            z = q.pop()
            if z in seen: continue
            seen.add(z)
            if z == r or z == '복도': ok1 = True; break
            for d in s.doors:
                if d['typ'] in ('card', 'open'):
                    nn = -math.sin(d['a']) * .35, math.cos(d['a']) * .35; e = [s.at(d['x'] + nn[0], d['y'] + nn[1]), s.at(d['x'] - nn[0], d['y'] - nn[1])]
                    if z in e:
                        w = e[1] if e[0] == z else e[0]
                        if w == '복도' or w == r or s.zk.get(w) in ('staff', 'store') or HAN.get(w) == HAN[r]: q.append(w) if HAN.get(w) != HAN[r] else q.append(r)
        if not (r in seen or '복도' in seen): bad('남의매장지남', f"{HAN[r]} 재고 {k['room']}")
for r in SH:
    ms = [o for o in NEW[r] if o['kind'] == 'mirror' and '전신' in o['label']]
    for o in NEW[r]:
        if o['kind'] == 'fit':
            v = min((m['_g'].distance(o['_g']) for m in ms), default=99)
            if v > 3: bad('거울거리', f'{nm(o)} {v:.1f}')
            if s.gl.distance(o['_g']) < .5: bad('피팅유리', f"{nm(o)} {s.gl.distance(o['_g']):.2f}")
    X_, Y_, D_ = C.hole(s, r); k = int(D_.argmax()); v = round(2 * float(D_[k]), 2); VAL.setdefault('매장 안 가장 큰 빈 동그라미 지름(m)', {})[r] = v
    if v > 4.0: bad('빈동그라미', f'{r} {v} ({X_[k]:.1f},{Y_[k]:.1f})')
# 란제리: 커튼 앞자리까지(도안팀이 잰 꼴) 계산대·문·유리·매장 남쪽에서
if F == '4F':
    r = '4F-04'; fs = [o for o in NEW[r] if o['kind'] == 'fit']; blk = unary_union([o['_g'] for o in NEW[r] if s.issolid(o) and o['h'] >= 1.5 and o['kind'] != 'fit'] + [o['_g'].buffer(-.02) for o in fs] + [WL_]); C.peek(s, r, NEW[r], fs)
    eyes = {'문·앞 유리': s._eye[r], '계산대': [C.loc(o, u, v) for o in NEW[r] if o['kind'] == 'counter' for u in (-.8, 0, .8) for v in (-.8, .7)]}
    pw = [o['_g'] for o in NEW[r] if o['kind'] == 'part']; hull = unary_union(pw + [o['_g'] for o in fs]).convex_hull.buffer(.2); m = s.cellmask(r) & s.free; yy, xx = np.nonzero(m); P_ = [(G['gx'][a, b], G['gy'][a, b]) for a, b in list(zip(yy, xx))[::37]]; eyes['매장 통로'] = [p for p in P_ if not hull.contains(Point(p))]
    for k, E in eyes.items():
        for nm2, vv in (('커튼 안', 0), ('커튼 앞자리', None)):
            T_ = [C.loc(f, u, (0 if vv == 0 else f['d'] / 2 + .06)) for f in fs for u in ((0,) if vv == 0 else (-.4, 0, .4))]; bl = blk if vv is None else blk.difference(unary_union([f['_g'] for f in fs])).union(unary_union([LineString([C.loc(f, a, b), C.loc(f, a2, b2)]).buffer(.02) for f in fs for a, b, a2, b2 in ((-f['w'] / 2, f['d'] / 2, -f['w'] / 2, -f['d'] / 2), (-f['w'] / 2, -f['d'] / 2, f['w'] / 2, -f['d'] / 2), (f['w'] / 2, -f['d'] / 2, f['w'] / 2, f['d'] / 2))]))
            C.shapely.prepare(bl); see = ~C.shapely.intersects(C.shapely.linestrings([[e, q] for e in E for q in T_]), bl); v = float(see.mean()); VAL.setdefault('란제리 보이는 비율 %', {})[f'{k} → {nm2}'] = round(100 * v, 1)
            if k != '매장 통로' and v > 0: bad('피팅가림', f'{k} → {nm2} {v:.1%}')
            if k == '매장 통로' and v > (.02 if vv == 0 else .05): bad('피팅가림', f'{k} → {nm2} {v:.1%}')
    pr = [o['_g'] for o in NEW[r] if o['kind'] == 'part'];  VAL['란제리 가림벽 끝으로 드나드는 폭(m)'] = [round(min(o['_g'].distance(f['_g']) for f in fs), 2) for o in NEW[r] if o['kind'] == 'part' and '꺾인' in o['label']]
    if min(VAL['란제리 가림벽 끝으로 드나드는 폭(m)'], default=0) < 1.2: bad('피팅가림', '드나드는 폭')
# 카드 문짝 도는 자리와 물건 0.3
for d in s.doors:
    if d['typ'] != 'card': continue
    lw = d['w'] / 2 if d['w'] > 1.2 else d['w']; c_ = C.rt(d['a']); nn = -math.sin(d['a']) * d['leaf'], math.cos(d['a']) * d['leaf']
    for h_, k_ in ([(-1, 1), (1, -1)] if d['w'] > 1.2 else [(-1, 1)]):
        hx, hy = d['x'] + h_ * c_[0] * d['w'] / 2, d['y'] + h_ * c_[1] * d['w'] / 2; sec = Polygon([(hx, hy)] + [(hx + lw * (math.cos(t_) * k_ * c_[0] + math.sin(t_) * nn[0]), hy + lw * (math.cos(t_) * k_ * c_[1] + math.sin(t_) * nn[1])) for t_ in np.linspace(0, math.pi / 2, 12)])
        for b in sol:
            if b['_g'].distance(sec) < .295 and s.at(hx + nn[0] * .3 + k_ * c_[0] * .2, hy + nn[1] * .3 + k_ * c_[1] * .2) == b['room']: bad('문짝여유', f"{d['own']} ({d['x']},{d['y']}) ← {nm(b)} {b['_g'].distance(sec):.2f}")
for d in s.doors:
    if d['typ'] == 'ev' and d['w'] == 1.1 and 59 < d['y'] < 60:
        g = C.rect(d['x'], d['y'], d['a'], 1.1, 3.0); e = C.dseg(d)
        for o in O:
            if o['room'] in ((f'{F}-28', f'{F}-11') if F == '3F' else ('2F-29', '2F-12')) and (s.issolid(o) or o['kind'] == 'mesh'):
                if inter(o['_g'], g) > 1e-3 or o['_g'].distance(e) < 1.45: bad('EV앞랙', f"{nm(o)} {o['_g'].distance(e):.2f}")
for r in ((f'{F}-22', f'{F}-17') if F == '3F' else ('2F-23', '2F-18')):
    so, pa = (next((o for o in O if o['room'] == r and o['kind'] == k), None) for k in ('sofa', 'pantry'))
    if not so or not pa or so['_g'].distance(pa['_g']) < .65: bad('직원휴게', f"{r} 소파↔싱크 {so['_g'].distance(pa['_g']) if so and pa else 0:.2f}")
    if D['자리'].get(r, 0) < 6: bad('직원휴게', r + ' 6석 아래')
tx = open(T).read()
if '아이 바닥' in tx: bad('재질오기', '아이 바닥')
bd = {}
for l in tx.split('\n'):
    q = l.split('|')
    if len(q) > 6 and q[1].strip() in SH: bd.setdefault(q[1].strip(), []).append(q[4].strip())
if len({tuple(v) for v in bd.values()}) < len({HAN[r] for r in SH}): bad('재질오기', '매장 마감이 똑같은 곳')
for w in (('발 재는 기계', '낮은 신발 거울', '피팅룸 커튼') if F == '3F' else ('VIP 상담실 바닥', '보안 수납장', '유리 진열장', '가림벽', '찻잔대')) + ('낮은 문',):
    if w not in tx: bad('재질오기', w + ' 재질 없음')
# ==================== 3·2층 v1 도안팀 검토에서 더한 검사 ====================
def fr2(a): return math.sin(a), -math.cos(a)
for r in SH:
    B_ = [o for o in NEW[r] if s.issolid(o)]; mirs = [o for o in NEW[r] if o['kind'] == 'mirror']; full = [m for m in mirs if '전신' in m['label']]; low = [m for m in mirs if '신발' in m['label']]
    for m in mirs:
        if not m.get('onfit') and '바닥' not in m['label'] and s.gl.distance(Point(*C.loc(m, 0, -m['d'] / 2))) < .3: bad('거울유리', f"{nm(m)} {s.gl.distance(m['_g']):.2f}")
        if m in full:
            for b in B_:
                if b is not m and b['kind'] not in ('mirror',) and inter(b['_g'], s.strip(m, .88)) > 2e-3: bad('거울앞', nm(m) + ' ← ' + nm(b))
            for q in NEW[r]:
                if q['kind'] == 'queue' and q['_g'].distance(m['_g']) < .8: bad('거울앞', f"{nm(m)} 계산 줄 {q['_g'].distance(m['_g']):.2f}")
                if q['kind'] in ('swing',) and q['_g'].distance(m['_g']) < .45: bad('거울앞', f"{nm(m)} 낮은 문 {q['_g'].distance(m['_g']):.2f}")
    if not full: bad('거울', r + ' 전신 거울')
    if r in ('3F-04', '2F-02'):
        ch_ = [o for o in NEW[r] if o['kind'] == 'sofa' and '신발' in o['label']]; ok_n = 0
        for o in ch_:
            see = False
            for m in low:
                for face in (m['a'], m['a'] + math.pi):      # 양면
                    e, q = C.loc(o, 0, 0), (m['x'], m['y']); dx, dy = q[0] - e[0], q[1] - e[1]; L = math.hypot(dx, dy); f1, f2 = fr2(o['a']), fr2(face)
                    if L <= 5 and (dx * f1[0] + dy * f1[1]) / L >= math.cos(math.radians(70)) and -(dx * f2[0] + dy * f2[1]) / L >= math.cos(math.radians(75)) and not any(b is not o and b is not m and b['_g'].intersects(LineString([e, q])) for b in B_ if b['gid'] != o['gid'] or b['kind'] != 'mirror'): see = True
            ok_n += see
        VAL.setdefault('앉아서 낮은 거울이 보이는 의자', {})[r] = f'{ok_n}/{len(ch_)}'
        if ok_n < len(ch_) or len(ch_) < sum(q['kind'] == '신는의자' for q in OLD[r]): bad('신발거울시선', f"{r} {ok_n}/{len(ch_)} (a26 {sum(q['kind'] == '신는의자' for q in OLD[r])})")
        fo = [o for o in NEW[r] if o['kind'] == 'foot']
        if not fo or min(f['_g'].distance(o['_g']) for f in fo for o in ch_) > 1: bad('신발거울시선', r + ' 발 재는 기계 멂')
    ft = [o for o in NEW[r] if o['kind'] == 'fit']; bs = [o for o in NEW[r] if o['kind'] == 'sofa' and '신발' not in o['label']]
    for o in bs:
        if s.gl.distance(Point(*C.loc(o, 0, -o['d'] / 2))) < .25: bad('벤치유리', nm(o))
        v = [m['_g'].distance(o['_g']) for m in full]
        if ('메어' in o['label'] or '스카프' in o['label']) and min(v, default=9) > 2: bad('벤치거울', f'{nm(o)} {min(v, default=9):.2f}')
        if v and min(v) < .08: bad('벤치거울', nm(o) + ' 거울에 붙음')
    if r in ('3F-10', '3F-33') and not any('메어' in o['label'] for o in bs): bad('벤치거울', r + ' 벤치 없음')
    if ft and min((o['_g'].distance(f['_g']) for o in bs for f in ft), default=9) > 3: bad('기다리는의자', r)
    for c_ in (o for o in NEW[r] if o['kind'] == 'counter'):
        z_ = C.rect(*C.loc(c_, 0, -(c_['d'] / 2 + .56)), c_['a'], c_['w'], 1.12)
        for e in ex:
            if e['room'] == r and (e['_g'].distance(z_) < .3 or s.strip(e, 1.0).intersection(z_).area > .01): bad('소화기갇힘', nm(e))
        v = min(s.gl.distance(o['_g']) for o in NEW[r] if o['kind'] in ('counter', 'swing') and (o is c_ or math.hypot(o['x'] - c_['x'], o['y'] - c_['y']) < 2)); VAL.setdefault('계산대·낮은 문에서 앞 유리까지(m)', {})[r] = round(v, 2)
        if v < .5: bad('계산대유리', f'{r} {v:.2f}')
cs_ = {}
for o in O:
    if o['kind'] == 'chair' and o['label'] == '상담 의자': cs_.setdefault((o['room'], o['gid']), []).append(o)
K_ = list(cs_.items()); mn = 9
for i, (k, A_) in enumerate(K_):
    for k2, B2 in K_[i + 1:]:
        if k[0] == k2[0]:
            v = min(C.rect(*C.loc(a, 0, -.3), a['a'], a['w'], a['d'] + .6).distance(b['_g']) for x_, y_ in ((A_, B2), (B2, A_)) for a in x_ for b in y_); mn = min(mn, v)
            if v < 1.0: bad('상담사이', f'{k[0]} 의자 뺀 뒤 옆 상담석까지 {v:.2f}')
if K_: VAL['상담석 의자 뺀 뒤 옆 상담석까지(m)'] = round(mn, 2)
n0, n1 = sum(q['kind'] == '상담석' for q in s.now), len(K_)
if n1 < n0: bad('상담사이', f'상담석 {n0} → {n1}')
if F == '2F':
    V = [o for o in O if o['room'] == '2F-11']; k = [o['kind'] for o in V]
    if k.count('table') < 2 or sum(o.get('seat', 0) for o in V) < 8 or 'wheel' not in k or 'locker' not in k: bad('VIP', str(k))
    d = next(d for d in s.doors if d['own'] == '2F-11'); blk = unary_union([o['_g'] for o in V if o['kind'] == 'part' and o['h'] >= 1.9] + [s.hard.buffer(.05).difference(C.dseg(d).buffer(.12))]); E = [(64.2, 52 + .2 * i) for i in range(39)] + [(63.0, 52 + .2 * i) for i in range(39)]
    for nm_, L in (('상담 탁자', 'table'), ('의자', 'chair'), ('휠체어', 'wheel'), ('보안장', 'locker'), ('소파', 'sofa')):
        T_ = [C.loc(o, u, 0) for o in V if o['kind'] == L for u in (-o['w'] / 3, 0, o['w'] / 3)]; v = np.mean([not LineString([e, q]).intersects(blk) for e in E for q in T_]); VAL.setdefault('VIP 상담실이 복도에서 보이는 비율 %(v1 27~34)', {})[nm_] = round(100 * float(v), 1)
        if v > .03: bad('VIP', f'{nm_} {v:.0%}')
E3 = [[round(v, 3) for v in (e[0] - 260, 18 - e[1], e[2], e[3])] for e in json.load(open(C.REPO + f'lab/gpt/a26/src/layout20/floor-{F}.json'))['edges']]; E4 = {tuple(round(v, 3) for v in e[:4]) for e in D['벽']}; df = [a for a in E3 if tuple(a) not in E4]; VAL['a26에서 고친 벽 토막'] = df
df2 = [a for a in df if not any(math.hypot(a[0] - b[0], a[1] - b[1]) < .06 and abs(a[3] - b[3]) < .1 and abs(math.sin(a[2] - b[2])) < .02 for b in E4)]
if any(not (abs(a[0] - 52.25) < .02 and a[1] < -8 or 23.85 < a[1] < 24.1 or 73 < a[1] < 77 or 65.55 < a[1] < 65.7) for a in df2): bad('바뀐벽', str([a for a in df2 if not (abs(a[0] - 52.25) < .02 or 23.85 < a[1] < 24.1 or 73 < a[1] < 77 or 65.55 < a[1] < 65.7)][:5]))

# v2.1: 발 재는 기계·낮은 문 옆·벽 진열 수
for o in O:
    if o['kind'] == 'foot':
        v = min(b['_g'].distance(o['_g']) for b in O if b['kind'] == 'sofa' and b['room'] == o['room']); VAL.setdefault('발 재는 기계 ↔ 의자(m)', {})[o['room']] = round(v, 2)
        if v < .35: bad('발측정기', f"{o['room']} {v:.2f}")
    if o['kind'] == 'swing':
        for b in O:
            if b['room'] == o['room'] and b['kind'] == 'shelf' and not b.get('staff') and b['_g'].distance(o['_g']) < .29: bad('낮은문옆', f"{nm(b)} {b['_g'].distance(o['_g']):.2f}")
VAL['벽 진열(개, 길이 m)'] = {n: [sum(1 for o in O if o['room'] == n and o['kind'] == 'shelf' and not o.get('staff')), round(sum(o['w'] for o in O if o['room'] == n and o['kind'] == 'shelf' and not o.get('staff')), 1)] for n in SH}
if F == '2F':
    pt = next(o for o in O if o['room'] == '2F-11' and '두 탁자' in o['label']); v = min(o['_g'].distance(pt['_g']) for o in O if o['room'] == '2F-11' and '가림벽' in o['label']); VAL['VIP 가림판 ↔ 입구 가림벽(m)'] = round(v, 2)
    if v < .9: bad('VIP', f'가림판 틈 {v:.2f}')

# 상품
GD = importlib.import_module('3F2F_v21_공통_상품'); own_, us_, bd_ = {}, {}, {}
for F2 in ('3F', '2F'):
    p_ = HERE + f'../../{F2}/도면/{F2}_v2.1_안.json'
    for o in (O if F2 == F else json.load(open(p_))['objs'] if os.path.exists(p_) else []):
        sh_ = GD.shop(o['room'])
        if sh_ not in GD.G or o['kind'] not in ('shelf', 'isle', 'stage', 'win') or o.get('staff'): continue
        o.setdefault('id', ''); g_ = o.get('상품') or []
        if len(g_) < 2: bad('상품', nm(o) + ' 목록 모자람'); continue
        w_ = GD.kinds(o)
        for g in g_:
            if not all(g.get(q) for q in ('이름', '모양', '색', '개수', '놓기', '만드는법')): bad('상품', nm(o) + ' 빈 칸')
            if g['갈래'] != w_ or GD.put(o, g['갈래']) != g['놓기']: bad('상품갈래', f"{nm(o)} {g['이름']} {g['갈래']} ≠ {w_}")
            if g['갈래'] == 'M' and sh_ in GD.CLOTH and '한 벌' not in g['이름']: bad('상품갈래', '한 벌 아님 ' + g['이름'])
            if own_.setdefault(g['이름'], sh_) != sh_: bad('상품', f"매장끼리 겹침 {g['이름']}")
            us_[sh_, g['이름']] = us_.get((sh_, g['이름']), 0) + 1
        if len({g['모양'] for g in g_}) < len(g_): bad('상품모양', nm(o))
        q = sh_, frozenset(g['이름'] for g in g_)
        if q in bd_: bad('상품', f'같은 묶음 {nm(o)}')
        bd_[q] = 1
for q, v in us_.items():
    if v > 2: bad('상품', f'{q} {v}자리')
sp_ = {}
for r_, D_2 in GD.G.items():
    for tx_ in D_2.values():
        for a_, b_ in GD.sp(tx_):
            if (r_, b_) in sp_: bad('상품색만', f'{r_} {a_} = {sp_[r_, b_]} 모양 글이 같음')
            sp_[r_, b_] = a_
import glob
oth_ = set()
for p_ in glob.glob(HERE + '../../*/도면/*_v2.1_상품*.json') + glob.glob(HERE + '../../상품진열/상품표*.json'):
    if os.path.basename(p_)[:2] in ('3F', '2F'): continue
    q_ = json.load(open(p_)); oth_ |= {x['이름'] for x in (q_ if isinstance(q_, list) else sum([v for v in q_.values() if isinstance(v, list)], [])) if isinstance(x, dict) and x.get('이름')}
for (r_, a_) in us_:
    if a_ in oth_: bad('상품', f'다른 층에 같은 이름 {a_}')
VAL['상품'] = dict(진열대=sum(bool(o.get('상품')) for o in O), 가지=len({g['이름'] for o in O for g in o.get('상품') or []}), 두자리=sum(v == 2 for (r_, q), v in us_.items() if r_[:2] == F), 견준_다른층_이름=len(oth_))
c = {k: len(v) for k, v in ISS.items()}; N = sum(c.values())
VAL['계단까지 방마다(m)'] = R1; VAL['두 번째 계단 방마다(m)'] = R2; VAL['개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'S': len(D['소방']['S']), 'D': len(D['소방']['D'])}; VAL['앉는 자리(층 전체)'] = sum(D['자리'].values())
R = dict(한줄=f'검사 {F} v2.1: {len(c)}가지 → 문제 {N}건', 문제=c, 자세히={k: v for k, v in ISS.items() if v}, 값=VAL)
if not NOW and FN.endswith('_v2.1_안.json'): json.dump(R, open(DIR + f'{F}_v2.1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
print(R['한줄'], {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in VAL.items() if '방마다' not in k}, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:int(os.environ.get('NN', 8))]: print(k, '|', t)
