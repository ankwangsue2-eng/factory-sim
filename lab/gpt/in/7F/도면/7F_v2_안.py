# 7층 v2 정식 도면 — 식당가 "하늘 정원" · 아치 데크. 바탕 a26 floor-7F.json(읽기만). 방·큰 벽·가게 이름 그대로, 좌석·주방·소방·데크·수유실만 채움. 사람 0명
# 부품은 6층과 한 벌(lab/gpt/in/6F/도면/공통67_v2.py)
import sys, os, math, json; HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../6F/도면/')
import importlib; C = importlib.import_module('공통67_v2'); from shapely.geometry import Point
pi = math.pi; H = pi / 2; s = C.Plan('7F'); s.FAC = [('아치 데크(바깥)', 65, None), ('수유실', 5.6, True)]; s.FSIGN = {'7F-18': '아치 데크(바깥 쉼터)', '7F-36': '수유실'}; import numpy as np, random
# ===== 0. 주방 뒷문(옛 평면 plan_7F.json back_door — a26에 빠져 있던 것) =====
for z in json.load(open(C.REPO + 'lab/gpt/duet3/2F14F/7F/plan_7F.json'))['plan']['zones']:
    b = z.get('back_door')
    if b: s.doors.append(dict(x=round(b['x'], 3), y=round(b['y'], 3), a=math.atan2(b['dy'], b['dx']), w=1.0, typ='card', own=z['id'], back=True, 여는법='평소 잠금(안에서 밀면 열림), 저절로 닫히는 틈막이 문', 쓰는때='문 열기 전·닫은 뒤에만 재료·쓰레기(뚜껑 있는 수레), 불나면 나가는 문'))
s.keep_doors(); s.firenet(only='소화전', hyd=22); N = {(o['shop'], o['id']): o for o in s.now}; G = lambda X, Z: (X - 260, 18 - Z)
def add(room, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, claims=True, **kw):
    o = s.mk(room, kind, lab, w, d, h, x, y, a, col, new=new, **kw)
    return s.wall(o, front=front, R=R + 2, must=must, claims=claims) if wall else s.settle(o, front, R=R, must=must, claims=claims)
# 앉는 묶음: 벽 붙박이 의자 0.48 + 탁자 0.62 + 의자 0.42(뒤로 0.5 뺄 자리)
def banq(wheel=0, lab_='벽 따라 이어진 붙박이 의자'):
    if wheel: return [dict(u=0, v=-.63, w=1.19, d=.48, h=.85, kind='banq', label=lab_, col=C.COL['seat'], seat=1), dict(u=0, v=.06, w=.95, d=.8, h=.74, kind='table', label='휠체어 탁자(깊이 0.8)', col=C.COL['wood']), dict(u=0, v=.66, w=.9, d=1.3, h=0, kind='wheel', label='휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', col='#FFFFFF', mark=True, wheel=1)]
    return [dict(u=0, v=-.59, w=1.19, d=.48, h=.85, kind='banq', label=lab_, col=C.COL['seat'], seat=1), dict(u=0, v=.01, w=.62, d=.62, h=.74, kind='table', label='2인 탁자(가운데 외다리)', col=C.COL['wood']), dict(u=0, v=.56, w=.42, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=pi)]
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
HT = s.A['roof20']; Pn = np.array(HT['positions']).reshape(-1, 3); T3 = Pn[np.array(HT['index']).reshape(-1, 3)]
def head(x, y):      # 7층 기운 천장 높이
    a, b, c = T3[:, 0], T3[:, 1], T3[:, 2]; d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]); d = np.where(abs(d) < 1e-7, 1e9, d)
    u = ((x - a[:, 0]) * (c[:, 1] - a[:, 1]) - (y - a[:, 1]) * (c[:, 0] - a[:, 0])) / d; v = ((b[:, 0] - a[:, 0]) * (y - a[:, 1]) - (b[:, 1] - a[:, 1]) * (x - a[:, 0])) / d
    k = np.where((u >= -1e-6) & (v >= -1e-6) & (u + v <= 1.000001) & (abs(d) < 1e8))[0]
    return float(min(a[i, 2] * (1 - u[i] - v[i]) + b[i, 2] * u[i] + c[i, 2] * v[i] for i in k)) if len(k) else 9
