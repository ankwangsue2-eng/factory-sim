# 7층 v1 정식 도면 — 식당가 "하늘 정원" · 아치 데크. 바탕 a26 floor-7F.json(읽기만). 방·큰 벽·가게 이름 그대로, 좌석·주방·소방·데크·수유실만 채움. 사람 0명
# 부품은 6층과 한 벌(lab/gpt/in/6F/도면/공통67.py)
import sys, os, math, json; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../6F/도면/')
import importlib; C = importlib.import_module('공통67'); from shapely.geometry import Point
pi = math.pi; H = pi / 2; s = C.Plan('7F'); WANT = 156
# ===== 0. 주방 뒷문(옛 평면 plan_7F.json back_door — a26에 빠져 있던 것) =====
for z in json.load(open(C.REPO + 'lab/gpt/duet3/2F14F/7F/plan_7F.json'))['plan']['zones']:
    b = z.get('back_door')
    if b: s.doors.append(dict(x=round(b['x'], 3), y=round(b['y'], 3), a=math.atan2(b['dy'], b['dx']), w=1.0, typ='card', own=z['id'], back=True))
s.keep_doors(); s.firenet(only='소화전', hyd=20.5); N = {(o['shop'], o['id']): o for o in s.now}; G = lambda X, Z: (X - 260, 18 - Z)
def add(room, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, claims=True, **kw):
    o = s.mk(room, kind, lab, w, d, h, x, y, a, col, new=new, **kw)
    return s.wall(o, front=front, R=R + 2, must=must, claims=claims) if wall else s.settle(o, front, R=R, must=must, claims=claims)
# 앉는 묶음: 벽 붙박이 의자 0.48 + 탁자 0.62 + 의자 0.42(뒤로 0.5 뺄 자리)
def banq(wheel=0):
    if wheel: return [dict(u=0, v=-.6, w=1.18, d=.48, h=.85, kind='banq', label='붙박이 의자', col=C.COL['seat'], seat=1), dict(u=0, v=.06, w=.95, d=.8, h=.74, kind='table', label='휠체어 탁자(깊이 0.8)', col=C.COL['wood']), dict(u=0, v=.66, w=.9, d=1.3, h=0, kind='wheel', label='휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', col='#FFFFFF', mark=True, wheel=1)]
    return [dict(u=0, v=-.56, w=1.18, d=.48, h=.85, kind='banq', label='붙박이 의자', col=C.COL['seat'], seat=1), dict(u=0, v=.01, w=.75, d=.62, h=.74, kind='table', label='2인 탁자', col=C.COL['wood']), dict(u=0, v=.56, w=.42, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=pi)]
def tab4(w=1.7, d=1.4):
    return [dict(u=0, v=0, w=w * .76, d=.67, h=.74, kind='table', label='4인 탁자', col=C.COL['wood'])] + [dict(u=k * w * .19, v=sd * (d / 2 - .209), w=.41, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=0 if sd < 0 else pi) for sd in (-1, 1) for k in (-1, 1)]
def seat2(room, x, y, R=.5, wheel=0, must=False, new=1):
    o = s.mk(room, 'banq2', '벽 2인석', 1.2, 1.7 if wheel else 1.62, .85, x, y, 0, 'seat', new=new); return s.wall(o, front=.9 if wheel else 1.1, R=R, parts=banq(wheel), must=must, gap=.004)
F_ = [r['id'] for r in s.A['retail20'] if r['id'] != '7F-BK']
KIT = dict(zip(['7F-01', '7F-02', '7F-03', '7F-05', '7F-08', '7F-29', '7F-32', '7F-34', '7F-35', '7F-39', '7F-40'], [f'7F-{n}' for n in range(44, 55)]))
Q = {'7F-01': (313.56, 23.40, 1.2, -4.06), '7F-02': (325.65, 9.12, 2.4, -1.57), '7F-03': (332.63, 1.61, 2.4, -1.77), '7F-05': (333.13, -25.51, 1.8, -pi), '7F-08': (329.07, -39.15, 1.8, -pi), '7F-29': (271.21, -39.21, 1.8, 0), '7F-32': (266.60, -25.10, 1.2, 0), '7F-34': (267.0, .17, 2.4, .16), '7F-35': (271.12, 10.88, 1.8, 2.11), '7F-39': (298.19, 27.12, 1.2, -1.59), '7F-40': (280.71, 17.83, 1.2, 2.49)}
PR = {'7F-03': ((331.354, -2.055, H), (329.144, -2.835, 0)), '7F-05': ((332.894, -19.163, H), (331.074, -19.163, -H)), '7F-08': ((327.794, -34.361, -H), (329.874, -34.101, pi)), '7F-32': ((268.97, -18.845, H), (267.80, -19.885, pi)),
      '7F-34': ((270.53, -2.195, H), (267.9, -1.75, H)), '7F-35': ((273.872, 12.669, -H), (275.172, 10.979, pi)), '7F-39': ((300.108, 23.85, pi), (300.108, 25.67, 0))}
