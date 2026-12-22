# 6층 v2 정식 도면 — 아동·완구·패밀리 라운지. 바탕 a26 floor-6F.json(읽기만). 방·큰 벽·매장 이름 그대로, 가구·소방·화장실·EV 홀만 채움. 사람 0명
import sys, os, math, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; C = importlib.import_module('공통67_v2'); from shapely.geometry import Point, LineString
OUT = os.path.dirname(os.path.abspath(__file__)) + '/'; pi = math.pi; H = pi / 2
s = C.Plan('6F'); s.FAC = [('다온뜰 패밀리 라운지', 8.1, True), ('수유실', -1.1, None)]; s.FSIGN = {'6F-34': '다온뜰 패밀리 라운지', '6F-36': '수유실', '6F-37': '가족 휴게실', '6F-41': '가족 휴게실'}; s.keep_doors(); s.firenet(only='소화전', hyd=22)      # 소화전 자리부터 비워 둠
N = {(o['shop'], o['id']): o for o in s.now}
KIND = {'계산대': ('counter', 'counter'), '탈의실': ('fit', 'cloth'), '휠체어탈의실': ('fit', 'cloth'), '벽곤도라': ('shelf', 'toy'), '벽행거': ('shelf', 'cloth'), '벽선반': ('shelf', 'cloth'), '신발벽': ('shelf', 'shoe'), '인형벽': ('shelf', 'toy'), '벌크브릭벽': ('shelf', 'toy'), '양면곤도라': ('isle', 'toy'), '끝매대': ('isle', 'toy'),
        '평대': ('isle', 'cloth'), '이단평대': ('isle', 'cloth'), '신발평대': ('isle', 'shoe'), '평대(소품)': ('isle', 'toy'), '일자행거': ('isle', 'cloth'), '마네킹받침': ('stage', '#E8DDD0'), '모형받침': ('stage', '#E8DDD0'), '놀이탁자': ('playt', 'kid'), '사람조립대': ('playt', 'kid'), '도난방지기둥': ('gate', 'dark'),
        '4인탁자': ('tab4', 'wood'), '앉는자리': ('sofa', 'seat'), '유모차자리': ('stroller', '#CFE3EA'), '낮은책장': ('book', '#9A7B58'), '창고칸': ('rack', 'rack'), '손씻는대·정수기': ('sink', 'white'), '기저귀갈이대': ('change', 'white'), '수유칸': ('nurse', '#EAD8CC'), '넓은수유칸': ('nurse', '#EAD8CC'), '벽쪽2인석': ('sofa', 'seat'),
        'stock': ('rack', 'rack'), 'rest': ('sofa', 'seat'), 'chair': ('chair', 'seat'), 'bin': ('recy', '#7E8B6A')}
def tab4(o):      # a26 4인탁자 = 탁자 + 의자 4
    w, d = o['w'], o['d']; p = [dict(u=0, v=0, w=w * .76, d=d * .476, h=.74, kind='table', label='4인 탁자', col=C.COL['wood'])]
    for sd in (-1, 1):
        for k in (-1, 1): p.append(dict(u=k * w * .19, v=sd * (d / 2 - .209), w=.41, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5, ra=0 if sd < 0 else pi))
    return p
def old(shop, i, R=.6, front=None, dx=None, new=None, **kw):
    q = N[(shop, i)]; k, c = KIND[q['kind']]; o = s.mk(q['room'], k, q['kind'], q['w'], q['d'], q['h'], q['x'], q['y'], q['a'], c, id=i, src=q['src'], shop=shop, sku=q['sku'], n=q['n'], new=new)
    o.update(kw)
    if dx: o['x'], o['y'], o['a'] = dx
    f = front if front is not None else {'shelf': .9, 'counter': 1.2, 'fit': 1.25, 'rack': .8, 'gate': 0, 'sofa': 1.0, 'book': .9, 'sink': .8}.get(k, 0)
    if k == 'sofa': o['seat'] = q['n'] or 2
    if k == 'shelf':      # 계산대 뒤 = 손님 진열 금지(점검표 14번) → 직원 포장·재고 수납
        for c_ in s.objs:
            if c_['kind'] == 'counter' and s.strip(c_, 1.55, -1, 0).intersects(C.P(o)):
                o.update(label='계산대 뒤 직원 수납(포장재)', staff=1, new=15, col='#D9D2C4', d=.3); return s.settle(o, .92, R=.7, claims=False, must=False) or s.log.append(f'계산대 뒤 수납 못 놓음 {shop} {i}')
    if k == 'tab4': return s.settle(o, 1.21, 1.21, R=max(R, 1.0), parts=tab4(o))
    return s.settle(o, f, {'counter': 1.24 if shop != '6F-03' else .92}.get(k, 0), R=max(R, 1.0) if k == 'counter' else R, cf=None)
