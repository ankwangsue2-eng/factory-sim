# v2 안.json(_보관) → v2.1 안.json. 도안팀 재검토(검토_v2)의 V1~V3만 고침. 나머지 자리는 v2 그대로. 쓰는 법: python3 고침67_v21.py 6F|7F
import sys, os, json, math; H_ = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, H_)
import 공통67_v21 as C, numpy as np
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
F = sys.argv[1]; DIR = H_ + f'../../{F}/도면/'; pi = math.pi; H = pi / 2
src = DIR + f'_보관/{F}_v2_안.json'; D = json.load(open(src if os.path.exists(src) else DIR + f'{F}_v2_안.json'))
s = C.Plan(F); s.slides = lambda: None; s.doors = D['문']; s.keep_doors(); s.objs = D['objs']; LOG = []
for o in s.objs: o['_g'] = Polygon(o.pop('poly')); o.pop('게임', 0); o.setdefault('id', '')
O = s.objs
def rm(o): O[:] = [q for q in O if q is not o]
def rmg(gid): O[:] = [q for q in O if q['gid'] != gid]
def find(room, t, x=None, y=None): return min((o for o in O if o['room'] == room and t in o['label']), key=lambda o: 0 if x is None else math.hypot(o['x'] - x, o['y'] - y))
def move(o, x, y, a=None):
    o['x'], o['y'] = x, y; o['a'] = o['a'] if a is None else a; o['_g'] = C.P(o)
FRT = {'serve': .75, 'ret': .75, 'station': .9, 'showcase': .9, 'shelf': .85, 'fit': 1.2, 'mirror': .5, 'rack': .8, 'change': .85, 'sink': .85}
def claims():
    s.claims = []
    for o in O:
        d = 1.0 if o['kind'] in ('ext', 'fire') else FRT.get(o['kind'], 0)
        if o.get('src') == 'wc13': continue
        if d: s.claims.append((s.clip(s.strip(o, d), o['room']), o['gid']))
        if o['kind'] == 'chair' and o.get('pull') and s.zk.get(o['room']) == 'fnb': s.claims.append((s.strip(o, 1.21, -1, 0), o['gid']))
        if o['kind'] in ('ext', 'fire'): s.claims.append((s.clip(o['_g'].buffer(.32), o['room']), o['gid']))
        if o['kind'] == 'queue': s.claims.append((o['_g'].buffer(.5), o['gid']))
        if o['kind'] == 'wheel': s.claims.append((o['_g'], o['gid']))
        if o['kind'] == 'counter': s.claims += [(s.strip(o, 1.05), o['gid']), (s.strip(o, .92, -1), o['gid'])]
def region(r, rad, gates=True, queue=False):      # 입구에서 걸어 갈 수 있는 자리(직원 문·주문대에서 멈춤)
    U = s.usable(r); d = next(d for d in s.doors if d['own'] == r and d['typ'] == 'open'); gx, gy = np.meshgrid(np.arange(U.bounds[0], U.bounds[2], .05 if rad < .3 else .1), np.arange(U.bounds[1], U.bounds[3], .05 if rad < .3 else .1)); st = gx[0, 1] - gx[0, 0]
    ob = [o['_g'] for o in O if o['room'] == r and (s.issolid(o) or gates and o['kind'] == 'sgate' or queue and o['kind'] == 'queue')] + [Point(c).buffer(.33) for c in s.col]
    fr = C.contains_xy(U.union(C.rect(d['x'], d['y'], d['a'], d['w'], .5)), gx, gy) & ~C.contains_xy(unary_union(ob).buffer(.01), gx, gy); ok = C.nd.distance_transform_edt(np.pad(fr, 1))[1:-1, 1:-1] * st >= rad; lb, n = C.nd.label(ok, np.ones((3, 3)))
    n_ = (-math.sin(d['a']), math.cos(d['a'])); p = max(((d['x'] + k * n_[0] * .7, d['y'] + k * n_[1] * .7) for k in (1, -1)), key=lambda p: s.rooms[r].contains(Point(p))); ij = lambda p: (int(np.clip(round((p[1] - gy[0, 0]) / st), 0, gx.shape[0] - 1)), int(np.clip(round((p[0] - gx[0, 0]) / st), 0, gx.shape[1] - 1)))
    i = C.nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); l0 = lb[i[0][ij(p)], i[1][ij(p)]]; e = C.nd.distance_transform_edt(lb != l0) * st; return lambda q: float(e[ij(q)])