from shapely.geometry import LineString, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
def door(o): return next(d for d in s.doors if d['own'] == o and not d.get('back'))
def inside(r, d, k=.5): n = -math.sin(d['a']), math.cos(d['a']); p = (d['x'] + n[0] * k, d['y'] + n[1] * k); return p if s.rooms[r].contains(Point(p)) else (d['x'] - n[0] * k, d['y'] - n[1] * k)
# ===== 1. 주문대 + 나란한 줄 + 배식대·반납대 =====
for r in F_:
    q = next(o for o in s.now if o['shop'] == r and o['kind'] == '주문대')
    o = s.mk(r, 'counter', '주문대(유리 진열 붙음)' if r == '7F-40' else '주문대', min(q['w'], 1.8) if r == '7F-40' else q['w'], .7, 1.0, q['x'], q['y'], q['a'], 'counter', id=q['id'], new=2)
    if r == '7F-40': o['x'], o['y'], o['a'] = *G(278.14, 18.52), .915
    s.settle(o, 1.6, .92, R=1.2)
    L = min(Q[r][2], o['w']); x, y = C.loc(o, 0, o['d'] / 2 + .15 + .45); z = s.mk(r, 'queue', f'주문 줄 {L} m(주문대와 나란히 {int(L / .6)}명, 넘치면 번호 부름)', L, .9, 0, x, y, o['a'], '#CFE8FF', new=2, mark=True); s.put(z); s.claims.append((z['_g'].buffer(.3 if r == '7F-40' else .5), z['gid']))
    kd = door(KIT[r]); kx, ky = inside(r, kd)
    if r == '7F-40': o['label'] = '주문대 + 유리 진열(한쪽 끝 배식·다른 끝 반납)'
    for lb, kk in () if r == '7F-40' else (('반납대(빈 그릇 놓는 곳)', 'ret'), ('배식대(음식 나오는 곳)', 'serve')):
        p0 = (G(*PR[r][1 if kk == 'ret' else 0][:2]) if r in PR else (kx, ky)); o_ = None
        for w in (.9, .7, .6):
            o_ = s.wall(s.mk(r, kk, lb, w, .42, .9, *p0, 0, 'steel', new=2), front=.75, R=4.5 if r not in PR else 2.6, solidwall=True, must=False)
            if o_: break
        if not o_: s.log.append(f'{lb} 못 놓음 {r}'); o['label'] = o['label'] + ' — 한쪽 끝 ' + lb[:2]
for r in F_:
    d = door(KIT[r]); s.firebox(d['x'], d['y'], 'ABC', R=12, room=r)
# ===== 1-2. 앉는 자리: 놓을 수 있는 자리를 모두 뽑고, 안 부딪히는 가장 많은 묶음을 고름 =====
def unit(k, x, y, a, lab_=None):
    if k == 'b': return s_mk('banq2', 1.2, 1.66, x, y, a), banq(0, lab_)
    if k == 'w': return s_mk('banq2', 1.2, 1.74, x, y, a), banq(1, lab_)
    if k == '2': return s_mk('tab2', .7, 1.5, x, y, a), [dict(u=0, v=0, w=.65, d=.62, h=.74, kind='table', label='2인 탁자(가운데 외다리)', col=C.COL['wood'])] + [dict(u=0, v=sd * .54, w=.42, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=0 if sd < 0 else pi) for sd in (-1, 1)]
    return s_mk('tab4', 1.7, 1.4, x, y, a), tab4()