def add(room, kind, lab, w, d, h, x, y, a, col, front=0, R=.8, wall=False, new=None, must=True, claims=True, solidwall=False, **kw):
    o = s.mk(room, kind, lab, w, d, h, x, y, a, col, new=new, **kw)
    return s.wall(o, front=front, R=R + 2, must=must, solidwall=solidwall) if wall else s.settle(o, front, R=R, must=must, claims=claims)
G = lambda X, Z: (X - 260, 18 - Z)

# ===== 1. 고쳐 놓는 것 먼저 (자리가 바뀌는 큰 것) =====
old('6F-03', 'F04', dx=(66.3, 2.3, 2.404), new=4, R=1.2)
for sh, i, X, Z, a in (('6F-06', 'F06', 328.71, -24.27, 0), ('6F-09', 'F06', 331.33, -40.93, 0), ('6F-29', 'F06', 268.74, -36.264, H), ('6F-32', 'F06', 269.86, -15.054, pi)): old(sh, i, R=1.6, dx=(*((70.14, 33.2) if sh == '6F-06' else G(X, Z)), pi if sh == '6F-06' else a), new=5)
N[('6F-09', 'F10')].update(x=66.2)      # 피팅룸이 문 앞 자리를 막아 북동 구석으로, 선반과 맞바꿈
add('6F-01', 'sofa', '보호자 벤치', 1.5, .45, .45, 55.7, -.65, H, 'bench', front=1.0, R=0, wall=True, new=7, seat=2)
add('6F-01', 'sink', '손 씻는 곳(낮은 대, 만들기 뒤)', .9, .5, .65, 57.2, -7.2, 0, 'white', front=.8, wall=True, new=7)
for i in ('F04', 'F05'): old('6F-03·안', i)
add('6F-03', 'fit', '탈의실', 1.2, 1.2, 2.2, 74.0, 14.5, 0, 'cloth', front=1.25, wall=True, R=2, new=5, id='F06', shop='6F-03·안')
for sh in ('6F-01', '6F-03·안', '6F-06', '6F-09', '6F-18', '6F-18·안', '6F-29', '6F-32'):
    for q in s.now:
        if q['shop'] == sh and q['kind'] == '계산대': old(sh, q['id'])
# 도난 방지 기둥: 문 양쪽 1.05 m(안쪽 여유 1.98) — 신발 매장은 하나뿐이던 것을 짝 맞춤
for sh in ('6F-03', '6F-06', '6F-09', '6F-18', '6F-29', '6F-32'):
    d = next(d for d in s.doors if d['own'] == sh); n = -math.sin(d['a']), math.cos(d['a']); c = C.rt(d['a']); g = s.rooms[sh]
    if not g.contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)): n = -n[0], -n[1]
    for j, k in enumerate((-1, 1)):
        o = s.mk(sh, 'gate', '도난 방지 기둥', .12, .35, 1.5, d['x'] + c[0] * k * 1.05 + n[0] * .3, d['y'] + c[1] * k * 1.05 + n[1] * .3, math.atan2(n[0], -n[1]), 'dark', id=f'F0{j + 2}', new=6); s.settle(o, R=.25, keep=False)
# ===== 2. 매장 가구 = a26 그대로, 벽에 파묻힌 만큼만 앞으로 =====
DROP = {('6F-41', 'F10')} & set()
SH = ('6F-01', '6F-03', '6F-03·안', '6F-06', '6F-09', '6F-18', '6F-18·안', '6F-29', '6F-32')
for sh in SH:
    for q in [q for q in s.now if q['shop'] == sh and KIND[q['kind']][0] == 'shelf']: old(sh, q['id'], R=.35)
for sh in SH:
    for q in [q for q in s.now if q['shop'] == sh and KIND[q['kind']][0] in ('isle', 'stage', 'playt')]: old(sh, q['id'], R=1.5 if (sh, q['id']) in (('6F-03', 'F14'), ('6F-06', 'F18')) else .35)