SEAT0 = {}
# ===== 1. 주문대·줄·배식대·반납대 → 앉는 자리 =====
for r in F_:
    q = next(o for o in s.now if o['shop'] == r and o['kind'] == '주문대'); both = r not in PR
    o = s.mk(r, 'counter', '주문대' + ('(한쪽 끝 배식·다른 끝 반납, 칸막이)' if both else ''), q['w'], .7, 1.0, q['x'], q['y'], q['a'], 'counter', id=q['id'], new=2 if both else None)
    if r == '7F-40': o['x'], o['y'], o['a'] = *G(278.14, 18.52), .915; o['new'] = 2; o['label'] = '주문대 + 유리 진열(한쪽 끝 배식·다른 끝 반납)'
    s.settle(o, 1.1, .85, R=.6)
    X, Z, L, a = Q[r]; o = s.mk(r, 'queue', f'주문 줄 {L} m({int(L / .6)}명, 넘치면 번호 부름)', L, .9, 0, *G(X, Z), a, '#CFE8FF', new=2)
    if s.settle(o, R=1.2, claims=False): o['mark'] = True; s.claims.append((o['_g'].buffer({'7F-40': .02, '7F-35': .8}.get(r, .6)), o['gid']))
    for k, (lb, kd) in enumerate((('배식대(음식 나오는 곳)', 'serve'), ('반납대(빈 그릇 놓는 곳)', 'ret'))):
        if r in PR:      # 벽에 등을 붙임(뜬 가구 금지), 못 붙이면 그 자리 근처
            o = s.mk(r, kd, lb, .9, .42, .9, *G(*PR[r][k][:2]), 0, 'steel', new=2)
            s.wall(o, front=.7, R=2.2, solidwall=True, must=False) or add(r, kd, lb, .9, .42, .9, *G(*PR[r][k][:2]), PR[r][k][2], 'steel', front=.7, R=1.2, new=2)
for r in F_:      # 소화기 = 주방 문 근처 벽(벽 좌석 줄을 안 끊게)
    d = next(d for d in s.doors if d['own'] == KIT[r] and not d.get('back')); s.firebox(d['x'], d['y'], 'ABC', R=12, room=r)
for r in F_:
    now = [o for o in s.now if o['shop'] == r]; SEAT0[r] = sum(o['n'] for o in now if o['sku'] == '좌석'); first = True
    if r == '7F-40':      # 좁은 칸 — 휠체어 자리부터 잡고 진열장은 그 뒤
        ring = C.big(s.usable(r)).exterior
        for i in range(int(ring.length / .15)):
            p = ring.interpolate(i * .15)
            if seat2(r, p.x, p.y, R=.12, wheel=1): first = False; break
    for q in now:
        if q['kind'] == '4인탁자':
            o = s.mk(r, 'tab4', '4인 탁자', 1.7, 1.4, .74, q['x'], q['y'], q['a'], 'wood', id=q['id']); s.settle(o, 1.1, 1.1, R=1.2, parts=tab4())
        if q['kind'] == '쇼케이스' and r != '7F-40': add(r, 'showcase', '쇼케이스', 1.8, .8, 1.2, q['x'], q['y'], q['a'], '#CFE0E8', front=.9, R=2.2 if r == '7F-40' else .9, id=q['id'])
    for q in now:
        if q['kind'] == '벽쪽2인석':
            x, y = C.loc(q, 0, -q['d'] / 2); w = 1 if first else 0
            if seat2(r, x, y, R=.75, wheel=w): first = False
        if q['kind'] == '2인탁자' and q['id'] == 'F11': seat2(r, 36.95, -3.9, R=.8)
    for q in now:
        if q['kind'] == '모형받침': add(r, 'stage', '음식 모형 진열(입구)', 1.5, .6, .9, q['x'], q['y'], q['a'], '#E8DDD0', R=1.5, id=q['id'], must=False, front=1.0) if not any(s.issolid(b) and b['room'] == r and math.hypot(b['x'] - q['x'], b['y'] - q['y']) < 1.9 for b in s.objs) else None
