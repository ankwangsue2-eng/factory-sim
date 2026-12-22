# 1층·지하 1층 검사 — 안.json을 좌표로 다시 잼(안.py 말은 믿지 않음). 9층 58가지에서 이 층에 해당하는 것을 모두 옮기고 이 층만의 것을 더함
from 아래층_공통_틀 import *
from 아래층_공통_틀 import axis, ahead
KEYS = '겹침 방밖 판밖 천장 벽붙임 유리앞높은진열 문앞 문짝 비움 진열앞 섬사이 모서리 계산대 걷는길 피난50 둘째출구50 소화기거리 소화기앞 소화전거리 유리에붙인설비 스프링클러 감지기 유도등 직원EV 코어맞음 화장실 의자 의자뒤 벤치무릎 창고 간판 매장이름 점유 빈바닥 미닫이포켓 셔터줄 셔터옆문 비상조명 시각경보기 경보기자리 매단안내판 안내판화살표 EV홀앉은뒤 앉는자리 죽은틈 문끝랙 용도글자 재질표 재질표코어 방넓이 방겹침 사람 8방향50 몸끼임 줄자리 문맞닿음 바깥벽마감선 벽어긋남 화장실표지 어린이세면대 비움끼리 수유실 상담의자뒤 둥근의자 상품 상품맞음 마네킹한벌 경보기가림 소화기옆거리'.split()
WALLK = ('wallc', 'wallcase', 'stock', 'rack', 'recy', 'bench3', 'sofa', 'sofa2', 'fridge', 'gond', 'locker'); SHOPK = ('lux', 'cos', 'pop', 'shop', 'market', 'stall')
BADFIG = ('구두 주걱', '반지갑', '여권', '보온', '마스크')
def fit(o):      # 진열대 이름만 보고 놓일 수 있는 갈래를 따로 정함(상품.py와 별개로 씀)
    l, k, r = o['label'], o['kind'], o['room']
    for a, b in (('바깥 쇼윈도', '쇼윈도'), ('마네킹 받침', '마네킹'), ('가죽 소품', '소품'), ('가방 진열', '가방'), ('과일·채소', '채소'), ('낮은 냉장 섬', '냉장섬'), ('식료품 진열대', '식료품'), ('오픈 냉장', '냉장벽'), ('유리문 냉동', '냉동다단'), ('계산대 앞', '계산대앞'), ('시식대', '시식'), ('와인', '와인'), ('정온 와인', '와인'), ('김치·젓갈', '김치'), ('장·발효', '냉장'), ('장독', '장독섬'), ('차·꿀 시음', '시음'), ('차·꿀·홍삼', '벽'), ('선물 세트 섬', '섬'), ('얼음', '얼음'), ('활어', '수조'), ('반찬', '반찬'), ('벽 빵', '빵'), ('빵 ', '빵'), ('과자', '과자'), ('선물 상자', '선물'), ('젤라토', '젤라토'), ('팝업 앞', '팝업')):
        if l.startswith(a): return (b,)
    if l.startswith('케이크'): return ('케이크', '타르트')
    if r.startswith(('VALDREN', 'ORLAVIN')): return ('가방',) if l.startswith('벽') else ('소품',)
    return ('진열',) if k in ('wallc', 'flat', 'island') else None