# ===== 3. 매장마다 빠진 것 =====
add('6F-01', 'stroller2', '유모차 세우는 칸 2대', 1.65, 1.05, 1.0, *G(319.378, 13.981), H, '#CFE3EA', new=7, R=1.6)
import numpy as np
def shoebench(x0, y0, w):      # 벤치 앞 1.03 m 에 벤치를 마주 보는 바닥 거울
    for d in sorted(((dx, dy, a) for dx in np.arange(-4, 4.1, .2) for dy in np.arange(-4, 4.1, .2) for a in (-H, H, 0, pi)), key=lambda q: math.hypot(q[0], q[1])):
        o = s.mk('6F-03', 'sofa', '신발 신어 보는 벤치', w, .45, .45, x0 + d[0], y0 + d[1], d[2], 'bench', new=4, seat=2, shop='6F-03')
        if s.ok(o, 1.28): continue
        x, y = C.loc(o, 0, .225 + 1.03 + .1); m = s.mk('6F-03', 'mirror', '바닥 거울(벤치를 마주 봄, 발 보는 것)', .6, .2, .6, x, y, d[2] + pi, '#CFE0E8', new=4)
        if s.ok(m): continue
        s.put(o, 1.0); s.put(m); return True
    s.log.append('신발 벤치 못 놓음')
shoebench(68.3, 13.0, 1.3); shoebench(70.0, 6.5, 1.3)
def many(room, kind, lab, w, d, h, col, n, front, pts, **kw):      # 벽을 따라 n개까지
    k = 0
    for x, y in pts:
        if k >= n: break
        if add(room, kind, lab, w, d, h, x, y, 0, col, front=front, R=-1.2, wall=True, must=False, solidwall=True, **kw): k += 1
    return k
print('신발벽 더함', many('6F-03', 'shelf', '신발벽', 1.2, .35, 2.1, 'shoe', 4, .9, [(75.5, y) for y in np.arange(21.5, 3, -.6)] + [(x, 23.6) for x in np.arange(66.5, 75, .7)], new=4))
add('6F-18', 'stroller2', '유모차 세우는 칸 2대', 1.65, 1.05, 1.0, *G(302.02, -50.804), pi, '#CFE3EA', new=7, R=2)
add('6F-18', 'sorting', '체험 부품 모으고 나누는 대', 1.6, .48, .9, *G(292.01, -53.014), -H, 'wood', new=8, R=1.6, front=.7)
add('6F-18', 'sofa', '보호자 벤치', 1.5, .45, .45, 33.0, 67.2, 0, 'bench', front=1.0, R=2.5, new=8, seat=2, must=False)
add('6F-18', 'sink', '낮은 손 소독·물티슈 대(높이 0.65, 물 배관 없음)', .8, .4, .65, 45.6, 67.0, 0, 'white', front=.8, R=2.5, new=8, must=False)
add('6F-18', 'sofa', '보호자 벤치', 1.5, .45, .45, 47.4, 71.0, 0, 'bench', front=1.0, R=2, new=8, seat=2)
for sh in ('6F-06', '6F-09', '6F-29', '6F-32'):      # 피팅룸 가까이 보호자 벤치
    f_ = next((o for o in s.objs if o['room'] == sh and o['kind'] == 'fit'), None)
    if not f_: print(s.log); raise SystemExit(sh)
    add(sh, 'sofa', '보호자 벤치(피팅룸 옆)', 1.2, .45, .45, *C.loc(f_, 1.4, .8), f_['a'], 'bench', front=.9, R=2.6, new=7, seat=2, must=False) or add(sh, 'sofa', '보호자 벤치(피팅룸 옆)', 1.0, .4, .45, *C.loc(f_, 0, 2.2), f_['a'] + pi, 'bench', front=.9, R=4, new=7, seat=2)
