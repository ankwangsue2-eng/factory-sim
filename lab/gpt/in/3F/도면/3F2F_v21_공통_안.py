# 3층(여성 컨템포러리·슈즈·핸드백)·2층(해외 명품·시계·주얼리·VIP 상담실) v2 정식 도면(도안팀 v1 검토 3F-D1~D7·2F-D1~D7 고침) — 두 층 한 벌. 부르는 곳: 3F_v2.1_안.py · 2F_v2.1_안.py → make('3F') / make('2F')
# 바탕 a26 floor-NNF.json(읽기만). 틀 = 5·4층 v2(12/22 21:58 판)를 베껴 고침. 방·큰 벽·매장 이름·유리 그대로. 사람 0명
import sys, os, math, importlib.util, json, time
import numpy as np
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def load(n):
    sp = importlib.util.spec_from_file_location('m32' + str(abs(hash(n))), HERE + f'3F2F_v21_공통_{n}.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = load('부품'); GD = load('상품'); pi = math.pi; H = pi / 2; T0 = [time.process_time()]
def TT(n):
    if os.environ.get('TT'): print(n, round(time.process_time() - T0[0], 1), flush=True)
KIND = {'계산대': ('counter', 'counter'), '탈의실': ('fit', 'cloth'), '벽행거': ('shelf', 'cloth'), '벽선반': ('shelf', 'wood'), '벽선반(가방)': ('shelf', 'wood'), '신발벽': ('shelf', 'shoe'), '벽장(유리)': ('shelf', '#BFD3DA'),
        '평대': ('isle', 'wood'), '평대(소품)': ('isle', 'wood'), '이단평대': ('isle', 'wood'), '일자행거': ('isle', 'cloth'), '사방행거': ('isle', 'cloth'), '양면곤도라': ('isle', 'cloth'), '신발평대': ('isle', 'shoe'), '진열장(유리)': ('isle', '#BFD3DA'), '시계진열장': ('isle', '#BFD3DA'),
        '마네킹받침': ('stage', '#E8DDD0'), '포컬받침': ('stage', '#E8DDD0'), '트렁크받침': ('stage', '#E8DDD0'), '신는의자': ('sofa', 'bench'), '상담석': ('cset', 'wood'), '창고칸': ('rack', 'rack'), '벽쪽2인석': ('x', 'wood')}
NN = ('02', '04', '07', '10', '19', '30', '33', '35', '38', '39')      # 자리 이름(3층 번호). 2층은 M2로 바꿈
M2 = {'02': '02', '04': '04', '07': '07', '10': '09', '19': '20', '30': '31', '33': '34', '35': '36', '38': '39', '39': '40', '03': '03', '05': '05', '20': '21', '36': '37', '37': '38', '41': '42', '42': '43', '81': '81', '83': '83', '17': '18', '22': '23', '28': '29', '11': '12'}
FIT = {'3F': {'02': (58.356, -5.412), '07': (74.6, 38.86), '19': (30.42, 69.5), '30': (9.12, 55.12), '35': (8.735, 9.017), '38': (32.67, -6.57), '39': (25.682, -7.579)},
       '2F': {'07': (75.4, 38.86), '19': (30.42, 69.5), '33': (9.63, 33.42), '38': (32.67, -6.57), '39': (25.682, -7.579)}}
FC_ = {('2F', '07'), ('2F', '33')}      # 휠체어 칸 하나만(2.4 자리)
def make(F):
    OUT = C.REPO + f'lab/gpt/in/{F}/도면/'; N3 = F == '3F'; s = C.Plan(F); s.keep_doors()
    z = lambda n: n if N3 else M2.get(n, n); R_ = lambda n: f'{F}-{z(n)}'
    N = {(o['shop'], o['id']): o for o in s.now}; SH = [R_(n) for n in NN]; done = set(); NAME = {q['id']: q['name'].strip() for q in s.A['retail20']}; AT = {R_(n): n for n in NN}
    def raw(q, new=None, **kw):
        k, c = KIND[q['kind']]; o = s.mk(q['room'], k, q['kind'], q['w'], q['d'], q['h'], q['x'], q['y'], q['a'], c, id=q['id'], src=q['src'], shop=q['shop'], sku=q['sku'], n=q['n'], new=new); o.update(kw); return o
    def add(n, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, solidwall=False, **kw):
        o = s.mk(n if n in s.rooms else R_(n), kind, lab, w, d, h, x, y, a, col, new=new, **kw)
        return s.wall(o, front=front, R=R + (0 if solidwall else 2), must=must, solidwall=solidwall) if wall else s.settle(o, front, R=R, must=must)
    farg = lambda m: (lambda o: s.gl.distance(C.P(o)) >= m)
    # ===== 1. 피팅룸: 단단한 벽에 등, 앞 유리에서 0.8, 휠체어 칸 1.9(안 회전 1.5) + 보통 칸 1.7 =====
    fits = {}; WLB = '휠체어 피팅룸(겹 커튼 문 1.0, 접이 의자·손잡이·거울·호출 단추)'
    for q in s.now:
        if q['kind'] != '탈의실': continue
        n = AT[q['shop']]; done.add((q['shop'], q['id'])); x, y = FIT[F][n]; r = None
        for w in ((1.9,) if (F, n) in FC_ or n == '39' else (3.6, 1.9)):
            for sg in (1, -1):
                o = raw(q, new=1, w=w, d=2.0, x=x - C.fr(q['a'])[0], y=y - C.fr(q['a'])[1])
                P_ = [dict(u=sg * (w / 2 - .95), v=0, w=1.9, d=2.0, h=2.4, kind='fit', label=WLB, col=C.COL['cloth'])] + ([dict(u=-sg * (w / 2 - .85), v=0, w=1.7, d=2.0, h=2.4, kind='fit', label='피팅룸(겹 커튼, 안쪽 거울)', col=C.COL['cloth'])] if w > 3 else [])
                r = s.wall(o, front=1.5, R=5, step=.08, solidwall=True, parts=P_, must=False, accept=farg(.8))
                if r: break
            if r: break
        if not r: s.log.append(f'피팅 못 놓음 {q["shop"]}'); continue
        f = next(b for b in s.objs if b['gid'] == r['gid'] and '휠' in b['label']); fits[n] = r
        s.put(s.mk(o['room'], 'turn', '휠체어 피팅 앞 회전 Ø1.5(비움)', 1.5, 1.5, 0, *C.loc(f, 0, f['d'] / 2 + .77), 0, '#FFFFFF', mark=True, new=1)); s.claims.append((C.rect(*C.loc(f, 0, f['d'] / 2 + .77), 0, 1.5, 1.5), r['gid']))
    TT(1)
    for cx, cy, a in ((13.9, 46.3, H), (13.9, 28.3, H), (67.9, 46.3, -H)):      # 에스컬 옆은 앞이 다 유리라 기둥에 붙인 소화기
        fx, fy = C.fr(a); o = s.mk('복도', 'ext', 'ABC 소화기함(기둥에 붙임)', .4, .1, 1.28, cx + fx * .38, cy + fy * .38, a, 'fire', wall=True, tag='ABC', 기둥=1); s.put(o); s.claims.append((s.strip(o, 1.0), o['gid']))
    s.firenet(only='소화전', hyd=23.6); TT(2)
    def combo(n, w, d, x, y, front, R, accept=None, kind='shelf', solid=True, st=.06):      # 여러 가구 한 벌의 자리(네모)를 벽에 붙여 찾고, 네모만 돌려줌
        o = s.mk(R_(n), kind, '한 벌 자리', w, d, 2.0, x, y, 0, 'wood'); m0 = len(s.objs), len(s.claims)
        if not s.wall(o, front=front, R=R, solidwall=solid, must=False, step=st, accept=accept): return None
        del s.objs[m0[0]:], s.claims[m0[1]:]; g = f'c{len(s.claims)}'; s.claims.append((C.P(o), g))
        if front: s.claims.append((s.strip(o, front), g))
        o['cg'] = g; return o
    def kid(o, kind, lab, u, v, w, d, h, col, da=0, **kw):
        x, y = C.loc(o, u, v - o['d'] / 2 + d / 2 if da == 0 else v - o['d'] / 2); k = s.mk(o['room'], kind, lab, w, d, h, x, y, o['a'] + da, col, **kw); s.put(k); return k
    # ===== 2. 계산대 한 벌: 벽 → (수납 0.3) → 직원 1.12(의자 0.44 + 빼기 0.6) → 계산대 → 줄(정면, 나란히) =====
    def qr(o): return C.rect(*C.loc(o, 0, o['d'] / 2 + .6), o['a'], 1.8, .9)
    def qclaim(Q, m=.85): s.claims.append((s.clip(Q['_g'].buffer(m), Q['room']), Q['gid']))
    def awd(n, o):      # 입구에서 떨어짐: 줄 2.0, 계산대 1.8
        d = next(d for d in s.doors if d['own'] == R_(n) and d['typ'] == 'open'); e = C.dseg(d); return e.distance(qr(o)) >= 2.0 and e.distance(C.P(o)) >= 1.8
    far = lambda n, gap, gg: (lambda o: awd(n, o) and s.gl.distance(C.P(o)) >= gg and all(f['_g'].distance(qr(o)) >= .85 for f in s.objs if f['room'] == R_(n) and s.issolid(f) and f['kind'] not in ('ext', 'fire')) and all(s.strip(o, 1.05).distance(f['_g']) >= gap for f in s.objs if f['room'] == R_(n) and f['kind'] == 'fit'))
    CN = {}
    def gates(c, sides):
        for sd in sides: s.put(s.mk(c['room'], 'swing', '직원용 낮은 문(높이 1.0, 두 짝, 안쪽으로 열림)', 1.06, .05, 1.0, *C.loc(c, sd * (c['w'] / 2 - .03), -(c['d'] / 2 + .56)), c['a'] + H, '#A98467', mark=True, new=3))
    def clerk(c, u=0): s.put(s.mk(c['room'], 'chair', '계산대 직원 의자', .44, .44, .85, *C.loc(c, u, -(c['d'] / 2 + .05 + .22)), c['a'], 'seat', gid=c['gid'], pull=.6, staff=1, new=3))
    for q in sorted(s.now, key=lambda q: q['shop']):
        if q['kind'] != '계산대': continue
        n = AT[q['shop']]; done.add((q['shop'], q['id'])); o = None; w = q['w']
        if q['shop'] == '2F-09':      # 20㎡ 매장: 북벽에 붙여 문 하나, 줄은 2명
            c = s.put(s.mk(q['shop'], 'counter', '계산대', 1.4, .6, .95, 70.52, 51.36, -H, 'counter', new=3, id=q['id'], shop=q['shop'], src=q['src'])); CN[n] = c; clerk(c, -.3); gates(c, (-1,) if C.loc(c, -1, 0)[1] < 51 else (1,)); s.claims.append((C.rect(71.38, 51.36, -H, 1.4, 1.12), c['gid']))
            Q = s.put(s.mk(q['shop'], 'queue', '계산 줄 1.2×0.6(2명)', 1.2, .6, 0, *C.loc(c, 0, .3 + .15 + .3), -H, '#CFE8FF', mark=True, new=3)); Q['of'] = q['id']; qclaim(Q, .5); continue
        x, y = q['x'] - 1.4 * C.fr(q['a'])[0], q['y'] - 1.4 * C.fr(q['a'])[1]
        for W, st, fr, gap, gg in ((w + .66, .3, 1.9, 1.5, .8), (w + .66, 0, 1.9, 1.5, .8), (w + .1, .3, 1.9, 1.5, .8), (w + .1, 0, 1.9, 1.5, .8), (2.1, 0, 1.9, 1.5, .8), (w + .1, 0, 1.25, 1.5, .8), (2.1, 0, 1.25, 1.2, .8), (1.9, 0, 1.25, 1.2, .8), (1.9, 0, 1.25, 1.0, .8), (1.9, 0, 1.25, 1.0, .5)):
            o = combo(n, W, st + 1.12 + q['d'], x, y, fr, 14 if fr > 1.3 else 25, far(n, gap, gg))
            if o: break
        if not o: s.log.append(f"계산대 못 놓음 {q['shop']} {q['id']}"); continue
        w = min(w, W - .02); c = kid(o, 'counter', '계산대', 0, st + 1.12, w, q['d'], q['h'], 'counter', new=3, id=q['id'], shop=q['shop'], src=q['src'], both=1); CN[n] = c; clerk(c); gates(c, (-1, 1)); c['wd'] = [round(W, 2), st, fr]
        if st:
            for j in (-1, 1): kid(o, 'shelf', '계산대 뒤 직원 수납(포장재·예비 재고)', j * w / 4, 0, w / 2 - .01, .3, 2.0, '#D9D2C4', staff=1, new=3)
        Q = kid(o, 'queue', '계산 줄 1.8×0.9(3명)', 0, st + 1.12 + q['d'] + .15, 1.8, .9, 0, '#CFE8FF', mark=True, new=3); Q['of'] = q['id']; qclaim(Q)
    TT(3)
    # ===== 4. 도난 방지 기둥: 문 양쪽 1.05(사이 1.98) =====
    for sh in SH:
        d = next(d for d in s.doors if d['own'] == sh and d['typ'] == 'open'); n = -math.sin(d['a']), math.cos(d['a']); c = C.rt(d['a']); g = s.rooms[sh]
        if not g.contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)): n = -n[0], -n[1]
        for j, k in enumerate((-1, 1)): th = sh == '3F-10'; s.settle(s.mk(sh, 'gate', '도난 방지 기둥' + ('(문설주에 붙인 얇은 것)' if th else ''), .12, .05 if th else .35, 1.5, d['x'] + c[0] * k * 1.05 + n[0] * (.085 if th else .3), d['y'] + c[1] * k * 1.05 + n[1] * (.085 if th else .3), math.atan2(n[0], -n[1]), 'dark', new=4), R=.25, keep=False)
    # ===== 5. VIP 상담실(2층): 입구 안쪽에 2.0 m 가림벽(ㄱ자) — 트인 입구는 a26 그대로 =====
    if not N3:
        V = '2F-11'
        s.put(s.mk(V, 'part', '입구 가림벽(불투명, 높이 2.0)', 3.4, .08, 2.0, 67.14, 55.6, H, '#5B4636', new=2)); s.put(s.mk(V, 'part', '입구 가림벽 꺾인 끝(높이 2.0)', 1.52, .08, 2.0, 66.33, 57.26, 0, '#5B4636', new=2)); s.claims.append((box(65.56, 53.9, 67.1, 57.2), 'vipin'))
        for lab, cy, wh in (('A', 54.6, 1), ('B', 57.35, 0)):
            x = 68.78; s.put(s.mk(V, 'table', f'상담 탁자 {lab} 1.6×0.85(탁상 거울·서랍)', 1.6, .85, .74, x, cy, H, 'wood', new=2, gid='vip' + lab)); s.claims.append((box(x - 1.55, cy - .82, x + 1.6, cy + .82), 'vip' + lab))
            s.put(s.mk(V, 'chair', '상담 직원 의자', .5, .5, .85, x - .425 - .3, cy, H, 'seat', new=2, pull=.6, gid='vip' + lab, seat=1))
            for dy in ((.52,) if wh else (-.4, .4)): s.put(s.mk(V, 'chair', '손님 의자', .5, .5, .85, x + .425 + .3, cy + dy, -H, 'seat', new=2, pull=.6, gid='vip' + lab, seat=1))
            if wh: s.put(s.mk(V, 'wheel', '휠체어 자리 0.9×1.3', .9, 1.3, 0, x + .425 + .45, cy - .4, -H, '#FFFFFF', mark=True, wheel=1, new=2, gid='vip' + lab))
        s.put(s.mk(V, 'part', '가림판 1.75(두 탁자 사이)', 2.1, .06, 1.75, 69.25, 55.98, 0, '#8C7A66', new=2))
        add(V, 'locker', '보안 수납장(잠금) 2.4×0.45', 2.4, .45, 2.0, 69.4, 59.3, 0, '#5B5148', front=.8, wall=True, R=-1.2, new=2)
        for y in (54.0, 57.4): add(V, 'sofa', '기다리는 2인 소파', 1.4, .75, .75, 71.6, y, -H, 'seat', front=.6, wall=True, R=-1.2, new=2, seat=2)
        add(V, 'pantry', '생수·찻잔 내는 대(물은 병으로)', .8, .45, .9, 71.7, 55.7, -H, 'wood', front=.7, wall=True, R=-1.2, new=2); add(V, 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, 70.4, 52.2, 0, '#CFE0E8', front=.9, wall=True, new=2, R=-1.2, wallfix=1)
        add(V, 'plant', '화분', .44, .44, 1.2, 71.5, 52.6, 0, 'plant', R=1.0, new=2)
    # ===== 6. 구두 신는 의자: 등 맞댄 한 쌍 + 앞에 바닥 거울(양면, 기울임) =====
    def seats(n, SR, gap=(1.1, 1.2, 1.35)):
        qs = [q for q in s.now if q['kind'] == '신는의자' and q['shop'] == R_(n)]; used, S_ = set(), []
        for q in qs:
            if q['id'] in used: continue
            p = next((b for b in qs if b is not q and b['id'] not in used and math.hypot(b['x'] - q['x'], b['y'] - q['y']) < .65), None); used |= {q['id']} | ({p['id']} if p else set())
            for b in (q, p):
                if b: done.add((q['shop'], b['id']))
            d_ = 1.04 if p else .5; best = None
            K = lambda sg, i: dict(u=0, v=sg * .27 if p else 0, ra=0 if sg > 0 else pi, w=1.6, d=.5, h=.45, kind='sofa', label='신발 신어 보는 의자' + ('(등 맞댐)' if p else ''), id=i, col=C.COL['bench'], seat=2)
            for g_ in gap:      # 의자 + 앞뒤 거울까지 한 벌의 네모로 자리 찾기
                D_ = d_ + (2 if p else 1) * (g_ + .32); o = raw(q, 5, w=1.62, d=D_, x=(q['x'] + p['x']) / 2 if p else q['x'], y=(q['y'] + p['y']) / 2 if p else q['y']); o['kind'] = 'cset'
                m = lambda v, ra: dict(u=.35, v=v, ra=ra, w=.45, d=.3, h=.6, kind='mirror', label='낮은 신발 거울(바닥에 세움, 양면 기울임)', col='#CFE0E8')
                of = 0 if p else (g_ + .32) / 2; ks = [K(1, q['id'])] + ([K(-1, p['id'])] if p else [])
                for k in ks: k['v'] -= of
                P_ = ks + [m(D_ / 2 - .16, pi)] + ([m(-D_ / 2 + .16, 0)] if p else [])
                for a_ in (0, H, .4, -.4):
                    o['a'] = q['a'] + a_; o['x'], o['y'] = ((q['x'] + p['x']) / 2, (q['y'] + p['y']) / 2) if p else (q['x'], q['y'])
                    if s.settle(o, 0, R=SR, step=.12, must=False, parts=P_): best = o; break
                if best: break
            if best: s.claims.append((C.P(best), best['gid'])); S_.append(best)
            else: s.log.append(f'신는 의자 못 놓음 {q["shop"]} {q["id"]}')
        return S_
    def foot(n, S_):
        for b in S_:
            for u, v in ((1.5, .27), (-1.5, .27), (1.5, -.27), (-1.5, -.27), (1.6, 0), (-1.6, 0), (1.5, .8), (-1.5, .8), (1.5, -.8), (-1.5, -.8))[int(os.environ.get('FT', 0 if N3 else 8)):]:
                for da in (0, H, pi, -H):
                    o = s.settle(s.mk(R_(n), 'foot', '발 재는 기계', .56, .45, .5, *C.loc(b, u, v), b['a'] + da, 'steel', new=5), .6, R=.3, must=False)
                    if o and min(q['_g'].distance(o['_g']) for q in s.objs if q['room'] == o['room'] and q['kind'] == 'sofa') >= .38: return
                    if o: s.objs.pop(); s.claims.pop()
        s.log.append('발 재는 기계 못 놓음 ' + n)
    SN = '04' if N3 else '02'; foot(SN, seats(SN, 3.0)); TT(6)
    # ===== 7. 거울 + 의자 한 묶음: 피팅 기다리는 자리(3 m 안), 가방 메어 보는 자리 =====
    def seatmir(n, lab, x, y, R, acc, seat=2, w=1.2):
        for gp in (.55, .1):
            o = combo(n, .6 + gp + w, .5, x, y, 1.0, R, acc)
            if o:
                W = .6 + gp + w; kid(o, 'mirror', '전신 거울 0.6×1.75(벽)', -W / 2 + .3, 0, .6, .08, 1.75, '#CFE0E8', new=5, wallfix=1); kid(o, 'sofa', lab, W / 2 - w / 2, 0, w, .45, .45, 'bench', new=5, seat=seat); return o
    for n in NN:
        fs = [o for o in s.objs if o['room'] == R_(n) and o['kind'] == 'fit']
        if not fs: continue
        x, y = C.loc(fits[n], 0, 2.5); near = lambda o: min(f['_g'].distance(C.P(o)) for f in fs) <= 2.7 and s.gl.distance(C.P(o)) >= .3
        if not seatmir(n, '피팅 기다리는 2인 벤치', x, y, 6, near):
            r = s.wall(s.mk(R_(n), 'sofa', '피팅 기다리는 2인 벤치', 1.2, .45, .45, x, y, 0, 'bench', new=5, seat=2), front=1.0, R=6, solidwall=True, accept=near, must=False) or s.settle(s.mk(R_(n), 'sofa', '피팅 기다리는 2인 벤치(등받이)', 1.2, .45, .8, x, y, fits[n]['a'] + pi, 'bench', new=5, seat=2), 1.0, R=2.5, step=.1, must=False)
            if not r: s.log.append('기다리는 벤치 못 놓음 ' + n)
    if N3:
        for n, x, y in (('10', 71.6, 57.0), ('33', 6.5, 36.0)): seatmir(n, '가방 메어 보는 2인 벤치', x, y, 9, farg(.4)) or s.log.append('가방 거울 못 놓음 ' + n)
    else:
        seatmir('10', '스카프 매 보는 1인 의자', 67.0, 52.0, 3.5, farg(.3), 1, .6) or s.log.append('스카프 거울 못 놓음')
        for n, x, y in (('02', 56, 0), ('04', 72, 10), ('30', 9, 56), ('35', 6, 14)): s.wall(s.mk(R_(n), 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, x, y, 0, '#CFE0E8', new=5, wallfix=1), front=.9, R=9, solidwall=True, accept=farg(.3))
        for n, x, y in (('04', 70.5, 4.5), ('35', 9.0, 9.5)): add(n, 'locker', '보안 보관장(잠금) 1.2×0.5', 1.2, .5, 2.0, x, y, 0, '#5B5148', front=.8, wall=True, R=3.0, new=5)
    if N3: s.wall(s.mk(R_('04'), 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, 73, 12, 0, '#CFE0E8', new=5, wallfix=1), front=.9, R=9, solidwall=True, accept=farg(.3))
    for n in NN:      # 전신 거울 — 모든 피팅룸에서 3 m 안
        fs = [o for o in s.objs if o['room'] == R_(n) and o['kind'] == 'fit']
        for f in fs:
            if any(m['kind'] == 'mirror' and '전신' in m['label'] and m['_g'].distance(f['_g']) <= 2.9 for m in s.objs if m['room'] == R_(n)): continue
            ok = None
            for sd in (1, -1):
                x, y = C.loc(f, sd * (f['w'] / 2 + .6), f['d'] / 2 - .2)
                ok = s.wall(s.mk(R_(n), 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, x, y, 0, '#CFE0E8', new=5, wallfix=1), front=.9, R=2.2, must=False, solidwall=True, accept=lambda o: C.P(o).distance(f['_g']) <= 2.8)
                if ok: break
            for sd in (1, -1):      # 벽에 자리가 없으면 피팅룸 옆판에 붙임
                if ok: break
                x, y = C.loc(f, sd * (f['w'] / 2 + .045), f['d'] / 2 - .35); o = s.mk(R_(n), 'mirror', '전신 거울 0.6×1.75(피팅룸 옆판에)', .6, .08, 1.75, x, y, f['a'] + sd * H, '#CFE0E8', new=5, wallfix=1, onfit=1)
                if not s.ok(o, .9, claims=False): ok = s.put(o, .9)
    # ===== 5-2. 피팅 가림판: 문·앞 유리·계산대에서 커튼 안이 보이는 비율을 30% 아래로 =====
    for n in NN:
        r = R_(n); fs = [o for o in s.objs if o['room'] == r and o['kind'] == 'fit']
        if not fs: continue
        for it in range(6):
            ob = [o for o in s.objs if o['room'] == r and s.issolid(o)]; n0_, m0_, vis = C.peek(s, r, ob, fs, True); v0 = n0_ / m0_
            if v0 <= .27: break
            best = (v0 - .02, None)
            for f in fs:
                for v in (1.26, 1.4, 1.6, 2.0):
                    for u in np.arange(-1.8, 1.81, .3):
                        for w in (2.4, 2.0, 1.6, 1.2):
                            for da in (0, H):
                                o = s.mk(r, 'part', '피팅 가림판(불투명, 높이 2.1)', w, .06, 2.1, *C.loc(f, float(u), f['d'] / 2 + v + (w / 2 if da else 0)), f['a'] + da, '#B9AE9C', new=5)
                                o['_g'] = C.P(o)
                                if any(d['own'] == r and d['typ'] == 'open' and o['_g'].distance(C.dseg(d)) < 1.5 for d in s.doors): continue
                                e = (n0_ - int(C.shapely.intersects(vis, o['_g']).sum())) / m0_ + .015 * w
                                if e < best[0] and not s.ok(o): best = (e, o)
            if not best[1]: break
            s.put(best[1])
        s.pk = getattr(s, 'pk', {}); s.pk[n] = round(v0, 2)
    for n in NN:      # 벽·옆판에 자리가 없던 피팅룸 = 앞 가림판 안쪽 면에 거울
        for f in [o for o in s.objs if o['room'] == R_(n) and o['kind'] == 'fit']:
            if any(m['kind'] == 'mirror' and '전신' in m['label'] and m['_g'].distance(f['_g']) <= 2.9 for m in s.objs if m['room'] == R_(n)): continue
            ok = None
            for p in sorted([o for o in s.objs if o['room'] == R_(n) and o['kind'] == 'part'], key=lambda o: o['_g'].distance(f['_g'])):
                for u in (0, .3, -.3, .6, -.6):
                    for sg in (1, -1):
                        o = s.mk(R_(n), 'mirror', '전신 거울 0.6×1.75(가림판에)', .6, .08, 1.75, *C.loc(p, u, sg * .075), p['a'] + (pi if sg < 0 else 0), '#CFE0E8', new=5, wallfix=1, onfit=1)
                        if not ok and C.P(o).distance(f['_g']) <= 2.9 and not s.ok(o, .9, claims=False): ok = s.put(o, .9)
            if not ok: s.log.append(f'전신 거울 못 놓음 {n} {f["id"]}')
    print('피팅 보임', getattr(s, 'pk', {}))
    TT(8)
    # ===== 8. 매장 소화기(벽 진열보다 먼저, 계산대 뒤는 앞자리로 막혀 있어 안 들어감) =====
    for n, pts in {'02': [(56.2, 1)], '04': [(75.7, 21.0), (63.5, 3.4)], '07': [(75.8, 41.4)], '10': [(71.9, 50)], '19': [(29.4, 71), (50.6, 71)], '30': [(10.6, 59.9) if N3 else (8.1, 52.8)], '33': [(4.1, 40.0)], '35': [(4.3, 20.0), (16.5, 3.2)], '38': [(34.9, -2.5)], '39': [(24.5, -2.8)]}.items():
        for x, y in pts: s.firebox(x, y, 'ABC', R=7, room=R_(n))
    if not N3: s.firebox(65.7, 58.6, 'ABC', R=6, room='2F-11')
    # ===== 9. 상담석: 탁자 0.8 + 마주 보는 의자 2(뒤 0.6씩), 옆 상담석과도 0.6 =====
    HD, CS_ = {}, []
    for q in s.now:
        if q['kind'] != '상담석': continue
        done.add((q['shop'], q['id'])); r = None; A0 = HD.get(q['shop'])
        for gapc, R, st in (((1.2, 1.2, .06), (1.2, 3.0, .1), (1.2, 7.0, .15)) if (F, AT[q['shop']]) != ('2F', '30') else ()) + ((1.0, 1.2, .06), (1.0, 3.0, .1), (1.0, 7.0, .15), (.6, 7.0, .15)):
            s.claims[:] = [(g_ if not str(i_).startswith('cs+') else g_, i_) for g_, i_ in s.claims if not str(i_).startswith('cs+')] + [(C.P(b_).buffer(gapc), 'cs+' + b_['gid']) for b_ in CS_ if b_['room'] == q['shop']]
            for a in ((A0, A0 + H) if A0 is not None else (q['a'], q['a'] + H)):
                o = raw(q, 5, w=3.05, d=1.0, a=a); o['kind'] = 'cset'
                P_ = [dict(u=0, v=0, w=.8, d=.8, h=.74, kind='table', label='상담 탁자 0.8(탁상 거울)', id=q['id'], col=C.COL['wood'])] + [dict(u=k * .67, v=0, ra=-k * H, w=.5, d=.5, h=.85, kind='chair', label='상담 의자', id=q['id'], col=C.COL['seat'], seat=1, pull=.6) for k in (-1, 1)]
                r = s.settle(o, .6, R=R, step=st, parts=P_, must=False)
                if r: break
            if r: break
        if r: HD.setdefault(q['shop'], r['a']); s.claims.append((C.P(r).buffer(.6), r['gid'])); CS_.append(r)
        else: s.log.append(f'상담석 못 놓음 {q["shop"]} {q["id"]}')
    s.claims[:] = [c_ for c_ in s.claims if not str(c_[1]).startswith('cs+')]
    add('35', 'win', '모서리 전시 단(높이 0.4) — 막다른 구석을 없앰', 1.1, 1.1, .4, 4.93, 23.32, 0, '#E8DDD0', front=1.0, R=.3, new=4)
    # ===== 10. 벽 진열 = a26 그대로 마감면에 붙이고, 빠진 자리는 1.2·0.9·0.6으로 이음 =====
    for sh in SH:
        for q in s.now:
            if q['shop'] != sh or KIND[q['kind']][0] != 'shelf' or (sh, q['id']) in done: continue
            o = raw(q); bx, by = C.loc(o, 0, -o['d'] / 2); o['d'] = max(o['d'], .5 if '행거' in q['kind'] or q['kind'] == '신발벽' else .45); a0 = o['a']; done.add((sh, q['id'])); st = False
            if st: o.update(label='계산대 뒤 직원 수납(포장재·예비 재고)', staff=1, new=3, col='#D9D2C4', d=.3)
            if s.gl.distance(Point(bx, by)) < .2: o.update(label=q['kind'] + '(앞 유리 쪽, 낮게 1.2)', h=1.2, new=7)
            o['x'], o['y'] = bx, by; r = s.wall(o, front=.84 if st else 1.0, R=.5, claims=not st, must=False, step=.05)
            if r and st and any(q['kind'] == 'shelf' and not q.get('staff') and q['room'] == sh and s.strip(q, 1.0).intersects(r['_g']) for q in s.objs): s.objs.pop(); s.claims.pop(); r = None
            if r and abs(math.sin((r['a'] - a0) / 2)) > .25: s.objs.pop(); s.claims.pop(); r = None
            if not r: s.log.append(f"벽 진열 뺌 {sh} {q['id']} {q['kind']} {q['w']}")
    WL = lambda sh: max([(sum(q['w'] for q in s.now if q['shop'] == sh and q['kind'] == k), k) for k in {q['kind'] for q in s.now if q['shop'] == sh and KIND[q['kind']][0] == 'shelf'}])[1]
    for sh in SH: k = WL(sh); C.fillwall(s, sh, k, KIND[k][1], d=.6 if '행거' in k else .45, new=6)
    TT(10)
    def shallow(n):      # 벽 진열이 끊긴 곳: 벽 쪽 얕은 장(0.35). 앞 1.0에 실제 물건(벽 장·바닥 거울 말고)과 계산 줄이 없으면 놓음
        r = R_(n); hit_ = lambda o: any(q['room'] == r and (s.issolid(q) or q['kind'] in ('queue', 'turn')) and q['kind'] not in ('mirror',) and s.strip(o, 1.0).intersection(q['_g']).area > 1e-3 for q in s.objs)
        sf = [q for q in s.objs if q['room'] == r and q['kind'] in ('fit', 'counter', 'cset', 'chair', 'part')]; k_ = WL(r); U = s.usable(r); m = 0
        for w in (1.2, .9, .6):
            for pg_ in getattr(U, 'geoms', [U]):
                ring = pg_.exterior
                for i in range(int(ring.length / .1)):
                    p = ring.interpolate(i * .1)
                    if s.gl.distance(p) < w / 2 + .1: continue
                    o = s.mk(r, 'shelf', k_ + '(얕은 장)' if '신발' in k_ or '행거' not in k_ else '벽선반(얕은 장)', w, .35, 2.1, p.x, p.y, 0, 'shoe' if '신발' in k_ else 'wood', new=6)
                    acc = lambda o: not hit_(o) and not any(q['room'] == r and (q['kind'] in ('shelf', 'sofa', 'win', 'foot') and not q.get('staff')) and s.strip(q, 1.0).intersection(C.P(o)).area > 1e-3 or q['room'] == r and q['kind'] == 'queue' and q['_g'].distance(C.P(o)) < .82 for q in s.objs) and all(q['_g'].distance(C.P(o)) >= .45 for q in sf) and not any(q['room'] == r and q['kind'] == 'mirror' and '전신' in q['label'] and (s.strip(q, .9).intersects(C.P(o)) or q['_g'].distance(C.P(o)) < .1) for q in s.objs) and all(C.dseg(d).distance(C.P(o)) >= 1.0 for d in s.doors if d['own'] == r or s.hard.distance(C.dseg(d)) < .1 and C.dseg(d).distance(C.P(o)) < 1.0)
                    if s.wall(o, front=1.0, R=.03, must=False, solidwall=True, step=.1, claims=False, accept=acc): m += 1
        s.log.append(f'얕은 장 {r} {m}')
    for n in NN:
        if (F, n) != ('2F', '10'): shallow(n)
    if N3: C.fillwin(s, R_('04'), 1, top=4, d=.5, away=1.5)
    else: C.fillwin(s, R_('02'), 1, top=2, d=.5, away=1.2); C.fillwin(s, R_('30'), 1, top=3, d=.5, away=1.2)
    # ===== 9. 섬 진열 = a26 그대로 묶음째, 사이 1.2 =====
    ISL = {}
    for sh in SH:
        qs = [q for q in s.now if q['shop'] == sh and KIND[q['kind']][0] in ('isle', 'stage') and (sh, q['id']) not in done]; g = {q['id']: C.P(q) for q in qs}; left = list(qs); grp = []
        while left:
            c = [left.pop(0)]
            for a in c:
                for b in left[:]:
                    if g[a['id']].distance(g[b['id']]) < .12 and abs(math.sin(a['a'] - b['a'])) < .09 and KIND[b['kind']][0] == KIND[a['kind']][0] == 'isle': c.append(b); left.remove(b)
            grp.append(c)
        ISL[sh] = grp
        for c in sorted(grp, key=lambda c: (KIND[c[0]['kind']][0] != 'stage', -sum(q['w'] for q in c))):
            def tryput(c):
                a = c[0]['a']; cs, sn = C.rt(a); uv = []
                for q in c:
                    u, v = q['x'] * cs + q['y'] * sn, q['x'] * sn - q['y'] * cs; f = 0 if math.cos(q['a'] - a) > 0 else pi; uv.append((u, v, f, q))
                u0, u1 = min(u - q['w'] / 2 for u, v, f, q in uv), max(u + q['w'] / 2 for u, v, f, q in uv); v0, v1 = min(v - q['d'] / 2 for u, v, f, q in uv), max(v + q['d'] / 2 for u, v, f, q in uv); um, vm = (u0 + u1) / 2, (v0 + v1) / 2
                o = s.mk(sh, 'cluster', '묶음', u1 - u0, v1 - v0, 1, um * cs + vm * sn, um * sn - vm * cs, a, 'wood', shop=sh, src='retail20')
                P_ = [dict(u=u - um, v=v - vm, w=q['w'], d=q['d'], h=q['h'], ra=f, kind=KIND[q['kind']][0], label=q['kind'], id=q['id'], sku=q['sku'], n=q['n'], col=C.COL.get(KIND[q['kind']][1], KIND[q['kind']][1])) for u, v, f, q in uv]
                return s.settle(o, R=1.3, step=.05, parts=P_, must=False) or s.settle(o, R=3.5, step=.12, parts=P_, must=False)
            c = sorted(c, key=lambda q: q['x'] * math.cos(c[0]['a']) + q['y'] * math.sin(c[0]['a'])); lost = []
            while c and not tryput(c): lost.append(c.pop()['id'])
            if lost: s.log.append(f'섬 뺌 {sh} {lost}')
    TT(11)
    # ===== 12. 빈자리 채움 =====
    IT = {'3F': {'04': [('구두 이단 평대', 1.8, .9, .9), ('구두 이단 평대', 1.2, .9, .9), ('구두 낮은 섬', .9, .6, .7)], '10': [('핸드백 낮은 섬', 1.2, .7, .9), ('지갑·소품 섬', .9, .6, .9)], '33': [('핸드백 낮은 섬', 1.2, .7, .9), ('지갑·소품 섬', .9, .6, .9)]},
          '2F': {'02': [('구두 낮은 섬', 1.8, .9, .7), ('구두 낮은 섬', 1.2, .7, .7), ('가죽 소품 섬', .9, .6, .9)], '04': [('유리 진열장(시계)', 1.2, .6, 1.0), ('유리 진열장(작은 것)', .9, .6, 1.0)], '35': [('유리 진열장(보석)', 1.2, .6, 1.0), ('유리 진열장(작은 것)', .9, .6, 1.0)], '30': [('트렁크 낮은 단', 1.8, .9, .4), ('트렁크 낮은 단', 1.2, .7, .4), ('가죽 소품 섬', .9, .6, .9)]}}[F]
    for n in NN:
        if (F, n) == ('2F', '10'): C.fillwin(s, R_(n), .2); continue      # 20㎡ 매장은 더 채우지 않음(도안팀 의견)
        L_ = IT.get(n, [('이단 평대', 1.2, .9, 1.0), ('소품 낮은 섬', .9, .6, 1.0)])
        for a in (None, H, 0, .5, -.5):
            if C.cov(s, R_(n)) < .25: C.fillshop(s, R_(n), L_ + [('소품 받침', .6, .6, 1.0)], .27 if a is None else .25, a0=a)
        C.growisle(s, R_(n), .235, angs=(None,) if C.cov(s, R_(n)) > .195 else (None, H)); C.fillholes(s, R_(n), L_[0][0], 2.6 if C.cov(s, R_(n)) < .205 else 3.7); C.fillwin(s, R_(n), .245)
    if F == '3F':      # SOLEVANT: 신발 평대 깊이 0.7 → 0.8~0.9, 붙어 선 줄째로(놓을 수 있는 줄만)
        rest = [o for o in s.objs if o['room'] == R_('04') and o['kind'] == 'isle' and abs(o['d'] - .7) < .01]
        while rest:
            row = [rest.pop(0)]; grew = True
            while grew:
                more = [o for o in rest if any(o['_g'].distance(q['_g']) < .3 for q in row)]; grew = bool(more); row += more; rest = [o for o in rest if not any(o is m for m in more)]
            if C.cov(s, R_('04')) >= .212: break
            q0 = [dict(o) for o in row]; s.objs = [o for o in s.objs if not any(o is q for q in row)]; hit = False
            for d_, e in ((.9, 0), (.9, .1), (.9, -.1), (.8, 0), (.8, .05), (.8, -.05)):
                for o, q in zip(row, q0): x, y = C.loc(q, 0, e); o.update(d=d_, x=x, y=y)
                if not any(s.ok(o) for o in row): hit = True; break
            for o, q in zip(row, q0):
                if not hit: o.update(q)
                o['_g'] = C.P(o); s.objs.append(o)
    if not N3:
        for n in ('02', '30'):
            r = R_(n); print('덮음', r, round(C.cov(s, r), 4)); C.growisle(s, r, .206, angs=(None, H, 0, .4, -.4)); [C.fillshop(s, r, [(IT[n][-1][0], 1.2, .6, .9)] + IT[n][-1:] + [('소품 받침', .7, .5, .9), ('소품 받침', .5, .5, .9)], .206, a0=a_) for a_ in np.arange(0, 3.1, .25)]; C.fillwin(s, r, .206, d=.5, away=1.0)
            for o in [o for o in s.objs if o['room'] == r and o['kind'] in ('win', 'isle')]:      # 그래도 모자라면 조금씩 넓힘
                for dw, dd in ((.3, .1), (.2, 0), (0, .1), (0, .1), (.2, 0), (.1, 0)):
                    if C.cov(s, r) >= .202: break
                    q0 = dict(o); s.objs = [b for b in s.objs if b is not o]; x, y = C.loc(o, 0, dd / 2); o.update(w=round(o['w'] + dw, 2), d=round(o['d'] + dd, 2), x=x, y=y)
                    own_ = [c_ for c_ in s.claims if c_[1] == o['gid']]; s.claims = [c_ for c_ in s.claims if c_[1] != o['gid']]
                    if s.ok(o, 1.0 if o['kind'] == 'win' else 0): o.update(q0)
                    s.claims += own_
                    o['_g'] = C.P(o); s.objs.append(o)
            print('덮음', r, round(C.cov(s, r), 4))
    if os.environ.get('GAP'):      # 벽에 남은 빈 곳과 까닭
        for n in NN:
            r = R_(n); U = s.usable(r); import collections; cc = collections.Counter(); sp_ = []
            for pg_ in getattr(U, 'geoms', [U]):
                ring = pg_.exterior
                for i in range(int(ring.length / .1)):
                    p = ring.interpolate(i * .1)
                    if s.gl.distance(p) < .4: continue
                    if any(q['room'] == r and s.issolid(q) and q['_g'].distance(p) < .32 for q in s.objs): continue
                    t = [q for q in s.objs if q['room'] == r and not s.issolid(q) and q['kind'] in ('ext', 'fire') and q['_g'].distance(p) < .9]; w_ = 'ext' if t else 'door' if any(C.dseg(d).distance(p) < 1.0 for d in s.doors) else 'mir' if any(q['kind'] == 'mirror' and q['_g'].distance(p) < .5 and q['room'] == r for q in s.objs) else 'corner' if any(q['room'] == r and q['kind'] in C.WF and s.strip(q, 1.0).distance(p) < .35 for q in s.objs) else 'else'
                    cc[w_] += .1
                    if w_ == 'else': sp_.append((round(p.x, 1), round(p.y, 1)))
            print('GAP', r, {k: round(v, 1) for k, v in cc.items()}, sp_[::4])
    TT(12)
    # ===== 11. 창고·뒷방 =====
    L = lambda n: NAME[R_(n)]
    for n, i, sh in (('03', 'B01', '02'), ('05', 'B02', '04'), ('36', 'B09', '35'), ('36', 'B10', '35'), ('41', 'B14', '38'), ('41', 'B11', '39'), ('41', 'B12', '38'), ('41', 'B13', '39'), ('41', 'B15', '38'), ('42', 'B16', '02')):
        q = N[(R_('BK'), i)]; q = dict(q, x=48.83, y=-9.22, w=1.5, d=.6, a=H) if i == 'B16' else q; o = raw(q, 8 if i == 'B16' else None, label=f'{L(sh)} 재고 선반')
        if not s.settle(o, .75, R=.6, must=False): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, q['x'], q['y'], 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    for n, sh, x, y in (('20', '19', 35.92, 77.9), ('37', '38', 36.32, -11.7)): add(n, 'rack', f'{L(sh)} 재고 선반', 1.8, .4, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=8)
    for n, sh, x, y in (('03', '02', 61.3, -4.7), ('05', '04', 74.6, 16.3)): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, x, y, 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    add('42', 'rack', f"{L('02')} 재고 선반(작은 것)", .9, .4, 2.2, 49.95, -10.5, pi, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    for m in (0, 1):
        f = lambda x: 80 - x if m else x; r = '11' if m else '28'; own = '10' if m else '30'; st = '83' if m else '81'; so = '07' if m else '33'
        for i in range(5): add(r, 'rack', f'{L(own)} 재고(잠금 철망 칸)', .9, .5, 2.2, f(9.56 + .9 * i), 59.92, pi, 'rack', front=.8, R=.3, new=8)
        s.put(s.mk(R_(r), 'mesh', '잠금 철망 미닫이(랙 5칸 앞)', 4.5, .05, 2.2, f(11.36), 60.21, 0, 'dark', mark=True, new=8))
        add(r, 'rack', '백화점 공용 비품 랙', 1.8, .5, 2.2, f(8.05), 62.29, 0, 'rack', front=.8, R=.5)
        add(r, 'work', '검수·포장 작업대', 1.2, .6, .9, f(13.75), 62.23, 0, 'wood', front=.8, R=.4, new=8); add(r, 'recy', '분리수거 통 2칸', .9, .45, .75, f(9.75), 62.3, 0, '#7E8B6A', front=.7, R=.6)
        for i in range(2): add(st, 'rack', f'{L(so)} 재고 랙', .9, .5, 2.2, f(4.4), 60.6 + .9 * i, -H if m else H, 'rack', front=.8, R=.5, new=8)
    # ===== 쓰임 글 =====
    T3 = {'02': '여성복 — 피팅룸', '04': '구두 — 신어 보는 의자, 발 재는 기계, 낮은 거울', '07': '여성복 — 피팅룸', '10': '핸드백 — 메어 보는 자리', '19': '여성복 큰 매장 — 피팅룸', '30': '여성복 — 피팅룸', '33': '핸드백 — 메어 보는 자리', '35': '여성복 큰 매장 — 피팅룸', '38': '여성복 — 피팅룸', '39': '여성복(DUNELLE 서쪽 칸, 같은 이름 한 매장) — 휠체어 피팅룸'}
    T2 = {'02': '명품 구두·가방 — 신어 보는 의자', '04': '시계·주얼리 — 상담석, 보안 보관장', '07': '명품 가방·옷 — 휠체어 피팅룸', '10': '스카프·소품(작은 매장) — 스카프 거울·의자', '19': '명품 큰 매장 — 피팅룸, 상담석', '30': '가죽·트렁크 — 상담석', '33': '명품 가방·옷 — 휠체어 피팅룸, 상담석', '35': '주얼리·시계 — 상담석, 보안 보관장', '38': '명품 옷 — 피팅룸', '39': '명품 옷(BRENZAIRE 서쪽 칸, 같은 이름 한 매장) — 휠체어 피팅룸'}
    for n in NN: s.use[R_(n)] = (NAME[R_(n)] + (' (서쪽 칸)' if n == '39' else ''), (T3 if N3 else T2)[n])
    for n, w in (('03', '02'), ('05', '04'), ('20', '19'), ('36', '35'), ('37', '38'), ('41', '38'), ('42', '02'), ('81', '33'), ('83', '07')): s.use[R_(n)] = (L(w) + ' 창고', '매장 창고 — 재고 선반')
    s.use[R_('28')] = ('직원 뒷방(서)', f"직원 EV W3 타는 곳 + {L('30')} 재고 잠금 랙 + 검수대"); s.use[R_('11')] = ('직원 뒷방(동)', f"직원 EV E3 타는 곳 + {L('10')} 재고 잠금 랙 + 검수대")
    for n in ('17', '22'): s.use[R_(n)] = ('직원 짧은 휴게', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기')
    if not N3: s.use['2F-11'] = ('VIP 상담실', 'VIP 상담실 — 상담 탁자 2, 휠체어 자리 1, 2인 소파 2, 보안 수납장')
    s.use['복도'] = ('손님 길', '손님 복도 — 중정 쪽 유리(a26 그대로), 벤치'); C.coreuse(s, {})
    s.restrooms_staff(R_('22'), R_('17')); s.commons(childF=True); s.around('중정 보는 긴 의자')
    TT(13)
    # ===== 13. 소방 =====
    for r in ('28', '11', '41'): p = s.rooms[R_(r)].representative_point(); s.firebox(p.x, p.y, 'ABC', R=9, room=R_(r))
    s.firenet(); s.signs(); s.fire_heads()
    if not N3: d = next(d for d in s.doors if d['own'] == '2F-11'); s.put(s.mk('복도', 'shopsign', '간판 VIP 상담실', 1.8, .14, .4, d['x'], d['y'], d['a'], '#8C6A43', ceil=True, z0=2.75, new=16, shop='2F-11'))
    for d in s.doors:
        if d['typ'] == 'card': d['leaf'] = d.get('leaf', 1)
    CH = CH_[F]
    KS = ('shelf', 'isle', 'stage', 'fit', 'counter', 'sofa', 'plant', 'foot', 'mirror', 'table', 'locker', 'win')
    cnt = {R_(n): dict(a26=sum(q['shop'] == R_(n) for q in s.now), v2=sum(o['room'] == R_(n) and o['kind'] in KS for o in s.objs)) for n in NN}
    for o in s.objs:      # 옷 매장이 아니면 마네킹이 아님 — 이름을 바로잡음
        if o['kind'] in ('stage', 'win') and GD.shop(o['room']) in GD.G and GD.shop(o['room']) not in GD.CLOTH:
            t_ = {'3F-04': '구두', '3F-10': '가방', '3F-33': '가방', '2F-02': '구두', '2F-04': '시계', '2F-09': '스카프', '2F-31': '트렁크', '2F-34': '가방', '2F-36': '보석(목 모형)'}[o['room']]
            o['label'] = f'{t_} 전시 받침' if o['kind'] == 'stage' else o['label'].replace('모형 2', f'{t_} 2')
    GD.apply(s.objs, F)
    D = s.save(OUT + f'{F}_v2.1_안.json', 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름={q['id']: q['name'] for q in s.A['retail20']}, 집기수=cnt, 뺀것=[l for l in s.log if '뺌' in l], 둘레=s.ringlen, 예외=[dict(무엇='북쪽 길 기둥 2개 옆 폭 1.97 m', 까닭='구조 기둥이라 못 옮김. 기둥 앞뒤로 의자·화분·진열을 안 놓음', 자리=[[31.9, 64.3], [49.9, 64.3]])], 천장높이=dict(매장=3.2), 제목=f"{F[0]}층 v2.1 — {s.A['name'].replace(' · ', '·')}")
    C.tables(D, OUT, F, {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']}); GD.write(D, OUT, F)
    print(F, len(s.objs), '집기', {k: (v['a26'], v['v2']) for k, v in cnt.items()}, {k: round(100 * C.cov(s, R_(k))) for k in NN}, {t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC')}); print('\n'.join(s.log)); return s, D
CH_ = {'3F': [((74.9, 11.0), 'SOLEVANT: 앞 유리 쪽 쇼윈도 4개를 되살리고, 거울 사이 빈 벽에 얕은 신발장 — 휑함 없앰'), ((70.4, 5.6), '발 재는 기계를 의자에서 0.4 m 떼어 놓음'), ((9.4, 50.6), 'OHRIN 계산대를 앞 유리에서 0.9 m로, 옆 행거는 낮은 문에서 0.3 m 넘게'), ((66.6, 14.6), '상품을 매장과 진열대에 맞게 하나씩 다시 씀, 마네킹은 위아래 한 벌'), ((33.0, 71.6), '불빛 경보기를 키 큰 가구에서 0.3 m 넘게 떼어 안 가려지게'), ((44.9, -2.6), '창고·뒷방 소화기도 선반에서 0.5 m 넘게'), ((49.6, -10.0), '남쪽 창고 구석 선반 자리를 바꿔 둘째 계단까지 조금 더 가깝게'), ((28.0, -6.0), '끊긴 벽 진열에 얕은 장(깊이 0.35 m)을 더 이음')],
       '2F': [((69.3, 55.2), 'VIP 상담실: 가림판과 입구 가림벽 사이를 0.4 → 1.0 m로, 찻잔대는 방 안쪽 소파 사이로'), ((11.6, 52.2), '상담석: 두 자리에서 의자를 같이 빼도 넉넉하게 사이를 벌림'), ((58.6, 2.0), 'OSTRÉVAL: 진열을 더해 덮은 바닥 20 %, 발 재는 기계를 의자에서 떼어 놓음'), ((67.6, 51.4), 'ISQUELLE: 의자와 벽장 사이 0.25 m 넘게'), ((66.6, 14.6), '상품을 매장과 진열대에 맞게 하나씩 다시 씀, 마네킹은 위아래 한 벌'), ((33.0, 74.6), '불빛 경보기를 키 큰 가구에서 0.3 m 넘게 떼어 안 가려지게'), ((44.9, -2.6), '창고·뒷방 소화기도 선반에서 0.5 m 넘게'), ((49.6, -10.0), '남쪽 창고 구석 선반 자리를 바꿔 둘째 계단까지 조금 더 가깝게')]}
