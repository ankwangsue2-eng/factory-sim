# 3층(여성 컨템포러리·슈즈·핸드백)·2층(해외 명품·시계·주얼리·VIP 상담실) v1 정식 도면 — 두 층 한 벌. 부르는 곳: 3F_v1_안.py · 2F_v1_안.py → make('3F') / make('2F')
# 바탕 a26 floor-NNF.json(읽기만). 방·큰 벽·매장 이름·유리 그대로, 가구·피팅·창고·소방·화장실·EV 홀만 고침. 틀 = 5·4층 5F4F_v1_공통_*.py 를 베껴 고침. 사람 0명
import sys, os, math, importlib.util
from shapely.geometry import Point, LineString, box
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def load(n):
    sp = importlib.util.spec_from_file_location('m32' + str(abs(hash(n))), HERE + f'3F2F_v1_공통_{n}.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = load('부품'); pi = math.pi; H = pi / 2
KIND = {'계산대': ('counter', 'counter'), '탈의실': ('fit', 'cloth'), '벽행거': ('shelf', 'cloth'), '벽선반': ('shelf', 'wood'), '벽선반(가방)': ('shelf', 'wood'), '신발벽': ('shelf', 'shoe'), '벽장(유리)': ('shelf', '#BFD3DA'),
        '평대': ('isle', 'wood'), '평대(소품)': ('isle', 'wood'), '이단평대': ('isle', 'wood'), '일자행거': ('isle', 'cloth'), '사방행거': ('isle', 'cloth'), '양면곤도라': ('isle', 'cloth'), '신발평대': ('isle', 'shoe'), '진열장(유리)': ('isle', '#BFD3DA'), '시계진열장': ('isle', '#BFD3DA'),
        '마네킹받침': ('stage', '#E8DDD0'), '포컬받침': ('stage', '#E8DDD0'), '트렁크받침': ('stage', '#E8DDD0'), '신는의자': ('sofa', 'bench'), '상담석': ('cset', 'wood'), '창고칸': ('rack', 'rack'), '벽쪽2인석': ('x', 'wood')}
NN = ('02', '04', '07', '10', '19', '30', '33', '35', '38', '39')      # 자리 이름(3층 번호). 2층은 MAP으로 바꿈
M2 = {'02': '02', '04': '04', '07': '07', '10': '09', '19': '20', '30': '31', '33': '34', '35': '36', '38': '39', '39': '40', '03': '03', '05': '05', '20': '21', '36': '37', '37': '38', '41': '42', '42': '43', '81': '81', '83': '83', '17': '18', '22': '23', '28': '29', '11': '12'}
# 피팅룸 새 자리(ChatGPT 점검 5-1 중심에서 시작해 맞춤) : (x, y, 전체 폭)
FIT = {'3F': {'02': (58.356, -5.412, 3.6), '07': (74.73, 38.86, 3.6), '19': (30.42, 67.59, 3.6), '30': (9.12, 55.12, 3.6), '35': (8.735, 9.017, 3.6), '38': (32.67, -6.57, 3.6), '39': (25.682, -7.579, 1.9)},
       '2F': {'07': (70.66, 40.44, 2.4), '19': (30.42, 67.59, 3.6), '33': (9.63, 33.42, 2.4), '38': (32.67, -6.57, 3.6), '39': (25.682, -7.579, 1.9)}}
import time; T0 = [time.process_time()]
def TT(n):
    if os.environ.get('TT'): print(n, round(time.process_time() - T0[0], 1), flush=True)
def make(F, out=True):
    OUT = C.REPO + f'lab/gpt/in/{F}/도면/'; N3 = F == '3F'; s = C.Plan(F); s.keep_doors()
    z = lambda n: n if N3 else M2.get(n, n); R_ = lambda n: f'{F}-{z(n)}'
    N = {(o['shop'], o['id']): o for o in s.now}; SH = [R_(n) for n in NN]; done = set(); NAME = {q['id']: q['name'] for q in s.A['retail20']}; AT = {R_(n): n for n in NN}
    def raw(q, new=None, **kw):
        k, c = KIND[q['kind']]; o = s.mk(q['room'], k, q['kind'], q['w'], q['d'], q['h'], q['x'], q['y'], q['a'], c, id=q['id'], src=q['src'], shop=q['shop'], sku=q['sku'], n=q['n'], new=new); o.update(kw); return o
    def add(n, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, solidwall=False, **kw):
        o = s.mk(n if n in s.rooms else R_(n), kind, lab, w, d, h, x, y, a, col, new=new, **kw)
        return s.wall(o, front=front, R=R + (0 if solidwall else 2), must=must, solidwall=solidwall) if wall else s.settle(o, front, R=R, must=must)
    fits = {}
    TT('1')
    # ===== 1. 피팅룸: 깊이 2.0, 휠체어 칸 1.9(안 회전 1.5) + 보통 칸 1.7, 앞 1.5 비움 =====
    for q in s.now:
        if q['kind'] != '탈의실': continue
        n = AT[q['shop']]; done.add((q['shop'], q['id'])); x, y, w = FIT[F][n]; WL = '휠체어 피팅룸(커튼 문 1.0, 접이 의자·손잡이·거울·호출 단추)'; r = None
        for w in ([3.6, 1.9] if w == 3.6 else [w, 1.9] if w > 2 else [1.9]):
            for sg in (1, -1):
                o = raw(q, new=1, w=w, d=2.0, x=x, y=y); wc = 1.9 if w > 3 else w
                P_ = [dict(u=sg * (w / 2 - wc / 2), v=0, w=wc, d=2.0, h=2.4, kind='fit', label=WL, col=C.COL['cloth'])] + ([dict(u=-sg * (w / 2 - .85), v=0, w=1.7, d=2.0, h=2.4, kind='fit', label='피팅룸(커튼, 안쪽 거울)', col=C.COL['cloth'])] if w > 3 else [])
                r = s.settle(o, 1.5, R=1.3, step=.04, parts=P_, must=False)
                if r: break
            if r: break
        if not r: s.log.append(f'피팅 못 놓음 {q["shop"]}'); continue
        f = next(b for b in s.objs if b['gid'] == r['gid'] and '휠' in b['label']); fits[n] = r
        s.put(s.mk(o['room'], 'turn', '휠체어 피팅 앞 회전 Ø1.5(비움)', 1.5, 1.5, 0, *C.loc(f, 0, f['d'] / 2 + .77), 0, '#FFFFFF', mark=True, new=1)); s.claims.append((C.rect(*C.loc(f, 0, f['d'] / 2 + .77), 0, 1.5, 1.5), r['gid']))
    for cx, cy, a in ((13.9, 46.3, H), (13.9, 28.3, H), (67.9, 46.3, -H)):      # 에스컬 옆은 앞이 다 유리라 기둥에 붙인 소화기
        fx, fy = C.fr(a); o = s.mk('복도', 'ext', 'ABC 소화기함(기둥에 붙임)', .4, .1, 1.28, cx + fx * .38, cy + fy * .38, a, 'fire', wall=True, tag='ABC', 기둥=1); s.put(o); s.claims.append((s.strip(o, 1.0), o['gid']))
    add('35', 'win', '모서리 전시 단(높이 0.4) — 막다른 구석을 없앰', 1.1, 1.1, .4, 4.93, 23.32, 0, '#E8DDD0', front=1.0, R=.3, new=4)
    s.firenet(only='소화전', hyd=23.5)
    TT('2')
    # ===== 2. 계산대: 앞 1.2, 뒤 1.15(직원 의자 0.44 + 빼기 0.6) =====
    CN = {}
    for q in s.now:
        if q['kind'] != '계산대': continue
        n = AT[q['shop']]; done.add((q['shop'], q['id'])); at = (70.25, 50.78, -H) if R_('10') == '2F-09' and q['shop'] == '2F-09' else (q['x'], q['y'], q['a']); r = None
        for w in (q['w'], 2.0, 1.8):
            if w > q['w'] or r: continue
            o = raw(q, 3, both=1, w=w); o['x'], o['y'], o['a'] = at
            r = s.settle(o, 1.2, 1.15, R=1.6, step=.04, must=w == 1.8 or q['w'] < 1.8)
        CN[n] = r
        if r: x, y = C.loc(r, .3, -(r['d'] / 2 + .06 + .22)); s.put(s.mk(q['shop'], 'chair', '계산대 직원 의자', .44, .44, .85, x, y, r['a'] + pi if False else r['a'], 'seat', gid=r['gid'], pull=.6, staff=1, new=3))
        if r:
            for sd in (-1, 1): s.put(s.mk(q['shop'], 'swing', '직원용 낮은 문(높이 1.0)', 1.08, .05, 1.0, *C.loc(r, sd * (r['w'] / 2 - .03), -(r['d'] / 2 + .57)), r['a'] + H, '#A98467', mark=True, new=3)); s.claims.append((C.rect(*C.loc(r, sd * (r['w'] / 2 - .03), -(r['d'] / 2 + .57)), r['a'] + H, 1.08, .5), r['gid']))
    TT('3')
    # ===== 3. 도난 방지 기둥: 문 양쪽 1.05(문 폭 1.8 안 막음) =====
    for sh in SH:
        d = next(d for d in s.doors if d['own'] == sh and d['typ'] == 'open'); n = -math.sin(d['a']), math.cos(d['a']); c = C.rt(d['a']); g = s.rooms[sh]
        if not g.contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)): n = -n[0], -n[1]
        for k in (-1, 1): s.settle(s.mk(sh, 'gate', '도난 방지 기둥', .12, .35, 1.5, d['x'] + c[0] * k * 1.05 + n[0] * .3, d['y'] + c[1] * k * 1.05 + n[1] * .3, math.atan2(n[0], -n[1]), 'dark', new=4), R=.25, keep=False)
    TT('4')
    # ===== 4. VIP 상담실(2층) =====
    if not N3:
        V = '2F-11'
        for lab, cy, wh in (('A', 54.0, 1), ('B', 57.35, 0)):
            t = s.put(s.mk(V, 'table', f'상담 탁자 {lab} 1.6×0.85(탁상 거울·서랍)', 1.6, .85, .74, 68.35, cy, H, 'wood', new=2, gid='vip' + lab)); s.claims.append((box(68.35 - 1.6, cy - .82, 68.35 + 1.6, cy + .82), 'vip' + lab))
            s.put(s.mk(V, 'chair', '상담 직원 의자', .5, .5, .85, 68.35 - .425 - .3, cy, H, 'seat', new=2, pull=.6, gid='vip' + lab, seat=1))
            for dy in ((.4,) if wh else (-.4, .4)): s.put(s.mk(V, 'chair', '손님 의자', .5, .5, .85, 68.35 + .425 + .3, cy + dy, -H, 'seat', new=2, pull=.6, gid='vip' + lab, seat=1))
            if wh: s.put(s.mk(V, 'wheel', '휠체어 자리 0.9×1.3', .9, 1.3, 0, 68.35 + .425 + .45, cy - .42, -H, '#FFFFFF', mark=True, wheel=1, new=2, gid='vip' + lab))
        s.put(s.mk(V, 'part', '가림판 1.4(두 탁자 사이)', 2.6, .06, 1.4, 68.5, 55.72, 0, '#8C7A66', new=2)); 
        add(V, 'locker', '보안 수납장(잠금) 2.4×0.45', 2.4, .45, 2.0, 68.6, 59.3, 0, '#5B5148', front=.8, wall=True, R=.6, new=2)
        for y in (54.6, 57.3): add(V, 'sofa', '기다리는 2인 소파', 1.4, .75, .75, 71.6, y, -H, 'seat', front=.6, wall=True, R=1.2, new=2, seat=2)
        add(V, 'pantry', '생수·찻잔 내는 대(물은 병으로)', .9, .45, .9, 71.6, 52.6, -H, 'wood', front=.7, wall=True, R=1.6, new=2); add(V, 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, 66.6, 52.2, 0, '#CFE0E8', front=.9, wall=True, new=2, R=2, wallfix=1)
        add(V, 'plant', '화분', .44, .44, 1.2, 66.0, 59.2, 0, 'plant', R=1.0, new=2)
    TT('5')
    # ===== 5. 매장 소화기(벽 진열보다 먼저) =====
    for n, pts in {'02': [(56.2, 1)], '04': [(75.7, 21.0), (63.5, 3.4)], '07': [(75.8, 41.4)], '10': [(71.9, 51 if not N3 else 52)], '19': [(29.4, 71), (50.6, 71)], '30': [(8.1, 52.8)], '33': [(4.1, 41.8)], '35': [(4.3, 20.0), (16.5, 3.2)], '38': [(34.9, -2.5)], '39': [(24.5, -2.8)]}.items():
        for x, y in pts: s.firebox(x, y, 'ABC', R=5, room=R_(n))
    if not N3: s.firebox(65.7, 58.6, 'ABC', R=5, room='2F-11')
    TT('6')
    # ===== 6. 거울·피팅 기다리는 의자·신발·상담 =====
    for n in NN:
        if n in fits:
            f = fits[n]; x, y = C.loc(f, f['w'] / 2 + .6, f['d'] / 2)
            for k in range({'19': 2}.get(n, 1)): add(n, 'sofa', '피팅 기다리는 2인 벤치', 1.2, .45, .45, *C.loc(f, 0, f['d'] / 2 + 2.6 + k), 0, 'bench', front=1.0, wall=True, R=4 + k, solidwall=False, new=5, seat=2, must=k == 0)
        elif CN[n]: x, y = C.loc(CN[n], 2.2, .5)
        add(n, 'mirror', '전신 거울 0.6×1.75(벽)', .6, .08, 1.75, x, y, 0, '#CFE0E8', front=.9, wall=True, new=5, R=4, wallfix=1)
    shoe = {'3F': (('04', 68.0, 2.5), ('04', 74.0, 14.0), ('04', 75.0, 21.0)), '2F': (('02', 57.0, -7.0),)}[F]
    for n, x, y in shoe: add(n, 'mirror', '낮은 신발 거울(벽, 기울임)', .45, .1, .6, x, y, 0, '#CFE0E8', front=.6, wall=True, new=5, wallfix=1, R=2.5)
    for n in (('04',) if N3 else ('02',)): add(n, 'foot', '발 재는 기계', .56, .45, .5, *((71.5, 6.5) if N3 else (57.6, -4.5)), 0, 'steel', front=.6, wall=True, R=1.5, new=5)
    if N3:      # 가방 매장: 메어 보고 앉는 자리
        for n, x, y in (('10', 71.5, 57.5), ('33', 7.0, 36.0)): add(n, 'sofa', '가방 상담·메어 보는 2인 벤치', 1.2, .45, .45, x, y, 0, 'bench', front=1.0, wall=True, R=2.0, new=5, seat=2)
    else:
        add('10', 'sofa', '스카프 매 보는 1인 의자', .6, .5, .45, 66.6, 51.6, 0, 'bench', front=.9, wall=True, R=2.0, new=5, seat=1)
        for n, x, y in (('04', 70.5, 4.5), ('35', 9.0, 9.5)): add(n, 'locker', '보안 보관장(잠금) 1.2×0.5', 1.2, .5, 2.0, x, y, 0, '#5B5148', front=.8, wall=True, R=3.0, new=5)
    TT('8')
    # ===== 8. 계산 줄 1.8×0.9 =====
    QF = {('3F', '07'): (73.37, 43.76, H), ('3F', '10'): (69.54, 50.18, H), ('3F', '33'): (6.66, 43.71, H), ('2F', '07'): (73.37, 43.56, H), ('2F', '30'): (10.5, 50.42, H), ('2F', '33'): (6.66, 43.51, H), ('2F', '39'): (16.79, -.22, -.72), ('2F', '10'): (68.3, 50.62, 0)}
    for n in NN:
        c = CN[n]; r = None
        if not c: continue
        for x, y, a in ([QF[(F, n)]] if (F, n) in QF else []) + [(*C.loc(c, 0, c['d'] / 2 + .5), c['a']), (*C.loc(c, 0, c['d'] / 2 + 1.0), c['a'] + H)]:
            for pad in ((.32, .0) if (F, n) not in QF or (x, y, a) != QF[(F, n)] else (.32,)):
                o = s.mk(R_(n), 'queue', '계산 줄 1.8×0.9(3명)', 1.8 + 2 * pad, .9 + 2 * pad, 0, x, y, a, '#CFE8FF', new=3); r = s.settle(o, R=2.6, step=.06, must=False, claims=False)
                if r and (o['_g'].distance(c['_g']) > 3.0 or any(q['kind'] == 'turn' and q['_g'].intersects(o['_g']) for q in s.objs)): s.objs.pop(); r = None
                if r: break
            if r: break
        if r: o.update(mark=True, w=1.8, d=.9); o['_g'] = C.P(o); s.claims.append((o['_g'].buffer(.32), o['gid']))
        else: s.log.append('계산 줄 못 놓음 ' + n)
    TT('7')
    # ===== 7. 벽 진열 = a26 그대로, 벽 마감면에 붙이고 꺾이는 곳 0.3 =====
    for sh in SH:
        for q in s.now:
            if q['shop'] != sh or KIND[q['kind']][0] != 'shelf': continue
            o = raw(q); bx, by = C.loc(o, 0, -o['d'] / 2); a0 = o['a']; done.add((sh, q['id']))
            if s.gl.distance(Point(bx, by)) < .2: o.update(label=q['kind'] + '(앞 유리 쪽, 낮게 1.2)', h=1.2, new=7)
            o['x'], o['y'] = bx, by; r = s.wall(o, front=1.0, R=.5, must=False, step=.05)
            if r and abs(math.sin((r['a'] - a0) / 2)) > .25: s.objs.pop(); s.claims.pop(); r = None
            if not r: s.log.append(f"벽 진열 뺌 {sh} {q['id']} {q['kind']} {q['w']} ({q['x']},{q['y']}) {s.ok(dict(o, x=bx + C.fr(a0)[0] * (o['d'] / 2 + .08), y=by + C.fr(a0)[1] * (o['d'] / 2 + .08), a=a0), 1.0)}")
    WL = lambda sh: max([(sum(q['w'] for q in s.now if q['shop'] == sh and q['kind'] == k), k) for k in {q['kind'] for q in s.now if q['shop'] == sh and KIND[q['kind']][0] == 'shelf'}])[1]
    for sh in SH: k = WL(sh); C.fillwall(s, sh, k, KIND[k][1], d=.6 if '행거' in k else .45, new=6)
    # 신는 의자: 등 맞댄 한 쌍은 묶어서, 앞(양쪽) 1.0
    qs = [q for q in s.now if q['kind'] == '신는의자']; used = set()
    for q in qs:
        if q['id'] in used: continue
        p = next((b for b in qs if b is not q and b['id'] not in used and math.hypot(b['x'] - q['x'], b['y'] - q['y']) < .65), None); used |= {q['id']} | ({p['id']} if p else set())
        for b in (q, p):
            if b: done.add((q['shop'], b['id']))
        if p:
            fx, fy = C.fr(q['a']); sg = 1 if (q['x'] - p['x']) * fx + (q['y'] - p['y']) * fy > 0 else -1
            o = raw(q, 5, d=1.04, x=(q['x'] + p['x']) / 2, y=(q['y'] + p['y']) / 2); o['kind'] = 'cluster'
            s.settle(o, 1.0, 1.0, R=2.6, step=.08, must=False, parts=[dict(u=0, v=sg * .27, ra=0 if sg > 0 else pi, w=1.6, d=.5, h=.45, kind='sofa', label='신발 신어 보는 의자(등 맞댐)', id=q['id'], col=C.COL['bench'], seat=2), dict(u=0, v=-sg * .27, ra=pi if sg > 0 else 0, w=1.6, d=.5, h=.45, kind='sofa', label='신발 신어 보는 의자(등 맞댐)', id=p['id'], col=C.COL['bench'], seat=2)]) or s.log.append(f'신는 의자 뺌 {q["shop"]} {q["id"]} {p["id"]}')
        else: s.settle(raw(q, 5, seat=2, label='신발 신어 보는 의자'), 1.0, R=2.0, step=.08, must=False) or s.log.append(f'신는 의자 뺌 {q["shop"]} {q["id"]}')
    # 상담석: 둥근 탁자 0.8 + 마주 보는 의자 2(빼기 0.6까지 3.0×1.0 비움)
    for q in s.now:
        if q['kind'] != '상담석': continue
        done.add((q['shop'], q['id'])); r = None
        for R, st in ((1.0, .05), (4.5, .12)):
            for a in (q['a'], q['a'] + H):
                o = raw(q, 5, w=3.0, d=1.0, a=a); o['kind'] = 'cset'
                P_ = [dict(u=0, v=0, w=.8, d=.8, h=.74, kind='table', label='상담 탁자 0.8(탁상 거울)', id=q['id'], col=C.COL['wood'])] + [dict(u=k * .67, v=0, ra=-k * H, w=.5, d=.5, h=.85, kind='chair', label='상담 의자', id=q['id'], col=C.COL['seat'], seat=1, pull=.6) for k in (-1, 1)]
                r = s.settle(o, .6, R=R, step=st, parts=P_, must=False)
                if r: break
            if r: s.claims.append((C.P(r), r['gid'])); break
        if not r: s.log.append(f'상담석 못 놓음 {q["shop"]} {q["id"]}')
    TT('9')
    for n in (('04',) if N3 else ('02', '30')): C.fillwin(s, R_(n), C.cov(s, R_(n)) + .032)      # 휑한 매장은 섬보다 쇼윈도 단을 먼저
    # ===== 9. 섬 진열 = a26 그대로 묶음째, 사이 1.2 =====
    for sh in SH:
        qs = [q for q in s.now if q['shop'] == sh and KIND[q['kind']][0] in ('isle', 'stage') and (sh, q['id']) not in done]; g = {q['id']: C.P(q) for q in qs}; left = list(qs); grp = []
        while left:
            c = [left.pop(0)]
            for a in c:
                for b in left[:]:
                    if g[a['id']].distance(g[b['id']]) < .12 and abs(math.sin(a['a'] - b['a'])) < .09 and KIND[b['kind']][0] == KIND[a['kind']][0] == 'isle': c.append(b); left.remove(b)
            grp.append(c)
        for c in sorted(grp, key=lambda c: (KIND[c[0]['kind']][0] != 'stage', -sum(q['w'] for q in c))):
            def tryput(c):
                a = c[0]['a']; cs, sn = C.rt(a); uv = []
                for q in c:
                    u, v = q['x'] * cs + q['y'] * sn, q['x'] * sn - q['y'] * cs; uv.append((u, v, 0 if math.cos(q['a'] - a) > 0 else pi, q))
                u0, u1 = min(u - q['w'] / 2 for u, v, f, q in uv), max(u + q['w'] / 2 for u, v, f, q in uv); v0, v1 = min(v - q['d'] / 2 for u, v, f, q in uv), max(v + q['d'] / 2 for u, v, f, q in uv); um, vm = (u0 + u1) / 2, (v0 + v1) / 2
                o = s.mk(sh, 'cluster', '묶음', u1 - u0, v1 - v0, 1, um * cs + vm * sn, um * sn - vm * cs, a, 'wood', shop=sh, src='retail20')
                P_ = [dict(u=u - um, v=v - vm, w=q['w'], d=q['d'], h=q['h'], ra=f, kind=KIND[q['kind']][0], label=q['kind'], id=q['id'], sku=q['sku'], n=q['n'], col=C.COL.get(KIND[q['kind']][1], KIND[q['kind']][1])) for u, v, f, q in uv]
                return s.settle(o, R=1.3, step=.05, parts=P_, must=False) or s.settle(o, R=3.5, step=.12, parts=P_, must=False)
            c = sorted(c, key=lambda q: q['x'] * math.cos(c[0]['a']) + q['y'] * math.sin(c[0]['a'])); lost = []
            while c and not tryput(c): lost.append(c.pop()['id'])
            if lost: s.log.append(f'섬 뺌 {sh} {lost}')
    TT('10')
    # ===== 10. 빈자리 채움(둘레 1.2 남김) =====
    IT = {'3F': {'04': [('구두 이단 평대', 1.8, .9, .9), ('구두 이단 평대', 1.2, .9, .9), ('구두 낮은 섬', .9, .6, .7)], '10': [('핸드백 낮은 섬', 1.2, .7, .9), ('지갑·소품 섬', .9, .6, .9)], '33': [('핸드백 낮은 섬', 1.2, .7, .9), ('지갑·소품 섬', .9, .6, .9)]},
          '2F': {'02': [('구두 낮은 섬', 1.8, .9, .7), ('구두 낮은 섬', 1.2, .7, .7), ('가죽 소품 섬', .9, .6, .9)], '04': [('유리 진열장(시계·보석)', 1.2, .6, 1.0), ('유리 진열장(작은 것)', .9, .6, 1.0)], '35': [('유리 진열장(시계·보석)', 1.2, .6, 1.0), ('유리 진열장(작은 것)', .9, .6, 1.0)], '30': [('여행 가방 낮은 단', 1.8, .9, .4), ('여행 가방 낮은 단', 1.2, .7, .4), ('가죽 소품 섬', .9, .6, .9)]}}[F]
    for n in NN: C.fillshop(s, R_(n), IT.get(n, [('이단 평대', 1.2, .9, 1.0), ('소품 낮은 섬', .9, .6, 1.0)]) + [('소품 받침', .6, .6, 1.0)], .27); C.fillwin(s, R_(n)); C.growisle(s, R_(n), .235)
    for n in NN:      # 첫 채움이 놓친 좁고 긴 자리: 돌린 각도로 한 번 더
        for a in (H, 0, 1.0, 1.3, -.4, .6):
            if C.cov(s, R_(n)) < .215: C.fillshop(s, R_(n), IT.get(n, [('이단 평대', 1.2, .9, 1.0), ('소품 낮은 섬', .9, .6, 1.0)]), .22, a0=a)
    for n in NN:      # 그래도 20 % 안 되는 매장은 낱개 섬을 조금 키움(사이 1.2 그대로)
        if C.cov(s, R_(n)) < .205: C.growisle(s, R_(n), .207, (None, 0, H)); C.fillwin(s, R_(n), .207)
    TT('11')
    # ===== 11. 창고·뒷방 =====
    L = lambda n: NAME[R_(n)]
    for n, i, sh in (('03', 'B01', '02'), ('05', 'B02', '04'), ('36', 'B09', '35'), ('36', 'B10', '35'), ('41', 'B14', '38'), ('41', 'B11', '39'), ('41', 'B12', '38'), ('41', 'B13', '39'), ('41', 'B15', '38'), ('42', 'B16', '02')):
        q = N[(R_('BK'), i)]; q = dict(q, x=48.85, y=-9.42, a=H) if i == 'B16' else q; o = raw(q, 8 if i == 'B16' else None, label=f'{L(sh)} 재고 선반')
        if not s.settle(o, .75, R=.6, must=False): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, q['x'], q['y'], 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    for n, sh, x, y in (('20', '19', 35.92, 77.9), ('37', '38', 36.32, -11.7)): add(n, 'rack', f'{L(sh)} 재고 선반', 1.8, .4, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=8)
    for n, sh, x, y in (('03', '02', 61.3, -4.7), ('05', '04', 74.6, 16.3)): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, x, y, 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    add('42', 'rack', f"{L('02')} 재고 선반(작은 것)", .9, .4, 2.2, 50.6, -8.7, 0, 'rack', front=.75, R=.4, new=8, must=False)
    for m in (0, 1):
        f = lambda x: 80 - x if m else x; r = '11' if m else '28'; own = '10' if m else '30'; st = '83' if m else '81'; so = '07' if m else '33'
        for i in range(5): add(r, 'rack', f'{L(own)} 재고(잠금 철망 칸)', .9, .5, 2.2, f(8.95 + .9 * i), 59.92, pi, 'rack', front=.8, R=.3, new=8)
        s.put(s.mk(R_(r), 'mesh', '잠금 철망 미닫이(랙 5칸 앞)', 4.5, .05, 2.2, f(10.75), 60.21, 0, 'dark', mark=True, new=8))
        add(r, 'rack', '백화점 공용 비품 랙', 1.8, .5, 2.2, f(9.2), 62.29, 0, 'rack', front=.8, R=.4)
        add(r, 'work', '검수·포장 작업대', 1.2, .6, .9, f(13.75), 62.23, 0, 'wood', front=.8, R=.4, new=8); add(r, 'recy', '분리수거 통 2칸', .9, .45, .75, f(13.95), 59.9, pi, '#7E8B6A', front=.7, R=.5)
        for i in range(2): add(st, 'rack', f'{L(so)} 재고 랙', .9, .5, 2.2, f(4.4), 60.6 + .9 * i, -H if m else H, 'rack', front=.8, R=.5, new=8)
    # ===== 쓰임 글 =====
    T3 = {'02': '여성복 — 피팅룸', '04': '구두 — 신어 보는 의자, 발 재는 기계, 낮은 거울', '07': '여성복 — 피팅룸', '10': '핸드백 — 메어 보는 자리', '19': '여성복 큰 매장 — 피팅룸', '30': '여성복 — 피팅룸', '33': '핸드백 — 메어 보는 자리', '35': '여성복 큰 매장 — 피팅룸', '38': '여성복 — 피팅룸', '39': '여성복(DUNELLE 서쪽 칸, 같은 이름 한 매장) — 휠체어 피팅룸'}
    T2 = {'02': '명품 구두·가방 — 신어 보는 의자', '04': '시계·주얼리 — 상담석, 보안 보관장', '07': '명품 가방·옷 — 휠체어 피팅룸', '10': '스카프·소품(작은 매장) — 스카프 거울·의자', '19': '명품 큰 매장 — 피팅룸, 상담석', '30': '가죽·트렁크 — 상담석', '33': '명품 가방·옷 — 휠체어 피팅룸, 상담석', '35': '주얼리·시계 — 상담석, 보안 보관장', '38': '명품 옷 — 피팅룸', '39': '명품 옷(BRENZAIRE 서쪽 칸, 같은 이름 한 매장) — 휠체어 피팅룸'}
    for n in NN: s.use[R_(n)] = (NAME[R_(n)] + (' (서쪽 칸)' if n == '39' else ''), (T3 if N3 else T2)[n])
    for n, w in (('03', '02'), ('05', '04'), ('20', '19'), ('36', '35'), ('37', '38'), ('41', '38'), ('42', '02'), ('81', '33'), ('83', '07')): s.use[R_(n)] = (L(w) + ' 창고', '매장 창고 — 재고 선반')
    s.use[R_('28')] = ('직원 뒷방(서)', f"직원 EV W3 타는 곳 + {L('30')} 재고 잠금 랙 + 검수대"); s.use[R_('11')] = ('직원 뒷방(동)', f"직원 EV E3 타는 곳 + {L('10')} 재고 잠금 랙 + 검수대")
    for n in ('17', '22'): s.use[R_(n)] = ('직원 짧은 휴게', '직원 짧은 휴게 — 6인 탁자·2인 소파·정수기')
    if not N3: s.use['2F-11'] = ('VIP 상담실', 'VIP 상담실 — 상담 탁자 2, 휠체어 자리 1, 2인 소파 2, 보안 수납장')
    s.use['복도'] = ('손님 길', '손님 복도 — 중정 쪽 유리(a26 그대로), 벤치'); C.coreuse(s, {})
    s.restrooms_staff(R_('22'), R_('17')); s.commons(childF=False)
    s.benches([(21.8, 21), (31.5, 3.2), (48.5, 3.2), (58.2, 21), (20.1, 52), (59.9, 52), (26, 62), (54, 62), (36, 62), (44, 62)], '중정 보는 벤치 3인', 9)
    for x, y in ((20.2, 54), (59.8, 54), (40, 62.3)): s.wall(s.mk('복도', 'plant', '화분', .44, .44, 1.2, x, y, 0, 'plant', new=9), front=3.0, R=2)
    TT('12')
    # ===== 12. 소방 =====
    for r in ('28', '11', '41'): p = s.rooms[R_(r)].representative_point(); s.firebox(p.x, p.y, 'ABC', R=9, room=R_(r))
    s.firenet(); s.fire_heads(); s.signs()
    if not N3: d = next(d for d in s.doors if d['own'] == '2F-11'); s.put(s.mk('복도', 'shopsign', '간판 VIP 상담실', 1.8, .14, .4, d['x'], d['y'], d['a'], '#8C6A43', ceil=True, z0=2.75, new=16, shop='2F-11'))
    for d in s.doors:
        if d['typ'] == 'card': d['leaf'] = C.leafside(s, d)[0]
    A_ = {'3F': [((60.9, -4.9), '피팅룸 7곳: 외벽과 겹치던 것을 안쪽으로, 깊이 2.0 m, 모두 휠체어 칸(안에서 도는 자리 1.5 m)'), ((73.0, 45.2), '계산대 10곳: 직원 의자 뒤 0.6 m, 앞 1.2 m, 줄 서는 자리'), ((70.6, 10.6), 'SOLEVANT 신는 의자는 등 맞댄 한 쌍씩, 앞 1 m. 낮은 거울·발 재는 기계'), ((10.4, 33.6), '가방 매장에 전신 거울과 메어 보는 의자'), ((46.4, 71.6), '벽 진열은 벽 안으로 파고든 것을 앞으로, 섬 사이 길 1.2 m')],
          '2F': [((70.4, 58.4), 'VIP 상담실: 비어 있던 방에 상담 탁자 2·휠체어 자리·소파 2·보안 수납장·가림판'), ((70.6, 49.6), 'ISQUELLE 계산대: 매장 밖으로 나가던 직원 자리를 안으로'), ((24.0, -5.4), '피팅룸 5곳: 깊이 2.0 m, 모두 휠체어 칸(안에서 도는 자리 1.5 m)'), ((33.4, 70.4), '상담석 10곳: 의자를 뒤로 0.6 m 뺄 수 있게'), ((73.0, 9.0), '계산대 10곳: 직원 의자 뒤 0.6 m, 앞 1.2 m, 줄 서는 자리. 시계·보석 매장에 보안 보관장'), ((45.6, 72.2), '벽 진열은 벽 안으로 파고든 것을 앞으로, 섬 사이 길 1.2 m')]}[F]
    CH = A_ + [((63.2, 9.2), '문 양쪽에 도난 방지 기둥(문 폭은 안 막음)'), ((38.7, -8.9), '창고: 비어 있던 칸에 선반, 의자만 있던 자리 정리, 뒷방에 잠금 랙'), ((27.8, 71.6), 'EV 홀 2곳·중정 앞에 벤치·화분·분리수거함'), ((27.0, -2.9), '화장실 6실 기구·미닫이 문짝 자리, 직원 휴게 의자 간격'), ((70.6, 4.2), '소화기·소화전·유도등을 어디서든 걸어서 20 m 안에(지금 약 49 m)'), ((17, 49.6), '에스컬레이터 방화셔터 줄, 방향 맞춘 천장 안내판, 매장 간판')]
    KS = ('shelf', 'isle', 'stage', 'fit', 'counter', 'sofa', 'plant', 'foot', 'mirror', 'table', 'locker', 'win')
    cnt = {R_(n): dict(a26=sum(q['shop'] == R_(n) for q in s.now), v1=sum(o['room'] == R_(n) and o['kind'] in KS for o in s.objs)) for n in NN}
    D = s.save(OUT + f'{F}_v1_안.json', 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=NAME, 집기수=cnt, 뺀것=[l for l in s.log if '뺌' in l], 제목=f"{F[0]}층 v1 — {s.A['name'].replace(' · ', '·')}")
    C.tables(D, OUT, F, {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']})
    print(F, len(s.objs), '집기', {k: (v['a26'], v['v1']) for k, v in cnt.items()}, {k: round(100 * C.cov(s, R_(k))) for k in NN}, {t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC')}); print('\n'.join(s.log)); return s, D