got = lambda r: sum(o.get('seat', 0) for o in s.objs if o['room'] == r); wh = lambda r: sum(o.get('wheel', 0) for o in s.objs if o['room'] == r)
def fill(r, want):      # 남는 벽 자리에 2인석을 더 넣어 a26 좌석 수를 맞춤
    ring = C.big(s.usable(r)).exterior; n = int(ring.length / .4)
    for i in range(n):
        if got(r) + wh(r) >= want: return
        p = ring.interpolate(i * ring.length / n)
        seat2(r, p.x, p.y, R=.21)
def fill4(r, want):
    x0, y0, x1, y1 = s.rooms[r].bounds; import numpy as np
    a0 = next(o['a'] for o in s.objs if o['room'] == r and o['kind'] == 'counter')
    for y in np.arange(y0 + 1, y1, .4):
        for x in np.arange(x0 + 1, x1, .4):
            if got(r) + wh(r) >= want: return
            for a in (a0, a0 + H):
                o = s.mk(r, 'tab4', '4인 탁자', 1.7, 1.4, .74, float(x), float(y), a, 'wood', new=1)
                if not s.ok(o, 1.1, 1.1): s.put(o, 1.1, 1.1, tab4()); break
for r in F_: fill(r, SEAT0[r] + 1); fill4(r, SEAT0[r] + 1)
for r in F_:      # 휠체어 자리 없는 가게
    if not wh(r):
        ring = C.big(s.usable(r)).exterior
        for i in range(int(ring.length / .2)):
            p = ring.interpolate(i * .2)
            if seat2(r, p.x, p.y, R=.15, wheel=1): break
short = {r: SEAT0[r] - got(r) for r in F_ if got(r) < SEAT0[r]}
for r in F_:      # 한두 자리 모자란 만큼은 다른 가게의 남는 벽에서 채움
    if sum(got(q) for q in F_) >= WANT: break
    fill(r, got(r) + wh(r) + 2)
# ===== 2. 주방 11곳 =====
GEAR = {'7F-44': [('반죽 준비대', 1.5, .7, .9), ('제과 오븐', .9, .8, 1.6), ('냉각 선반', .9, .5, 1.8), ('포장재 수납', .9, .45, 1.8)], '7F-45': [('초밥 작업대(도마 따로)', 1.8, .7, .9), ('재료 냉장대', 1.5, .7, .9), ('밥 보온기', .6, .6, .9)], '7F-46': [('딤섬 찜기', 1.0, .8, 1.2), ('찜통 선반', .9, .45, 1.8)],
        '7F-47': [('면 삶는 기계', .9, .75, .95), ('육수 솥', .8, .75, .95)], '7F-48': [('채소 씻는 곳·탈수기', 1.0, .6, .9), ('밥 보온기', .6, .6, .9)], '7F-49': [('면 뽑는 기계', .9, .65, 1.2), ('찬 육수통', .6, .6, 1.2)], '7F-50': [('솥 가열대 6구', 1.2, .65, .9), ('뜨거운 솥 받침 선반', .8, .45, 1.6)],
        '7F-51': [('고기 냉장고', 1.0, .75, 1.9), ('고기 써는 대', 1.2, .7, .9), ('구이 화구(주방에서 구워 냄)', 1.2, .75, .95)], '7F-52': [('파스타 조리기', .8, .75, .95), ('화덕 오븐', 1.0, .9, 1.7)], '7F-53': [('커피 기계·그라인더', 1.2, .65, .95), ('제빙기', .6, .6, 1.5)], '7F-54': [('커피 기계·그라인더', 1.2, .65, .95), ('제빙기', .6, .6, 1.5), ('포장 선반', .9, .45, 1.8)]}
def join(k, lb, w):      # 자리가 없으면 있는 설비와 합침
    kd = 'sink' if '씻는' in lb else 'prep' if '보온' in lb else 'oven'; o = next((o for o in s.objs if o['room'] == k and o['kind'] == kd), None)
    if o: o['label'] += ' + ' + lb.split('(')[0] + '(겸용)'; o['new'] = 3