for sh in ('6F-01', '6F-03', '6F-06', '6F-09', '6F-18', '6F-29', '6F-32'):
    p = s.rooms[sh].representative_point(); s.firebox(p.x, p.y, 'ABC', R=12, room=sh)
    n_ = C.wallfill(s, sh, {'6F-01': [('shelf', '벽곤도라', 'toy')], '6F-18': [('shelf', '벽곤도라', 'toy')], '6F-03': [('shelf', '신발벽', 'shoe')]}.get(sh, [('shelf', '벽행거', 'cloth'), ('shelf', '벽선반', 'cloth')]), new=17); print(sh, '벽 진열 더함', n_)
    C.fillshop(s, sh, .25, '낮은 섬 진열(높이 1.1)', 'toy' if sh in ('6F-01', '6F-18') else 'cloth')
# ===== 4. 창고 =====
add('6F-19', 'rack', '완구 재고 선반', 2.0, .45, 2.2, *G(295.95, -59.44), .042, 'rack', front=.8, wall=True, new=8)
for i in ('B01',): old('6F-BK', i)
s.wall(s.mk('6F-02', 'chair', '벽 접이 의자(접으면 0.1)', .4, .1, .85, 60.75, -4.05, 0, 'seat', wall=True, new=9), front=.5, R=1.5)
old('6F-BK', 'B02'); s.wall(s.mk('6F-04', 'chair', '벽 접이 의자(접으면 0.1)', .4, .1, .85, 74.7, 16.65, 0, 'seat', wall=True, new=9), front=.5, R=1.5)
for m in (0, 1):
    f = lambda x: 80 - x if m else x; r = '6F-10' if m else '6F-27'; nm = '아동복 5' if m else '아동복 1'; st = '6F-83' if m else '6F-81'
    for i in range(5): add(r, 'rack', f'{nm} 재고(잠금 철망 칸)', .9, .5, 2.2, f(9.7 + .9 * i), 59.92, pi, 'rack', front=.8, R=.12, new=9)
    s.put(s.mk(r, 'mesh', '잠금 철망 미닫이(랙 5칸 앞)', 4.5, .05, 2.2, f(11.5), 60.21, 0, 'dark', mark=True, new=9))
    add(r, 'rack', '백화점 공용 비품 랙', 1.8, .5, 2.2, f(9.2), 62.29, 0, 'rack', front=.8, R=.4)
    add(r, 'work', '검수·포장 작업대', 1.2, .6, .9, f(13.75), 62.23, 0, 'wood', front=.8, R=.4, new=9)
    add(r, 'recy', '분리수거 통 2칸', .9, .45, .75, f(6.55), 62.25, 0, '#7E8B6A', front=.7, R=.8)
    for i in range(2): add(st, 'rack', ('아동복 4' if m else '아동복 2') + ' 재고 랙', .9, .5, 2.2, f(4.4), 60.6 + .9 * i, -H if m else H, 'rack', front=.8, R=.5, new=9)
old('6F-BK', 'B09')
add('6F-39', 'rack', '가족 휴게 물품 선반(위생용품·여벌 의자)', 3.2, .48, 2.2, *G(307.87, 25.76), -H, 'rack', front=.8, R=1.2, new=10)
add('6F-39', 'rack', '행사·계절 물품 랙', 2.4, .6, 2.2, 45.6, -8.6, H, 'rack', front=.8, R=2, wall=True, new=10)
add('6F-39', 'rack', '행사·계절 물품 랙', 1.8, .6, 2.2, 46.6, -11.0, pi, 'rack', front=.8, R=2, wall=True, new=10)
add('6F-39', 'work', '소독·정리 작업대', 1.4, .6, .9, 46.6, -3.6, 0, 'wood', front=.8, R=1, wall=True, new=10)
old('6F-BK', 'B12', R=.5)
# ===== 5. 패밀리 라운지(229.6㎡ 빈 방 → 채움) =====
L = '6F-34'; w34 = dict(new=11)
for x, y in ((7.4, 21.45), (10.3, 21.45), (13.1, 21.45), (7.5, 18.8), (10.3, 18.8), (13.1, 18.8)):
    o = s.mk(L, 'tab4', '가족 4인 탁자', 1.7, 1.4, .74, x, y, 0, 'wood', new=11); s.settle(o, .5, .5, R=.5, parts=tab4(o))