BAD0 = {}
def behind(r, x, y):      # 주문대 뒤 직원 자리(뒤로 2.6 m, 옆으로 1.6 m까지)
    c = next(o for o in O if o['room'] == r and o['kind'] == 'counter'); rx, ry = C.rt(c['a']); fx, fy = C.fr(c['a']); dx, dy = x - c['x'], y - c['y']; u, v = dx * rx + dy * ry, dx * fx + dy * fy
    return -2.6 < v < 0 and abs(u) < c['w'] / 2 + 1.6
def seats_ok(r):
    e = region(r, .46, gates=False, queue=True); return all(e(C.loc(o, 0, -.75)) <= .33 for o in O if o['room'] == r and o['kind'] == 'chair' and o.get('pull')) and all(max(e(C.loc(o, 0, .2)), e(C.loc(o, 0, .9))) <= .33 for o in O if o['room'] == r and o['kind'] == 'wheel') and all(e(C.loc(o, 0, .75)) <= .35 for o in O if o['room'] == r and o['kind'] in ('serve', 'ret'))
def put_wall(r, kind, lab, w, d, h, col, starts, front, test=None, **kw):      # 손님 쪽 벽에만, 자리 길을 안 막게
    claims(); U = s.usable(r); n0 = len(O); s._wc.clear(); o = s.mk(r, kind, lab, w, d, h, *starts, 0, col, **kw); s.wall(dict(o), front=.1, R=.01, must=False)
    A = s._wc[(r, round(w, 3), .08)]; A = A[np.argsort(np.hypot(A[:, 0] - starts[0], A[:, 1] - starts[1]))]; e = region(r, .2)
    for px, py, mx, my, nx, ny in A[::2]:
        for gp in (.004, .04, .08, .12):
            o = s.mk(r, kind, lab, w, d, h, float(mx + nx * (d / 2 + gp)), float(my + ny * (d / 2 + gp)), math.atan2(nx, -ny), col, **kw); why = s.ok(o, front)
            if why != '방 밖': break
        if why or e(C.loc(o, 0, d / 2 + .35)) > .15 or s.zk[r] == 'fnb' and behind(r, o['x'], o['y']) or any(g['kind'] == 'sgate' and g['room'] == r and g['_g'].distance(C.P(o)) < .6 for g in O) or any(q['kind'] == 'queue' and q['room'] == r and q['_g'].distance(C.P(o)) < .9 for q in O) or test and not test(o): continue
        s.put(o); o['gid'] = f'n{len(O)}x{int(o["x"] * 100)}'
        if s.zk[r] != 'fnb' or seats_ok(r): return o
        rm(o)
    LOG.append(f'못 놓음 {r} {lab}'); return None
