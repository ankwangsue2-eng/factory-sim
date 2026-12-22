# 5층(남성·골프·스포츠·아웃도어)·4층(캐주얼·영패션·데님·란제리) v2 정식 도면(도안팀 v1 검토 5F-D1~D7·4F-D1~D7 고침) — 두 층 한 벌. 부르는 곳: 5F_v2_안.py · 4F_v2_안.py → make('5F') / make('4F')
# 바탕 a26 floor-NNF.json(읽기만). 방·큰 벽·매장 이름·유리 그대로, 가구·피팅·창고·소방·화장실·EV 홀만 고침. 사람 0명
import sys, os, math, importlib.util
import json
import numpy as np
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def load(n):
    sp = importlib.util.spec_from_file_location('m54' + str(abs(hash(n))), HERE + f'5F4F_v2_공통_{n}.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = load('부품'); GD = load('상품'); pi = math.pi; H = pi / 2; G = lambda X, Z: (X - 260, 18 - Z)
KIND = {'계산대': ('counter', 'counter'), '셀프계산대': ('self', 'counter'), '수선대': ('work2', 'wood'), '탈의실': ('fit', 'cloth'), '휠체어탈의실': ('fit', 'cloth'), '벽행거': ('shelf', 'cloth'), '벽행거(패딩)': ('shelf', 'cloth'), '벽선반': ('shelf', 'wood'), '벽선반(가방)': ('shelf', 'wood'), '신발벽': ('shelf', 'shoe'), '벽곤도라': ('shelf', 'toy'), '벽타공판': ('shelf', 'toy'),
        '평대': ('isle', 'wood'), '평대(소품)': ('isle', 'wood'), '이단평대': ('isle', 'wood'), '이단평대(소품)': ('isle', 'wood'), '일자행거': ('isle', 'cloth'), '사방행거': ('isle', 'cloth'), '유니폼새김대': ('isle', 'counter'), '꾸미기대': ('isle', 'counter'), '마네킹받침': ('stage', '#E8DDD0'), '모형받침': ('stage', '#E8DDD0'),
        '도난방지기둥': ('gate', 'dark'), '신는의자': ('sofa', 'bench'), '앉는자리': ('sofa', 'bench'), '화분': ('plant', 'plant'), '창고칸': ('rack', 'rack')}
NN = ('02', '04', '07', '10', '19', '30', '33', '35', '38', '39')
CH_ = {'5F': [((72.6, 6.5), '신발 매장 4곳: 신발벽·신어 보는 의자·낮은 거울·발 재는 기계를 한 묶음으로(의자에서 거울까지 1.4 m, 5곳)'), ((8.2, 18.6), 'FAIRLOFT 골프 시타 칸: 막 뒤 빈틈을 속까지 채움, 뒤는 강화 유리 2.2 + 그물, 천장 3.3 m 트임, 물 뿌리개는 묻힌 형 + 보호 철망'), ((14.6, 22.6), '계산대 13대 모두 단단한 벽을 등지게(유리 등지기 0), 줄은 계산대 정면에 나란히'), ((60.2, 5.8), '피팅룸: 앞 유리에 붙어 있던 2칸을 안쪽으로, 가림판, 피팅룸마다 3 m 안에 전신 거울'), ((12.6, 61.2), 'GREENHALO 재고를 서쪽 직원 뒷방 잠금 랙으로(아디다스 매장을 안 지나감)'), ((40.0, 73.0), '빈 동그라미를 섬 진열로 채움, 사이 길 1.2 m'), ((10.6, 41.8), '바깥벽 안쪽 마감선(0.25 m) 안에 걸리던 가구를 모두 안으로'), ((14.9, 63.6), '카드 문 여는 쪽을 정하고 문짝 옆 0.3 m, 직원 승강기 앞 1.5 m 비움'), ((21.0, 25.0), '중정 유리를 따라 둥글게 이어지는 긴 의자·화분·쓰레기통'), ((14.9, 71), '여자 화장실에도 낮은 어린이 세면대, 화장실 표지 방마다 하나'), ((17, 49.6), '천장 안내판 화살표를 걸린 자리에서 본 방향으로 고침'), ((70.6, 4.2), '소화기·소화전 옆 0.5 m, 경보기는 문에서 0.4 m')],
       '4F': [((71.2, 9.2), 'MOLLÉA 가림벽 양 끝을 꺾어(ㄷ자) 남쪽 계산대·매장에서도 피팅룸이 안 보이게'), ((64.4, 6.6), '계산대가 모두 단단한 벽을 등지게(유리 등지기 0), 줄은 계산대 정면에 나란히'), ((8.0, 22.0), '유니클로·무신사 셀프계산대: 두 대를 나란히 모으고 벽을 등지게, 줄 하나를 같이, 포장대'), ((31.0, 67.6), '피팅룸: 앞 유리에 붙어 있던 칸을 안쪽으로, 가림판, 피팅룸마다 3 m 안에 전신 거울'), ((58.2, -1.2), '올리브영 구역 이름을 "뷰티·생활"로 바로잡음'), ((40.0, 73.0), '빈 동그라미를 섬 진열로 채움, 사이 길 1.2 m'), ((10.6, 41.8), '바깥벽 안쪽 마감선(0.25 m) 안에 걸리던 가구를 모두 안으로'), ((14.9, 63.6), '카드 문 여는 쪽을 정하고 문짝 옆 0.3 m, 직원 승강기 앞 1.5 m 비움'), ((21.0, 25.0), '중정 유리를 따라 둥글게 이어지는 긴 의자·화분·쓰레기통'), ((29.6, -9.6), '계단 뒤 막힌 7.8㎡ = 속 찬 콘크리트(RIPPLO 두 칸은 지금 그대로)'), ((17, 49.6), '천장 안내판 화살표를 걸린 자리에서 본 방향으로 고침'), ((70.6, 4.2), '소화기·소화전 옆 0.5 m, 경보기는 문에서 0.4 m')]}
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
    FIX = {('5F', '02', 'F05'): (65.55, .15, -.74), ('5F', '02', 'F06'): (64.65, .97, -.74), ('07', 'F06'): (70.95, 40.94, 0), ('10', 'F06'): (71.2, 58.9, 0),  ('39', 'F06'): (*G(287.02, 25.87), -H), ('39', 'F07'): (*G(287.02, 24.53), -H)}
    for q in sorted(s.now, key=lambda q: '휠' not in q['kind']):
        if '탈의실' not in q['kind']: continue
        n = q['shop'][3:]; wh = '휠' in q['kind']; at = FIX.get((n, q['id'])) or FIX.get((F, n, q['id'])); done.add((q['shop'], q['id']))
        o = raw(q, new=1 if at or wh else None); o['label'] = '휠체어 피팅룸(커튼 문 1.0, 접이 의자·손잡이·거울·호출 단추)' if wh else '피팅룸(커튼, 안쪽 거울)'
        if at: o['x'], o['y'], o['a'] = at
        if wh:
            o['w'], o['d'] = 1.7, 1.9; r = s.wall(o, front=1.5, R=4, step=.05, solidwall=True, accept=lambda o: s.gl.distance(C.P(o)) >= .6, must=False) if s.gl.distance(C.P(o)) < .8 else s.settle(o, 1.5, R=1.0)
            if r: s.put(s.mk(o['room'], 'turn', '휠체어 피팅 앞 회전 Ø1.5(비움)', 1.5, 1.5, 0, *C.loc(o, 0, o['d'] / 2 + .77), 0, '#FFFFFF', mark=True, new=1)); s.claims.append((C.rect(*C.loc(o, 0, o['d'] / 2 + .77), 0, 1.5, 1.5), o['gid']))
        elif not ((at or s.gl.distance(C.P(o)) >= .52) and s.settle(o, 1.2, R=.35, must=False)): s.wall(o, front=1.2, R=4.5, step=.05, solidwall=True, accept=lambda o: s.gl.distance(C.P(o)) >= .52)
    # ===== 4. 도난 방지 기둥: 문 양쪽 1.05(사이 1.98) =====
    for sh in SH:
        d = next(d for d in s.doors if d['own'] == sh and d['typ'] == 'open'); n = -math.sin(d['a']), math.cos(d['a']); c = C.rt(d['a']); g = s.rooms[sh]
        if not g.contains(Point(d['x'] + n[0] * .3, d['y'] + n[1] * .3)): n = -n[0], -n[1]
        for j, k in enumerate((-1, 1)): th = sh[3:] == '10'; s.settle(s.mk(sh, 'gate', '도난 방지 기둥' + ('(문설주에 붙인 얇은 것)' if th else ''), .12, .05 if th else .35, 1.5, d['x'] + c[0] * k * 1.05 + n[0] * (.085 if th else .3), d['y'] + c[1] * k * 1.05 + n[1] * (.085 if th else .3), math.atan2(n[0], -n[1]), 'dark', new=4), R=.25, keep=False)
    for q in s.now:
        if q['kind'] == '도난방지기둥': done.add((q['shop'], q['id']))
    # ===== 2. 큰 자리: 골프 시타 / 란제리 가림벽 =====
    if N5:
        r, x, y = R_('35'), 7.50, 21.62; W, Dp = 4.5, 5.5; g0 = 'golf'; X0, X1, Y0, Y1 = x - Dp / 2, x + Dp / 2, y - W / 2, y + W / 2
        def gp(kind, lab, x0, y0, x1, y1, h, col, a=0, **kw): s.put(s.mk(r, kind, lab, *((x1 - x0, y1 - y0) if a in (0, pi) else (y1 - y0, x1 - x0)), h, (x0 + x1) / 2, (y0 + y1) / 2, a, col, gid=g0, unit='golf', new=2, **kw))
        gp('golf', '골프 시타 칸 4.5×5.5(치는 쪽 = 서쪽 막)', X0, Y0, X1, Y1, 0, '#CFE3C8', mark=True, scene=True)
        gp('net', '공 받는 막(천장까지, 뒤에 충격 받는 천)', X0, Y0, X0 + .12, Y1, 3.3, '#EFEFEA', H); gp('net', '옆 보호 그물(천장까지)', X0 + .12, Y0, X1, Y0 + .06, 3.3, '#5F7A5A'); gp('net', '옆 보호 그물(천장까지)', X0 + .12, Y1 - .06, X1, Y1, 3.3, '#5F7A5A')
        gp('net', '뒤 막음(강화 유리 2.2 + 위 그물 3.3까지)', X1 - .06, Y0 + 1.16, X1, Y1 - .06, 3.3, '#5F7A5A', H); gp('rope', '들어가는 유리 쪽문 1.1(높이 2.2, 위 그물, 한 사람만)', X1 - .06, Y0 + .06, X1, Y0 + 1.16, 2.2, '#C9A227', H, mark=True)
        tx = X0 + 3.15; gp('tee', '치는 매트 1.5×1.5', tx - .75, y - .75, tx + .75, y + .75, .03, '#6E9A62', mark=True, tee=[round(tx, 3), y])
        s.claims.append((box(X0 + .13, Y0 + .07, X1 - .07, Y1 - .07), g0)); s.claims.append((C.rect(X1 + .6, y, 0, 1.2, W), g0))      # 뒤에서 기다리는 1.2
        fill = s.usable(r).intersection(box(3, Y0, X0 - .005, Y1 + .1)); fill = C.big(fill)      # 막 뒤 남는 자리 = 속 찬 흡음 벽(빈칸 0)
        fo = s.mk(r, 'fill', '막 뒤 흡음 채움(속 찬 벽, 빈칸 없음)', round(fill.bounds[2] - fill.bounds[0], 2), W, 3.2, fill.centroid.x, fill.centroid.y, 0, '#DCD9D0', new=2, gid=g0, id=''); fo['_g'] = fill; s.objs.append(fo)
        add('35', 'win', '쇼윈도 낮은 단(높이 0.4, 모형 2)', 1.5, .6, .4, 13.7, 23.6, 0, '#E8DDD0', front=1.0, R=.5, wall=True, new=6)
        for k in range(4): add('35', 'shelf', '골프공·장갑 낮은 선반(시타 그물 등지고, 높이 1.3)', 1.2, .45, 1.3, X0 + .95 + 1.21 * k, Y0 - .24, 0, 'wood', front=1.0, R=.1, new=2, backed='net')
        for i in ('W01', 'W02', 'W03', 'W04', 'W05', 'W06'): done.add((r, i))
    else:
        # 가림벽 자리는 문·앞 유리·계산대에서 커튼 앞자리까지 안 보이게 수로 찾음(남 8.4 ~ 북 18.5, 남쪽 끝 1.5·북쪽 끝 0.5를 피팅룸 쪽으로 꺾음)
        an = 1.30; ya, yb = 8.4, 18.5; q_ = lambda y: (70.43 + (y - 13.26) / math.tan(an), y); pa, pb = q_(ya), q_(yb); P4 = s.mk(R_('04'), 'part', f'피팅 가림벽(불투명, 높이 2.1)', math.dist(pa, pb), .08, 2.1, (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, an, '#B98F8C', new=2)
        for o in (P4, *(s.mk(R_('04'), 'part', '피팅 가림벽 꺾인 끝(높이 2.1)', l, .08, 2.1, p[0] + math.sin(an) * (l / 2 + .045), p[1] - math.cos(an) * (l / 2 + .045), an + H, '#B98F8C', new=2) for p, l in ((pa, 1.5), (pb, .5)))):
            e = s.ok(o, claims=False)
            if e: s.log.append(f'가림벽 {o["label"]} {e}')
            s.put(o)
    s.firenet(only='소화전', hyd=23.6)
    # ===== 3. 신발 자리 한 묶음(신발벽 앞 1.0에 의자, 의자 정면 1.4에 낮은 거울, 옆에 발 재는 기계) =====
    def combo(n, w, d, x, y, front, R, accept=None, kind='shelf', solid=True, st=.06):      # 여러 가구 한 벌의 자리(네모)를 벽에 붙여 찾고, 네모만 돌려줌
        o = s.mk(R_(n), kind, '한 벌 자리', w, d, 2.0, x, y, 0, 'wood'); m0 = len(s.objs), len(s.claims)
        if not s.wall(o, front=front, R=R, solidwall=solid, must=False, step=st, accept=accept): return None
        del s.objs[m0[0]:], s.claims[m0[1]:]; g = f'c{len(s.claims)}'; s.claims.append((C.P(o), g))
        if front: s.claims.append((s.strip(o, front), g))
        o['cg'] = g; return o
    def kid(o, kind, lab, u, v, w, d, h, col, da=0, **kw):
        x, y = C.loc(o, u, v - o['d'] / 2 + d / 2 if da == 0 else v - o['d'] / 2); k = s.mk(o['room'], kind, lab, w, d, h, x, y, o['a'] + da, col, **kw); s.put(k); return k
    def shoe(n, x, y, R=14, R2=None):
        for w1 in (1.2, .9):
            for seat, bw in ((3, 1.8), (2, 1.4)):
                W = max(w1 * 2 + .6, bw + .75); o = combo(n, W, 2.0, x, y, .9, R)
                if o:
                    for sg in (-1, 1): kid(o, 'shelf', '신발벽', sg * (w1 / 2 + .27), 0, w1, .5, 2.1, 'shoe', new=5, unit='shoezone')
                    kid(o, 'mirror', '낮은 신발 거울(벽, 기울임)', 0, 0, .45, .1, .6, '#CFE0E8', new=5, wallfix=1, unit='shoezone')
                    kid(o, 'sofa', f'신발 신어 보는 의자 {bw}', 0, 1.75, bw, .5, .45, 'bench', da=pi, new=5, seat=seat, unit='shoezone'); kid(o, 'foot', '발 재는 기계', bw / 2 + .37, 1.775, .56, .45, .5, 'steel', da=pi, new=5, unit='shoezone'); return o
        s.log.append(f'신발 자리 못 놓음 {n}')
    if N5:
        for n, x, y in (('02', 58.5, -6.5), ('04', 71.5, 5.0), ('04', 74.5, 21.0), ('10', 71.5, 53), ('38', 33, -6)): shoe(n, x, y)
        for i in ('F56', 'F57'): done.add((R_('04'), i))
        done.add((R_('02'), 'F31'))
    # ===== 3-2. 계산대 한 벌: 벽 → 뒤 수납 0.3 → 직원 0.86 → 계산대 → 줄(정면, 나란히) =====
    CNT = {('5F', '35', 'F05'): (5.2, 16.5), ('4F', '04', 'F06'): (63.6, 5.6)}
    def qr(o): return C.rect(*C.loc(o, 0, o['d'] / 2 + .6), o['a'], 1.8, .9)
    def qclaim(Q): s.claims.append((s.clip(Q['_g'].buffer(.85), Q['room']), Q['gid']))
    far = lambda n, gap=1.5: (lambda o: all(f['_g'].distance(qr(o)) >= .85 for f in s.objs if f['room'] == R_(n) and s.issolid(f) and f['kind'] not in ('ext', 'fire')) and all(s.strip(o, 1.05).distance(f['_g']) >= gap for f in s.objs if f['room'] == R_(n) and (f['kind'] == 'fit' or f['kind'] == 'net')) and all(o['_g'].distance(C.P(o)) > .5 for o in ()))
    SELF = {('4F', '35'): ('F05', 'F06', 9.0, 22.5), ('4F', '19'): ('F06', 'F07', 49.5, 74.0)}
    for q in sorted(s.now, key=lambda q: (q['kind'] != '계산대', q['shop'])):
        k = KIND.get(q['kind'], ('',))[0]; n = q['shop'][3:]
        if q['shop'] not in SH or k not in ('counter', 'self', 'work2'): continue
        if k == 'work2': old(n, q['id'], R=1.0, front=1.2); continue
        done.add((q['shop'], q['id']))
        if k == 'self':
            i1, i2, x, y = SELF[F, n]
            if q['id'] != i1: continue
            o = None
            for sp, fr in ((.7, 1.9), (.55, 1.85), (.5, 1.3)):
                W = 2 * q['w'] + sp + 1.05; o = combo(n, W, q['d'] + .02, x, y, fr, 16, far(n))
                if o: break
            if not o: s.log.append('셀프 못 놓음 ' + n); continue
            for j, i in enumerate((i1, i2)): kid(o, 'self', '셀프계산대', -W / 2 + q['w'] / 2 + j * (q['w'] + sp), 0, q['w'], q['d'], q['h'], 'counter', new=3, id=i, shop=q['shop'], src=q['src'], both=None)
            kid(o, 'pack', '바구니 놓는 곳·포장대', W / 2 - .45, 0, .9, q['d'], .9, 'wood', new=3)
            u = -W / 2 + q['w'] + sp / 2; Q = kid(o, 'queue', '계산 줄 1.8×0.9(3명, 두 대가 같이 씀)', u, q['d'] + .15, 1.8, .9, 0, '#CFE8FF', mark=True, new=3); Q['of'] = 'self'; qclaim(Q); continue
        x, y = CNT.get((F, n, q['id'])) or (q['x'] - 1.2 * C.fr(q['a'])[0], q['y'] - 1.2 * C.fr(q['a'])[1]); o = None; w = q['w']
        for W, fr, gap in ((w + .66, 1.9, 1.5), (w + .66, 1.6, 1.5), (w + .1, 1.9, 1.5), (w + .66, 1.25, 1.5), (w + .02, 1.25, 1.5), (w + .02, 1.25, 1.0)):
            o = combo(n, W, .3 + .86 + q['d'], x, y, fr, 14 if fr > 1.3 else 25, far(n, gap))
            if o: break
        if not o: s.log.append(f"계산대 못 놓음 {q['shop']} {q['id']}"); continue
        c = kid(o, 'counter', '계산대', 0, 1.16, w, q['d'], q['h'], 'counter', new=3, id=q['id'], shop=q['shop'], src=q['src'], both=1); c['wd'] = [round(W, 2), fr]
        for j in (-1, 1):
            kid(o, 'shelf', '계산대 뒤 직원 수납(포장재·예비 재고)', j * w / 4, 0, w / 2 - .01, .3, 2.0, '#D9D2C4', staff=1, new=3)
            u, v = j * (w / 2 - .03), .3 + .43 - o['d'] / 2; s.put(s.mk(o['room'], 'swing', '직원용 낮은 문(높이 1.0, 안쪽으로 열림)', .8, .05, 1.0, *C.loc(o, u, v), o['a'] + H, '#A98467', mark=True, new=3))
        Q = kid(o, 'queue', '계산 줄 1.8×0.9(3명)', 0, 1.16 + q['d'] + .15, 1.8, .9, 0, '#CFE8FF', mark=True, new=3); Q['of'] = q['id']; qclaim(Q)
    # ===== 5. 상담대·써 보는 대·거울 =====
    if N5: add('02', 'work2', '러닝 상담대 1.4(화면·발 재는 기계)', 1.4, .7, 1.0, 54.3, -3.85, 0, 'counter', front=1.1, R=2.0, new=5)
    else: add('02', 'work2', '화장품 써 보는 대 1.4(탁상 거울 2·손 닦는 티슈)', 1.4, .65, .9, *G(318.21, 20.35), pi, 'counter', front=1.1, R=2.5, new=5)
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
        if not fs or (F, n) == ('4F', '04'): continue
        for it in range(4):
            ob = [o for o in s.objs if o['room'] == r and s.issolid(o)]; n0_, m0_, vis = C.peek(s, r, ob, fs, True); v0 = n0_ / m0_
            if v0 <= .27: break
            best = (v0 - .02, None)
            for f in fs:
                for v in (1.26, 1.4, 1.6):
                    for u in np.arange(-1.8, 1.81, .3):
                        for w in (2.0, 1.6, 1.2):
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
    # ===== 6. 매장 소화기(벽 진열보다 먼저 자리 잡음) =====
    for n, pts in {'02': [(56.2, 1)], '04': [(72.4, 23.8), (70.5, 5.0)], '07': [(75.8, 41.4)], '10': [(71.9, 52)], '19': [(29.4, 71), (50.6, 71)], '30': [(8.1, 52.8)], '33': [(4.1, 41.8)], '35': [(5.5, 17.0), (13.4, .4)], '38': [(34.9, -2.5)], '39': [(24.5, -2.8)]}.items():
        for x, y in pts: s.firebox(x, y, 'ABC', R=5, room=R_(n))
    # ===== 7. 벽 진열 = a26 그대로, 벽에 붙이고 꺾이는 곳 0.3 =====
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
    # 뺀 벽 진열 자리는 짧은 것(1.2·0.9·0.6)으로 다시 채움 — 유리 쪽은 안 채움
    WL = lambda sh: max([(sum(q['w'] for q in s.now if q['shop'] == sh and q['kind'] == k), k) for k in {q['kind'] for q in s.now if q['shop'] == sh and KIND[q['kind']][0] == 'shelf'}])[1]
    if not N5:      # 가림벽 앞면(매장 쪽) = 낮은 잠옷 선반
        for k in range(-3, 4):
            u, v = k * 1.25, (.08 + .35) / 2 + .012; best = None
            for sg in (1, -1):
                o = dict(P4, a=P4['a'] + (pi if sg < 0 else 0)); x, y = C.loc(o, u, v)
                if x < C.loc(o, u, 0)[0]: best = (x, y, o['a'])
            o = s.mk(R_('04'), 'shelf', '가림벽 앞 잠옷 선반', 1.2, .35, 2.0, *best, 'cloth', new=2, backed='part'); e = s.ok(o, 1.0)
            if not e: s.put(o, 1.0)
            else: s.log.append(f'가림벽 선반 {k} {e}')
    for sh in SH: k = WL(sh); C.fillwall(s, sh, k, KIND[k][1], d=.5 if '행거' in k or k == '신발벽' else .45, new=6)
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
        C.fillshop(s, R_(n), IT.get(n, [('이단 평대', 1.2, .9, 1.0), ('소품 낮은 섬', .9, .6, 1.0), ('소품 받침', .6, .6, 1.0)]) + [('소품 받침', .6, .6, 1.0)], .27); C.growisle(s, R_(n), .245, angs=(None, .48, H) if n == '02' else (None, H));
        C.fillholes(s, R_(n), IT.get(n, [('이단 평대', 1.2, .9, 1.0)])[0][0])
        C.fillwin(s, R_(n), .245)
    # ===== 11. 창고·뒷방 =====
    L = lambda n: NAME[R_(n)]
    s.settle(s.mk(R_('42'), 'rack', f"{L('02')} 재고 선반(안쪽 막다른 곳)", 1.8, .6, 2.2, 48.83, -9.55, H, 'rack', new=8), .75, R=.4, step=.02) or s.settle(s.mk(R_('42'), 'rack', f"{L('02')} 재고 선반(안쪽 막다른 곳)", 1.5, .6, 2.2, 48.83, -9.55, H, 'rack', new=8), .75, R=.5, step=.02); add('42', 'rack', f"{L('02')} 재고 선반(작은 것)", .9, .4, 2.2, 50.4, -10.3, pi, 'rack', front=.75, wall=True, R=0, new=8, must=False); done.add((R_('BK'), 'B16'))
    for n, i, sh in (('03', 'B01', '02'), ('05', 'B02', '04'), ('36', 'B09', '35'), ('36', 'B10', '35'), ('41', 'B14', '38'), ('41', 'B11', '38' if N5 else '39'), ('41', 'B12', '38'), ('41', 'B15', '38')):
        q = N[(R_('BK'), i)]; o = raw(q, None, label=f'{L(sh)} 재고 선반')
        if n == '36' and add(n, 'rack', f'{L(sh)} 재고 선반', 1.2, .45, 2.2, q['x'], q['y'], 0, 'rack', front=.75, wall=True, R=0, new=8, must=False): continue
        if not s.settle(o, .75, R=.6, must=False): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, q['x'], q['y'], 0, 'rack', front=.75, wall=True, R=0, new=8)
    for n, sh, x, y in (('20', '19', 35.92, 77.9), ('37', '38', 36.32, -11.7)): add(n, 'rack', f'{L(sh)} 재고 선반', 1.8, .4, 2.2, x, y, 0, 'rack', front=.8, wall=True, R=0, new=8)
    for n, sh, x, y in (('03', '02', 61.3, -4.7), ('05', '04', 74.6, 16.3)): add(n, 'rack', f'{L(sh)} 재고 선반(작은 것)', .9, .4, 2.2, x, y, 0, 'rack', front=.75, wall=True, R=0, new=8, must=False)
    for m in (0, 1):
        f = lambda x: 80 - x if m else x; r = '11' if m else '28'; own = '10' if m else '30'; st = '83' if m else '81'; so = '07' if m else '33'
        for i in range(5): add(r, 'rack', f"{L(own if m or not N5 or i < 3 else '39')} 재고(잠금 철망 칸)", .9, .5, 2.2, f(9.56 + .9 * i), 59.92, pi, 'rack', front=.8, R=.3, new=8)
        s.put(s.mk(R_(r), 'mesh', '잠금 철망 미닫이(랙 5칸 앞, 가게마다 자물쇠 따로)', 4.5, .05, 2.2, f(11.36), 60.21, 0, 'dark', mark=True, new=8))
        add(r, 'rack', '백화점 공용 비품 랙', 1.8, .5, 2.2, f(8.05), 62.29, 0, 'rack', front=.8, R=.5)
        add(r, 'work', '검수·포장 작업대', 1.2, .6, .9, f(13.75), 62.23, 0, 'wood', front=.8, R=.4, new=8); add(r, 'recy', '분리수거 통 2칸', .9, .45, .75, f(9.75), 62.3, 0, '#7E8B6A', front=.7, R=.6)
        for i in range(2): add(st, 'rack', f'{L(so)} 재고 랙', .9, .5, 2.2, f(4.4), 60.6 + .9 * i, -H if m else H, 'rack', front=.8, R=.5, new=8)
    s.restrooms_staff(R_('22'), R_('17')); s.commons(childF=True)
    s.around('중정 보는 긴 의자')
    # ===== 12. 소방 =====
    for r in ('28', '11', '41'): p = s.rooms[R_(r)].representative_point(); s.firebox(p.x, p.y, 'ABC', R=9, room=R_(r))
    for x in (11.1, 68.9): s.firebox(x, 45.6, 'ABC', R=1.6, room='복도')
    s.firenet(); s.signs(); s.fire_heads()
    if N5:
        B_ = next(o for o in s.objs if o['kind'] == 'golf')['_g'].buffer(.3)
        for k in ('S', 'D'):
            for q in getattr(s, k):
                if q['room'] == R_('35') and B_.contains(Point(q['p'])): q['보호'] = '천장 속에 묻힌 형 + 보호 철망(높이 3.3 위)' if k == 'S' else '보호 철망'
    for d in s.doors:
        if d['typ'] == 'card': d['leaf'] = d.get('leaf', 1)
    # ===== 쓰임 글 =====
    T5 = {'02': '운동화·운동복 — 신어 보는 의자, 러닝 상담대, 피팅룸 2', '04': '등산·패딩·신발 — 신어 보는 의자 2, 피팅룸 3 + 휠체어 1', '07': '아웃도어 — 피팅룸 1', '10': '운동화·운동복 — 신어 보는 의자, 피팅룸 1', '19': '남성 편집숍 — 계산대 3, 피팅룸 3 + 휠체어 1', '30': '남성 정장 — 피팅룸 1', '33': '남성 캐주얼 — 피팅룸 1', '35': '골프 — 시타 칸 1, 계산대 2, 피팅룸 3 + 휠체어 1', '38': '운동화·운동복 — 신어 보는 의자, 유니폼 새김대, 피팅룸 2', '39': '골프 옷·용품(시타 없음) — 피팅룸 2'}
    T4 = {'02': '화장품·생활용품(피팅룸 없음) — 써 보는 대', '04': '란제리·잠옷 — 피팅룸 3 + 휠체어 1, 앞에 가림벽', '07': '캐주얼 — 피팅룸 1', '10': '캐주얼 — 피팅룸 1', '19': '영패션 편집숍 — 계산대 1 + 셀프 2, 피팅룸 4 + 휠체어 1', '30': '데님 — 수선대, 피팅룸 2', '33': '데님 — 피팅룸 1', '35': '영패션 — 계산대 1 + 셀프 2, 꾸미기대, 피팅룸 3 + 휠체어 1', '38': '영패션 — 피팅룸 2', '39': '영패션(서쪽 칸, 같은 이름 한 매장) — 피팅룸 2'}
    for n in NN: s.use[R_(n)] = (NAME[R_(n)], (T5 if N5 else T4)[n])
    for n, w in (('03', '02'), ('05', '04'), ('20', '19'), ('36', '35'), ('37', '38'), ('41', '38'), ('42', '02'), ('81', '33'), ('83', '07')): s.use[R_(n)] = (L(w) + ' 창고', '매장 창고 — 재고 선반')
    s.use[R_('28')] = ('직원 뒷방(서)', f"직원 EV W3 타는 곳 + {L('30')} 재고 잠금 랙 + 검수대"); s.use[R_('11')] = ('직원 뒷방(동)', f"직원 EV E3 타는 곳 + {L('10')} 재고 잠금 랙 + 검수대")
    if N5: s.use[R_('28')] = ('직원 뒷방(서)', f"직원 EV W3 타는 곳 + {L('30')} 잠금 랙 3 + {L('39')} 잠금 랙 2(다른 매장을 안 거치고 손님 길로 바로 감) + 검수대")
    for n in ('17', '22'): s.use[R_(n)] = ('직원 짧은 휴게', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기')
    if not N5: s.zn[R_('02')] = '뷰티·생활'
    s.use['복도'] = ('손님 길', '손님 복도 — 중정 쪽 유리(a26 그대로), 벤치'); C.coreuse(s, {'S': '', 'SE': ''} if N5 else {})
    CH = CH_[F]
    cnt = {R_(n): dict(a26=sum(q['shop'] == R_(n) and q['kind'] != '도난방지기둥' for q in s.now), v2=sum(o['room'] == R_(n) and o['kind'] in ('shelf', 'isle', 'stage', 'fit', 'counter', 'self', 'work2', 'sofa', 'plant', 'foot', 'mirror') for o in s.objs)) for n in NN}
    GD.apply(s.objs, F)
    D = s.save(OUT + f'{F}_v2_안.json', 바뀐곳=[dict(n=i + 1, pos=p, t=t) for i, (p, t) in enumerate(CH)], 매장이름=NAME, 집기수=cnt, 뺀것=[l for l in s.log if '뺌' in l], 둘레=s.ringlen, 예외=[dict(무엇='북쪽 길 기둥 2개 옆 폭 1.97 m', 까닭='구조 기둥이라 못 옮김. 기둥 앞뒤로 의자·화분·진열을 안 놓음', 자리=[[31.9, 64.3], [49.9, 64.3]])], 천장높이=(dict(시타칸=3.3, 매장=3.2) if N5 else dict(매장=3.2)), 제목=f"{F[0]}층 v2 — {'남성·골프·스포츠·아웃도어' if N5 else '캐주얼·영패션·데님·란제리'}")
    C.tables(D, OUT, F, {q['id']: ' '.join(str(c) for c in q['style'][:2]) for q in s.A['retail20']}); GD.write(D, OUT, F)
    print(F, len(s.objs), '집기', cnt, {k: round(100 * C.cov(s, R_(k))) for k in NN}, {t: sum(o.get('tag') == t for o in s.objs) for t in ('소화전', 'ABC')}); print('\n'.join(s.log)); return s, D