LB = {'sink': '개수대', 'oven': '조리대(가열 2구)', 'cold': '냉장고', 'prep': '준비대'}
for r, k in KIT.items():
    ex = [o for o in s.now if o['room'] == k and o['kind'] in LB]; sk = next(o for o in ex if o['kind'] == 'sink'); hot = [o for o in ex if o['kind'] == 'oven'] or [sk]
    for o in sorted(ex, key=lambda o: 'oven sink cold prep'.index(o['kind'])):
        bx, by = C.loc(o, 0, -o['d'] / 2)
        s.wall(s.mk(k, o['kind'], LB[o['kind']], o['w'], o['d'], {'cold': 1.9}.get(o['kind'], .9), bx, by, 0, 'steel', id=o['id']), front=.8, R=4)
    for d in s.doors:
        if d['own'] == k and not d.get('back'): add(k, 'hand', '손 씻는 곳(발 밟는 물)', .45, .4, .85, d['x'], d['y'], 0, 'white', front=.6, wall=True, R=4, new=3)
    add(k, 'dish', '식기세척기 + 애벌 개수대', 1.15, .7, 1.4, sk['x'], sk['y'], 0, 'steel', front=.8, wall=True, R=5, new=3)
    if not any(o['kind'] == 'prep' for o in ex): any(add(k, 'prep', '준비대', w_, .6, .9, sk['x'], sk['y'], 0, 'steel', front=.75, wall=True, R=6, new=3, must=False) for w_ in (1.2, .9, .75, .6))
    f_ = next((o for o in s.objs if o['room'] == k and o['kind'] == 'oven'), None) or next(o for o in s.objs if o['room'] == k and o['kind'] == 'sink'); s.firebox(f_['x'], f_['y'], 'K', R=9, room=k)
    for lb, w, d, h in GEAR[k]: add(k, 'gear', lb, w, d, h, hot[0]['x'], hot[0]['y'], 0, '#D9C7B8', front=.75, wall=True, R=10, new=3, must=False) or add(k, 'gear', lb, round(w * .75, 2), d, h, hot[0]['x'], hot[0]['y'], 0, '#D9C7B8', front=.7, wall=True, R=10, new=3, must=False) or join(k, lb, w)
    for o in [o for o in s.objs if o['room'] == k and (o['kind'] == 'oven' or any(t in o['label'] for t in ('오븐', '찜기', '면 삶는', '육수 솥', '솥 가열대', '구이', '파스타')))]:
        q = s.mk(k, 'hood', '배기 후드(자동 소화 노즐) → 천장 덕트', o['w'] + (.3 if s.usable(k).contains(C.rect(*C.loc(o, 0, .08), o['a'], o['w'] + .3, o['d'] + .1)) else .04), o['d'] + .12, .5, *C.loc(o, 0, .065), o['a'], '#B9BBBD', ceil=True, new=3); s.put(q)
# ===== 3. 수유실 · 아치 데크 =====
R_ = '7F-36'; a = .724
for lb, X, Z, w, d in (('넓은 수유칸(휠체어·쌍둥이)', 275.24, 18.13, 2.2, 1.5), ('수유칸(의자·커튼)', 276.803, 15.973, 1.7, 1.25)): add(R_, 'nurse', lb, w, d, 1.9, G(X, Z)[0] - .7, G(X, Z)[1] + .8, a, '#EAD8CC', front=1.0, wall=True, R=1, new=4, seat=1)
add(R_, 'change', '기저귀 갈이대 2칸(안전띠)', 1.9, .7, .85, *G(278.237, 14.318), a, 'white', front=.9, R=.6, new=4); add(R_, 'sink', '손 씻는 대·정수기·젖병 데우개', 1.15, .5, .86, *G(279.557, 13.018), a, 'white', front=.9, R=.6, new=4)
add(R_, 'sofa', '보호자 벤치', 1.2, .4, .45, 21.9, 4.6, 0, 'bench', front=.6, wall=True, R=0, new=4, seat=2)
o = s.mk(R_, 'turn', '휠체어 회전 Ø1.5(비움)', 1.5, 1.5, 0, 18.9, 2.7, a, '#FFFFFF', new=4); s.settle(o, R=1.0, claims=False); o['mark'] = True; add(R_, 'bin', '기저귀 밀폐함', .35, .35, .8, 20.3, 3.3, 0, '#4F6A5A', front=.5, wall=True, R=0, new=4)
K = '7F-18'
for x in (34.4, 45.6):
    for y in (69.2, 73.4): add(K, 'planter', '긴 화단(풀·작은 나무)', 2.6, .7, .6, x, y, 0, 'plant', new=5, R=.4)
    for y, a_ in ((68.55, 0), (69.85, pi), (72.75, 0), (74.05, pi)): add(K, 'bench', '나무 벤치 3인(화단에 등)', 1.8, .5, .45, x, y, a_, 'bench', new=5, seat=3, front=.6, R=.5)