if F == '7F':
    # V1-1 포실 디저트: 직원 문 자리에 있던 2인석을 빼고 다른 벽에
    g = next(o for o in O if o['room'] == '7F-01' and o['kind'] == 'sgate'); hit = {o['gid'] for o in O if s.issolid(o) and o['room'] == '7F-01' and o['kind'] != 'counter' and o['_g'].distance(g['_g']) < .3}; print('7F-01 직원 문에 닿던 묶음', hit); [rmg(i) for i in hit]
    print('처음 길', {r: seats_ok(r) for r in D['좌석전']})
    c = find('7F-01', '주문대'); sd = 1 if (g['x'] - c['x']) * C.rt(c['a'])[0] + (g['y'] - c['y']) * C.rt(c['a'])[1] > 0 else -1; e0, e1 = C.loc(c, sd * (c['w'] / 2 + .01), -.25), C.loc(c, sd * 9, -.25); L_ = LineString([e0, e1]).intersection(s.usable('7F-01')); L_ = min(getattr(L_, 'geoms', [L_]), key=lambda q: q.distance(Point(e0))); g['w'] = round(L_.length - .01, 2); g['label'] = '직원 낮은 문 0.9 + 낮은 막이(높이 1.0, 벽까지)'; move(g, *C.loc(c, sd * (c['w'] / 2 + .01 + g['w'] / 2), -.25)); print('01 막이', g['w'])
    # V1-2 한우 34: 줄 쪽 의자 — 탁자를 줄에서 멀리
    q = find('7F-34', '주문 줄'); u = {o['gid'] for o in O if o['room'] == '7F-34' and o['kind'] == 'table' and math.hypot(o['x'] - 9.95, o['y'] - 17.05) < .3}.pop(); P_ = [o for o in O if o['gid'] == u]; base = [(o['x'], o['y']) for o in P_]; done = False
    for dd, dx, dy in sorted((math.hypot(x, y), x, y) for x in np.arange(-.4, 1.3, .05) for y in np.arange(-.8, .81, .05)):
        for o, (x, y) in zip(P_, base): move(o, x + dx, y + dy)
        if min(o['_g'].distance(q['_g']) for o in P_) < 1.21: continue
        ot = [o for o in O if o['room'] == '7F-34' and o['gid'] != u]; sb = unary_union([o['_g'] for o in ot if s.issolid(o)]); so = unary_union([o['_g'] for o in P_]); bk = unary_union([s.strip(o, 1.21, -1, 0) for o in P_ if o['kind'] == 'chair']); obk = unary_union([s.strip(o, 1.21, -1, 0) for o in ot if o['kind'] == 'chair' and o.get('pull')] + [o['_g'] for o in ot if o['kind'] == 'wheel'])
        if so.distance(sb) < .5 or bk.intersection(sb).area > 2e-3 or so.intersection(obk).area > 2e-3 or so.union(bk).difference(s.usable('7F-34')).area > .01 or not seats_ok('7F-34'): continue
        done = True; print('34 탁자 옮김', round(dx, 2), round(dy, 2)); break
    if not done: rmg(u); LOG.append('34 탁자 뺌')
    # V3 숲창 서쪽 주문대: 벽에서 0.25 → 직원이 끝으로 드나듦
    c = find('7F-40', '주문대'); qz = find('7F-40', '주문 줄'); r_ = C.rt(c['a'])
    for w in (1.6, 1.5, 1.4, 1.3, 1.2):      # 남서쪽 끝은 벽에 붙인 채 짧게 → 북동쪽 끝으로 직원이 드나듦
        k = (1.8 - w) / 2; c['w'] = w; x0, y0 = 18.5003, -.9865; move(c, x0 - k * r_[0], y0 - k * r_[1]); e = region('7F-40', .29, gates=False)
        if max(e(C.loc(c, u, -c['d'] / 2 - .42)) for u in (-w / 2 + .3, 0, w / 2)) < .12: break
    qz['w'] = min(qz['w'], w); f_ = C.loc(c, 0, .35 + .15 + .45); move(qz, *f_, c['a']); print('40 주문대 폭', w, seats_ok('7F-40'))
    # 뒤쪽(옆 60도까지)에 줄이 1.2 m 안인 의자 → 줄을 그 끝에서 0.3씩 줄임
    def near(r):
        q = next(o for o in O if o['room'] == r and o['kind'] == 'queue'); L = []
        for o in O:
            if o['room'] == r and o['kind'] == 'chair':
                n_ = q['_g'].exterior.interpolate(q['_g'].exterior.project(Point(o['x'], o['y']))); vx, vy = n_.x - o['x'], n_.y - o['y']; b = C.fr(o['a'])
                if -(vx * b[0] + vy * b[1]) / math.hypot(vx, vy) > .5 and q['_g'].distance(o['_g']) < 1.21: L.append(o)
        return q, L
    for r in D['좌석전']:
        w0 = None
        for _ in range(8):
            q, L = near(r)
            if not L or q['w'] < 1.15: break
            w0 = w0 or q['w']; rx, ry = C.rt(q['a']); u = (L[0]['x'] - q['x']) * rx + (L[0]['y'] - q['y']) * ry; q['w'] = round(q['w'] - .15, 2); k = -.075 if u > 0 else .075; move(q, q['x'] + k * rx, q['y'] + k * ry)
        q['label'] = f"주문 줄 {q['w']:.1f} m(주문대와 나란히 {int(q['w'] / .6)}명, 넘치면 번호 부름)"
        if w0: print(r, '줄', w0, '→', q['w'], '남은 의자', len(near(r)[1]))
    # V1-3 직원 자리에 갇힌 손님 물건 → 손님 쪽 벽
    todo = []
    for o in [o for o in O if o['kind'] == 'station' or '차례 기다리는' in o['label']]:
        if behind(o['room'], o['x'], o['y']) or region(o['room'], .2)(C.loc(o, 0, o['d'] / 2 + .35)) > .15: todo.append(o); rm(o)
    print('갇힌 물건', [(o['room'], o['label'][:8]) for o in todo])
    # V2-3 음식 모형 셋, 입구 가까이
    for r in ('7F-02', '7F-05', '7F-32'):
        d = next(d for d in s.doors if d['own'] == r and d['typ'] == 'open'); any(put_wall(r, 'stage', '음식 모형 진열(입구)', w, .45, .9, '#E8DDD0', (d['x'], d['y']), .85, new=2) for w in (1.2, 1.0, .8)) 
    for o in todo:
        d = next(d for d in s.doors if d['own'] == o['room'] and d['typ'] == 'open')
        for w, d, f in ((o['w'], o['d'], .85), (.9, o['d'], .85), (.7, o['d'], .85), (.6, .45, .75), (.5, .4, .72)):
            lb = '아기 의자 2 포개 두는 자리' if w < .7 and '아기' in o['label'] else o['label'].replace(' 2인', '') if '차례' in o['label'] and w < 1 else o['label']
            if put_wall(o['room'], o['kind'], lb, w, d, o['h'], o['col'], (o['x'], o['y']), f, new=2): break
    # 빠진 2인석을 다른 벽에
    BQ = lambda gl: [dict(u=0, v=-.59, w=1.19, d=.48, h=1.1 if gl else .85, kind='banq', label='벽 따라 이어진 붙박이 의자' + ('(유리 쪽 등판 1.1)' if gl else ''), col=C.COL['seat'], seat=1), dict(u=0, v=.01, w=.62, d=.62, h=.74, kind='table', label='2인 탁자(가운데 외다리)', col=C.COL['wood']), dict(u=0, v=.56, w=.42, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=pi)]
    claims(); s._wc.clear(); r = '7F-01'; c0 = find(r, '주문대'); s.wall(s.mk(r, 'x', '', 1.2, 1.66, .85, 0, 0, 0), R=.01, must=False); T_ = [o for o in O if o['room'] == r and o['kind'] == 'table']; ok_ = False
    for px, py, mx, my, nx, ny in s._wc[(r, 1.2, .08)][::2]:
        for gp in (.004, .05, .1):
            o = s.mk(r, 'banq2', '벽 2인석', 1.2, 1.66, .85, float(mx + nx * (.83 + gp)), float(my + ny * (.83 + gp)), math.atan2(nx, -ny), 'seat', new=1); e = s.ok(o, 1.21)
            if e != '방 밖': break
        if e or min(t['_g'].distance(Point(C.loc(o, 0, .01)).buffer(.45)) for t in T_) < .5 or find(r, '직원 낮은')['_g'].distance(C.P(o)) < .4: continue
        n0 = len(O); s.put(o, 0, 0, BQ(s.gl.distance(o['_g'] if '_g' in o else C.P(o)) < .5 or s.rim.distance(C.P(o)) < .5))
        for z in O[n0:]: z['gid'] = 'n01bq'
        if seats_ok(r) and region(r, .2)(C.loc(o, 0, 1.3)) < .15: ok_ = True; break
        rmg('n01bq')
    print('01 2인석 다시', ok_)
    # V3 유리 쪽 등판 높이, 디저트 소화기
    for o in O:
        if o['kind'] == 'banq' and ('등판' in o['label'] or s.gl.distance(o['_g']) < .3 or s.rim.distance(o['_g']) < .4): o['h'] = 1.1; o['label'] = '벽 따라 이어진 붙박이 의자(유리 쪽 등판 1.1)'
    x = find('7F-01', 'ABC'); rm(x); claims(); sv = [o['_g'] for o in O if o['room'] == '7F-01' and o['kind'] in ('serve', 'ret')]; Z = [(g.buffer(.72), 'z') for g in sv]; s.claims += Z; x2 = s.firebox(x['x'], x['y'], 'ABC', R=12, room='7F-01'); print('01 소화기', x2 and (round(x2['x'], 1), round(x2['y'], 1), round(min(g.distance(x2['_g']) for g in sv), 2)))
    # V2-2 수유실: 갈이대·싱크는 가림벽 뒤 북서 벽, 수유칸은 남동 벽 → 문에서 안 보임
    r = '7F-36'; [rm(o) for o in [o for o in O if o['room'] == r and o['kind'] in ('nurse', 'change', 'sink', 'sofa', 'turn', 'bin')]]; a = .724
    d_ = next(d for d in s.doors if d['own'] == r); claims(); s._wc.clear()
    E_ = lambda v, side: ((13.22 + v * .749, -.04 + v * .663) if side else (15.17 + v * .749, -2.05 + v * .663))      # 북서 벽(1)·남동 벽(0)을 따라 v m
    for lab, w, d, v in (('넓은 수유칸(휠체어·쌍둥이, 잠그는 문 달림)', 2.2, 1.5, 1.6), ('수유칸(의자, 잠그는 문 달림)', 1.7, 1.25, 3.6)): s.wall(s.mk(r, 'nurse', lab, w, d, 1.9, *E_(v, 0), 0, '#EAD8CC', new=4, seat=1), front=1.0, R=2.5) 
    s.wall(s.mk(r, 'change', '기저귀 갈이대 2칸(안전띠)', 1.9, .7, .85, *E_(7.2, 1), 0, 'white', new=4), front=.9, R=1.5); s.wall(s.mk(r, 'sink', '손 씻는 대·정수기·젖병 데우개', 1.15, .5, .86, *E_(5.4, 1), 0, 'white', new=4), front=.9, R=1.5)
    s.wall(s.mk(r, 'sofa', '보호자 벤치', 1.2, .4, .45, *E_(6.6, 0), 0, 'bench', new=4, seat=2), front=.6, R=2.5, must=False); o = s.mk(r, 'turn', '휠체어 회전 Ø1.5(비움)', 1.5, 1.5, 0, 18.0, 2.4, a, '#FFFFFF', new=4); s.settle(o, R=2.5, claims=False); o['mark'] = True; s.wall(s.mk(r, 'bin', '기저귀 밀폐함', .35, .35, .8, *E_(4.4, 1), 0, '#4F6A5A', new=4), front=.5, R=3, claims=False)