for x, y in ((7.6, 15.8), (10.6, 15.8)):
    o = s.mk(L, 'tabw', '휠체어 가족 탁자', 1.7, 2.62, .74, x, y - .3, 0, 'wood', new=11)
    p = [dict(u=0, v=-.24, w=1.4, d=.9, h=.74, kind='table', label='휠체어 탁자(깊이 0.9)', col=C.COL['wood'])] + [dict(u=k * .33, v=-.86, w=.41, d=.42, h=.85, kind='chair', label='의자', col=C.COL['seat'], seat=1, pull=.5) for k in (-1, 1)]
    p.append(dict(u=0, v=.21 - .45 + .65, w=.9, d=1.3, h=0, kind='wheel', label='휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', col='#FFFFFF', mark=True, wheel=1))
    s.settle(o, .3, .6, R=.7, parts=p)
add(L, 'pantry', '이유식 데우기·젖병 씻는 대·정수기', 2.4, .6, .9, 4.6, 17.0, H, 'white', front=.9, wall=True, **w34)
add(L, 'recy', '분리수거함 3칸 + 기저귀 밀폐함', 1.2, .45, 1.0, 5.0, 19.6, H, '#7E8B6A', front=.8, wall=True, **w34)
add(L, 'mat', '아이 독서 매트 3.0×2.6(신발 벗는 곳, 푹신)', 3.0, 2.6, .05, 10.4, 11.2, 0, '#BFD9C0', R=1.2, passable=True, **w34)
for u, v, a in ((-1.05, 1.62, pi), (0, 1.62, pi), (1.05, 1.62, pi)): add(L, 'book', '낮은 그림책장(높이 0.6, 앞이 보이게)', .95, .35, .6, 10.4 + u, 11.2 + v, a, '#9A7B58', R=.4, **w34)
add(L, 'sofa', '보호자 벤치(매트 옆)', 1.8, .5, .45, 13.15, 11.2, -H, 'bench', front=1.0, R=1.0, seat=3, **w34)
for x, y in ((10.2, 7.2), (12.6, 6.6)):
    o = s.mk(L, 'kidt', '아이 놀이 탁자 + 낮은 의자 4', 1.7, 1.7, .5, x, y, 0, 'kid', new=11)
    p = [dict(u=0, v=0, w=.8, d=.8, h=.5, kind='table', label='아이 놀이 탁자', col=C.COL['kid'])] + [dict(u=.62 * math.cos(k * H), v=.62 * math.sin(k * H), w=.32, d=.32, h=.32, kind='chair', label='아이 의자', col='#E79C6B', seat=1, pull=.3) for k in range(4)]
    s.settle(o, 0, R=1.2, parts=p)
for x, y in ((4.8, 14.0), (5.4, 11.9), (6.2, 9.8), (7.2, 7.8), (8.5, 5.8), (10.0, 3.9), (11.8, 2.1)): add(L, 'sofa', '바깥벽 2인 소파', 1.5, .75, .75, x, y, H, 'seat', front=1.05, wall=True, R=0, seat=2, **w34)
for x, y in ((14.0, 1.3), (14.6, 1.9), (15.2, 2.4), (15.8, 2.9), (16.4, 3.5), (17.0, 4.0), (17.6, 4.5), (18.2, 5.0)): add(L, 'stroller', '유모차 칸', .75, 1.05, 1.0, x, y, 0, '#CFE3EA', front=.9, wall=True, R=-.8, **w34)
add(L, 'mat', '아기 블록 매트 2.4×2.0(신발 벗는 곳)', 2.4, 2.0, .05, 15.4, 8.8, -.9, '#BFD9C0', R=1.6, passable=True, **w34)
for x, y, a in ((13.2, 3.9, 2.4), (6.8, 12.8, H)):      # 낮은 탁자를 마주 보는 가족 소파
    o = s.mk(L, 'sofaset', '가족 소파 묶음', 1.8, 2.5, .75, x, y, a, 'seat', new=11); s.settle(o, .5, .5, R=2.2, must=False, parts=[dict(u=0, v=-.875, w=1.8, d=.75, h=.75, kind='sofa2', label='가족 3인 소파', col=C.COL['seat'], seat=3), dict(u=0, v=0, w=1.1, d=.5, h=.4, kind='ltable', label='낮은 탁자(모서리 둥글게)', col=C.COL['wood']), dict(u=0, v=.875, w=1.8, d=.75, h=.75, kind='sofa2', label='가족 3인 소파', col=C.COL['seat'], seat=3, ra=pi)])
