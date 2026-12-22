# 3·2층 v1 검사(5·4층 5F4F_v1_공통_검사.py 를 베껴 고침, 원본은 안 고침) — 안.json 좌표만 읽어 다시 잼. 쓰는 법: python3 3F2F_v1_공통_검사.py 3F|2F [다른 안.json]
# 한계: 걷는 격자 0.1 m라 거리 ±0.1~0.3 m, 3D 화면·문짝 움직임·곡면 집기 표면은 안 봄
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE)
import importlib; C = importlib.import_module('3F2F_v1_공통_부품'); import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
F = sys.argv[1]; DIR = HERE + f'../../{F}/도면/'; FN = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '지금' else DIR + f'{F}_v1_안.json'
NOW = len(sys.argv) > 2 and sys.argv[2] == '지금'
def now():
    """지금 게임(a26) 자료를 같은 자로 잼. 소화기 3곳은 commons.js가 실행 때 붙이는 자리(ChatGPT가 코드에서 읽은 좌표를 씀)"""
    s = C.Plan(F); L = [dict(q, _g=C.P(q), kind='x', k=q['kind'], label=q['kind'], gid=str(i)) for i, q in enumerate(s.now) if q['src'] != 'niches20']; s.objs = L; V = {}; nm = lambda q: f"{q['shop']} {q['id']} {q['k']}"
    def free(q, side=1, mx=2.0):
        for i in range(int(mx / .02), -1, -1):
            d = i * .02
            if d == 0: return 0.
            z = s.strip(q, d, side, .05)
            if z.difference(s.usable(q['room']).buffer(.02) if q['room'] in s.rooms else s.plate).area < .004 and not any(b is not q and b['_g'].intersection(z).area > .004 for b in L): return d
    V['피팅룸 앞 1.2 안 되는 곳'] = {nm(q): f for q in L if '탈의실' in q['k'] for f in [free(q)] if f < 1.18}
    V['계산대 앞 1.2 안 되는 곳'] = {nm(q): f for q in L if '계산대' in q['k'] for f in [free(q)] if f < 1.18}
    V['신발 의자 앞 1.0 안 되는 곳'] = {nm(q): f for q in L if '의자' in q['k'] and q['src'] == 'retail20' for f in [free(q)] if f < .98}
    V['휠체어 피팅룸'] = 0
    wl = s.hard.buffer(.055); V['벽 마감 속으로 들어간 매장 벽 진열'] = sum(q['src'] == 'retail20' and not q['shop'].endswith('BK') and q['k'].startswith(('벽', '신발벽')) and q['_g'].difference(s.usable(q['room']) if q['room'] in s.rooms else s.plate).area > .005 for q in L)
    V['피팅룸이 벽과 겹친 넓이㎡'] = {nm(q): round(q['_g'].difference(s.usable(q['room'])).area, 2) for q in L if '탈의실' in q['k']}
    bk_ = {}
    for q in L:
        if '계산대' in q['k']:
            v = 0
            while v < 2 and s.strip(q, v + .02, -1, .3).difference(s.usable(q['room'])).area < .003 and not any(b is not q and b['_g'].intersection(s.strip(q, v + .02, -1, .3)).area > .003 for b in L): v += .02
            bk_[nm(q)] = round(v, 2)
    V['계산대 뒤 물건·벽까지(m, 의자 0.44 놓고 남아야 함)'] = bk_
    bk = [q for q in L if q['shop'].endswith('BK') or q['src'] == 'support20']; ov = [(nm(a), nm(b), round(a['_g'].intersection(b['_g']).area, 2)) for i, a in enumerate(bk) for b in bk[i + 1:] if a['_g'].intersection(b['_g']).area > .01]; V['창고에서 겹친 가구'] = dict(쌍=len(ov), 넓이=round(sum(o[2] for o in ov), 2), 목록=ov)
    V['상담석 의자 앞뒤 1.0×3.0 안 비는 곳'] = [nm(q) for q in L if q['k'] == '상담석' and (C.rect(q['x'], q['y'], q['a'], 3.0, .9).difference(s.usable(q['room'])).area > .02 or any(b is not q and b['_g'].intersection(C.rect(q['x'], q['y'], q['a'], 3.0, .9)).area > .02 for b in L))]
    V['선반 없는 창고'] = [n for n in s.rooms if s.zk[n] == 'store' and not any(q['room'] == n and q['k'] in ('창고칸', 'stock') for q in L)]
    if F == '2F': V['VIP 상담실 가구'] = sum(q['room'] == '2F-11' for q in L)
    s.grid(); g = s.graph(.3); st = np.sort(np.stack([s.dist(g, [p]) for p in s.stairs().values()]), axis=0); ex = s.dist(g, [(15.1, 61.1), (64.9, 61.11 if F == "3F" else 58.01), (44.25, -0.5)], .5)
    for t_, D_ in (('가까운 계단까지', st[0]), ('둘째 계단까지', st[1]), ('소화기까지', ex)):
        w = {}
        for n in s.rooms:
            if s.zk[n] in ('shop', 'store', 'staff', 'corridor'): m = s.cellmask(n) & np.isfinite(D_); w[n] = round(float(D_[m].max()), 1) if m.any() else None
        k = max((n for n in w if w[n]), key=lambda n: w[n]); V[t_ + ' 가장 먼(m)'] = [w[k], k]; V[t_ + ' 방마다'] = w
    V['json에 없음(게임이 실행 때 만듦: 화장실 기구·피팅 거울과 커튼·소화기 3·소화전 2·스프링클러·감지기)'] = dict(safety18=len(s.A['safety18']) if s.A['safety18'] else 0)
    json.dump(V, open(DIR + f'{F}_지금_잰값.json', 'w'), ensure_ascii=False, indent=1); print(F, '지금', json.dumps({k: v for k, v in V.items() if '방마다' not in k}, ensure_ascii=False))