else:
    # V1 간판 겹침·안내판 수유실 두 번
    for o in [o for o in O if o['kind'] == 'shopsign' and o['w'] == 1.6 and o.get('shop') in ('6F-36', '6F-37', '6F-41')]: rm(o)
    for o in [o for o in O if o['kind'] == 'hang']:
        for k in ('down', 'up'):
            if any(n.startswith('수유실·') for n in o[k]): o[k] = [n for n in o[k] if n != '수유실']
        o['label'] = f"천장 매단 안내판 \"6층 · {' · '.join(o['down'])} ↓남 / {' · '.join(o['up'])} ↑북\""
    # V1-3 완구 매장 소화전을 직원 문에서 떼기, 피팅룸 옆 소화전도 0.5 m 넘게
    for r in ('6F-18', '6F-06', '6F-32'):
        for x in [o for o in O if o['kind'] == 'fire' and o['room'] == r and any(b['room'] == r and b['kind'] in ('sgate', 'fit') and b['_g'].distance(o['_g']) < .5 for b in O)]:
            rm(x); claims(); s.claims += [(b['_g'].buffer(.52 if r != '6F-06' else .42), 'z') for b in O if b['room'] == r and b['kind'] in ('sgate', 'fit')]; y = s.firebox(x['x'], x['y'], '소화전', R=9, room=r, must=False)
            if not y and r != '6F-18': x['label'] += ' — 여닫이는 피팅룸 반대쪽으로 열림'; O.append(x)      # 완구 매장은 옆 5 m에 소화전이 하나 더 있어 뺌(걷는 거리는 검사기가 잼)
            print(r, '소화전', (x['x'], x['y']), '→', y and (round(y['x'], 2), round(y['y'], 2)))
    g = find('6F-03', '직원 낮은'); m = find('6F-03', '마네킹', g['x'], g['y']); nx, ny = m['x'] - g['x'], m['y'] - g['y']; l = math.hypot(nx, ny); k = 0
    while m['_g'].distance(g['_g']) < .25 and k < 20: move(m, m['x'] + nx / l * .02, m['y'] + ny / l * .02); k += 1
    b_ = [o['label'] for o in O if o is not m and s.issolid(o) and o['_g'].intersects(m['_g'])]; print('마네킹', k * .02, b_)
    for x in b_:
        o = next(o for o in O if o['label'] == x and o['_g'].intersects(m['_g'])); q = 0
        while o['_g'].distance(m['_g']) < .004 and q < 60: move(o, o['x'] + nx / l * .02, o['y'] + ny / l * .02); q += 1
        print('  같이 밀음', x, q * .02)
    T_ = [o for o in O if o['label'] == '아이 놀이 탁자']
    for o in O:
        if o['label'] == '아이 의자': t = min(T_, key=lambda t: math.hypot(t['x'] - o['x'], t['y'] - o['y'])); dx, dy = t['x'] - o['x'], t['y'] - o['y']; o['a'] = round(math.atan2(dx, -dy), 4) if abs(dx) + abs(dy) > .01 else 0; o['_g'] = C.P(o)