def s_mk(kind, w, d, x, y, a): return dict(kind=kind, w=w, d=d, x=x, y=y, a=a)
def parts(o, ps): return [(p, C.rect(*C.loc(o, p['u'], p['v']), o['a'] + p.get('ra', 0), p['w'], p['d'])) for p in ps]
def seatsolve(r, want, seed=7, tries=300):
    U = s.usable(r); q = next(o for o in s.objs if o['room'] == r and o['kind'] == 'queue'); cn = next(o for o in s.objs if o['room'] == r and o['kind'] == 'counter'); sol_ = [o for o in s.objs if o['room'] == r and (s.issolid(o) or o['kind'] in ('ext', 'fire'))]
    dr = door(r); p_in = inside(r, dr, .9); kd = inside(r, door(KIT[r]), .6); sv = [C.loc(o, 0, .75) for o in sol_ if o['kind'] in ('serve', 'ret')]; C0 = (q['x'], q['y'])
    lane = unary_union([LineString([p_in, (23.0, .5), kd, C0]).buffer(.45)]) if r == '7F-40' else unary_union([LineString([p_in, C0]).buffer(.5), LineString([C0, kd]).buffer(.45)] + [LineString([C0, p]).buffer(.45) for p in sv])
    keep = unary_union([z for z, n in s.keepz if z.intersects(U)] + [z for z, n in s.claims if z.intersects(U) and n != q['gid']] + [s.strip(cn, .92, -1, 0)]); obs = unary_union([o['_g'] for o in sol_]).union(lane).union(keep).union(unary_union([Point(c).buffer(.35) for c in s.col])); qz = q['_g'].buffer(1.21)
    cand = []; from shapely.prepared import prep; pU, pO = prep(U), prep(obs)
    def add_(k, x, y, a, lab_=None):
        if not pU.contains(Point(x, y)) or pO.contains(Point(x, y)): return False
        o, ps = unit(k, x, y, a, lab_); fp = C.rect(x, y, a, .6, o['d'] - .1)
        if pO.intersects(fp) and fp.intersection(obs).area > .02 or not pU.contains(fp): return False
        pt = parts(o, ps); so = unary_union([g for p, g in pt if not p.get('mark')]); wh_ = [g for p, g in pt if p.get('mark')]
        if so.difference(U).area > 2e-4 or so.intersection(obs).area > 1e-4 or so.intersection(q['_g'].buffer(.6)).area > 1e-3: return False
        ch = [(p, g) for p, g in pt if p['kind'] == 'chair']; back_ = []
        for p, g in ch:
            c = dict(x=C.loc(o, p['u'], p['v'])[0], y=C.loc(o, p['u'], p['v'])[1], a=o['a'] + p.get('ra', 0), w=p['w'], d=p['d']); back_.append(s.strip(c, 1.21, -1, 0))
        for g in wh_: back_.append(g); c = dict(o); back_.append(C.rect(*C.loc(o, 0, .66 + .65 + .45), o['a'], .9, .9))
        bk = unary_union(back_)
        if bk.difference(U).area > .01 or bk.intersection(unary_union([o_['_g'] for o_ in sol_])).area > 2e-3: return False
        if k in 'b42' and bk.intersection(q['_g']).area > 1e-3: return False
        if k == 'w' and any(g.distance(q['_g']) < 1.21 for g in wh_): return False
        for p, g in pt:
            if not p.get('mark') and min(head(u, v) for u, v in g.exterior.coords[:4]) < (2.02 if p['kind'] in ('banq', 'chair') else p['h'] + .2): return False
        cand.append(dict(k=k, x=x, y=y, a=a, so=so, bk=bk, tb=unary_union([g for p, g in pt if p['kind'] == 'table']), n={'b': 2, 'w': 1.6, '4': 4, '2': 2}[k], lab=lab_)); return True
    for pg_ in getattr(U, 'geoms', [U]):
        ring = pg_.exterior; L = ring.length
        for i in range(int(L / .12)):
            m = i * .12; w = 1.2; p0, p1 = ring.interpolate((m - w / 2) % L), ring.interpolate((m + w / 2) % L); dx, dy = p1.x - p0.x, p1.y - p0.y; l = math.hypot(dx, dy)
            if l < w * .985: continue
            nx, ny = -dy / l, dx / l; mx, my = (p0.x + p1.x) / 2, (p0.y + p1.y) / 2
            if not U.contains(Point(mx + nx * .1, my + ny * .1)): nx, ny = -nx, -ny
            gl_ = s.gl.distance(Point(mx, my)) < .5 or s.rim.distance(Point(mx, my)) < .3; lab_ = '벽 따라 이어진 붙박이 의자' + ('(유리 쪽 등판 1.1)' if gl_ else '')
            for k, D_ in (('b', 1.66), ('w', 1.74)):
                for gp in (.004, .03, .07, .12):
                    if add_(k, mx + nx * (D_ / 2 + gp), my + ny * (D_ / 2 + gp), math.atan2(nx, -ny), lab_): break
    x0, y0, x1, y1 = U.bounds; a0 = cn['a']; wl = [math.atan2(p1[1] - p0[1], p1[0] - p0[0]) for p0, p1 in zip(big_(U)[:-1], big_(U)[1:]) if math.dist(p0, p1) > 3]
    for a in list(dict.fromkeys(round(v % math.pi, 2) for v in [a0, a0 + H, *wl])):
        for x in np.arange(x0 + .9, x1 - .8, .35):
            for y in np.arange(y0 + .9, y1 - .8, .35): add_('4', float(x), float(y), a) or add_('2', float(x), float(y), a)
    n = len(cand); bad = [set() for _ in range(n)]; T_ = STRtree([c['so'].union(c['bk']).buffer(.5) for c in cand])
    for i, c in enumerate(cand):
        for j in T_.query(c['so'].union(c['bk'])):
            j = int(j)
            if j <= i: continue
            e = cand[j]
            if c['so'].intersection(e['so']).area > 1e-4 or c['bk'].intersection(e['so']).area > 2e-3 or e['bk'].intersection(c['so']).area > 2e-3 or c['tb'].distance(e['tb']) < .5 or not (c['k'] in 'bw' and e['k'] in 'bw') and c['so'].distance(e['so']) < .5: bad[i].add(j); bad[j].add(i)
    NS = {'b': 2, 'w': 1, '4': 4, '2': 2}
    gx, gy = np.meshgrid(np.arange(U.bounds[0], U.bounds[2], .1), np.arange(U.bounds[1], U.bounds[3], .1)); fr0 = C.contains_xy(U.union(C.rect(dr['x'], dr['y'], dr['a'], dr['w'], .5)), gx, gy) & ~C.contains_xy(unary_union([o['_g'] for o in sol_] + [q['_g']] + [Point(c).buffer(.33) for c in s.col]), gx, gy)
    for c in cand:
        c['m'] = C.contains_xy(c['so'], gx, gy); o, ps = unit(c['k'], c['x'], c['y'], c['a'], c['lab']); c['pt'] = [C.loc(o, p['u'] - math.sin(p.get('ra', 0)) * 0, p['v'] + .75 * (1 if p.get('ra', 0) else -1)) for p in ps if p['kind'] == 'chair'] + [C.loc(o, p['u'], p['v'] + .2) for p in ps if p.get('mark')] * 1 + [C.loc(o, p['u'], p['v'] + .9) for p in ps if p.get('mark')]
    ij = lambda p: (min(gx.shape[0] - 1, max(0, int(round((p[1] - gy[0, 0]) / .1)))), min(gx.shape[1] - 1, max(0, int(round((p[0] - gx[0, 0]) / .1)))))
    def repair(pick):      # 줄이 꽉 서도 폭 0.9 길로 못 가는 자리는 뺌
        fr = fr0.copy()
        for i in pick: fr &= ~cand[i]['m']
        ok = C.nd.distance_transform_edt(fr) * .1 >= .51; lb, nl = C.nd.label(ok, np.ones((3, 3))); j = ij(p_in); dd, ii = C.nd.distance_transform_edt(~ok, return_indices=True); l0 = lb[ii[0][j], ii[1][j]]; e = C.nd.distance_transform_edt(lb != l0) * .1
        if any(e[ij(p)] > .35 for p in sv): return []
        return [i for i in pick if all(e[ij(p)] <= .33 for p in cand[i]['pt'])]
    rng = random.Random(seed); best = (-1, []); W_ = [i for i in range(n) if cand[i]['k'] == 'w']; N_ = [i for i in range(n) if cand[i]['k'] != 'w']
    for t_ in range((1500 if n < 200 else tries) if W_ else 0):
        w0 = rng.choice(W_); pick = [w0]; ban = set(bad[w0]) | {w0}; al = [i for i in N_ if i not in ban]; f4 = rng.random()
        while al:
            sm = rng.sample(al, min(len(al), rng.choice((2, 5, 12)))); i = max(sm, key=lambda i: cand[i]['n'] * (1 + f4) ** (cand[i]['k'] == '4') / (3 + len(bad[i] - ban))); pick.append(i); ban |= bad[i] | {i}; al = [j for j in al if j not in ban]
        pick = repair(pick)
        if not any(cand[i]['k'] == 'w' for i in pick): continue
        sc = sum(NS[cand[i]['k']] for i in pick)
        if sc > best[0]: best = (sc, pick)
        if best[0] >= want: break
    for i in best[1]:
        c = cand[i]; o, ps = unit(c['k'], c['x'], c['y'], c['a'], c['lab']); o = s.mk(r, o['kind'], {'4': '4인 탁자', '2': '2인 탁자'}.get(c['k'], '벽 2인석'), o['w'], o['d'], .85, c['x'], c['y'], c['a'], 'seat', new=1); s.put(o, 0, 0, ps); s.claims.append((s.clip(c['bk'], r), o['gid']))
    s.claims.append((lane, 'lane'))
    ex_ = []
    def reach_ok(z):      # 더 놓은 물건 때문에 못 가는 자리가 생기면 안 놓음
        fr = fr0.copy()
        for i in best[1]: fr &= ~cand[i]['m']
        for g in ex_ + [z['_g']]: fr &= ~C.contains_xy(g, gx, gy)
        ok = C.nd.distance_transform_edt(fr) * .1 >= .51; lb, nl = C.nd.label(ok, np.ones((3, 3))); j = ij(p_in); dd, ii = C.nd.distance_transform_edt(~ok, return_indices=True); e = C.nd.distance_transform_edt(lb != lb[ii[0][j], ii[1][j]]) * .1
        return all(e[ij(p)] <= .35 for p in sv) and all(e[ij(p)] <= .33 for i in best[1] for p in cand[i]['pt'])
    def drop(z): s.objs.remove(z); s.claims[:] = [c for c in s.claims if c[1] != z['gid']]
    for lb, w, d, h in (('물·수저·앞접시 대(손님이 가져감)', 1.2, .5, .95), ('아기 의자 3·외투걸이 자리', 1.0, .5, 1.6), ('차례 기다리는 긴 의자 2인', 1.0, .45, .45)):
        for p in (C0, p_in, kd, (U.centroid.x, U.centroid.y)):
            z = s.wall(s.mk(r, 'station' if '긴 의자' not in lb else 'sofa', lb, w, d, h, *p, 0, 'wood' if '긴 의자' not in lb else 'bench', new=2), front=1.0, R=14, must=False)
            if z and not reach_ok(z): drop(z); z = None
            if z: ex_.append(z['_g']); break
    fr = fr0.copy()
    for i in best[1]: fr &= ~cand[i]['m']
    for g in ex_: fr &= ~C.contains_xy(g, gx, gy)
    e = C.nd.distance_transform_edt(np.pad(fr, 1))[1:-1, 1:-1] * .1
    if e.max() > 1.75:      # 가운데가 휑하면 낮은 화분 칸막이
        for k in np.argsort(-e.ravel())[:1500:12]:
            x, y = gx.ravel()[k], gy.ravel()[k]; done = False
            if e.ravel()[k] < 1.3: break
            for a in (cn['a'], cn['a'] + H):
                z = s.mk(r, 'planter', '낮은 화분 칸막이(높이 1.1)', 1.6, .4, 1.1, float(x), float(y), a, 'plant', new=2)
                if s.ok(z, claims=False) or C.P(z).intersection(unary_union([cand[i]['bk'] for i in best[1]])).area > 1e-3 or C.P(z).distance(q['_g']) < .95: continue
                s.put(z)
                if reach_ok(z): done = True; break
                drop(z)
            if done: break
    return best[0], n