if NOW: now(); sys.exit()
D = json.load(open(FN)); s = C.Plan(F); A = s.A; s.doors = D['문']; s.objs = D['objs']
for o in s.objs: o['_g'] = Polygon(o['poly']); o.setdefault('id', '')
O = s.objs; ISS, VAL = {}, {}
D = json.load(open(FN)); s = C.Plan(F); A = s.A; s.doors = D['문']; s.objs = D['objs']
for o in s.objs: o['_g'] = Polygon(o['poly']); o.setdefault('id', '')
O = s.objs; ISS, VAL = {}, {}
KEYS = '겹침 방밖 판밖 문앞 의자빼기 의자마주 진열앞 섬사이 계산대 계산줄 모서리 휠체어 휠체어크기 못가는곳 피난 둘째계단 소화기거리 소화기앞 소화전 스프링클러 감지기 유도등 코어맞음 직원EV EV홀 EV앞 에스컬앞 화장실 낮은세면대 장애인화장실 빈방 창고 매장이름 방모양 유리그대로 용도글자 복도폭 가구높이 재질표 사람 문포켓 셔터줄 비상조명 시각경보 간판 매단판 EV앉은뒤 휑함 화장실폭 피팅룸 휠체어피팅 피팅가림 거울 신발의자 도난기둥 유리앞높은진열 문짝 경보유리 매단방향 VIP 상담석 바뀐벽 앉은사이'.split()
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
    if o['kind'] in ('shopsign', 'hang', 'shutter', 'guide', 'turn', 'wicket', 'post'): continue
    wc = o.get('src') == 'wc13'; lim = {True: .06}.get(wc, .003); u = s.usable(o['room']).buffer(lim if not o.get('wall') else .06)
    if o['_g'].difference(u).area > 2e-3: bad('방밖', f"{nm(o)} {o['_g'].difference(u).area:.3f}")
    if o['_g'].difference(s.plate.buffer(.02)).area > 1e-3: bad('판밖', nm(o))