add(L, 'locker', '짐 보관함 12칸(유모차 짐)', 1.8, .5, 1.8, 9.3, 23.9, 0, 'rack', front=.9, wall=True, R=0, **w34)
add(L, 'desk', '라운지 안내대(휠체어 낮은 칸 포함)', 1.6, .6, .95, 15.9, 10.6, -2.6, 'counter', front=1.0, R=1.2, **w34)
for x, y in ((14.0, 23.4), (4.7, 23.4), (14.0, 14.0)): add(L, 'plant', '화분', .44, .44, 1.2, x, y, 0, 'plant', R=.8, **w34)
# ===== 6. 수유실(안이 막힌 것 풀기) =====
R_ = '6F-36'
for lb, X, Z, w, d in (('수유칸 1(의자·커튼)', 292.43, 25.14, 1.48, 1.45), ('수유칸 2(의자·커튼)', 293.96, 25.14, 1.48, 1.45), ('넓은 수유칸(휠체어·쌍둥이)', 295.75, 24.97, 2.06, 1.82)):
    o = s.mk(R_, 'nurse', lb, w, d, 1.9, *G(X, Z), pi, '#EAD8CC', new=12, seat=1); s.settle(o, .9, R=.25)
s.put(s.mk(R_, 'screen', '가림벽(높이 2.1, 문이 열려도 안이 안 보임)', 2.72, .08, 2.1, 35.52, -4.62, 0, '#C9B496', new=12))
add(R_, 'sink', '손 씻는 대·정수기·젖병 데우개', 1.3, .5, .86, 36.63, -2.35, -H, 'white', front=.9, R=.3, new=12, claims=False)
for y in (-3.95, -5.0): add(R_, 'change', '기저귀 갈이대(안전띠)', 1.0, .7, .85, 31.98, y, H, 'white', front=.9, R=.3, new=12)
add(R_, 'bin', '기저귀 밀폐함', .35, .35, .8, 33.2, -3.45, 0, '#4F6A5A', wall=True, R=-1, new=12, front=.5)
s.put(s.mk(R_, 'turn', '휠체어 회전 Ø1.5(비움)', 1.5, 1.5, 0, 33.3, -5.0, 0, '#FFFFFF', mark=True, new=12))
s.put(s.mk(R_, 'sign', '비상 호출 + 사용 중 표시등', .3, .04, 1.2, 31.63, -5.75, H, '#D32F2F', wall=True, new=12))
# ===== 7. 가족 휴게실 2 =====
for i in ('F05', 'F13'): old('6F-37', i, R=.5, new=None)
for i in ('F04', 'F05', 'F10', 'F11', 'F06', 'F07', 'F12', 'F13'): old('6F-41', i, R=.5)
K = '6F-37'
for x, y, a in ((15.2, -1.5, 0), (17.0, -3.7, 0), (19.0, -5.4, 0), (21.3, -6.9, 0)): add(K, 'sofa', '바깥벽 2인 소파', 1.5, .75, .75, x, y, 0, 'seat', front=1.05, wall=True, R=0, seat=2, new=13)
for x, y in ((17.9, -.2), (22.0, -1.6)):
    o = s.mk(K, 'tab4', '4인 탁자', 1.7, 1.4, .74, x, y, 2.4823, 'wood', new=13); s.settle(o, 1.21, 1.21, R=2.2, parts=tab4(o))
add(K, 'sink', '정수기·물티슈·충전 선반', 1.2, .5, .9, 27.3, -5.0, -H, 'white', front=.8, wall=True, R=0, new=13)
add(K, 'recy', '분리수거함 + 기저귀 밀폐함', 1.2, .45, 1.0, 27.3, -6.8, -H, '#7E8B6A', front=.8, wall=True, R=0, new=13)
def more(K, n4, ns, a0):      # 남는 바닥에 4인 탁자·소파 묶음을 더(의자 뒤 1.2, 사이 1.0)
    x0, y0, x1, y1 = s.rooms[K].bounds
    for kind, n, w, d, ps, f in (('tab4', n4, 1.7, 1.4, None, 1.21), ('sofaset', ns, 1.8, 2.5, SS, .7), ('duo', 4, 2.2, .75, DU, .95)):
        k = 0
        for x in np.arange(x0 + 1, x1, .35):
            for y in np.arange(y0 + 1, y1, .35):
                for a in (a0, a0 + H):
                    if k >= n: break
                    o = s.mk(K, kind, '소파 묶음' if ps else '4인 탁자', w, d, .75, float(x), float(y), a, 'seat', new=13)
                    if s.ok(o, f, f) or any(s.issolid(b) and b['room'] == K and b['_g'].distance(C.P(o)) < (.6 if kind == 'duo' else .9) for b in s.objs): continue
                    s.put(o, .5 if ps else 1.21, .5 if ps else 1.21, ps or tab4(o)); k += 1
        print(K, kind, k)