big_ = lambda U: list(C.big(U).exterior.simplify(.05).coords)
WANTS = {'7F-01': 20, '7F-02': 24, '7F-03': 26, '7F-05': 20, '7F-08': 16, '7F-29': 15, '7F-32': 22, '7F-34': 30, '7F-35': 28, '7F-39': 28, '7F-40': 8}
for r in F_:
    now = [o for o in s.now if o['shop'] == r]; SEAT0[r] = sum(o['n'] for o in now if o['sku'] == '좌석')
    for q in now:
        if q['kind'] == '쇼케이스' and r != '7F-40': add(r, 'showcase', '쇼케이스', 1.8, .8, 1.2, q['x'], q['y'], q['a'], '#CFE0E8', front=.9, R=1.5, id=q['id'], must=False)
        if q['kind'] == '모형받침': add(r, 'stage', '음식 모형 진열(입구)', 1.2, .5, .9, q['x'], q['y'], q['a'], '#E8DDD0', R=1.8, id=q['id'], must=False, front=.9)
    print(r, SEAT0[r], '→', seatsolve(r, WANTS[r]), flush=True)
got = lambda r: sum(o.get('seat', 0) for o in s.objs if o['room'] == r); wh = lambda r: sum(o.get('wheel', 0) for o in s.objs if o['room'] == r)
# ===== 2. 주방 11곳 =====
GEAR = {'7F-44': [('반죽 준비대', 1.5, .7, .9), ('제과 오븐', .9, .8, 1.6), ('냉각 선반', .9, .5, 1.8), ('포장재 수납', .9, .45, 1.8)], '7F-45': [('초밥 작업대(도마 따로)', 1.8, .7, .9), ('재료 냉장대', 1.5, .7, .9), ('밥 보온기', .6, .6, .9)], '7F-46': [('딤섬 찜기', 1.0, .8, 1.2), ('찜통 선반', .9, .45, 1.8)],
        '7F-47': [('면 삶는 기계', .9, .75, .95), ('육수 솥', .8, .75, .95)], '7F-48': [('채소 씻는 곳·탈수기', 1.0, .6, .9), ('밥 보온기', .6, .6, .9)], '7F-49': [('면 뽑는 기계', .9, .65, 1.2), ('찬 육수통', .6, .6, 1.2)], '7F-50': [('솥 가열대 6구', 1.2, .65, .9), ('뜨거운 솥 받침 선반', .8, .45, 1.6)],
        '7F-51': [('고기 냉장고', 1.0, .75, 1.9), ('고기 써는 대', 1.2, .7, .9), ('구이 화구(주방에서 구워 냄)', 1.2, .75, .95)], '7F-52': [('파스타 조리기', .8, .75, .95), ('화덕 오븐', 1.0, .9, 1.7)], '7F-53': [('커피 기계·그라인더', 1.2, .65, .95), ('제빙기', .6, .6, 1.5)], '7F-54': [('커피 기계·그라인더', 1.2, .65, .95), ('제빙기', .6, .6, 1.5), ('포장 선반', .9, .45, 1.8)]}