# 함께: 시각경보기 다시(키 1.8 넘는 것·간판에서 0.32, 문틀 0.46, 유리 0.3)
s.S, s.D, s.E = (D['소방'][k] for k in ('S', 'D', '비상조명')); s.V = []; s.alarms()
print('경보기', len(s.V), '천장', sum(v.get('자리') == '천장' for v in s.V))
s.pipes = {n: C.back(p) for n, p in D['배관칸'].items()}; s.use = {n: (r['이름'], r['쓰임']) for n, r in D['칸'].items()} | {n: (n, r['쓰임']) for n, r in D['코어'].items()}; got = lambda r: sum(o.get('seat', 0) for o in O if o['room'] == r); ex = dict(둘레=D['둘레'], 바뀐곳=D['바뀐곳'], 매장이름=D['매장이름'])
if F == '7F':
    s.use['7F-36'] = ('수유실', '수유칸 2(넓은 칸 1, 잠그는 문)·기저귀 갈이대 2·손 씻는 대·가림벽'); ex.update(좌석전=D['좌석전'], 좌석후={r: got(r) for r in D['좌석전']}, 식당휠체어=D['식당휠체어'], 주방짝=D['주방짝'], 주방교차=D['주방교차'])
    import re
    for r in D['좌석전']: s.use[r] = (s.use[r][0], re.sub(r'\d+석', f'{got(r)}석', s.use[r][1], count=1))
    for c in ex['바뀐곳']: c['t'] = c['t'].replace('v2 189', f"v2.1 {sum(ex['좌석후'].values())}")
A = s.A; E = s.save(DIR + f'{F}_v2.1_안.json', **ex); C.tables(E, DIR, F, {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in A['retail20']}); print('못 놓은 것', LOG, s.log); print('자리', ex.get('좌석후'), sum(E['자리'].values()))