# 기둥
for x, y in s.col:
    for o in sol:
        if Point(x, y).distance(o['_g']) < .33: bad('겹침', '기둥 × ' + nm(o))
# 문 앞: 트인 입구 1.2, 카드 문 0.9, 방화문 1.4, 승강기 2.2(비상 1.4), 양쪽
for d in s.doors:
    dep = {'open': 1.48, 'card': .9, 'fire': 1.4, 'wc': 1.4, 'ev': 2.2, 'shaft': .7}[d['typ']]; g = C.rect(d['x'], d['y'], d['a'], d['w'], 2 * dep)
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
        w = [inter(b['_g'], q) for b in sol if b is not o and b['gid'] != o['gid']]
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
    if not o.get('기둥'):
        m_ = C.loc(o, 0, -o['d'] / 2)
        if 5 <= m_[0] <= 75 and m_[1] <= 67 and s.plate.exterior.distance(Point(m_)) < .35: bad('소화기앞', nm(o) + ' 남쪽 바깥 곡면(게임에선 유리 난간)')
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
    for k, i, n, p in (json.load(open(C.REPO + 'lab/gpt/in/1F/도면/1F_지금.json'))['data'] if f == '1F' else json.load(open(C.REPO + f'lab/gpt/a26/src/layout20/floor-{f}.json')))['cores']: q[(k, i, n)] = C.poly(p)      # 1층은 json이 없어 게임 코드로 뽑은 1F_지금.json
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
    if ('남' in n) and '낮은 세면대' not in fx: bad('낮은세면대', n)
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
for o in sol:
    if o['h'] > (3.01 if o['kind'] == 'net' else 2.6): bad('가구높이', nm(o))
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
    if len(q) != 1: bad('계산줄', r)
    for o in q:
        if min(o['_g'].distance(b['_g']) for b in cs) > 3.6: bad('계산줄', f"{r} 계산대까지 {min(o['_g'].distance(b['_g']) for b in cs):.1f}")
        for b in sol:
            if b['kind'] not in ('counter', 'self') and inter(b['_g'], o['_g'].buffer(.3)) > 2e-3: bad('계산줄', nm(o) + ' 옆 0.3 ← ' + nm(b))
        for d in s.doors:
            if inter(o['_g'], C.rect(d['x'], d['y'], d['a'], d['w'], 2.0)) > .01: bad('계산줄', nm(o) + ' 문 앞')
    g = [o for o in NEW[r] if o['kind'] == 'gate']; w = math.hypot(g[0]['x'] - g[1]['x'], g[0]['y'] - g[1]['y']) - .12 if len(g) == 2 else 0
    if w < 1.8: bad('도난기둥', f'{r} {len(g)}개 {w:.2f}')
    if sum('신발' in str(x) for q in OLD[r] for x in (q['kind'],)) >= 2:
        st_ = [o for o in NEW[r] if o['kind'] == 'sofa' and '신발' in o['label']]; VAL.setdefault('신발 신어 보는 자리', {})[r] = sum(o['seat'] for o in st_)
        if not st_ or not any(o['kind'] == 'mirror' and '신발' in o['label'] for o in NEW[r]) or not any('발 재는' in o['label'] for o in NEW[r]): bad('신발의자', r)
    il = [o for o in NEW[r] if o['kind'] in ('isle', 'stage')]; ot = [o for o in NEW[r] if s.issolid(o) and o['kind'] not in ('ext', 'fire', 'gate', 'mirror')]
    for a in il:
        for b in ot:
            if a['gid'] != b['gid'] and a['_g'].distance(b['_g']) < (.98 if b['kind'] in ('win',) else 1.17): bad('섬사이', f"{nm(a)} ↔ {nm(b)} {a['_g'].distance(b['_g']):.2f}")
    for o in NEW[r]:
        if o['kind'] in ('shelf', 'win') and o['h'] > 1.21 and s.gl.distance(Point(*C.loc(o, 0, -o['d'] / 2))) < .15: bad('유리앞높은진열', nm(o))
    cv = lambda L: round(100 * unary_union(L).area / s.rooms[r].area); VAL.setdefault('바닥 덮은 % (a26 → v1)', {})[r] = [cv([C.P(q) for q in OLD[r]]), cv([o['_g'] for o in ot] + [o['_g'] for o in NEW[r] if o['kind'] == 'golf'])]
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
    return n, m