o = s.mk(K, 'tabw', '바깥 휠체어 탁자', 1.7, 2.62, .74, 41.6, 70.3, 0, 'wood', new=5)
s.settle(o, .3, .6, R=.7, parts=[dict(u=0, v=-.24, w=1.4, d=.9, h=.74, kind='table', label='휠체어 탁자(깊이 0.9)', col=C.COL['wood'])] + [dict(u=k * .33, v=-.86, w=.41, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5) for k in (-1, 1)] + [dict(u=0, v=.41, w=.9, d=1.3, h=0, kind='wheel', label='휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', col='#FFFFFF', mark=True, wheel=1)])
for x, y in ((38.4, 74.6), (41.6, 74.6), (38.4, 70.6)):
    o = s.mk(K, 'tab4', '바깥 4인 탁자', 1.7, 1.4, .74, x, y, 0, 'wood', new=5); s.settle(o, .5, .5, R=.5, parts=tab4())
# ===== 4. 창고 · 뒷방 · 휴게 =====
for r, L in {'7F-41': [('카페 재고 선반', 1.8, .6, 28.7, -8.74)], '7F-42': [('식당가 공용 재고 선반', 2.4, .6, 48.2, -4.6), ('식당가 공용 재고 선반', 2.4, .6, 48.2, -7.1), ('식당가 공용 재고 선반', 2.4, .6, 45.0, -9.6), ('접는 의자·아기 의자 보관', 1.8, .6, 46.6, -3.3)], '7F-43': [('디저트 재고 선반', 1.8, .6, 49.6, -8.5)], '7F-55': [('카페 재고 선반', 2.4, .6, 27.6, -4.8), ('카페 재고 선반', 1.8, .5, 24.0, -3.9), ('냉동고', 1.2, .7, 27.6, -7.3)]}.items():
    for lb, w, d, x, y in L: add(r, 'cold' if '냉동' in lb else 'rack', lb, w, d, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=6)
for m in (0, 1):
    f = lambda x: 80 - x if m else x; r = '7F-09' if m else '7F-27'
    for lb, k, w, d, x, y in (('식자재 받는 선반', 'rack', 1.8, .6, 9.5, 62.6), ('식자재 받는 선반', 'rack', 1.8, .6, 5.0, 62.6), ('음식물 쓰레기 냉장(밀폐)', 'cold', 1.2, .6, 13.4, 59.6), ('재활용 분리함(뚜껑)', 'recy', 1.2, .5, 11.6, 59.6), ('받은 물건 검사·나누는 대', 'work', 1.5, .6, 7.2, 62.6), ('밀폐 운반 수레 2대 자리', 'cart', 1.2, .6, 4.1, 60.9)):
        add(r, k, lb, w, d, 2.0 if k in ('rack', 'cold') else .9, f(x), y, 0, 'rack' if k == 'rack' else 'steel', front=.8, wall=True, R=0, new=6)
s.restrooms_staff('7F-22', '7F-14'); s.commons()
# ===== 5. 복도: 기다리는 의자(중정 쪽 3 m 남김) + 북쪽 끝 =====
s.benches([(20.4, 22), (21.2, 14), (31.5, 3.2), (48.5, 3.2), (58.8, 14), (59.6, 22), (20.1, 51), (59.9, 51), (20.1, 54.5), (59.9, 54.5), (26, 62), (54, 62)], '식당 기다리는 벤치 3인', 7)
for x, y in ((20.2, 52.8), (59.8, 52.8)): s.wall(s.mk('복도', 'plant', '화분', .44, .44, 1.2, x, y, 0, 'plant', new=7), front=3.0, R=2)
for x in (32.4, 47.6):
    for y in (68.3, 71.6): add('복도', 'bench', '데크 보는 벤치 3인', 1.8, .45, .45, x, y, 0, 'bench', wall=True, front=1.8, R=-.5, seat=3, new=7)
    add('복도', 'plant', '화분', .44, .44, 1.2, x, 74.0, 0, 'plant', wall=True, R=0, new=7)