def join(k, lb, w):      # 자리가 없으면 있는 설비와 합침
    kd = 'sink' if '씻는' in lb else 'prep' if '보온' in lb else 'oven'; o = next((o for o in s.objs if o['room'] == k and o['kind'] == kd), None)
    if o: o['label'] += ' + ' + lb.split('(')[0] + '(겸용)'; o['new'] = 3
LB = {'sink': '개수대', 'oven': '조리대(가열 2구)', 'cold': '냉장고', 'prep': '준비대'}
HOLES = {}
def kitchen(r, k, rng, first):
    ex = [o for o in s.now if o['room'] == k and o['kind'] in LB]; sk = next(o for o in ex if o['kind'] == 'sink'); hd = door(k); bd = next(d for d in s.doors if d['own'] == k and d.get('back')); kx, ky = inside(k, hd, .8); bx, by = inside(k, bd, .8); n0 = len(s.objs); miss = []
    ring = C.big(s.usable(k)).exterior; rp = lambda: ring.interpolate(rng.random() * ring.length).coords[0]; jit = lambda x, y: (x, y) if first else (x + rng.gauss(0, 1.0), y + rng.gauss(0, 1.0))
    ov = [o for o in ex if o['kind'] == 'oven']; hot0 = (ov[0]['x'], ov[0]['y']) if ov and first else rp()
    def one(kind, lab, w, d, h, p, front, col='steel', sc=(1, .85, .75), **kw):
        for f in sc:
            if s.wall(s.mk(k, kind, lab, round(w * f, 2), d, h, *p, 0, col, new=3, **kw), front=front, R=12, must=False, step=.12): return True
        miss.append(lab); return False
    one('dish', '식기세척기 + 애벌 개수대', 1.15, .7, 1.4, jit(kx, ky), .8); one('hand', '손 씻는 곳(발 밟는 물)', .45, .4, .85, jit(kx, ky), .6, 'white', (1,))
    for o in ov: one('oven', '조리대(가열 2구)', o['w'], o['d'], .9, hot0, .8, id=o['id'])
    s.firebox(*(hot0 if ov else (kx, ky)), 'K' if ov or any(C.ktype(dict(kind='gear', label=l)) == 'hot' for l, *_ in GEAR[k]) else 'ABC', R=9, room=k)
    for lb, w, d, h in sorted(GEAR[k], key=lambda g: C.ktype(dict(kind='gear', label=g[0])) != 'hot'):
        ty = C.ktype(dict(kind='gear', label=lb)); one('gear', lb, w, d, h, hot0 if ty == 'hot' else jit(bx, by) if ty == 'cold' else rp(), .75, '#D9C7B8')
    cd = [o for o in ex if o['kind'] == 'cold']
    for o in cd or [dict(w=.9, d=.75, id='')]: one('cold', '냉장고', o['w'], o['d'], 1.9, jit(bx, by), .8, id=o['id'])
    one('sink', '개수대', sk['w'], sk['d'], .9, rp(), .8, id=sk['id'])
    pr = [o for o in ex if o['kind'] == 'prep']; one('prep', '준비대', pr[0]['w'] if pr else 1.2, pr[0]['d'] if pr else .6, .9, hot0, .75, sc=(1, .8, .6, .5))
    kk = s.objs[n0:]; g = lambda kd_: next((o for o in kk if C.ktype(o) == kd_), None); cr = 0; f = lambda o: C.loc(o, 0, o['d'] / 2 + .4)
    di, co, ho = g('dish'), g('cold'), g('hot') or next((o for o in kk if o['kind'] == 'prep'), None)
    if di and co and ho: cr = LineString([(bx, by), f(co), f(ho)]).intersects(LineString([(kx, ky), f(di)]))
    big_miss = sum(5 if m in ('식기세척기 + 애벌 개수대', '조리대(가열 2구)', '냉장고', '개수대', '손 씻는 곳(발 밟는 물)', '준비대') else 2 for m in miss); return big_miss + 3 * cr, miss, cr