class Check:
    def __init__(s, D, cfg):
        s.D, s.c = D, cfg; s.O = D['objs']; s.B = [Polygon(o['poly']).buffer(0) for o in s.O]; s.W = D['walls']; s.DO = [w for w in s.W if w['kind'] == 'door']; s.RM = {n: pg(r['poly']) for n, r in D['칸'].items()}; s.CO = {n: pg(r['poly']) for n, r in D['코어'].items()}; s.ALL = {**s.RM, **s.CO}; s.K = {n: r['kind'] for n, r in {**D['칸'], **D['코어']}.items()}; s.ISS = {k: [] for k in KEYS + cfg.get('더', [])}; s.V = {}; s.PL = unary_union([pg(p) for p in D['판']])
        s.BY = {}
        for i, o in enumerate(s.O): s.BY.setdefault(o['room'], []).append(i)
        s.SW = [w for w in s.W if w['kind'] in SOLIDW]; s.shops = [n for n in s.RM if s.K[n] in SHOPK]
    def bad(s, k, t): s.ISS[k].append(t)
    def nm(s, o): return f"{o['room'].split('(')[0]}/{o['label'][:20]}{[round(v, 1) for v in o['box'][:2]]}"
    def near(s, g, d=0):      # 상자로 빨리 거르기
        x0, y0, x1, y1 = g.bounds; return [i for i, o in enumerate(s.O) if o['box'][0] <= x1 + d and o['box'][2] >= x0 - d and o['box'][1] <= y1 + d and o['box'][3] >= y0 - d]
    def run(s):
        O, B, bad, nm, K, ALL = s.O, s.B, s.bad, s.nm, s.K, s.ALL; free_kind = ('exitsign', 'guide', 'hang', 'shopsign')
        solidwall = unary_union([seg(w).buffer(w.get('t', .14) / 2 + .01) for w in s.SW]); glass = unary_union([seg(w).buffer(.03) for w in s.W if w['kind'] in ('glass_shop', 'rail')] or [Point(-999, 0)]); back = unary_union([seg(w).buffer(w.get('t', .14) / 2) for w in s.W if w['kind'] != 'door'] + [b.buffer(0) for o, b in zip(O, B) if o['kind'] == 'part']); s.lines = [(w, seg(w)) for w in s.W if w['kind'] != 'door']
        for i, o in enumerate(O):
            b = B[i]
            if solid(o):
                for j in s.near(b):
                    if j <= i or not solid(O[j]) or bool(o.get('on')) != bool(O[j].get('on')): continue
                    a = b.intersection(B[j]).area
                    if a > 2e-3: bad('겹침', f'{nm(o)} × {nm(O[j])} {a:.2f}')
            if o['kind'] not in free_kind and o['kind'] != 'drum' and o['room'] in ALL and b.difference(ALL[o['room']].buffer(.13 if o.get('wall') else .02)).area > 4e-3: bad('방밖', f"{nm(o)} {b.difference(ALL[o['room']]).area:.2f}")
            if o['room'] not in ALL: bad('방밖', nm(o) + ' 방 없음')
            if o['kind'] not in free_kind + ('drum',) and b.difference(s.PL.buffer(.02)).area > 2e-3: bad('판밖', nm(o))
            if solid(o) and not o.get('wall') and b.intersection(solidwall).area > 6e-3 and o['kind'] not in ('drum', 'stage', 'stall', 'sink', 'screen', 'seatc') and '설비 벽' not in o['label'] and '받침' not in o['label']: bad('겹침', f"{nm(o)} × 벽 {b.intersection(solidwall).area:.3f}")
            if solid(o) and o['h'] > s.c['천장'] - .05 and o['kind'] != 'stage': bad('천장', nm(o))
            if solid(o) and o['kind'] in WALLK and not o.get('free'):
                p = max(Point(q).distance(back) for q in o['poly'][:2])
                if p > s.c.get('등', .22): bad('벽붙임', f'{nm(o)} 등 {p:.2f}')
            if o.get('wall') and o['kind'] in ('fire', 'ext'):
                if b.distance(solidwall) > .06: bad('유리에붙인설비', nm(o) + ' 단단한 벽 아님')
                if b.distance(glass) < .1: bad('유리에붙인설비', nm(o))
            if solid(o) and o['h'] > 1.6 and not o.get('wall') and b.distance(glass) < .25 and o['kind'] in WALLK and quad(o, .3, -1).intersection(glass.buffer(.02)).area > .02: bad('유리앞높은진열', nm(o))
        # 문
        nf = 0
        for d in s.DO:
            n = dn(d); l = seg(d)
            for v in (n, -n):
                m = Point(d['x'] + v[0] * .45, d['y'] + v[1] * .45); r = next((a for a, g in ALL.items() if g.contains(m)), None)
                if r is None or K[r] in ('ev', 'shaft', 'solid') or K[r] == 'stall' and d['typ'] == 'open': continue
                dep = 1.4 if d['typ'] == 'ev' else .7 if d['typ'] == 'shaft' else 1.5 if d['typ'] in ('open', 'auto', 'out') and d['w'] > 1.2 else 1.2 if d['typ'] in ('auto', 'open') else .9; q = dfront(d, v, dep).buffer(-.01); nf += 1
                if d['typ'] == 'open' and d['w'] >= 3.7:      # 넓게 트인 앞: 막힌 길이가 절반 넘으면 문제
                    u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); t = [LineString([(0, 0), (1, 0)]).buffer(0)]; seg_ = []
                    for i in s.near(q):
                        x = B[i].intersection(q)
                        if solid(O[i]) and not O[i].get('wall') and x.area > 4e-3: c_ = [float(np.dot(u, p)) for y in (x.geoms if hasattr(x, 'geoms') else [x]) if y.geom_type == 'Polygon' for p in y.exterior.coords]; seg_.append(LineString([(min(c_), 0), (max(c_), 0)]))
                    bl = unary_union(seg_).length if seg_ else 0
                    if bl > d['w'] * .5: bad('문앞', f"{d['label'][:22]}({d['x']:.1f},{d['y']:.1f}) 막힌 길이 {bl:.1f}")
                    continue
                for i in s.near(q):
                    if solid(O[i]) and not O[i].get('wall') and not O[i].get('문앞됨') and O[i]['kind'] != 'drum' and B[i].intersection(q).area > 4e-3 and not (O[i]['kind'] in ('ext', 'fire')): bad('문앞', f"{d['label'][:22]}({d['x']:.1f},{d['y']:.1f}) ← {nm(O[i])}")
            if d.get('sv'):
                q = leaf(d).buffer(-.02)
                for i in s.near(q):
                    if solid(O[i]) and O[i]['kind'] != 'drum' and B[i].intersection(q).area > 2e-3: bad('문짝', f"{d['label'][:20]} ← {nm(O[i])}")
                for e in s.DO:
                    if e is not d and e.get('sv') and abs(e['x'] - d['x']) + abs(e['y'] - d['y']) < 5 and leaf(e).intersection(q).area > 2e-3: bad('문짝', f"{d['label'][:16]} ↔ {e['label'][:16]}")
                for w, g in s.lines:
                    if g.intersection(q.buffer(-.06)).length > .05: bad('문짝', f"{d['label'][:22]}({d['x']:.1f},{d['y']:.1f}) ← 벽")
                if d['typ'] in ('card', 'fire'):
                    q = dfront(d, d['sv'], (d['w'] / 2 if d['double'] else d['w']) + .4).buffer(-.02)
                    for i in s.near(q):
                        if O[i]['kind'] in ('rack', 'stock', 'locker') and B[i].intersection(q).area > 2e-3: bad('문끝랙', f"{d['label'][:18]} ← {nm(O[i])}")
            if d['typ'] == 'auto':
                need = d['w'] / 2 / (2 if d.get('겹문') else 1) if d['w'] > 1.2 else d['w']; k = 2 if d['w'] > 1.2 else 1; pk = d.get('pocket') or []; good = 0
                for q in pk:
                    q = LineString(q); ok = q.length >= need - .001 and all(q.distance(seg(e)) > .005 or abs(dn(d) @ (np.array(seg(e).coords[0]) - np.array(seg(d).coords[0]))) > .08 for e in s.DO if e is not d and e['typ'] != 'open') and q.difference(unary_union([g for w, g in s.lines]).buffer(.16)).length < .06
                    if not ok: bad('미닫이포켓', f"{d['label'][:22]}({d['x']:.1f},{d['y']:.1f}) 문짝 자리 {q.length:.2f}/{need:.2f}")
                    good += ok
                    for i in s.near(q, .12):
                        if solid(O[i]) and not O[i].get('wall') and B[i].distance(q) < .08: bad('미닫이포켓', f"{d['label'][:18]} ← {nm(O[i])}")
                if len(pk) < k: bad('미닫이포켓', f"{d['label'][:22]}({d['x']:.1f},{d['y']:.1f}) 문짝 자리 없음")
            for e in s.DO:
                if e is not d and id(e) > id(d) and seg(e).distance(l) < .05 and abs(dn(e) @ dn(d)) > .95: bad('문맞닿음', f"{d['label'][:18]} ↔ {e['label'][:18]}({d['x']:.1f},{d['y']:.1f})")
        s.V['잰 문 앞 면'] = nf
        for k in s.D['비움']:
            q = box(*k['box']); w = min(k['box'][2] - k['box'][0], k['box'][3] - k['box'][1])
            if w < k['minw'] - .03: bad('비움', f"{k['name']} 폭 {w:.2f} < {k['minw']}")
            for i in s.near(q):
                if solid(O[i]) and not O[i].get('wall') and B[i].intersection(q).area > 4e-3: bad('비움', f"{k['name']} ← {nm(O[i])}")
            for g, w in ((g, w) for w, g in s.lines):
                if g.intersection(q.buffer(-.12)).length > .05: bad('비움', f"{k['name']} ← 벽 {w.get('label', '')}")
        # 진열 앞·계산대·섬
        nq = 0; mn = 9; IS = ('island', 'flat', 'figure', 'isle', 'podium'); rule = s.c.get('섬길', 1.2)
        for i, o in enumerate(O):
            if not solid(o) or o.get('on'): continue
            k = o['kind']; so = o.get('staffonly')
            if k in ('wallc', 'wallcase', 'gond', 'fridge', 'stock', 'rack', 'recy', 'count', 'work', 'kiosk', 'isle', 'locker', 'shelfs'):
                dep = .75 if so or k in ('stock', 'rack', 'work', 'locker') else s.c.get('앞길', 1.2)
                if k == 'kiosk': dep = 1.4
                if o.get('lane'): dep = .9
                for sd in ((1, -1) if o.get('both') else (1,)):
                    q = quad(o, dep - .02, sd); nq += 1; u = np.array(o['poly'][1]) - np.array(o['poly'][0]); L = np.linalg.norm(u); u = u / L; t = []
                    for j in s.near(q):
                        if j == i or not solid(O[j]) or O[j].get('wall') or O[j]['kind'] == 'chair' and B[j].distance(B[i]) < .15 or O[j]['kind'] == 'stool': continue
                        x = B[j].intersection(q)
                        if x.area > 3e-3: t += [(float(np.dot(u, p)), nm(O[j])) for g in (x.geoms if hasattr(x, 'geoms') else [x]) if g.geom_type == 'Polygon' for p in g.exterior.coords]
                    for w, g in s.lines:
                        x = g.intersection(q.buffer(-.1))
                        if x.length > .05: t += [(float(np.dot(u, p)), '벽') for y in (x.geoms if hasattr(x, 'geoms') else [x]) for p in y.coords]
                    if t and o.get('그대로'): V_ = s.V.setdefault('게임 그대로 두어 남은 것', []); V_.append(f'{nm(o)} 앞 {dep} 안에 {max(t)[1]}'); continue
                    if t and max(t)[0] - min(t)[0] > (.06 if k == 'count' else L * .3): bad('진열앞', f'{nm(o)} 앞 {dep} 막힘 ← {max(t)[1]}')
            if k == 'count' and not o.get('노의자'):
                q = quad(o, (o.get('staff') or .9) - .04, -1)
                for j in s.near(q):
                    if j != i and solid(O[j]) and not O[j].get('wall') and O[j]['kind'] != 'chair' and B[j].intersection(q).area > max(4e-3, .3 * q.area if o['room'] in s.RM and K[o['room']] == 'stall' else 0): bad('계산대', f'{nm(o)} 직원 자리 ← {nm(O[j])}')
                if any(g.intersection(q.buffer(-.12)).length > .05 for w, g in s.lines): bad('계산대', nm(o) + ' 직원 자리 벽')
            if k in IS and o['room'] in s.shops + s.c.get('섬방', []):
                for j in s.BY[o['room']]:
                    if i == j or not solid(O[j]) or O[j]['kind'] in ('chair', 'stool', 'part', 'ext', 'fire', 'count') or O[j].get('staffonly') or O[j].get('wall') or O[j].get('on'): continue
                    a = B[i].distance(B[j]); p, r = o['box'], O[j]['box']
                    if a < .06 or not (min(p[2], r[2]) - max(p[0], r[0]) > .1 or min(p[3], r[3]) - max(p[1], r[1]) > .1): continue
                    ln = LineString([B[i].centroid, B[j].centroid])
                    if a < rule and any(q not in (i, j) and solid(O[q]) and O[q]['kind'] != 'chair' and B[q].intersection(ln).length > .3 for q in s.near(ln)): continue      # 사이에 다른 진열
                    mn = min(mn, a) if not (k == 'figure' == O[j]['kind']) else mn
                    if a < rule - .015 and (i < j or O[j]['kind'] not in IS) and not (k == 'figure' == O[j]['kind']): bad('섬사이', f'{nm(o)} ↔ {nm(O[j])} {a:.2f}')
        s.V['앞을 잰 진열·계산대'] = nq; s.V['섬 둘레 가장 좁은 길(m)'] = round(mn, 2)
        for n in s.shops:
            cs = [o for o in O if o['room'] == n and o['kind'] == 'count']; ds = [d for d in s.DO if d['typ'] == 'open' and n in (d['frm'], d['to'])]
            if not cs: bad('계산대', n + ' 없음'); continue
            ok = not ds; bigd = max([d['w'] for d in ds] or [0])      # 가장 큰 입구에서 보여야 함(마네킹은 1.75 m로 셈)
            for d in ds:
                if d['w'] < bigd - .01 and s.c.get('큰입구'): continue
                v = dn(d); v = -v if ALL[n].contains(Point(d['x'] + v[0] * .3, d['y'] + v[1] * .3)) else v
                for c in cs:
                    for tx, ty in c['poly'][2:4] + [list(np.mean(np.array(c['poly']), 0))]:
                        for off in (-.8, 0, .8):
                            u = dn(d)[::-1] * (1, -1); ln = LineString([(d['x'] + v[0] + u[0] * off, d['y'] + v[1] + u[1] * off), (tx, ty)]); ok |= not any(solid(O[i]) and (1.75 if O[i]['kind'] == 'figure' else O[i]['h']) > 1.35 and not O[i].get('wall') and O[i] is not c and B[i].intersects(ln) for i in s.near(ln)) and not any(w['kind'] in SOLIDW and g.crosses(ln) for w, g in s.lines)
            if not ok: bad('계산대', n + ' 입구에서 안 보임')
        for n, ids in s.BY.items():      # 직각으로 만나는 벽 진열 모서리
            wf = [i for i in ids if O[i]['kind'] in ('wallc', 'gond', 'fridge', 'wallcase')]
            for a in range(len(wf)):
                for b in wf[a + 1:]:
                    i = wf[a]
                    if abs(np.dot(O[i]['fv'], O[b]['fv'])) < .5:
                        x = quad(O[i], .4).intersection(B[b]).area / (.4 * math.dist(*O[i]['poly'][:2]))
                        if x > .45: bad('모서리', f'{nm(O[i])} ↔ {nm(O[b])}')
        s.walk(); s.fire(); s.seats(); s.wc(); s.rest(); s.more()
    def walk(s):
        D, O, B, K, ALL, bad, V = s.D, s.O, s.B, s.K, s.ALL, s.bad, s.V; b = s.PL.bounds; G = s.G = Grid((b[0], b[1] - 2, b[2], b[3])); s.sol = [x for o, x in zip(O, B) if solid(o) and not o.get('wall') and not (o['kind'] == 'chair' and o.get('staffonly'))]; s.free = free_of(D, G, s.sol + [Polygon(p) for p in s.c.get('막힘', [])]); s.WK = W = Walk(G, s.free, .35); W8 = Walk(G, s.free, .35, True)
        EX = D['나가는곳']; SF = D.get('안전한계단', {}); names = list(EX); E = np.stack([W.dist(EX[n]) for n in names]); order = np.argsort(E, 0); S = np.sort(E, 0); E2 = [W.dist(p) for p in SF.values()]; S = np.stack([S[0], np.sort(np.concatenate([E] + ([np.stack(E2)] if E2 else [])), 0)[1]]); E8 = np.sort(np.stack([W8.dist(p) for p in list(EX.values()) + list(SF.values())]), 0); W9 = Walk(G, s.free, .45); d9 = W9.dist([p for n in names for p in EX[n]]); far, far2, far8, pend = {}, {}, {}, {}; skip = s.c.get('안걷는', ())
        for n, g in ALL.items():
            if K[n] in ('esc', 'ev', 'shaft', 'solid') or n in skip: continue
            m = G.mask(g.buffer(-.05)) & W.ok; v = S[0][m]
            if not m.any(): bad('걷는길', n + ' 걸을 바닥 없음'); continue
            if np.isinf(v).mean() > s.c.get('못감', {}).get(n, .03): bad('걷는길', f'{n} 못 가는 바닥 {np.isinf(v).mean():.0%}')
            f = lambda A: round(float(A[m][np.isfinite(A[m])].max()), 1) if np.isfinite(A[m]).any() else 999
            far[n], far2[n], far8[n] = f(S[0]), f(S[1]), f(E8[1]); h = n in s.c['고를것방']; tgt = pend.setdefault(n, []) if h else None
            for k, v_, lim in (('피난50', far[n], 50), ('둘째출구50', far2[n], s.c.get('둘째한도', 48)), ('8방향50', far8[n], s.c.get('둘째한도', 48) + 2)):
                if v_ > lim and not (K[n] in ('stair', 'vest') and k != '피난50'): tgt.append(f'{k} {v_}') if h else bad(k, f'{n} {v_}')
            if K[n] not in ('stair', 'store', 'staff', 'wc', 'kitchen', 'vest', 'stall', 'dock', 'park', 'ring', 'fnb'):
                a = W9.ok & G.mask(g.buffer(-.05))
                if a.any() and np.isinf(d9[a]).mean() > (.15 if K[n] == 'care' else .1): bad('걷는길', f'{n} 휠체어(폭 0.9) 못 가는 바닥 {np.isinf(d9[a]).mean():.0%}')
        s.pend = {n: v for n, v in pend.items() if v}; V['가까운 나가는 곳까지 걸어서 가장 먼(m)'] = max(v for n, v in far.items() if n not in s.pend); V['둘째 나가는 곳까지(m)'] = max(v for n, v in far2.items() if n not in s.pend and K[n] not in ('stair', 'vest')); V['둘째 나가는 곳까지(8방향 걸음으로만, m)'] = max(v for n, v in far8.items() if n not in s.pend and K[n] not in ('stair', 'vest')); V['방마다 가까운 곳'] = far; V['방마다 둘째 곳'] = far2; V['고를 것에 걸린 방'] = s.pend; V['나가는 곳 수'] = len(names); s.names = names
        for i, o in enumerate(O):
            if o['kind'] == 'turn' or o.get('wheel'):
                jj, ii = np.nonzero(np.isfinite(d9)); x, y = B[i].centroid.x, B[i].centroid.y; r = np.hypot(G.X0 + ii * .1 - x, G.Y0 + jj * .1 - y).min()
                if r > .5: bad('화장실', nm_(o) + f' 휠체어 길 {r:.2f} 앞에서 끊김')
        dt = nd.distance_transform_edt(s.free) * .1      # 폭 0.4~0.7 사이 끼는 길(서로 다른 큰 바닥을 잇는 유일한 길)
        a, na = nd.label(dt >= .2); 
        for n in s.RM:
            if K[n] in ('wc', 'wcf'): continue
            m = G.mask(s.RM[n].buffer(-.05)); lab = a[m & W.ok]; reach = np.isfinite(S[0]); cut = m & (dt >= .33) & ~reach & ~np.isin(a, []); L, c = nd.label(cut); big_ = [int((L == q).sum()) for q in range(1, c + 1)]
            if big_ and max(big_) * .01 > .6: bad('몸끼임', f'{n} 못 들어가는 빈 바닥 {max(big_) * .01:.1f} ㎡')
        s.far = far
    def fire(s):
        D, O, B, K, ALL, bad, V, G = s.D, s.O, s.B, s.K, s.ALL, s.bad, s.V, s.G; ex = [(o, b) for o, b in zip(O, B) if o['kind'] in ('ext', 'fire')]; pt = lambda o: (np.mean([p[0] for p in o['poly'][2:4]]) + o['fv'][0] * .45, np.mean([p[1] for p in o['poly'][2:4]]) + o['fv'][1] * .45); W4 = s.WK; de, dh = W4.dist([pt(o) for o, _ in ex]), W4.dist([pt(o) for o, _ in ex if o['kind'] == 'fire']); fe, fh = {}, {}
        for n, g in ALL.items():
            if K[n] in ('esc', 'ev', 'stair', 'shaft', 'solid') or n in s.c.get('안걷는', ()): continue
            m = G.mask(g.buffer(-.05))
            for dd, ff in ((de, fe), (dh, fh)): v = dd[m]; v = v[np.isfinite(v)]; ff[n] = round(float(v.max()), 1) if len(v) else 999
            if fe[n] > 20: bad('소화기거리', f'{n} {fe[n]}')
            if fh[n] > 25: bad('소화전거리', f'{n} {fh[n]}')
        V['소화기까지 걸어서 가장 먼(m)'] = max(fe.values()); V['소화전까지 걸어서 가장 먼(m)'] = max(fh.values()); V['소화기까지'] = fe
        glz = unary_union([seg(w) for w in s.W if w['kind'] == 'glass_shop'] or [Point(-999, 0)]); V['좁아서 옆 0.31로 둔 소화기'] = [s.nm(o) for o, _ in ex if o.get('좁음')]
        for o, b in ex:
            q = quad(o, 1.); nm = s.nm; m_ = .28 if o.get('좁음') else .48; e, f = np.array(o['poly'][0]), np.array(o['poly'][1]); u = (f - e) / np.linalg.norm(f - e); v = np.array(o['fv']); side_ = Polygon([e - u * m_ + v * .02, f + u * m_ + v * .02, f + u * m_ + v * .3, e - u * m_ + v * .3])
            for i in s.near(q, .4):
                p = O[i]
                if p is o or not solid(p) and p['kind'] not in ZONE: continue
                if B[i].intersection(q).area > 2e-3 and not p.get('wall'): bad('소화기앞', f'{nm(o)} ← {nm(p)}')
                elif p['h'] > .2 and p['room'] == o['room'] and B[i].intersects(side_) and p['kind'] != 'part': bad('소화기앞', f'{nm(o)} 옆 {B[i].distance(b):.2f} ← {nm(p)}')
            for i in s.near(b, .6):      # 띠가 아니라 실제 거리 0.5(붙은 받침·설비 벽만 빼고)
                p = O[i]
                if p is o or not solid(p) or p.get('wall') or p['room'] != o['room'] or p['h'] <= .2 or p['kind'] in ('escv', 'drum') or p['kind'] == 'part' and B[i].distance(b) < .05: continue
                lim = .3 if o.get('좁음') else .495
                if B[i].distance(b) < lim:
                    g_ = ahead(B[i], o['poly'][0], o['fv'])
                    if not g_.is_empty and g_.distance(b) < lim: bad('소화기옆거리', f'{nm(o)} {g_.distance(b):.3f} ← {nm(p)}')
            if q.difference(ALL[o['room']].buffer(.12)).area > .02: bad('소화기앞', nm(o) + ' 앞 1 m 없음')
            for i in s.near(b, 1):
                if O[i]['kind'] == 'carpark' and B[i].distance(b) < .8: bad('소화기앞', f'{nm(o)} 차와 {B[i].distance(b):.2f}')
            if glz.distance(b) < (.1 if o.get('좁음') else .4): bad('유리에붙인설비', f'{nm(o)} 유리 {glz.distance(b):.2f}')
            if any(g.intersection(q.buffer(-.14)).length > .05 for w, g in s.lines): bad('소화기앞', nm(o) + ' 앞이 벽')
            for d in s.DO:
                if seg(d).distance(b) > 2: continue
                need = (d['w'] / (2 if d['double'] else 1) + .3) if d.get('sv') and leaf(d).centroid.within(ALL[o['room']]) else (.3 if o.get('좁음') else .6) if d.get('sv') else .7 if d['typ'] in ('open', 'wc', 'ev', 'auto') else (.3 if o.get('좁음') else .6)
                if seg(d).buffer(.25).intersects(ALL[o['room']]) and seg(d).distance(b) < need - .01: bad('소화기앞', f"{nm(o)} ↔ {d['label'][:18]} {seg(d).distance(b):.2f} < {need:.2f}")
                if d.get('sv') and leaf(d).distance(b) < .24 and leaf(d).centroid.within(ALL[o['room']]): bad('소화기앞', nm(o) + ' ↔ 문짝')
        for n in s.shops + [n for n in s.RM if K[n] in ('staff', 'store', 'kitchen', 'show', 'fnb', 'dock')]:
            if not any(o['room'] == n for o, _ in ex) and n not in s.c.get('소화기없어도', ()): bad('소화기거리', n + ' 안에 없음')
        hw = unary_union([seg(w).buffer(w.get('t', .14) / 2) for w in s.SW]); VP = D['소방']['시각경보기']
        for n, g in ALL.items():
            if K[n] in ('esc', 'ev', 'stair', 'shaft', 'solid') or n in s.c.get('안걷는', ()): continue
            x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .25), np.arange(y0 + .05, y1, .25)); m = contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); xx, yy = xx.ravel()[m], yy.ravel()[m]
            if not len(xx): continue
            for key, r, kk in (('S', 2.35, '스프링클러'), ('D', 6.05, '감지기'), ('비상조명', 5.6, '비상조명'), ('시각경보기', 14.9, '시각경보기')):
                P = [q['p'] for q in D['소방'][key] if q['room'] == n]; w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in P], axis=0).max()) if P else 99
                if w > r: bad(kk, f'{n} {w:.2f}')
        for i, q in enumerate(VP):
            p = Point(q['p'])
            for j in s.near(p, .4):      # 높은 가구가 가리는지
                if solid(O[j]) and not O[j].get('wall') and O[j]['room'] == q['room'] and O[j]['h'] >= 1.8 and B[j].distance(p) < .3: bad('경보기가림', f"{q['room']} {q['p']} {B[j].distance(p):.2f} ← {O[j]['label'][:14]}")
            if not ALL[q['room']].buffer(.1).contains(p): bad('경보기가림', f"{q['room']} {q['p']} 방 밖")
            if glz.distance(p) < .4: bad('경보기자리', f"{q['room']} {q['p']} 유리 {glz.distance(p):.2f}")
            if not q.get('매단') and p.distance(hw) > .1: bad('경보기자리', f"{q['room']} {q['p']} 단단한 벽 아님")
            if not q.get('매단') and any(d['typ'] != 'shaft' and seg(d).distance(p) < .3 for d in s.DO): bad('경보기자리', f"{q['room']} {q['p']} 문 위")
            if any(e['room'] == q['room'] and math.dist(e['p'], q['p']) < 3 for e in VP[i + 1:]): bad('경보기자리', f"{q['room']} {q['p']} 3 m 안에 겹침")
        for d in s.DO:
            if d['exit'] and not any(o['kind'] == 'exitsign' and Polygon(o['poly']).distance(Point(d['x'], d['y'])) < .15 for o in O): bad('유도등', d['label'])
        for n in s.RM:
            if K[n] in ('corridor', 'plaza', 'ring', 'park', 'market') and not any(o['kind'] == 'guide' and o['room'] == n for o in O): bad('유도등', n + ' 통로 유도등 없음')
        for q in D['소방'].get('셔터', []):
            l = LineString(q['line'])
            for i in s.near(l, .3):
                if solid(O[i]) and not O[i].get('wall') and O[i]['kind'] != 'escv' and B[i].distance(l) < .29: bad('셔터줄', f"{q['이름']} ← {s.nm(O[i])}")
            if q.get('구획'): continue
            if not any(Polygon(q['line']).buffer(.02).contains(g) for n, g in ALL.items() if K[n] == 'esc') and not any(o['kind'] == 'escv' and Polygon(q['line']).contains(Polygon(o['poly'])) for o in O): bad('셔터줄', q['이름'] + ' 구멍을 다 안 두름')
        for n, g in ALL.items():
            if K[n] != 'esc': continue
            q = next((q for q in D['소방'].get('셔터', []) if not q.get('구획') and Polygon(q['line']).buffer(.02).contains(g)), None)
            if q is None: bad('셔터줄', n + ' 셔터 없음'); continue
            x0, y0, x1, y1 = Polygon(q['line']).bounds; vert = y1 - y0 > x1 - x0
            for e in ((LineString([(x0, y0), (x1, y0)]), LineString([(x0, y1), (x1, y1)])) if vert else (LineString([(x0, y0), (x0, y1)]), LineString([(x1, y0), (x1, y1)]))):
                if not any(d['typ'] == 'wicket' and d['w'] >= .9 and seg(d).distance(LineString(q['line'])) < .08 and seg(d).distance(e) < 3 for d in s.DO): bad('셔터옆문', n + ' 3 m 안에 옆 방화문 없음')
    def seats(s):
        O, B, K, bad, ALL, nm = s.O, s.B, s.K, s.bad, s.ALL, s.nm; TB = ('table', 'table_r', 'dine', 'talk', 'desk', 'count', 'bar', 'work', 'work2', 'counterw', 'kiosk')
        for i, o in enumerate(O):
            if o['kind'] in ('chair', 'stool'):
                near = s.near(B[i], .7); r = min((B[i].distance(B[j]) for j in near if O[j]['kind'] in TB), default=9)
                if r > .62 and not o.get('혼자'): bad('의자', f'{nm(o)} 탁자와 {r:.2f}')
                for j in near:
                    if j > i and O[j]['kind'] == o['kind'] and B[i].distance(B[j]) < .08: bad('의자', f'{nm(o)} ↔ {nm(O[j])}')
                if o.get('혼자'): continue
                q = quad(o, .3, -1).buffer(-.01)
                for j in s.near(q):
                    if j != i and solid(O[j]) and B[j].intersection(q).area > 3e-3: bad('의자뒤', f'{nm(o)} ← {nm(O[j])}'); break
                if any(g.intersection(q.buffer(-.08)).length > .05 for w, g in s.lines): bad('의자뒤', nm(o) + ' 벽')
            if o['kind'] in ('bench3', 'bench4', 'sofa', 'sofa2') and not o.get('on'):
                q = quad(o, .45)
                for j in s.near(q):
                    if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersection(q).area > 3e-3: bad('벤치무릎', f'{nm(o)} ← {nm(O[j])}')
                if o['kind'] == 'bench3':
                    q = quad(o, 1.19)
                    if any(g.intersection(q.buffer(-.1)).length > .05 for w, g in s.lines): bad('앉는자리', nm(o) + ' 앞 1.2 안에 벽')
            if o['kind'] == 'talk':
                if sum(O[j]['kind'] == 'chair' and B[i].distance(B[j]) < .2 for j in s.near(B[i], .3)) < 2: bad('앉는자리', nm(o) + ' 의자 2 안 됨')
        for d in s.DO:
            if d['typ'] == 'ev':
                for v in (dn(d), -dn(d)):
                    r = next((n for n, g in ALL.items() if g.contains(Point(d['x'] + v[0] * .5, d['y'] + v[1] * .5))), None)
                    if r and 'EV 홀' in r and '직원' not in r:
                        q = dfront(d, v, 2.2).buffer(-.01)
                        for i in s.near(q, .5):
                            if solid(O[i]) and not O[i].get('wall') and (B[i].intersection(q).area > 2e-3 or O[i]['kind'] == 'bench3' and quad(O[i], .45).intersection(q).area > 2e-3): bad('EV홀앉은뒤', nm(O[i]))
        for i, o in enumerate(O):
            if o['kind'] == 'queue':
                q = B[i].buffer(-.03)
                for j in s.near(q):
                    if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersection(q).area > 5e-3: bad('줄자리', f'{nm(o)} ← {nm(O[j])}')
                for d in s.DO:
                    if d['exit'] and seg(d).distance(q) < .9: bad('줄자리', f"{nm(o)} ↔ 나가는 문 {d['label'][:16]}")
    def wc(s):
        O, B, bad = s.O, s.B, s.bad
        for n, want in s.c['화장실'].items():
            fx = [O[i] for i in s.BY.get(n, [])]; c = (sum(o.get('fix') == '대변기' for o in fx), sum(o.get('fix') == '소변기' for o in fx), sum(o.get('basins', 0) for o in fx))
            if c != want: bad('화장실', f'{n} {c} ≠ {want}')
        for n in s.c['가족화장실']:
            fx = {O[i].get('fix') for i in s.BY.get(n, [])}
            for k in ('변기', '안전손잡이', '세면대', '휠체어 회전', '비상 호출', '기저귀대'):
                if k not in fx: bad('화장실', f'{n} {k}')
            t = next((B[i].centroid.buffer(.75) for i in s.BY.get(n, []) if O[i]['kind'] == 'turn'), None)
            for i in s.BY.get(n, []):
                if t is not None and solid(O[i]) and B[i].intersection(t).area > .02: bad('화장실', f"{n} 회전 원 ← {O[i]['label']}")
    def rest(s):
        D, O, B, K, RM, bad, V = s.D, s.O, s.B, s.K, s.RM, s.bad, s.V; cov, hole = {}, {}; S = .1
        for n in s.shops:
            g = RM[n]; ids = s.BY.get(n, [])
            if not any('재고' in O[i]['label'] or O[i]['kind'] in ('rack', 'stock') for i in ids) and n not in s.c.get('창고따로', {}): bad('창고', n)
            if not any(O[i]['kind'] == 'shopsign' for i in ids): bad('간판', n)
            u = unary_union([B[i] for i in ids if solid(O[i]) and not O[i].get('wall')]); cov[n] = round(100 * u.intersection(g).area / g.area, 1)
            if cov[n] < s.c.get('점유', {}).get(K[n], 18): bad('점유', f'{n} {cov[n]} %')
            f = s.G.mask(g) & ~s.G.mask(u.buffer(.001)) if not u.is_empty else s.G.mask(g); dt = nd.distance_transform_edt(np.pad(f, 1))[1:-1, 1:-1] * S; j, i = np.unravel_index(dt.argmax(), dt.shape); x, y = s.G.xy(j, i); hole[n] = [round(2 * float(dt.max()), 2), round(float(x), 1), round(float(y), 1)]
            if hole[n][0] > s.c.get('빈원', 4.2): bad('빈바닥', f'{n} 지름 {hole[n]}')
        V['덮은 바닥 %'] = cov; V['가장 큰 빈 원[지름, x, y]'] = hole
        for n, r in {**D['칸'], **D['코어']}.items():
            if not r['쓰임']: bad('용도글자', n)
            if n not in D['재질표']: bad('재질표코어' if n in D['코어'] else '재질표', n)
        ns = list(s.ALL)
        for i in range(len(ns)):
            for j in range(i + 1, len(ns)):
                a, b = s.ALL[ns[i]], s.ALL[ns[j]]
                if a.intersects(b) and a.intersection(b).area > .12: bad('방겹침', f'{ns[i]} × {ns[j]} {a.intersection(b).area:.2f}')
        for g in [g for n, g in s.CO.items() if K[n] == 'esc']:
            x0, y0, x1, y1 = g.bounds
            for x, y in (((x0 + x1) / 2, y0 - 1), ((x0 + x1) / 2, y1 + 1)):
                if not any(o['kind'] == 'hang' and b.distance(Point(x, y)) < .7 for o, b in zip(O, B)): bad('매단안내판', f'{x:.0f},{y:.0f}')
        for o in O:
            if o['kind'] == 'hang':
                for key, sg in (('down', -1), ('up', 1)):
                    for n in o.get(key) or []:
                        g = next((RM[k] for k in s.shops if k.startswith(n)), None)
                        if g is None or (g.centroid.y - o['box'][1]) * sg < 0: bad('안내판화살표', f"{o['box'][1]:.0f} {n}")
        if D['사람'] or D['staff']: bad('사람', D['사람'])
    def more(s):      # 도안팀 v1 검토(1F-D1~D7, B1-D1~D7)에서 나온 검사기 구멍을 막은 것
        D, O, B, K, ALL, bad, V, nm = s.D, s.O, s.B, s.K, s.ALL, s.bad, s.V, s.nm; rim = s.PL.exterior if s.PL.geom_type == 'Polygon' else unary_union([p.exterior for p in s.PL.geoms]); gl = unary_union([seg(w) for w in s.W if w['kind'] == 'glass_shop'] or [Point(-999, 0)]); wl = unary_union([seg(w).buffer(w.get('t', .14) / 2) for w in s.W if w['kind'] in SOLIDW])
        from shapely.ops import nearest_points; back2 = unary_union([wl] + [b for o, b in zip(O, B) if o['kind'] == 'part'])
        for i, o in enumerate(O):
            if solid(o) and not o.get('wall') and o['kind'] not in ('drum', 'escv') and B[i].distance(rim) < .249: bad('바깥벽마감선', f'{nm(o)} {B[i].distance(rim):.2f}')
            if (o['kind'] in ('sign', 'wcsign') and o.get('wall') or o['kind'] == 'recy') and B[i].distance(gl) < .2: bad('유리에붙인설비', f'{nm(o)} 유리 {B[i].distance(gl):.2f}')
            if o['kind'] == 'sign' and o.get('wall') and B[i].distance(wl) > .1 and '비상문' not in o['label']: bad('유리에붙인설비', nm(o) + ' 단단한 벽 아님')
            if solid(o) and o['kind'] in ('work', 'count', 'equip', 'case', 'flat', 'demo') and not o.get('붙임'):      # 청소도 못 하는 틈 0.04~0.3
                g = B[i]
                for j in s.near(g, .3):
                    if j > i and solid(O[j]) and not O[j].get('wall') and O[j]['kind'] in ('work', 'count', 'equip', 'case', 'flat', 'demo') and s.c.get('틈아래', .045) < g.distance(B[j]) < s.c.get('틈', .3) and g.buffer(.16, join_style=2).intersection(B[j].buffer(.16, join_style=2)).area > .06 and not back2.intersects(LineString(nearest_points(g, B[j]))): bad('죽은틈', f'{nm(o)} ↔ {nm(O[j])} {g.distance(B[j]):.2f}')
            if o['kind'] == 'cbench':
                k = pg(o['무릎'])
                for j in s.near(k):
                    if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersection(k).area > 4e-3: bad('둥근의자', f'{nm(o)} ← {nm(O[j])}')
                c = [np.array(q) for q in o['poly']]; m = 0
                for a, b, e in zip(c, c[1:] + c[:1], c[2:] + c[:2]):
                    u, v = b - a, e - b
                    if min(np.linalg.norm(u), np.linalg.norm(v)) > .5: m += abs(np.cross(u, v)) / np.linalg.norm(u) / np.linalg.norm(v) > .35
                if m: bad('둥근의자', nm(o) + ' 각진 모서리')
            if o['kind'] == 'chair' and '상담' in o['label']:
                for j in s.near(quad(o, .75, -1)):
                    if O[j]['kind'] == 'stage' and B[i].distance(B[j]) < .74: bad('상담의자뒤', f'{nm(o)} 쇼윈도 {B[i].distance(B[j]):.2f}')
        L = [w for w in s.W if 'a' in w and w['kind'] in ('wall', 'glass_shop') and not w.get('단차') and axis(w) and math.dist(w['a'], w['b']) > .04]
        for i, a in enumerate(L):
            for b in L[i + 1:]:
                if axis(a) != axis(b): continue
                c, t = (1, 0) if axis(a) == 'H' else (0, 1); off = abs(a['a'][c] - b['a'][c]); l, h = sorted((a['a'][t], a['b'][t])); l2, h2 = sorted((b['a'][t], b['b'][t]))
                if .015 < off < .16 and max(l, l2) - min(h, h2) < .3: bad('벽어긋남', f"{a['a']}~{a['b']} ↔ {b['a']}~{b['b']} {off:.3f}")
        for n in s.c.get('표지방', []):
            c = sum(o['kind'] == 'wcsign' and o['door'] == n for o in O)
            if c != 1: bad('화장실표지', f'{n} {c}')
        for n in s.c.get('여자방', []):
            if not any('낮은 세면대' in O[i]['label'] for i in s.BY.get(n, [])): bad('어린이세면대', n)
        a = [k for k in D['비움'] if '비상문' in k['name']]; b = [k for k in D['비움'] if '에스컬' in k['name']]
        for p in a:
            for q in b:
                x = box(*p['box']).intersection(box(*q['box'])).area
                if x > .01: bad('비움끼리', f"{p['name']} × {q['name']} {x:.2f}")
        P_ = [(d, LineString(q)) for d in s.DO for q in d.get('pocket') or []]
        for i, (d, q) in enumerate(P_):
            for e, r in P_[i + 1:]:
                if e is not d and q.distance(r) < .16: bad('미닫이포켓', f"{d['label'][:14]}({d['x']:.1f}) ↔ {e['label'][:14]}({e['x']:.1f}) {q.distance(r):.2f}")
        for n in s.RM:
            if not n.startswith('수유실'): continue
            ds = [d for d in s.DO if n in (d['frm'], d['to'])]
            if '대여' not in n and any(d['typ'] == 'open' for d in ds): bad('수유실', n + ' 문 없음')
            for d in ds:
                v = dn(d); v = v if ALL[n].contains(Point(d['x'] + v[0] * .3, d['y'] + v[1] * .3)) else -v
                for i in s.BY.get(n, []):
                    if O[i]['kind'] != 'sofa': continue
                    see = 0
                    for t in np.linspace(.05, .95, 7):
                        p = np.array(d['a']) * (1 - t) + np.array(d['b']) * t
                        for q in O[i]['poly'][:4] + [[B[i].centroid.x, B[i].centroid.y]]: l = LineString([p, q]); see += not any(solid(O[j]) and O[j]['h'] > 1.7 and B[j].intersects(l) for j in s.near(l))
                    if see: bad('수유실', f'{nm(O[i])} 문에서 보임 {see}')
        names = {}; T = 0; bundles = {}
        for o in O:
            if o['kind'] in s.c.get('상품종류', ()) and not o.get('상품') and not o.get('빈진열'): bad('상품', nm(o) + ' 상품 없음')
            for g in o.get('상품') or []:
                T += 1; k = g['이름']; f = g['모양']
                if k in names: bad('상품', f'이름 겹침 {k}')
                if f in bundles: bad('상품', f'모양 글 겹침 {f}')
                names[k] = 1; bundles[f] = 1
                if not all(g.get(x) for x in ('이름', '모양', '색', '개수')): bad('상품', f'빈 칸 {k}')
                w = fit(o)
                if w is None or g.get('갈래') not in w: bad('상품맞음', f"{nm(o)} ← {k}({g.get('갈래')})")
                if o['kind'] == 'figure' and f.count(' + ') < 2: bad('마네킹한벌', f'{nm(o)} {k}')
                if o['kind'] == 'figure' and any(x in f for x in BADFIG): bad('마네킹한벌', f'{nm(o)} {k}')
                if o['kind'] == 'demo' and not k.startswith('시식 '): bad('상품맞음', f'시식대 ← {k}')
        V['상품 가지'] = T
def nm_(o): return f"{o['room'].split('(')[0]}/{o['label'][:18]}"
def report(s, out, F):
    c = {k: len(v) for k, v in s.ISS.items()}; T = sum(c.values()); json.dump(dict(한줄=f'{F}: {len(c)}가지, 문제 {T}건', 합계=T, 문제=c, 자세히=s.ISS, 값=s.V, 그림줄=s.line), open(out, 'w'), ensure_ascii=False, indent=1); print(F, len(c), '가지 문제', T, {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in s.V.items() if k not in ('방마다 가까운 곳', '방마다 둘째 곳', '소화기까지')}, ensure_ascii=False))
    for k, v in s.ISS.items():
        for t in v[:s.c.get('보임', 12)]: print(' ', k, '|', t)