DU = [dict(u=k * .725, v=0, w=.75, d=.75, h=.75, kind='sofa1', label='1인 소파', col=C.COL['seat'], seat=1) for k in (-1, 1)] + [dict(u=0, v=0, w=.6, d=.5, h=.4, kind='ltable', label='작은 탁자(모서리 둥글게)', col=C.COL['wood'])]
SS = [dict(u=0, v=-.875, w=1.8, d=.75, h=.75, kind='sofa2', label='가족 3인 소파', col=C.COL['seat'], seat=3), dict(u=0, v=0, w=1.1, d=.5, h=.4, kind='ltable', label='낮은 탁자(모서리 둥글게)', col=C.COL['wood']), dict(u=0, v=.875, w=1.8, d=.75, h=.75, kind='sofa2', label='가족 3인 소파', col=C.COL['seat'], seat=3, ra=pi)]
for x, y in ((19.3, 5.0), (20.0, 5.6), (24.9, 2.0)): add('6F-37', 'stroller', '유모차 칸', .75, 1.05, 1.0, x, y, 0, '#CFE3EA', front=.9, wall=True, R=0, new=13)
more('6F-37', 4, 3, .91)
K = '6F-41'
for x, y in ((33.2, -11.0), (35.3, -11.4), (37.4, -11.7)): add(K, 'sofa', '바깥벽 2인 소파', 1.5, .75, .75, x, y, pi, 'seat', front=1.05, wall=True, R=0, seat=2, new=13)
o = s.mk(K, 'tab4', '4인 탁자', 1.7, 1.4, .74, 34.0, -9.4, 0, 'wood', new=13); s.settle(o, 1.21, 1.21, R=2.2, parts=tab4(o))
o = s.mk(K, 'tab4', '4인 탁자', 1.7, 1.4, .74, 38.3, -5.2, pi, 'wood', new=13); s.settle(o, 1.21, 1.21, R=2.2, parts=tab4(o))
add(K, 'sink', '정수기·물티슈·충전 선반', 1.2, .5, .9, 37.2, -7.0, H, 'white', front=.8, wall=True, R=0, new=13)
add(K, 'recy', '분리수거함 + 기저귀 밀폐함', 1.2, .45, 1.0, 44.0, -4.0, -H, '#7E8B6A', front=.8, wall=True, R=0, new=13)
for x, y in ((37.4, -2.2), (44.2, -9.0), (44.3, -8.2)): add('6F-41', 'stroller', '유모차 칸', .75, 1.05, 1.0, x, y, 0, '#CFE3EA', front=.9, wall=True, R=0, new=13, must=False)
more('6F-41', 3, 2, 0)
n_ = 0
for x, y in ((33.0, -8.6), (39.6, -11.7), (43.4, -10.6), (40.0, -2.0), (43.2, -2.0)):
    n_ += bool(add('6F-41', 'sofa', '창가 1인 소파', .8, .75, .75, x, y, 0, 'seat', front=1.0, wall=True, R=0, seat=1, new=13, must=False))
print('41 소파', n_)
# ===== 8. 공통 칸 · 복도 벤치 =====
s.restrooms_staff('6F-21', '6F-16'); s.commons(childF=True)
s.around('중정 보는 긴 의자')
# ===== 9. 소방 =====
for r in ('6F-34', '6F-10', '6F-27'):
    p = s.rooms[r].representative_point(); s.firebox(p.x, p.y, 'ABC', R=9, room=r)
