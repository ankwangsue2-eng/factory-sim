# 5층(남성·골프·스포츠·아웃도어)·4층(캐주얼·영패션·데님·란제리) v1 정식 도면 — 두 층 한 벌. 부르는 곳: 5F_v1_안.py · 4F_v1_안.py → make('5F') / make('4F')
# 바탕 a26 floor-NNF.json(읽기만). 방·큰 벽·매장 이름·유리 그대로, 가구·피팅·창고·소방·화장실·EV 홀만 고침. 사람 0명
import sys, os, math, importlib.util
from shapely.geometry import Point, LineString, box
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def load(n):
    sp = importlib.util.spec_from_file_location('m54' + str(abs(hash(n))), HERE + f'5F4F_v1_공통_{n}.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = load('부품'); pi = math.pi; H = pi / 2; G = lambda X, Z: (X - 260, 18 - Z)
KIND = {'계산대': ('counter', 'counter'), '셀프계산대': ('self', 'counter'), '수선대': ('work2', 'wood'), '탈의실': ('fit', 'cloth'), '휠체어탈의실': ('fit', 'cloth'), '벽행거': ('shelf', 'cloth'), '벽행거(패딩)': ('shelf', 'cloth'), '벽선반': ('shelf', 'wood'), '벽선반(가방)': ('shelf', 'wood'), '신발벽': ('shelf', 'shoe'), '벽곤도라': ('shelf', 'toy'), '벽타공판': ('shelf', 'toy'),
        '평대': ('isle', 'wood'), '평대(소품)': ('isle', 'wood'), '이단평대': ('isle', 'wood'), '이단평대(소품)': ('isle', 'wood'), '일자행거': ('isle', 'cloth'), '사방행거': ('isle', 'cloth'), '유니폼새김대': ('isle', 'counter'), '꾸미기대': ('isle', 'counter'), '마네킹받침': ('stage', '#E8DDD0'), '모형받침': ('stage', '#E8DDD0'),
        '도난방지기둥': ('gate', 'dark'), '신는의자': ('sofa', 'bench'), '앉는자리': ('sofa', 'bench'), '화분': ('plant', 'plant'), '창고칸': ('rack', 'rack')}
NN = ('02', '04', '07', '10', '19', '30', '33', '35', '38', '39')
QUE = {'5F': {'02': (321.617, 15.994, -1.571), '04': (325.125, 12.975, 5.545), '07': (334.613, -22.940, 0), '10': (328.297, -33.927, 1.571), '19': (307.067, -57.027, -1.571), '30': (273.027, -32.367, 3.142), '33': (268.110, -22.590, 0), '35': (272.861, -2.051, 1.571), '38': (301.915, 28.258, 1.571), '39': (280.955, 20.914, .919)},
       '4F': {'02': (321.747, 16.644, 2.404), '04': (327.689, 12.885, .833), '07': (334.613, -22.940, 0), '10': (327.907, -32.757, 0), '19': (307.067, -58.067, -1.571), '30': (272.637, -32.627, 1.571), '33': (268.110, -22.590, 0), '35': (270.638, -4.391, 0), '38': (302.347, 27.383, .008), '39': (280.955, 20.914, .919)}}
def make(F):
    OUT = C.REPO + f'lab/gpt/in/{F}/도면/'; N5 = F == '5F'; s = C.Plan(F); s.keep_doors()
    N = {(o['shop'], o['id']): o for o in s.now}; SH = [f'{F}-{n}' for n in NN]; done = set(); R_ = lambda n: f'{F}-{n}'; NAME = {q['id']: q['name'] for q in s.A['retail20']}
    def raw(q, new=None, **kw):
        k, c = KIND[q['kind']]; o = s.mk(q['room'], k, q['kind'], q['w'], q['d'], q['h'], q['x'], q['y'], q['a'], c, id=q['id'], src=q['src'], shop=q['shop'], sku=q['sku'], n=q['n'], new=new); o.update(kw); return o
    def old(n, i, at=None, R=.6, front=0, backc=0, new=None, must=True, **kw):
        q = N[(R_(n), i)]; done.add((R_(n), i)); o = raw(q, new, **kw)
        if at: o['x'], o['y'], o['a'] = at
        return s.settle(o, front, backc, R=R, must=must)
    def add(n, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, solidwall=False, **kw):
        o = s.mk(n if n in s.rooms else R_(n), kind, lab, w, d, h, x, y, a, col, new=new, **kw)
        return s.wall(o, front=front, R=R + (0 if solidwall else 2), must=must, solidwall=solidwall) if wall else s.settle(o, front, R=R, must=must)
    # ===== 1. 피팅룸: 앞 1.2 비움, 휠체어 칸 1.7×1.9 =====
    FIX = {('07', 'F06'): (70.95, 40.94, 0), ('10', 'F06'): (71.2, 58.9, 0), ('19', 'F08'): (30.32, 68.1, H), ('39', 'F06'): (*G(287.02, 25.87), -H), ('39', 'F07'): (*G(287.02, 24.53), -H)}
    for q in sorted(s.now, key=lambda q: '휠' not in q['kind']):
        if '탈의실' not in q['kind']: continue
        n = q['shop'][3:]; wh = '휠' in q['kind']; at = FIX.get((n, q['id'])); done.add((q['shop'], q['id']))
        o = raw(q, new=1 if at or wh else None); o['label'] = '휠체어 피팅룸(커튼 문 1.0, 접이 의자·손잡이·거울·호출 단추)' if wh else '피팅룸(커튼, 안쪽 거울)'
        if at: o['x'], o['y'], o['a'] = at
        if wh:
            o['w'], o['d'] = 1.7, 1.9; r = s.settle(o, 1.5, R=1.0)
            if r: s.put(s.mk(o['room'], 'turn', '휠체어 피팅 앞 회전 Ø1.5(비움)', 1.5, 1.5, 0, *C.loc(o, 0, o['d'] / 2 + .77), 0, '#FFFFFF', mark=True, new=1)); s.claims.append((C.rect(*C.loc(o, 0, o['d'] / 2 + .77), 0, 1.5, 1.5), o['gid']))
        elif not s.settle(o, 1.2, R=.35, must=False): s.wall(o, front=1.2, R=3.2, step=.05)
    # ===== 2. 큰 자리: 골프 시타 / 란제리 가림벽 =====
    if N5:
        r, x, y = R_('35'), 7.75, 21.62; W, Dp = 4.5, 5.5; g0 = 'golf'; X0, X1, Y0, Y1 = x - Dp / 2, x + Dp / 2, y - W / 2, y + W / 2
        def gp(kind, lab, x0, y0, x1, y1, h, col, a=0, **kw): s.put(s.mk(r, kind, lab, *((x1 - x0, y1 - y0) if a in (0, pi) else (y1 - y0, x1 - x0)), h, (x0 + x1) / 2, (y0 + y1) / 2, a, col, gid=g0, unit='golf', new=2, **kw))
        gp('golf', '골프 시타 칸 4.5×5.5(치는 쪽 = 서쪽 막)', X0, Y0, X1, Y1, 0, '#CFE3C8', mark=True, scene=True)
        gp('net', '공 받는 막(천장까지, 뒤에 충격 받는 천)', X0, Y0, X0 + .12, Y1, 3.0, '#EFEFEA', H); gp('net', '옆 보호 그물(천장까지)', X0 + .12, Y0, X1, Y0 + .06, 3.0, '#5F7A5A'); gp('net', '옆 보호 그물(천장까지)', X0 + .12, Y1 - .06, X1, Y1, 3.0, '#5F7A5A')
        gp('net', '뒤 낮은 벽 1.1(구경하는 사람 막음)', X1 - .06, Y0 + .06, X1, Y1 - 1.16, 1.1, '#5F7A5A', H); gp('rope', '들어가는 쪽문 1.1(한 사람만)', X1 - .06, Y1 - 1.16, X1, Y1 - .06, 1.0, '#C9A227', H, mark=True)
        tx = X0 + 3.15; gp('tee', '치는 매트 1.5×1.5', tx - .75, y - .75, tx + .75, y + .75, .03, '#6E9A62', mark=True, tee=[round(tx, 3), y])
        s.claims.append((box(X0 + .13, Y0 + .07, X1 - .07, Y1 - .07), g0)); s.claims.append((C.rect(X1 + .6, y, 0, 1.2, W), g0))      # 뒤에서 기다리는 1.2
        for i in ('W01', 'W02', 'W03', 'W04', 'W05', 'W06'): done.add((r, i))
    else:
        o = s.mk(R_('04'), 'part', '피팅 가림벽(불투명, 높이 2.1)', 7.7, .08, 2.1, 70.88, 13.26, 1.30, '#9C7B7F', new=2); s.settle(o, R=.5)
        P4 = o
    s.firenet(only='소화전', hyd=23.6)
    # ===== 3. 계산대(앞 1.2·뒤 0.85) =====
    CNT = {('5F', '35', 'F05'): (*G(272.96, -4.60), 0), ('4F', '04', 'F06'): (*G(326.53, -2.89), H), ('4F', '35', 'F05'): (*G(273.40, -5.35), 0), ('4F', '35', 'F06'): (*G(272.18, -5.35), 0)}
    for q in s.now:
        k = KIND.get(q['kind'], ('',))[0]; n = q['shop'][3:]
        if k in ('counter', 'self', 'work2') and q['shop'] in SH: old(n, q['id'], CNT.get((F, n, q['id'])), R=1.0, front=1.2, backc={'counter': .85}.get(k, 0), new=3 if (F, n, q['id']) in CNT else None, both=1 if k == 'counter' else None)
    for o in [o for o in s.objs if o['kind'] == 'counter']:      # 계산대 양 끝 = 직원만 드나드는 낮은 문(직원 자리로 손님이 안 들어가게)
        for sd in (-1, 1):
            q = s.mk(o['room'], 'swing', '직원용 낮은 문(높이 1.0)', .8, .05, 1.0, *C.loc(o, sd * (o['w'] / 2 - .03), -(o['d'] / 2 + .42)), o['a'] + H, '#A98467', mark=True, new=3); s.put(q)
    # ===== 4. 도난 방지 기둥: 문 양쪽 1.05(사이 1.98) =====
    for sh in SH:
        d = next(d for d in s.doors if d['own'] == sh and d['typ'] == 'open'); n = -math.sin(d['a']), math.cos(d['a']); c = C.rt(d['a']); g = s.rooms[sh]
        if not g.contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)): n = -n[0], -n[1]
        for j, k in enumerate((-1, 1)): th = sh[3:] == '10'; s.settle(s.mk(sh, 'gate', '도난 방지 기둥' + ('(문설주에 붙인 얇은 것)' if th else ''), .12, .05 if th else .35, 1.5, d['x'] + c[0] * k * 1.05 + n[0] * (.085 if th else .3), d['y'] + c[1] * k * 1.05 + n[1] * (.085 if th else .3), math.atan2(n[0], -n[1]), 'dark', new=4), R=.25, keep=False)
    for q in s.now:
        if q['kind'] == '도난방지기둥': done.add((q['shop'], q['id']))
    # ===== 5. 신발 신어 보는 의자·거울·발 측정기 =====
    B = lambda n, w, x, y, a, seat: add(n, 'sofa', f'신발 신어 보는 의자 {w}', w, .5, .45, x, y, a, 'bench', front=1.0, R=1.6, new=5, seat=seat)
    if N5:
        for i, X in (('F56', 326.92), ('F57', 328.88)): old('04', i, (*G(X, -5.64), 0), R=1.0, front=1.0, new=5, seat=3, label='신발 신어 보는 의자 1.8')
        old('02', 'F31', (60.2, -.75, N[(R_('02'), 'F31')]['a']), R=1.2, front=1.0, seat=3, label='신발 신어 보는 의자 1.8'); B('10', 1.4, *G(331.05, -36.94), -H, 2); B('38', 1.4, *G(294.65, 24.57), 0, 2)
        add('38', 'foot', '발 재는 기계', .56, .45, .5, *G(293.46, 24.57), 0, 'steel', R=1.2, new=5); add('10', 'foot', '발 재는 기계', .56, .45, .5, *G(330.1, -35.4), 0, 'steel', R=1.6, new=5); add('04', 'foot', '발 재는 기계', .56, .45, .5, 70.4, 23.5, 0, 'steel', R=1.2, new=5)
        add('02', 'work2', '러닝 상담대 1.4(화면·발 재는 기계)', 1.4, .7, 1.0, 54.3, -3.85, 0, 'counter', front=1.1, R=1.0, new=5)
        for n, x, y in (('02', 62.0, 4.0), ('04', 71.8, 23.9), ('10', 68.2, 59.6), ('38', 33.4, -3.2)): add(n, 'mirror', '낮은 신발 거울(벽, 기울임)', .45, .1, .6, x, y, 0, '#CFE0E8', front=.6, wall=True, new=5, wallfix=1)
    else:
        add('02', 'work2', '화장품 써 보는 대 1.4(탁상 거울 2·손 닦는 티슈)', 1.4, .65, .9, *G(318.21, 20.35), pi, 'counter', front=1.1, R=1.5, new=5)
    for n in NN:
        if (F, n) == ('4F', '02'): continue
        f = [o for o in s.objs if o['room'] == R_(n) and o['kind'] == 'fit']; f = f[0]
        x, y = C.loc(f, f['w'] / 2 + .6, f['d'] / 2)
        if not add(n, 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, x, y, 0, '#CFE0E8', front=.9, wall=True, new=5, R=3, wallfix=1): pass
    # ===== 6. 매장 소화기(벽 진열보다 먼저 자리 잡음) =====
    for n, pts in {'02': [(56.2, 1)], '04': [(72.4, 23.8), (70.5, 5.0)], '07': [(75.8, 41.4)], '10': [(71.9, 52)], '19': [(29.4, 71), (50.6, 71)], '30': [(8.1, 52.8)], '33': [(4.1, 41.8)], '35': [(5.5, 17.0), (13.4, .4)], '38': [(34.9, -2.5)], '39': [(24.5, -2.8)]}.items():
        for x, y in pts: s.firebox(x, y, 'ABC', R=5, room=R_(n))
    # ===== 7. 벽 진열 = a26 그대로, 벽에 붙이고 꺾이는 곳 0.3 =====
    for sh in SH:
        for q in s.now:
            if q['shop'] != sh or KIND[q['kind']][0] != 'shelf' or (sh, q['id']) in done: continue
            o = raw(q); bx, by = C.loc(o, 0, -o['d'] / 2); o['d'] = max(o['d'], .5 if '행거' in q['kind'] or q['kind'] == '신발벽' else .45); a0 = o['a']; done.add((sh, q['id'])); st = False
            for c_ in s.objs:
                if c_['room'] == sh and c_['kind'] == 'counter' and s.strip(c_, 1.45, -1, 0).intersects(C.P(o)): st = True
            if st: o.update(label='계산대 뒤 직원 수납(포장재·예비 재고)', staff=1, new=3, col='#D9D2C4', d=.3)
            if s.gl.distance(Point(bx, by)) < .2: o.update(label=q['kind'] + '(앞 유리 쪽, 낮게 1.2)', h=1.2, new=7)
            o['x'], o['y'] = bx, by; r = s.wall(o, front=.84 if st else 1.0, R=.5, claims=not st, must=False, step=.05)
            if r and st and any(q['kind'] == 'shelf' and not q.get('staff') and q['room'] == sh and s.strip(q, 1.0).intersects(r['_g']) for q in s.objs): s.objs.pop(); s.claims.pop(); r = None
            if r and abs(math.sin((r['a'] - a0) / 2)) > .25: s.objs.pop(); s.claims.pop(); r = None
            if not r: s.log.append(f"벽 진열 뺌 {sh} {q['id']} {q['kind']} {q['w']}")
    # 뺀 벽 진열 자리는 짧은 것(1.2·0.9·0.6)으로 다시 채움 — 유리 쪽은 안 채움
    WL = lambda sh: max([(sum(q['w'] for q in s.now if q['shop'] == sh and q['kind'] == k), k) for k in {q['kind'] for q in s.now if q['shop'] == sh and KIND[q['kind']][0] == 'shelf'}])[1]
    if not N5:      # 가림벽 앞면(매장 쪽) = 낮은 잠옷 선반
        for k in range(-2, 3):
            u, v = k * 1.25, (.08 + .35) / 2 + .012; best = None
            for sg in (1, -1):
                o = dict(P4, a=P4['a'] + (pi if sg < 0 else 0)); x, y = C.loc(o, u, v)
                if x < C.loc(o, u, 0)[0]: best = (x, y, o['a'])
            o = s.mk(R_('04'), 'shelf', '가림벽 앞 잠옷 선반', 1.2, .35, 2.0, *best, 'cloth', new=2, backed='part'); e = s.ok(o, 1.0)
            if not e: s.put(o, 1.0)
            else: s.log.append(f'가림벽 선반 {k} {e}')
    # ===== 8. 계산 줄 1.8×0.9 =====
    for n in NN:
        X, Z, a = QUE[F][n]; o = s.mk(R_(n), 'queue', '계산 줄 1.8×0.9(3명)', 2.44, 1.54, 0, *G(X, Z), a, '#CFE8FF', new=3)
        if s.settle(o, R=3.2, step=.05): o.update(mark=True, w=1.8, d=.9); o['_g'] = C.P(o); s.claims.append((o['_g'].buffer(.5), o['gid']))
    for sh in SH: k = WL(sh); C.fillwall(s, sh, k, KIND[k][1], d=.5 if '행거' in k or k == '신발벽' else .45, new=6)
    for i in ('F10', 'F11'):
        if N5: old('04', i, R=1.0, must=False)
    # ===== 9. 섬 진열 = a26 그대로 묶음째, 사이 1.2 =====
    ISL = {}
    for sh in SH:
        qs = [q for q in s.now if q['shop'] == sh and KIND[q['kind']][0] in ('isle', 'stage') and (sh, q['id']) not in done]; g = {q['id']: C.P(q) for q in qs}; left = list(qs); grp = []
        while left:
            c = [left.pop(0)]
            for a in c:
                for b in left[:]:
                    if g[a['id']].distance(g[b['id']]) < .12 and abs(math.sin(a['a'] - b['a'])) < .05 and KIND[b['kind']][0] == KIND[a['kind']][0] == 'isle': c.append(b); left.remove(b)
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
    # ===== 10. 빈자리 채움(둘레 1.2 남김) =====
    IT = {'5F': {'02': [('러닝화 이단 평대', 1.2, .9, 1.0), ('양말·모자 낮은 섬', .9, .6, 1.0)], '04': [('배낭·등산 소품 평대', 1.2, .9, 1.0), ('낮은 섬', .9, .6, 1.0)], '35': [('골프공·장갑 이단 평대', 1.2, .9, 1.0), ('골프백 세우는 대', .9, .6, 1.0)], '39': [('골프공·장갑 이단 평대', 1.2, .9, 1.0), ('골프백 세우는 대', .9, .6, 1.0)], '38': [('운동화 이단 평대', 1.2, .9, 1.0), ('양말·공 낮은 섬', .9, .6, 1.0)]},
          '4F': {'02': [('화장품 양면 진열(낮게 1.35)', 1.8, .9, 1.35), ('화장품 양면 진열(낮게 1.35)', .9, .9, 1.35), ('소품 낮은 섬', .9, .6, 1.0)], '04': [('잠옷·가운 이단 평대', 1.2, .9, 1.0), ('속옷 서랍 낮은 섬', .9, .6, 1.0)]}}[F]
    for n in NN:
        C.fillshop(s, R_(n), IT.get(n, [('이단 평대', 1.2, .9, 1.0), ('소품 낮은 섬', .9, .6, 1.0), ('소품 받침', .6, .6, 1.0)]) + [('소품 받침', .6, .6, 1.0)], .27); C.growisle(s, R_(n), angs=(None, .48, H) if n == '02' else (None, H) if n == '07' else (None,));
        if n == '02': C.fillshop(s, R_(n), IT[n], .23)
        C.fillwin(s, R_(n))
    # ===== 11. 창고·뒷방 =====
    L = lambda n: NAME[R_(n)]
    for n, i, sh in (('03', 'B01', '02'), ('05', 'B02', '04'), ('36', 'B09', '35'), ('36', 'B10', '35'), ('41', 'B14', '38'), ('41', 'B11', '39'), ('41', 'B12', '38'), ('41', 'B15', '38'), ('42', 'B16', '02')):
        q = N[(R_('BK'), i)]; o = raw(q, None, label=f'{L(sh)} 재고 선반')
        if not s.settle(o, .75, R=.6, must=False): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, q['x'], q['y'], 0, 'rack', front=.75, wall=True, R=0, new=8)
    for n, sh, x, y in (('20', '19', 35.92, 77.9), ('37', '38', 36.32, -11.7)): add(n, 'rack', f'{L(sh)} 재고 선반', 1.8, .4, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=8)
    for n, sh, x, y in (('03', '02', 61.3, -4.7), ('05', '04', 74.6, 16.3)): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, x, y, 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    add('42', 'rack', f"{L('02')} 재고 선반(안쪽 막다른 곳)", 1.2, .5, 2.2, 48.6, -9.9, H, 'rack', front=.75, wall=True, R=0, new=8)
    for m in (0, 1):
        f = lambda x: 80 - x if m else x; r = '11' if m else '28'; own = '10' if m else '30'; st = '83' if m else '81'; so = '07' if m else '33'
        for i in range(5): add(r, 'rack', f'{L(own)} 재고(잠금 철망 칸)', .9, .5, 2.2, f(8.95 + .9 * i), 59.92, pi, 'rack', front=.8, R=.3, new=8)
        s.put(s.mk(R_(r), 'mesh', '잠금 철망 미닫이(랙 5칸 앞)', 4.5, .05, 2.2, f(10.75), 60.21, 0, 'dark', mark=True, new=8))
        add(r, 'rack', '백화점 공용 비품 랙', 1.8, .5, 2.2, f(9.2), 62.29, 0, 'rack', front=.8, R=.4)
        add(r, 'work', '검수·포장 작업대', 1.2, .6, .9, f(13.75), 62.23, 0, 'wood', front=.8, R=.4, new=8); add(r, 'recy', '분리수거 통 2칸', .9, .45, .75, f(13.95), 59.9, pi, '#7E8B6A', front=.7, R=.5)
        for i in range(2): add(st, 'rack', f'{L(so)} 재고 랙', .9, .5, 2.2, f(4.4), 60.6 + .9 * i, -H if m else H, 'rack', front=.8, R=.5, new=8)
    s.restrooms_staff(R_('22'), R_('17')); s.commons(childF=False)
    s.benches([(21.8, 21), (31.5, 3.2), (48.5, 3.2), (58.2, 21), (20.1, 52), (59.9, 52), (26, 62), (54, 62), (36, 62), (44, 62)], '중정 보는 벤치 3인', 9)
    for x, y in ((20.2, 54), (59.8, 54), (40, 62.3)): s.wall(s.mk('복도', 'plant', '화분', .44, .44, 1.2, x, y, 0, 'plant', new=9), front=3.0, R=2)
    # ===== 12. 소방 =====
    for r in ('28', '11', '41'): p = s.rooms[R_(r)].representative_point(); s.firebox(p.x, p.y, 'ABC', R=9, room=R_(r))
    for x in (11.1, 68.9): s.firebox(x, 45.6, 'ABC', R=1.6, room='복도')
    s.firenet(); s.fire_heads(); s.signs()
    for d in s.doors:
        if d['typ'] == 'card': d['leaf'] = 1
    # ===== 쓰임 글 =====
    T5 = {'02': '운동화·운동복 — 신어 보는 의자, 러닝 상담대, 피팅룸 2', '04': '등산·패딩·신발 — 신어 보는 의자 2, 피팅룸 3 + 휠체어 1', '07': '아웃도어 — 피팅룸 1', '10': '운동화·운동복 — 신어 보는 의자, 피팅룸 1', '19': '남성 편집숍 — 계산대 3, 피팅룸 3 + 휠체어 1', '30': '남성 정장 — 피팅룸 1', '33': '남성 캐주얼 — 피팅룸 1', '35': '골프 — 시타 칸 1, 계산대 2, 피팅룸 3 + 휠체어 1', '38': '운동화·운동복 — 신어 보는 의자, 유니폼 새김대, 피팅룸 2', '39': '골프 옷·용품(시타 없음) — 피팅룸 2'}
    T4 = {'02': '화장품·생활용품(피팅룸 없음) — 써 보는 대', '04': '란제리·잠옷 — 피팅룸 3 + 휠체어 1, 앞에 가림벽', '07': '캐주얼 — 피팅룸 1', '10': '캐주얼 — 피팅룸 1', '19': '영패션 편집숍 — 계산대 1 + 셀프 2, 피팅룸 4 + 휠체어 1', '30': '데님 — 수선대, 피팅룸 2', '33': '데님 — 피팅룸 1', '35': '영패션 — 계산대 1 + 셀프 2, 꾸미기대, 피팅룸 3 + 휠체어 1', '38': '영패션 — 피팅룸 2', '39': '영패션(서쪽 칸, 같은 이름 한 매장) — 피팅룸 2'}
    for n in NN: s.use[R_(n)] = (NAME[R_(n)], (T5 if N5 else T4)[n])
    for n, w in (('03', '02'), ('05', '04'), ('20', '19'), ('36', '35'), ('37', '38'), ('41', '38'), ('42', '02'), ('81', '33'), ('83', '07')): s.use[R_(n)] = (L(w) + ' 창고', '매장 창고 — 재고 선반')
    s.use[R_('28')] = ('직원 뒷방(서)', f"직원 EV W3 타는 곳 + {L('30')} 재고 잠금 랙 + 검수대"); s.use[R_('11')] = ('직원 뒷방(동)', f"직원 EV E3 타는 곳 + {L('10')} 재고 잠금 랙 + 검수대")
    if N5: s.use[R_('41')] = (L('38') + ' 창고', f"매장 창고 — {L('38')} 선반 3 + {L('39')} 재고 선반 1(옆 매장이 창고가 없어 나눠 씀, 옮기는 길은 손님 복도)")
    for n in ('17', '22'): s.use[R_(n)] = ('직원 짧은 휴게', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기')
    s.use['복도'] = ('손님 길', '손님 복도 — 중정 쪽 유리(a26 그대로), 벤치'); C.coreuse(s, {'S': '', 'SE': ''} if N5 else {})
    CH = {'5F': [((74.6, 13.6), '피팅룸 22칸: 앞을 1.2 m 비움, 휠체어 칸 3개는 1.7×1.9 m로 넓힘'), ((8.2, 18.6), 'FAIRLOFT 골프 시타(쳐 보는) 칸 4.5×5.5 m — 앞 막까지 3.0 m, 양옆·뒤 2.2 m 비움, 그물·쪽문'), ((14.6, 22.6), '계산대 앞 1.2·뒤 0.85 m, 줄 서는 자리 10곳, 계산대 끝에 직원용 낮은 문'), ((63.2, 9.2), '도난 방지 기둥: 문 폭을 안 막게 양쪽으로(나이키는 하나뿐이던 것을 둘로)'), ((67.9, 22.4), '신발 매장 4곳에 신어 보는 의자·낮은 거울·발 재는 기계, 옷 매장에 전신 거울'), ((40.0, 73.0), '섬 진열 사이 길 1.2 m, 꺾이는 곳 0.3 m, 빈자리 채움'), ((10.6, 41.8), '앞 유리 쪽 진열은 낮게(1.2 m) — 유리가 안 가려짐'), ((14.9, 61.4), '창고: 겹친 선반 정리, 의자만 있던 칸에 선반, 뒷방에 잠금 랙(뉴발란스·BRISTMORE)'), ((27.6, 77.0), 'EV 홀 2곳·중정 앞에 벤치·화분·분리수거함'), ((26.1, -1.9), '화장실 6실 기구·미닫이 문짝 자리, 직원 휴게 의자 간격(탁자를 4인으로)'), ((70.6, 4.2), '소화기·소화전·유도등을 어디서든 걸어서 20 m 안에'), ((17, 49.6), '에스컬레이터 방화셔터 줄 + 옆 방화문 2곳씩(9·8층과 같게), 천장 안내판, 매장 간판')],
          '4F': [((74.6, 13.6), '피팅룸 22칸: 앞을 1.2 m 비움, 휠체어 칸 3개는 1.7×1.9 m로 넓힘'), ((70.2, 16.8), 'MOLLÉA 피팅룸 앞 가림벽 7.7 m — 커튼이 열려도 밖·계산대에서 안 보임'), ((13.0, 22.0), '유니클로 셀프계산대 돌려 앞 1.2 m, 계산 줄 자리 10곳'), ((63.2, 9.2), '도난 방지 기둥: 문 폭을 안 막게 양쪽으로'), ((58.2, -1.2), '올리브영에 써 보는 대, 옷 매장에 전신 거울'), ((40.0, 73.0), '섬 진열 사이 길 1.2 m, 꺾이는 곳 0.3 m, 빈자리 채움'), ((10.6, 41.8), '앞 유리 쪽 진열은 낮게(1.2 m) — 유리가 안 가려짐'), ((14.9, 61.4), '창고: 겹친 선반 정리, 의자만 있던 칸에 선반, 뒷방에 잠금 랙(PLAINWAVE·리바이스)'), ((27.6, 77.0), 'EV 홀 2곳·중정 앞에 벤치·화분·분리수거함'), ((26.1, -1.9), '화장실 6실 기구·미닫이 문짝 자리, 직원 휴게 의자 간격(탁자를 4인으로)'), ((70.6, 4.2), '소화기·소화전·유도등을 어디서든 걸어서 20 m 안에'), ((17, 49.6), '에스컬레이터 방화셔터 줄 + 옆 방화문 2곳씩(9·8층과 같게), 천장 안내판, 매장 간판')]}[F]
    cnt = {R_(n): dict(a26=sum(q['shop'] == R_(n) and q['kind'] != '도난방지기둥' for q in s.now), v1=sum(o['room'] == R_(n) and o['kind'] in ('shelf', 'isle', 'stage', 'fit', 'counter', 'self', 'work2', 'sofa', 'plant', 'foot', 'mirror') for o in s.objs)) for n in NN}
    D = s.save(OUT + f'{F}_v1_안.json', 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=NAME, 집기수=cnt, 뺀것=[l for l in s.log if '뺌' in l], 제목=f"{F[0]}층 v1 — {'남성·골프·스포츠·아웃도어' if N5 else '캐주얼·영패션·데님·란제리'}")
    C.tables(D, OUT, F, {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']})
    print(F, len(s.objs), '집기', cnt, {k: round(100 * C.cov(s, R_(k))) for k in NN}, {t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC')}); print('\n'.join(s.log)); return s, D