# 문짝이 돌고 나서 물건까지 0.3 이상 남는 쪽이 있는지(창고 문짝↔선반 끼임)
for d in s.doors:
    if d['typ'] == 'card':
        sd, v, rm = C.leafside(s, d); VAL.setdefault('여닫이 문짝 끝 ↔ 물건(m)', {})[d['own'] + f"@{d['x']:.0f}"] = min(v, 9)
        if v < .3 or d.get('leaf') != sd: bad('문짝', f"{d['own']} 여유 {v}")
for q in D['소방']['시각경보기']:
    p = Point(q['p']); 
    if s.gl.distance(p) < .15 or s.hard.distance(p) > .2: bad('경보유리', f"{q['room']} {q['p']} 유리 {s.gl.distance(p):.2f} 벽 {s.hard.distance(p):.2f}")
dy = {}
for d in s.doors:
    if d['typ'] == 'open' and d['own'] in D['칸']: dy.setdefault(D['칸'][d['own']]['이름'].split('(')[0].strip(), []).append(d['y'])
for o in O:
    if o['kind'] == 'hang':
        for n in o['북쪽']:
            if n not in o['label'].split(' / ')[0] or max(dy[n]) < o['y']: bad('매단방향', nm(o) + n)
        for n in o['남쪽']:
            if n not in o['label'].split(' / ')[1] or min(dy[n]) > o['y']: bad('매단방향', nm(o) + n)
        sd = {D['칸'][d['own']]['이름'].split('(')[0].strip() for d in s.doors if d['typ'] == 'open' and d['own'] in D['칸'] and (abs(d['x'] - 40) < 3 or (d['x'] < 40) == (o['x'] < 40))}
        if sd - set(o['북쪽']) - set(o['남쪽']): bad('매단방향', nm(o) + ' 빠진 매장 ' + str(sd))
n0, n1 = sum(q['kind'] == '상담석' for q in s.now), sum(o['kind'] == 'table' and o['label'].startswith('상담 탁자 0.8') for o in O); VAL['상담석 a26 → v1'] = [n0, n1]
if n1 < n0: bad('상담석', f'{n0} → {n1}')
if F == '2F':
    V = [o for o in O if o['room'] == '2F-11']; k = [o['kind'] for o in V]
    if k.count('table') < 2 or sum(o.get('seat', 0) for o in V) < 8 or 'wheel' not in k or 'locker' not in k or 'part' not in k: bad('VIP', str(k))
    c = next(o for o in O if o['room'] == '2F-09' and o['kind'] == 'chair')
    if not s.rooms['2F-09'].contains(c['_g']): bad('VIP', 'ISQUELLE 직원 의자 밖')
# 마주 앉은 사이: 앉는 면 앞 0.45(무릎) + 0.3 안에 다른 물건(탁자 빼고)
for o in O:
    if o['kind'] in ('sofa', 'bench'):
        q = s.strip(o, .75)
        for b in sol:
            if b is not o and b['room'] == o['room'] and inter(b['_g'], q) > 2e-3: bad('앉은사이', nm(o) + ' ← ' + nm(b))
E3 = [[round(v, 3) for v in (e[0] - 260, 18 - e[1], e[2], e[3])] for e in json.load(open(C.REPO + f'lab/gpt/a26/src/layout20/floor-{F}.json'))['edges']]; E4 = [[round(v, 3) for v in e[:4]] for e in D['벽']]
df = [a for a, b in zip(E3, E4) if a != b]; VAL['a26과 다른 벽 토막'] = df
if len(E3) != len(E4) or len(df) != 2 or any(abs(a[0] - 52.25) > .02 for a in df): bad('바뀐벽', str(df))
for n in D['코어']:
    if f'| {n} |' not in tx: bad('재질표', n)