for r, k in KIT.items():
    rng = random.Random(3); best = None; base = (len(s.objs), len(s.claims))
    for t_ in range(36):
        st = rng.getstate(); lg = len(s.log); res = kitchen(r, k, rng, t_ == 0)
        if best is None or res[0] < best[0]: best = (res[0], s.objs[base[0]:], s.claims[base[1]:], res[1], res[2])
        del s.objs[base[0]:]; del s.claims[base[1]:]; del s.log[lg:]
        if best[0] == 0: break
    for o in best[1]: o['gid'] = f"k{k}{o['gid']}"
    s.objs += best[1]; s.claims += best[2]; HOLES[k] = (best[0], best[3], bool(best[4])); print(k, HOLES[k], t_, flush=True)
    for lb in best[3]:
        g_ = next((g for g in GEAR[k] if g[0] == lb), None)
        if g_: join(k, lb, g_[1])
    for o in [o for o in s.objs if o['room'] == k and C.ktype(o) == 'hot' and '받침' not in o['label']]:
        q = s.mk(k, 'hood', '배기 후드(자동 소화 노즐) → 천장 덕트', o['w'] + (.3 if s.usable(k).contains(C.rect(*C.loc(o, 0, .08), o['a'], o['w'] + .3, o['d'] + .1)) else .04), o['d'] + .12, .5, *C.loc(o, 0, .065), o['a'], '#B9BBBD', ceil=True, new=3); s.put(q)
# ===== 3. 수유실 · 아치 데크 =====
R_ = '7F-36'; a = .724; d_ = door(R_)
for w_ in (1.9, 1.7, 1.5):      # 문 안쪽 가림벽: 문과 나란히, 문에서 1.35 m 안
    p = inside(R_, d_, 1.38); sc = s.mk(R_, 'screen', '가림벽(높이 2.1, 문이 열려도 안이 안 보임)', w_, .08, 2.1, *p, d_['a'], '#C9B496', new=4)
    u_ = s.usable(R_); L_ = LineString([C.loc(sc, -4, 0), C.loc(sc, 4, 0)]).intersection(u_); L_ = L_ if L_.geom_type == 'LineString' else max(L_.geoms, key=lambda q: q.length); print('수유실 가림벽 줄 폭', round(L_.length, 2)); break
e_ = L_.coords[0] if Point(L_.coords[0]).distance(Point(13, 0)) < 99 else L_.coords[-1]
SCR = min(L_.length - 1.25, 1.9); q_ = [L_.interpolate(0), L_.interpolate(SCR)] if s.F else None; sc['w'] = round(SCR - .02, 2); sc['x'], sc['y'] = (q_[0].x + q_[1].x) / 2, (q_[0].y + q_[1].y) / 2; s.put(sc)
for lb, X, Z, w, d in (('넓은 수유칸(휠체어·쌍둥이, 잠그는 문 달림)', 275.24, 18.13, 2.2, 1.5), ('수유칸(의자, 잠그는 문 달림)', 276.803, 15.973, 1.7, 1.25)): add(R_, 'nurse', lb, w, d, 1.9, G(X, Z)[0] - .7, G(X, Z)[1] + .8, a, '#EAD8CC', front=1.0, wall=True, R=1.5, new=4, seat=1)
add(R_, 'change', '기저귀 갈이대 2칸(안전띠)', 1.9, .7, .85, *G(279.0, 13.55), a, 'white', front=.9, R=1.2, new=4); add(R_, 'sink', '손 씻는 대·정수기·젖병 데우개', 1.15, .5, .86, *G(277.4, 15.1), a, 'white', front=.9, R=1.2, new=4)
add(R_, 'sofa', '보호자 벤치', 1.2, .4, .45, 21.9, 4.6, 0, 'bench', front=.6, wall=True, R=0, new=4, seat=2, must=False)
o = s.mk(R_, 'turn', '휠체어 회전 Ø1.5(비움)', 1.5, 1.5, 0, 18.0, 1.9, a, '#FFFFFF', new=4); s.settle(o, R=1.8, claims=False); o['mark'] = True; add(R_, 'bin', '기저귀 밀폐함', .35, .35, .8, 20.3, 3.3, 0, '#4F6A5A', front=.5, wall=True, R=0, new=4, claims=False)
K = '7F-18'
WB = dict(col='#8A6A4C')
for x in (34.6, 45.4):
    for y in (68.4, 71.9, 75.3): 
        s.put(s.mk(K, 'planter', '긴 돌 화단(풀·낮은 나무)', 2.6, .7, .6, x, y, 0, 'plant', new=5))
        for sd in (1, -1): s.settle(s.mk(K, 'bench', '야외 벤치 3인(화단에 등, 바닥 고정)', 1.8, .5, .45, x, y - sd * .62, 0 if sd > 0 else pi, '#8A6A4C', new=5, seat=3), .6, R=.1, step=.02)