s.firenet(); s.fire_heads(); s.signs()
# ===== 쓰임 글 =====
name = {o['id']: o['name'] for o in s.A['retail20']}
U = {'6F-01': ('말랑 플레이랩', '키즈 체험 — 만들기·놀이 진열, 계산대, 유모차 칸, 낮은 손 씻는 곳'), '6F-02': ('플레이랩 창고', '매장 창고'), '6F-03': ('깡총발 + 뉴발란스키즈', '아동 신발·옷 — 신발 신어 보는 벤치 2, 피팅룸 3(휠체어 1)'), '6F-04': ('신발 창고', '매장 창고'),
     '6F-06': ('몽글자두', '아동복 — 피팅룸 1'), '6F-09': ('Puffin & Pip', '아동복 — 피팅룸 1'), '6F-10': ('직원 뒷방(동)', '직원 EV E3 타는 곳 + 아동복 5 재고 잠금 랙 + 검수대'), '6F-16': ('직원 짧은 휴게', '직원 짧은 휴게 — 6인 탁자·소파·정수기'), '6F-18': ('뭉게토이 + 레고', '완구 큰 매장 — 놀이 탁자, 계산대 3, 유모차 칸, 부품 모으는 대'),
     '6F-19': ('완구 창고', '매장 창고'), '6F-21': ('직원 짧은 휴게', '직원 짧은 휴게 — 6인 탁자·소파·정수기'), '6F-27': ('직원 뒷방(서)', '직원 EV W3 타는 곳 + 아동복 1 재고 잠금 랙 + 검수대'), '6F-29': ('도토리옷장', '아동복 — 피팅룸 1'), '6F-32': ('솜비숲', '아동복 — 피팅룸 1'), '6F-34': ('다온뜰 패밀리 라운지', '가족 쉼 — 탁자·독서 매트·놀이 탁자·소파·유모차·짐 보관'),
     '6F-36': ('수유실', '수유칸 3·기저귀 갈이대 2·손 씻는 대'), '6F-37': ('가족 휴게실(서쪽 칸)', '가족 휴게 — 탁자·소파·그림책'), '6F-39': ('가족 휴게 창고', '위생용품·행사 물품 창고'), '6F-40': ('플레이랩 창고 2', '매장 창고'), '6F-41': ('가족 휴게실', '가족 휴게 — 탁자·소파·유모차'), '6F-81': ('솜비숲 창고', '매장 창고'), '6F-83': ('몽글자두 창고', '매장 창고'), '복도': ('손님 길', '손님 복도 — 중정 쪽 유리, 벤치')}
s.use.update(U); C.coreuse(s, {})
CH = [((19.3, 18), '중정을 따라 휘는 긴 의자·화분·쓰레기통'), ((11, 71.6), '화장실 표지 방마다 하나'), ((6.4, 70.6), '직원 휴게: 4인 탁자로 줄여 의자 뒤 0.9 m'), ((68.0, 14.6), '신발 거울을 벤치 앞 1 m에 마주 보게, 신발 매장 벽 진열 4 → 16(지금 게임 8)'), ((70.4, 43.6), '피팅룸 앞 1.25 m·옆 0.2 m, 보호자 벤치 4매장'), ((13.0, 35.2), '계산대 9곳 뒤 직원 자리 0.9 m'), ((57.0, 4.9), '진열대마다 다른 상품(종류표)'), ((44.9, 66.6), '완구 매장: 보호자 벤치 2, 손 소독 대, 도난 방지 기둥'), ((12.4, 61.6), '잠금 랙을 직원 EV에서 1.5 m 넘게 띄움'), ((9.6, 13.7), '라운지: 책장을 0.6 m로 낮춰 아이가 보이게, 소파 묶음·블록 매트·유모차 8'), ((34.0, -4.2), '수유실: 문이 열려도 안 보이게 가림벽'), ((20.8, -4.3), '가족 휴게실 2곳: 탁자·소파 더함'), ((71, 24), '톱니처럼 어긋난 벽을 곧게(가장 큰 곳 0.07 m)'), ((75.0, 25.2), '소화전을 문에서 0.8 m, 경보기를 문틀에서 0.45 m'), ((17, 49.6), '매단 안내판 화살표 바로잡고 라운지·수유실 더함, 라운지 간판')]
D = s.save(OUT + '6F_v2_안.json', 둘레=s.ringlen, 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=name)
print(len(s.objs), D['자리'], sum(D['자리'].values()), D['휠체어'], {t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC', 'K')}); print('\n'.join(s.log))
mv = [(o['room'], o['id'], o['label'], o['moved']) for o in s.objs if o.get('moved', 0) > .2]; print(len(mv), mv[:60])

C.tables(D, OUT, '6F', {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']})