# ===== 6. 소방 =====
for r in ['7F-09', '7F-27']: p = s.rooms[r].representative_point(); s.firebox(p.x, p.y, 'ABC', R=8, room=r)
s.settle(s.mk('7F-18', 'ext', 'ABC 소화기함(긴 화단 끝면에 붙임)', .4, .15, 1.0, 35.85, 71.35 + 2.05, H, 'fire', tag='ABC', new=14), 1.0, R=.3)
s.firenet(); s.fire_heads(); s.signs()
MENU = {'7F-01': '디저트 카페(빙수·떡·케이크)', '7F-02': '초밥·일식', '7F-03': '딤섬·중식', '7F-05': '라멘', '7F-08': '쌈밥·보리밥', '7F-29': '냉면', '7F-32': '솥밥', '7F-34': '한우 구이(주방에서 구워 냄)', '7F-35': '이탈리안', '7F-39': '카페(공원 전망)', '7F-40': '카페 서쪽 칸'}
name = {r['id']: r['name'] for r in s.A['retail20']}
for r in F_: s.use[r] = (name[r], f"{MENU[r]} — {got(r)}석 + 휠체어 {wh(r)}, 주문대·줄·배식·반납"); s.use[KIT[r]] = (name[r].split()[-1] + ' 주방', '주방 — 준비·조리(후드)·씻기·손 씻는 곳, 뒷문(물건 들이는 때·비상)')
s.use['7F-54'] = ('숲창 서쪽 주방', s.use['7F-54'][1])
s.use.update({'7F-09': ('직원 뒷방(동)', '직원 EV E3 타는 곳 + 식자재 받기·음식물 쓰레기 냉장·수레'), '7F-27': ('직원 뒷방(서)', '직원 EV W3 타는 곳 + 식자재 받기·음식물 쓰레기 냉장·수레'), '7F-14': ('주방 직원 휴게', '6인 탁자·소파·정수기'), '7F-22': ('주방 직원 휴게', '6인 탁자·소파·정수기'), '7F-18': ('아치 데크(바깥)', '바깥 쉼터 — 벤치·화단·탁자, 난간'),
              '7F-36': ('수유실', '수유칸 2(넓은 칸 1)·기저귀 갈이대 2·손 씻는 대'), '7F-41': ('카페 창고', '카페 재고'), '7F-42': ('식당가 창고', '식당가 공용 재고·아기 의자'), '7F-43': ('디저트 창고', '디저트 재고'), '7F-55': ('카페 주방 창고', '카페 주방 재고'), '복도': ('손님 길', '손님 복도 — 중정 쪽 유리, 기다리는 벤치')})
C.coreuse(s, {'S': ' — 7층이 꼭대기', 'SE': ' — 7층이 꼭대기'})
CH = [((9.2, 14.5), '의자가 벽에 파묻히던 자리 → 벽 붙박이 의자 + 뒤로 뺄 자리 0.5 m'), ((7.0, 17.3), '가게마다 주문 줄·배식대·반납대 자리'), ((72.5, 22.6), '주방 11곳: 준비대·세척기·손 씻는 곳·배기 후드·메뉴별 기계'), ((16.4, .9), '수유실: 빈 방 → 수유칸 2·갈이대·손 씻는 대'), ((40, 70.5), '아치 데크: 벤치·화단·바깥 탁자'),
      ((10.6, 61.1), '뒷방·창고: 겹친 선반 정리, 식자재 받는 곳·음식물 냉장'), ((20.9, 21), '식당 기다리는 벤치, 데크 보는 벤치'), ((27.8, 70.2), 'EV 홀 벤치·분리수거함·화분'), ((62.6, 13.0), '주방 뒷문 11곳 되살림(옛 평면에 있던 문)'), ((6.0, 58.2), '승강기 자리·주방 안에 들어간 화분 치움'), ((11, 71.6), '낮은 어린이 세면대, 장애인 화장실 기구'),
      ((6.4, 70.6), '직원 휴게: 탁자 넓혀 의자 간격 늘림'), ((31.9, 63.0), '북쪽 길 기둥 받침 빼서 길 넓힘'), ((75.0, 25.2), '소화기·소화전을 걸어서 20 m 안으로, 주방마다 K급'), ((17, 49.6), '에스컬레이터 방화셔터 줄, 천장 매단 안내판, 가게 간판 자리')]
D = s.save(HERE + '7F_v1_안.json', 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=name, 좌석전=SEAT0, 좌석후={r: got(r) for r in F_}, 식당휠체어={r: wh(r) for r in F_}, 주방짝=KIT)
print(len(s.objs), '좌석', {r: (SEAT0[r], got(r), wh(r)) for r in F_}, sum(SEAT0.values()), sum(got(r) for r in F_)); print({t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC', 'K')}); print('\n'.join(s.log))

C.tables(D, HERE, '7F', {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']})