s.put(s.mk(K, 'planter', '가운데 돌 화단(그늘 나무 1)', 1.6, 1.6, .6, 40, 72.4, 0, 'plant', new=5))
for a_ in (0, H, pi, -H): s.put(s.mk(K, 'bench', '야외 벤치 2인(가운데 화단에 등, 바닥 고정)', 1.4, .5, .45, 40 + 1.07 * math.sin(a_), 72.4 - 1.07 * math.cos(a_), a_, '#8A6A4C', new=5, seat=2), .6)
def outtab(x, y, wheel):      # 의자까지 한 몸인 바닥 고정 탁자
    p = [dict(u=0, v=0, w=1.5, d=.84 if wheel else .75, h=.74, kind='table', label='야외 탁자(바닥 고정)', col='#8A6A4C')] + [dict(u=0, v=sd * (.71 if wheel else .67), w=1.5, d=.34, h=.45, kind='bench2', label='탁자에 붙은 긴 의자 2인(바닥 고정)', col='#8A6A4C', seat=2, ra=0 if sd < 0 else pi) for sd in ((-1,) if wheel else (-1, 1))]
    if wheel: p.append(dict(u=0, v=.62, w=.9, d=1.3, h=0, kind='wheel', label='휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', col='#FFFFFF', mark=True, wheel=1))
    s.settle(s.mk(K, 'tab4', '야외 탁자', 1.5, 1.68, .74, x, y, 0, 'wood', new=5), 1.0 if wheel else .5, .5, R=.5, parts=p)
for x, y, w in ((38.2, 69.2, 0), (41.8, 69.2, 1), (38.2, 75.6, 0), (41.8, 75.6, 0)): outtab(x, y, w)
# ===== 4. 창고 · 뒷방 · 휴게 =====
for r, L in {'7F-41': [('카페 재고 선반', 1.8, .6, 28.7, -8.74)], '7F-42': [('식당가 공용 재고 선반', 2.4, .6, 48.2, -4.6), ('식당가 공용 재고 선반', 2.4, .6, 48.2, -7.1), ('식당가 공용 재고 선반', 2.4, .6, 45.0, -9.6), ('접는 의자·아기 의자 보관', 1.8, .6, 46.6, -3.3)], '7F-43': [('디저트 재고 선반', 1.8, .6, 49.6, -8.5)], '7F-55': [('카페 재고 선반', 2.4, .6, 27.6, -4.8), ('카페 재고 선반', 1.8, .5, 24.0, -3.9), ('냉동고', 1.2, .7, 27.6, -7.3)]}.items():
    for lb, w, d, x, y in L: add(r, 'cold' if '냉동' in lb else 'rack', lb, w, d, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=6)
for m in (0, 1):
    f = lambda x: 80 - x if m else x; r = '7F-09' if m else '7F-27'
    for lb, k, w, d, x, y in (('식자재 받는 선반', 'rack', 1.8, .6, 9.5, 62.6), ('식자재 받는 선반', 'rack', 1.8, .6, 5.0, 62.6), ('음식물 쓰레기 냉장(밀폐)', 'cold', 1.2, .6, 13.4, 59.6), ('재활용 분리함(뚜껑)', 'recy', 1.2, .5, 11.6, 59.6), ('받은 물건 검사·나누는 대', 'work', 1.5, .6, 7.2, 62.6), ('밀폐 운반 수레 2대 자리', 'cart', 1.2, .6, 4.1, 60.9)):
        add(r, k, lb, w, d, 2.0 if k in ('rack', 'cold') else .9, f(x), y, 0, 'rack' if k == 'rack' else 'steel', front=.8, wall=True, R=0, new=6)
s.restrooms_staff('7F-22', '7F-14'); s.commons(childF=True)
# ===== 5. 복도: 기다리는 의자(중정 쪽 3 m 남김) + 북쪽 끝 =====
s.around('중정 보는 긴 의자', extra=[box(36, 64.3, 44, 65.1)])
for x, sg in ((32.4, -1), (47.6, 1)):
    for y in ((67.9, 70.4, 74.6) if sg < 0 else (67.9, 70.4)):      # 유리에서 0.2 m
        s.settle(s.mk('복도', 'bench', '데크 보는 벤치 3인', 1.8, .45, .45, x + sg * (.055 + .2 + .225), y, sg * H, 'bench', seat=3, new=7), 1.2, R=.3)
    for y in (66.65, 69.15): s.settle(s.mk('복도', 'plant', '화분', .44, .44, 1.2, x + sg * .48, y, sg * H, 'plant', new=7), R=.2)
