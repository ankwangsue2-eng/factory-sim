# 지하 1층 v2.1 검사. python3 B1_v2.1_검사.py — 결과 B1_v2.1_검사결과.json
import os, sys, copy
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../1F/도면')
from 아래층_공통_검사 import *
L = json.load(open(REPO + 'lab/gpt/a26/B1/r1910/layout.json')); EXPECT = collections = None
import collections
def fixn(i, k): return sum(f[0] == i and f[1] == k for f in L['fixtures'])
CFG = dict(천장=3.6, 등=.36, 앞길=1.05, 섬길=1.0, 고를것방=[], 점유=dict(stall=15, shop=15), 빈원=6.5, 더=['마켓통로', '계산대17', '팝업16', '사람모형', '게임방그대로', '구획셔터', '배수', '음식물자리', '주방길', '마당길', '위층코어', '고를것켬', '팝업줄', '계산대줄', '보행로', '승하차'], 막힘=[], 보임=30,
           화장실={'남자 화장실(A)': (3, 3, 2), '여자 화장실(A)': (6, 0, 2), '남자 화장실(B)': (3, 3, 2), '여자 화장실(B)': (6, 0, 2), '직원 화장실(여)': (19, 0, 3), '직원 화장실(남)': (6, 4, 3), '직원 화장실(여, 서)': (2, 0, None), '직원 화장실(남, 서)': (2, 1, None)}, 가족화장실=['장애인·가족 화장실(서)', '장애인·가족 화장실(동)'], 여자방=['여자 화장실(A)', '여자 화장실(B)'], 틈=.3, 틈아래=.085, 상품종류=('wallc', 'isle', 'low', 'fridge', 'island', 'case', 'demo'))