if '층 색' not in tx: bad('재질표', '층 색')
for r in SH:
    ft = [o for o in NEW[r] if o['kind'] == 'fit']
    if ft:
        n_, m_ = peek(r, [o for o in NEW[r] if s.issolid(o)], ft); q0 = [dict(q, kind='fit' if '탈의실' in q['kind'] else 'counter' if q['kind'] == '계산대' else 'x', _g=C.P(q)) for q in OLD[r]]; n0, m0 = peek(r, q0, [q for q in q0 if q['kind'] == 'fit']); VAL.setdefault('커튼 열 때 밖·계산대에서 보이는 비율 %(a26 → v1)', {})[r] = [round(100 * n0 / m0), round(100 * n_ / m_)]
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
        if inter(b['_g'], s.strip(o, 1.2)) > 1e-3 or inter(b['_g'], s.strip(o, 1.2, -1)) > 1e-3: bad('셔터줄', '옆 방화문 앞 ' + nm(b))
for o in O:
    if o['kind'] == 'swing' and any(inter(b['_g'], o['_g']) > 4e-3 for b in sol if b['kind'] != 'counter'): bad('계산대', nm(o) + ' 막이 겹침 ' + str([nm(b) for b in sol if inter(b['_g'], o['_g']) > 4e-3 and b['kind'] != 'counter']))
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
LOW = {'3F-04': 18, '2F-02': 15, '2F-31': 17, '2F-09': 17}      # 앉아 신어 보거나 상담하는 매장·20㎡ 매장: 섬 사이 1.2 m를 지키면 더 못 놓음. 까닭을 적고 낮춘 값(숨기지 않고 아래 값에 남김)
for n, v in [(n, q[1]) for n, q in VAL['바닥 덮은 % (a26 → v1)'].items()]:
    if s.zk[n] == 'shop' and v < 20: VAL.setdefault('20 %에 못 미치는 매장(예외로 둠)', {})[n] = v
    if s.zk[n] == 'shop' and v < LOW.get(n, 20): bad('휑함', f'{n} {v}%')
# 화장실: 가림벽 옆 1.2, 세면대 깊이 0.5
for n, c in s.core.items():
    if c['kind'] == 'wc' and '장애인' not in n:
        sc = next(o for o in O if o['room'] == n and o['kind'] == 'screen'); xs = [p[0] for p in sc['poly']]; b_ = c['g'].bounds; y_ = sc['y']; w = max(min(xs) - b_[0], b_[2] - max(xs)) - .055
        VAL.setdefault('화장실 가림벽 옆 폭(m)', {})[n] = round(w, 2)
        if w < 1.15: bad('화장실폭', f'{n} {w:.2f}')
        if any(o['d'] < .49 for o in O if o['room'] == n and o['kind'] == 'basin'): bad('화장실폭', n + ' 세면대 깊이')
c = {k: len(v) for k, v in ISS.items()}; N = sum(c.values())
VAL['계단까지 방마다(m)'] = R1; VAL['두 번째 계단 방마다(m)'] = R2; VAL['개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'S': len(D['소방']['S']), 'D': len(D['소방']['D'])}; VAL['앉는 자리(층 전체)'] = sum(D['자리'].values())
R = dict(한줄=f'검사 {F} v1: {len(c)}가지 → 문제 {N}건', 문제=c, 자세히={k: v for k, v in ISS.items() if v}, 값=VAL)
if not NOW and FN.endswith('_v1_안.json'): json.dump(R, open(DIR + f'{F}_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
print(R['한줄'], {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in VAL.items() if '방마다' not in k}, ensure_ascii=False))
for k, v in ISS.items():
    for t in v[:int(os.environ.get('NN', 8))]: print(k, '|', t)