# ===== 6. 소방 =====
for r in ['7F-09', '7F-27']: p = s.rooms[r].representative_point(); s.firebox(p.x, p.y, 'ABC', R=8, room=r)
s.settle(s.mk('7F-18', 'ext', 'ABC 소화기함(옥외 방수, 스테인리스 기둥형, 바닥 볼트 고정)', .4, .3, 1.3, 37.6, 65.45, pi, 'fire', tag='ABC', new=14), 1.0, R=.5)
s.firenet(); s.fire_heads(); s.signs()
MENU = {'7F-01': '디저트 카페(빙수·떡·케이크)', '7F-02': '초밥·일식', '7F-03': '딤섬·중식', '7F-05': '라멘', '7F-08': '쌈밥·보리밥', '7F-29': '냉면', '7F-32': '솥밥', '7F-34': '한우 구이(주방에서 구워 냄)', '7F-35': '이탈리안', '7F-39': '카페(공원 전망)', '7F-40': '카페 서쪽 칸'}
name = {r['id']: r['name'] for r in s.A['retail20']}
for r in F_: s.use[r] = (name[r], f"{MENU[r]} — {got(r)}석 + 휠체어 {wh(r)}, 주문대·줄·배식·반납"); s.use[KIT[r]] = (name[r].split()[-1] + ' 주방', '주방 — 준비·조리(후드)·씻기·손 씻는 곳, 뒷문(물건 들이는 때·비상)')
s.use['7F-54'] = ('숲창 서쪽 주방', s.use['7F-54'][1])
s.use.update({'7F-09': ('직원 뒷방(동)', '직원 EV E3 타는 곳 + 식자재 받기·음식물 쓰레기 냉장·수레'), '7F-27': ('직원 뒷방(서)', '직원 EV W3 타는 곳 + 식자재 받기·음식물 쓰레기 냉장·수레'), '7F-14': ('주방 직원 휴게', '6인 탁자·소파·정수기'), '7F-22': ('주방 직원 휴게', '6인 탁자·소파·정수기'), '7F-18': ('아치 데크(바깥)', '바깥 쉼터 — 벤치·화단·탁자, 난간'),
              '7F-36': ('수유실', '수유칸 2(넓은 칸 1)·기저귀 갈이대 2·손 씻는 대'), '7F-41': ('카페 창고', '카페 재고'), '7F-42': ('식당가 창고', '식당가 공용 재고·아기 의자'), '7F-43': ('디저트 창고', '디저트 재고'), '7F-55': ('카페 주방 창고', '카페 주방 재고'), '복도': ('손님 길', '손님 복도 — 중정 쪽 유리, 기다리는 벤치')})
C.coreuse(s, {'S': ' — 7층이 꼭대기', 'SE': ' — 7층이 꼭대기'})
CH = [((9.2, 14.5), '자리 156 → v1 163 → v2 189: 탁자 사이 0.5 m, 의자 뒤 1.2 m를 지키는 가장 많은 묶음'), ((7.0, 17.3), '주문 줄을 주문대와 나란히, 의자·휠체어와 1.2 m'), ((72.5, 22.6), '주방 11곳 다시: 불·씻는 곳과 냉장고 0.8 m, 동선이 안 엇갈리게'), ((20.2, 5.2), '수유실: 가림벽, 수유칸에 잠그는 문'), ((43.6, 66.6), '아치 데크: 바닥에 고정한 야외 탁자·벤치·화단, 방수 소화기'), ((10.6, 61.1), '뒷방·창고: 식자재 받는 곳·음식물 냉장'), ((19.3, 18), '중정을 따라 휘는 긴 의자·화분·쓰레기통'), ((27.8, 70.2), 'EV 홀 벤치를 길 기둥과 승강기 문에서 띄움'), ((62.6, 13.0), '주방 뒷문 11곳: 문 열기 전·닫은 뒤에만, 저절로 닫힘'), ((11, 71.6), '여자 화장실에도 낮은 어린이 세면대, 방마다 표지 하나'), ((6.4, 70.6), '직원 휴게: 4인 탁자로 줄여 의자 뒤 0.9 m'), ((71, 24), '톱니처럼 어긋난 벽을 곧게(가장 큰 곳 0.07 m)'), ((75.0, 25.2), '소화전을 문에서 0.8 m, 경보기를 문틀·유리에서 떼어 놓음'), ((17, 49.6), '매단 안내판 화살표 바로잡고 데크·수유실 더함')]
D = s.save(HERE + '7F_v2_안.json', 둘레=s.ringlen, 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=name, 좌석전=SEAT0, 좌석후={r: got(r) for r in F_}, 식당휠체어={r: wh(r) for r in F_}, 주방짝=KIT, 주방교차={k: v[2] for k, v in HOLES.items()})
print(len(s.objs), '좌석', {r: (SEAT0[r], got(r), wh(r)) for r in F_}, sum(SEAT0.values()), sum(got(r) for r in F_)); print({t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC', 'K')}); print('\n'.join(s.log))

C.tables(D, HERE, '7F', {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']})