def main(src='B1_v2.1_안.json', out='B1_v2.1_검사결과.json'):
    D = json.load(open(HERE + src)); O = D['objs']; RM = {**D['칸'], **D['코어']}
    CFG['고를것방'] = [n for n, r in RM.items() if r['kind'] in ('staff', 'store', 'dock', 'fnb', 'park', 'ring', 'kitchen') or n.startswith('직원 화장실')]; CFG['창고따로'] = {n: 1 for n, r in RM.items() if r['kind'] in ('shop', 'stall', 'market')}
    CFG['화장실'] = {n: tuple(v if v is not None else sum(o.get('basins', 0) for o in O if o['room'] == n) for v in w) for n, w in CFG['화장실'].items()}; CFG['표지방'] = [n for n, r in RM.items() if r['kind'] in ('wc', 'wcf')]
    s = Check(D, CFG); s.run(); bad = s.bad; B = s.B
    # 마켓 진열 사이 길 1.80 · 계산대 17 · 손님 길
    mk = next(n for n in s.RM if n.startswith('푸른장')); isl = [i for i in s.BY[mk] if O[i]['kind'] == 'isle']; g = 9
    for i in isl:
        q = quad(O[i], 2.4)
        for j in isl:
            if j != i and B[j].intersection(q).area > .3: g = min(g, B[i].distance(B[j]))
    s.V['마켓 진열 사이 길(m)'] = round(g, 3)
    if g < 1.79: bad('마켓통로', round(g, 2))
    cs = sorted([i for i in s.BY[mk] if O[i].get('lane')], key=lambda i: O[i]['box'][0]); w = []
    if len(cs) != 17: bad('계산대17', len(cs))
    for a, b in zip(cs, cs[1:]):
        ch = [B[j] for j in s.BY[mk] if O[j]['kind'] == 'chair' and O[a]['box'][2] - .1 < O[j]['box'][0] < O[b]['box'][0]]; w.append(O[b]['box'][0] - max([O[a]['box'][2]] + [c.bounds[2] for c in ch]))
    s.V['계산대 손님 길 가장 좁은(m)'] = round(min(w), 2)
    if min(w) < .93: bad('계산대17', f'손님 길 {min(w):.2f}')
    for i in isl:
        if O[i]['box'][1] < 0: bad('마켓통로', s.nm(O[i]))
    if len([i for i in isl]) != sum(f[1] in ('produce', 'chest', 'gondola') for f in L['fixtures']): bad('마켓통로', '섬 개수 다름')
    td = [B[i] for i in s.BY[mk] if O[i]['kind'] == 'demo']; c = min(td[0].distance(B[i]) for i in isl if abs(B[i].centroid.y - td[0].centroid.y) < 1.5 or True); s.V['시식대 옆 길(m)'] = round(c, 2)
    if c < 1.5: bad('마켓통로', f'시식대 {c:.2f}')
    # 팝업 16
    pf = [i for i, o in enumerate(O) if '팝업 앞 판매대' in o['label']]; pb = [i for i, o in enumerate(O) if '팝업 조리대' in o['label']]
    if len(pf) != 16 or len(pb) != 16: bad('팝업16', (len(pf), len(pb)))
    for i in pf:
        q = quad(O[i], 1.3)
        for j in s.near(q):
            if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersection(q).area > .02: bad('팝업16', f'{s.nm(O[i])} 앞 ← {s.nm(O[j])}')
    if any(k in o['label'] for o in O for k in ('손님(', '앉은 손님', '걷는 손님', '줄 선 손님')) or any(o['kind'] in ('person', 'walker', 'staff') for o in O): bad('사람모형', '남음')
    s.V['뺀 사람 모형'] = sum(f[1] in ('person', 'walker', 'staff') for f in L['fixtures'])
    ids = {r['zone'] for r in D['칸'].values()} | {r['id'] for r in D['코어'].values()}
    for i, r in L['rooms'].items():
        if i in ('C',): continue
        if i not in ids: bad('게임방그대로', i); continue
        if i in ('R', 'EC', 'B1-36'): continue
        g0 = unary_union([Polygon([(x - 260, 18 - z) for x, z in q]).buffer(0) for p in r['p'] for q in p[:1]]); g1 = unary_union([pg(q['poly']) for q in RM.values() if q.get('zone') == i or q.get('id') == i])
        if g0.symmetric_difference(g1).area > .3: bad('방넓이', f'{i} {g0.symmetric_difference(g1).area:.2f}')
    # 방화구획: 셔터·방화 벽·방화문이 서쪽 계단벽(10.5)부터 동쪽(69.5)까지 2D로 이어지는지(틈 2 cm 아래)
    F_ = [LineString(q['line']).buffer(.02) for q in D['소방']['셔터'] if q.get('구획') or 30 < Polygon(q['line']).centroid.y < 40]
    F_ += [seg(w_).buffer(max(w_.get('t', .14) / 2, .02)) for w_ in s.W if w_['kind'] == 'wall' and '방화' in w_.get('label', '')] + [seg(w_).buffer(.06) for w_ in s.W if w_['kind'] == 'door' and w_['typ'] in ('wicket', 'fire') and 33 < w_['y'] < 35]
    big_ = max(getattr(unary_union(F_), 'geoms', [unary_union(F_)]), key=lambda g: g.bounds[2] - g.bounds[0]).bounds; s.V['방화구획이 이어진 곳(x)'] = [round(big_[0], 2), round(big_[2], 2)]
    if big_[0] > 10.6 or big_[2] < 69.4: bad('구획셔터', f'끊김 {big_[0]:.2f}~{big_[2]:.2f}')
    # 팝업 앞 줄 16, 계산대 줄 = 손님 길과 일직선, 넓은 계산대 2
    qs = [B[i] for i, o in enumerate(O) if o['kind'] == 'queue' and '팝업' in o['label']]
    for i in pf:
        if sum(b.intersection(quad(O[i], 1.)).area > .8 for b in qs) != 1: bad('팝업줄', s.nm(O[i]))
    wide = 0
    for k_, i in enumerate(cs):
        o = O[i]; q = next((p for p in O if p['kind'] == 'queue' and p['label'].startswith(f"계산대 {o['lane']} ")), None)
        ch = [O[j]['box'][2] for j in s.BY[mk] if O[j]['kind'] == 'chair' and O[j]['box'][2] < o['box'][0]]; left = max(ch or [20.1]) if k_ else 20.1; free = o['box'][0] - left; wide += free >= 1.1
        if q is None or q['box'][2] > o['box'][0] or q['box'][0] < left - .02: bad('계산대줄', f"{o['lane']} 줄 {q and q['box'][:1]} 길 {left:.2f}~{o['box'][0]:.2f}")
    s.V['손님 길 1.1 m 넘는 계산대'] = wide
    if wide < 2: bad('계산대줄', '넓은 계산대 2 안 됨')
    for k_, n_ in (('walk', 1), ('xwalk', 6), ('arrow', 6), ('ramp', 1)):
        if sum(o['kind'] == k_ for o in O) < n_: bad('보행로', k_)
    ac = [(o, b) for o, b in zip(O, B) if o['kind'] == 'acc']
    if len(ac) != 3: bad('승하차', len(ac))
    for o, b in ac:
        for i in s.near(b):
            if solid(O[i]) and B[i].intersection(b).area > .01: bad('승하차', s.nm(O[i]))
    for n, r in D['칸'].items():
        if (r['kind'] in ('stall', 'kitchen', 'fnb') or r['zone'] in ('B1-07', 'B1-09')) and not any(o['kind'] == 'drain' and o['room'] == n for o in O): bad('배수', n)
    if sum(bool(o.get('food')) for o in O) < 4: bad('음식물자리', '4개 안 됨')
    # 주방 가운데 길 1.2 (마주 보는 기계 사이)
    kw = {}
    for n, r in D['칸'].items():
        if r['kind'] not in ('stall', 'kitchen') and '직원식당' not in n: continue
        e = [i for i in s.BY[n] if O[i]['kind'] == 'equip']; m = 9
        for i in e:
            q = quad(O[i], 3.)
            for j in e:
                if j != i and np.dot(O[i]['fv'], O[j]['fv']) < -.9 and B[j].intersection(q).area > .05: m = min(m, B[i].distance(B[j]))
        kw[n] = round(m, 2)
        if m < 1.2: bad('주방길', f'{n} {m:.2f}')
    s.V['주방 가운데 길(m)'] = kw
    # 마당: 큰 길 1.2, 의자 등 사이
    ch = [i for i, o in enumerate(O) if o['kind'] == 'chair' and '마당' in o['room']]; m = 9
    for i in ch:
        for j in s.near(quad(O[i], 1.5, -1)):
            if j != i and O[j]['kind'] == 'chair' and np.dot(O[i]['fv'], O[j]['fv']) < -.9 and B[j].intersection(quad(O[i], 1.5, -1)).area > .02: m = min(m, B[i].distance(B[j]))
    s.V['마당 의자 등 사이(m)'] = round(m, 2)
    if m < .7: bad('마당길', round(m, 2))
    A1 = json.load(open(HERE + '../../1F/도면/1F_지금.json'))['shafts']['shafts']; me = {r['id']: pg(r['poly']) for r in D['코어'].values()}; dif = []      # 1층 승강로와 맞는지(게임 lift18과 비교)
    for q in A1:
        b = q['bay']; g1 = box(b[0] - 260, 18 - b[3], b[2] - 260, 18 - b[1]); best = min((r.symmetric_difference(g1).area for k, r in me.items()), default=9)
        t = max((r.intersection(g1).area / g1.area for k, r in me.items() if s.K.get(next(n for n, x in D['코어'].items() if x['id'] == k)) == 'ev'), default=0)
        if t < .97: dif.append([q['id'], f'겹침 {t:.0%}'])
    s.V['1층과 자리가 다른 승강로(게임 자료 어긋남 — 부장 확인)'] = dif
    s.V['고를 것에 걸린 방 — 끔'] = s.pend; op = D['옵션']['직원 통로 ↔ 계단 바로 가는 문']; D2 = copy.deepcopy(D); D2['walls'] += op['doors']; s.V['고를 것 2'] = opt(D, D2, op, CFG['고를것방'])
    V = s.V; st = D['자리']; wk = sum(o.get('seat', 0) for o in O if o.get('직원석') or o.get('staffonly')); V['자리'] = dict(손님=sum(st.values()) - wk, 직원=wk); V['소방 개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {k: len(D['소방'][k]) for k in ('셔터', 'S', 'D', '비상조명', '시각경보기')}; q = V['고를 것 2']
    t = Check(D2, CFG)      # 고를 것 2를 켰을 때 문 앞·문짝이 부딪히는지
    for d in op['doors']:
        for v in (dn(d), -dn(d)):
            z = dfront(d, v, 1.1).buffer(-.02)
            for i in t.near(z):
                if solid(O[i]) and t.B[i].intersection(z).area > 4e-3: bad('고를것켬', f"{d['label'][:24]} ← {t.nm(O[i])}")
        for i in t.near(seg(d), .7):
            if O[i]['kind'] in ('fire', 'ext', 'guide', 'sign', 'exitsign') and B[i].distance(seg(d)) < .6: bad('고를것켬', f"{d['label'][:24]} ↔ {t.nm(O[i])} {B[i].distance(seg(d)):.2f}")
        for e in t.DO:
            if e is not d and seg(e).distance(seg(d)) < .8 and abs(dn(e) @ dn(d)) > .9: bad('고를것켬', f"{d['label'][:24]} ↔ {e['label'][:16]} {seg(e).distance(seg(d)):.2f}")
    if q['최대'][1][0] > q['최대'][0][0]: bad('고를것켬', q['최대'])
    s.line = f"앉는 자리 손님 {V['자리']['손님']} · 직원 {V['자리']['직원']}  |  손님 구역: 계단까지 가장 먼 곳 {V['가까운 나가는 곳까지 걸어서 가장 먼(m)']} m, 그 계단이 막히면 {V['둘째 나가는 곳까지(m)']} m  |  직원 구역 {q['최대'][0][0]} m → 고를 것 2  |  소화기까지 {V['소화기까지 걸어서 가장 먼(m)']} m  |  검사 {len(s.ISS)}가지, 문제 {sum(len(v) for v in s.ISS.values())}건"
    report(s, HERE + out, '지하 1층 v2.1 검사')
def opt(D, D2, op, rooms):
    r = {}; nolock = ('직원 탈의실(여)', '직원 탈의실(남)')
    for k, d in (('끔', D), ('켬', D2)):
        t = Check(d, CFG); b = t.PL.bounds; G = Grid((b[0], b[1] - 2, b[2], b[3])); f = free_of(d, G, [b for o, b in zip(t.O, t.B) if solid(o) and not o.get('wall')]); W = Walk(G, f, .35); EX = dict(d['나가는곳'])
        if k == '켬':
            for a, p in op['나가는곳'].items(): EX[a] = EX.get(a, []) + p
        # 다른 방 사람이 탈의실을 지나가지 않게: 탈의실 문을 닫고 잰 값(탈의실 안 사람은 열고 잼)
        f2 = f.copy()
        for q in t.DO:
            if q['frm'] in nolock and '직원 복도(동)' in (q['frm'], q['to']): G.paint(f2, seg(q).buffer(.2, cap_style=2), False)
        W2 = Walk(G, f2, .35); E, E2 = [np.sort(np.stack([w.dist(p) for p in EX.values()]), 0) for w in (W, W2)]; v = {}
        for n in rooms:
            m = G.mask(t.ALL[n].buffer(-.05)); X, w = (E, W) if n in nolock else (E2, W2); m &= w.ok; h = lambda A: round(float(A[m][np.isfinite(A[m])].max()), 1) if np.isfinite(A[m]).any() else 999; v[n] = [h(X[0]), h(X[1])]
        r[k] = v
    mx = [[max(v[i] for v in r[k].values()) for i in (0, 1)] for k in ('끔', '켬')]; r['최대'] = mx; r['50 m 넘는 방'] = [{n: v[0] for n, v in r[k].items() if v[0] > 50} for k in ('끔', '켬')]
    r['가'] = f"가장 먼 직원 자리 → 계단 부속실 {mx[0][0]} m, 50 m 넘는 방 {len(r['50 m 넘는 방'][0])}곳"; r['나'] = f"가장 먼 직원 자리 → 계단 부속실 {mx[1][0]} m, 50 m 넘는 방 {len(r['50 m 넘는 방'][1])}곳"; return r
if __name__ == '__main__': main(*sys.argv[1:])
