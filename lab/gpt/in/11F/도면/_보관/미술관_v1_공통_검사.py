# 11·12층 미술관 v1 검사(두 층 공통) — 14층 v3 검사 방식에서 이 층에 맞는 것 + 미술관 항목(작품 그대로·보는 거리·매표·난간·두 층 이어짐·수장고)
#   안.json 좌표만 보고 셈. 의자·휠체어 자리는 사람이 지나갈 때 비킴으로 안 봄(통로 검사에 넣음)
import json, math, os, re, sys
import numpy as np, shapely
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
REPO = '/home/claude/factory-sim/'; IN = REPO + 'lab/gpt/in/'
FD = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q).buffer(0) for q in p])
def front(b, f, d):
    x0, y0, x1, y1 = b; return {'N': box(x0, y1, x1, y1 + d), 'S': box(x0, y0 - d, x1, y0), 'E': box(x1, y0, x1 + d, y1), 'W': box(x0 - d, y0, x0, y1)}[f]
FIREK = ('fire', 'exitsign', 'guide'); SOFT = lambda o: bool(o.get('wall') or o.get('mark'))
K = ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '한걸음길', '복도1.8', '작품그대로', '보는거리', '매표', '표없이들어감', '난간', '두층이어짐', '위아래층', 'EV', '쉼자리', '휠체어', '수장고', '화장실', '소방', '재질표', '용도글자', '유리', '벤치', '의자간격', '모서리', '사람', '글씨')
def check(F, path=None, quiet=False):
    fl = f'{F}F'; DIR = IN + f'{fl}/도면/'; path = path or DIR + f'{fl}_v1_안.json'; D = json.load(open(path)); A = json.load(open(REPO + f'lab/gpt/a26/src/layout20/floor-{fl}.json'))
    bad = {k: [] for k in K}; info = {}; O = D['objs']; geo = lambda o: box(*o['box'])
    ROOM = {}
    for n, r in D['칸'].items():
        g = pg(r['poly'])
        for h in r.get('구멍', []): g = g.difference(Polygon(h))
        ROOM[n] = g
    CORE = {n: pg(c['poly']) for n, c in D['코어'].items()}; SP = {**ROOM, **CORE}; PLATE = unary_union([Polygon(p).buffer(0.005) for p in D['판']]); HOLE = {n: pg(p) for n, p in D['뚫린곳'].items()}
    DOORS = [w for w in D['walls'] if w['kind'] == 'door']; WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in D['walls'] if w['kind'] not in ('door', 'open', 'shutter')]
    dl = lambda d: LineString([d['a'], d['b']])
    # 1 겹침 · 방 밖 · 판 밖 · 뚫린 곳 위 · 벽
    for i, a in enumerate(O):
        ga = geo(a)
        for b in O[i + 1:]:
            if SOFT(a) or SOFT(b): continue
            if ga.intersection(geo(b)).area > 1e-4:
                if {a['kind'], b['kind']} == {'plant', 'plant'}: pass
                bad['겹침'].append((a['room'], a['label'], b['label']))
        if not SP[a['room']].buffer(0.02).contains(ga): bad['방밖'].append((a['room'], a['label'], round(ga.difference(SP[a['room']]).area, 3)))
        if not PLATE.buffer(0.02).contains(ga): bad['판밖'].append((a['room'], a['label']))
        for n, h in HOLE.items():
            if h.intersection(ga).area > 1e-3: bad['판밖'].append((a['room'], a['label'], '허공(뚫린 곳 위)'))
        if a['kind'] == 'line': continue
        for w, ln in WL:
            if ln.intersection(ga.buffer(-0.011)).length > 1e-3: bad['벽뚫음'].append((a['room'], a['label'], w['label']))
    # 같은 벽 그림끼리 겹침(높이까지)
    AR = [o for o in O if o['kind'] == 'art']
    for i, a in enumerate(AR):
        for b in AR[i + 1:] + [o for o in O if o['kind'] == 'case']:
            if a['room'] == b['room'] and geo(a).buffer(.05).intersection(geo(b)).area > 1e-4 and (b['kind'] == 'case' or abs(a['가운데높이'] - b['가운데높이']) < .55): bad['겹침'].append((a['room'], a['label'], b['label'], '벽 위 겹침'))
        for d in DOORS:
            if dl(d).distance(geo(a)) < 0.25: bad['겹침'].append((a['label'], d['label'], '그림이 문에 붙음'))
        for o in O:
            if o['kind'] == 'fire' and o['room'] == a['room'] and geo(o).distance(geo(a)) < 1.0: bad['소방'].append((a['label'], '소화기 1 m 안'))
    # 2 통로
    HARD = [o for o in O if not SOFT(o)]
    for a in D['aisles']:
        ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
        if w + 1e-6 < a['minw']: bad['통로'].append((a['name'], '폭', round(w, 2)))
        for o in HARD:
            if geo(o).intersection(ab).area > 1e-3: bad['통로'].append((a['name'], o['label'], [round(v, 2) for v in o['box']]))
        for w_, ln in WL:
            if ln.intersection(ab.buffer(-0.03)).length > 1e-3: bad['통로'].append((a['name'], '벽', w_['label']))
        if PLATE.difference(HOLE and unary_union(list(HOLE.values())) or Polygon()).buffer(.03).contains(ab) is False: bad['통로'].append((a['name'], '바닥 밖'))
    # 3 문 앞 0.9 · 열림
    def side(d, s, dep):
        w = d['w']
        if d['o'] == 'h': return box(d['x'] - w / 2, d['y'] if s == 'N' else d['y'] - dep, d['x'] + w / 2, d['y'] + dep if s == 'N' else d['y'])
        return box(d['x'] if s == 'E' else d['x'] - dep, d['y'] - w / 2, d['x'] + dep if s == 'E' else d['x'], d['y'] + w / 2)
    nf = 0
    for d in DOORS:
        for s in (('N', 'S') if d['o'] == 'h' else ('E', 'W')):
            z = side(d, s, 0.9)
            if not PLATE.buffer(.01).contains(z): continue
            nf += 1
            for o in O:
                if o['kind'] in FIREK + ('cam', 'sign', 'art', 'turn', 'line', 'screenm') or o['kind'] == 'wheel': continue
                if geo(o).intersection(z).area > 1e-4: bad['문앞'].append((d['label'][:30], s, o['label']))
        if d.get('swing'):
            z = side(d, d['swing'], d['w'] / 2 if d.get('double') else d['w'])
            for o in O:
                if o['kind'] not in FIREK + ('cam',) and geo(o).intersection(z).area > 1e-4: bad['문열림'].append((d['label'][:30], o['label']))
            for w_, ln in WL:
                if ln.intersection(z.buffer(-.03)).length > 1e-3: bad['문열림'].append((d['label'][:30], '벽', w_['label']))
    info['문 앞 검사 면'] = nf
    # 4 걷는 격자(0.1 m)
    G = .1; x0, y0, x1, y1 = PLATE.bounds; xs = np.arange(x0 + G / 2, x1, G); ys = np.arange(y0 + G / 2, y1, G); XX, YY = np.meshgrid(xs, ys)
    base = unary_union(list(ROOM.values()) + [g for n, g in CORE.items() if D['코어'][n]['kind'] in ('stair', 'vest', 'hall', 'wc')])
    wg = unary_union([ln for _, ln in WL]).buffer(.06); pd = [d for d in DOORS if not any(t in d['label'] for t in ('EV 문', '샤프트', '배관'))]; dg = unary_union([dl(d).buffer(.3, cap_style=2) for d in pd])
    ob = unary_union([geo(o) for o in HARD if o['kind'] not in ('chair',)] + [Polygon()])
    walk = base.buffer(.03).difference(wg).union(dg.intersection(base.buffer(.15))).difference(ob)
    if HOLE: walk = walk.difference(unary_union(list(HOLE.values())))
    def graph(w):
        M = shapely.contains_xy(w, XX, YY); idx = -np.ones(M.shape, int); idx[M] = np.arange(M.sum()); R, C, W = [], [], []; Hh, Ww = M.shape
        for dy, dx, c in ((0, 1, 1.), (1, 0, 1.), (1, 1, 2 ** .5), (1, -1, 2 ** .5)):
            ya, yb = slice(0, Hh - dy), slice(dy, Hh); xa, xb = (slice(0, Ww - dx), slice(dx, Ww)) if dx >= 0 else (slice(-dx, Ww), slice(0, Ww + dx)); q = M[ya, xa] & M[yb, xb]
            if dy and dx: q &= M[ya, xb] & M[yb, xa]
            i, j = idx[ya, xa][q], idx[yb, xb][q]; R += [i, j]; C += [j, i]; W += [np.full(i.size, c * G)] * 2
        return M, idx, coo_matrix((np.concatenate(W), (np.concatenate(R), np.concatenate(C))), shape=(M.sum(), M.sum())).tocsr()
    def dist(M, idx, gr, pts, r=.5):
        src = np.unique(np.concatenate([idx[M & ((XX - p[0]) ** 2 + (YY - p[1]) ** 2 < r * r)] for p in pts])); o = np.full(M.shape, np.inf); o[M] = dijkstra(gr, indices=src, min_only=True); return o
    ev = walk.difference(ROOM['아치 다리'].buffer(-.02)) if '아치 다리' in ROOM else walk      # 다리는 피난 길로 안 셈
    M, idx, gr = graph(ev); DS = dist(M, idx, gr, D['계단문']); per = {}
    for n, g in ROOM.items():
        if n == '아치 다리': continue
        m = M & shapely.contains_xy(g, XX, YY); v = DS[m]
        if not m.any(): bad['피난'].append((n, '걸을 자리 없음')); continue
        if np.isfinite(v).mean() < .95: bad['피난'].append((n, '닿지 않는 자리', round(1 - np.isfinite(v).mean(), 3)))
        per[n] = round(float(v[np.isfinite(v)].max()), 1)
        if per[n] > 50: bad['피난'].append((n, '50 m 넘음', per[n]))
    info['계단까지 방별 가장 먼(m)'] = per; far = max(per.values())
    for s, X in (('서', lambda x: x < 40), ('동', lambda x: x > 40)):
        if sum(X(p[0]) for p in D['계단문']) < 2: bad['피난'].append((s + '쪽 섬 계단 2개 아님',))
    # 5 휠체어 폭 0.9 m 한 덩어리로 모든 방·작품·매표대에
    w9 = walk.difference(unary_union([geo(o) for o in O if o['kind'] == 'chair'] + [Polygon()])).buffer(-.39); M9, i9, g9 = graph(w9); n9, lab = connected_components(g9, directed=False); LAB = -np.ones(M9.shape, int); LAB[M9] = lab
    def comp(g):
        v = LAB[M9 & shapely.contains_xy(g, XX, YY)]; return np.bincount(v).argmax() if v.size else None
    main = {s: comp(ROOM[f'{s}쪽 복도']) for s in ('서', '동')}
    if F == 11 and main['서'] != main['동']: bad['한걸음길'].append(('다리로 서 ↔ 동 0.9 m 길 안 이어짐',))
    for n, g in list(ROOM.items()) + [(n, g) for n, g in CORE.items() if D['코어'][n]['kind'] in ('hall', 'wc')]:
        if n in ('아치 다리',): continue
        s = main['서' if g.centroid.x < 40 else '동']; v = LAB[M9 & shapely.contains_xy(g, XX, YY)]
        if not (v == s).any(): bad['한걸음길'].append((n, '폭 0.9 m 길로 못 들어감'))
    # 6 복도 1.8 m
    for s in ('서', '동'):
        c = ROOM[f'{s}쪽 복도']; c = c.union(ROOM[f'벤치 쉼터({s})']) if F == 12 else c
        f = c.buffer(.01).difference(unary_union([geo(o) for o in O if o['room'] in (f'{s}쪽 복도', f'벤치 쉼터({s})') and not SOFT(o)])).buffer(-.89); cs = list(f.geoms) if hasattr(f, 'geoms') else [f]
        P = {'EV 홀 앞': (27.8, 64.2), '화장실 앞': (12.0, 64.4), '전시실 앞': (18.3, 55.0), '에스컬·쉼터 앞': (18.0, 48.2) if F == 12 else (18.0, 47.4), '작은 전시실 앞': (13.6, 41.0)}; w = {}
        for n, (x, y) in P.items():
            x = x if s == '서' else 80 - x; h = [i for i, q in enumerate(cs) if q.buffer(.06).contains(Point(x, y))]; w[n] = h[0] if h else None
            if not h: bad['복도1.8'].append((s, n, '1.8 m 안 됨'))
        if len({v for v in w.values() if v is not None}) > 1: bad['복도1.8'].append((s, '1.8 m 길이 끊김', w))
    # 7 작품 = a26 그대로(자리·개수·K24)
    P20 = {p[0][7:]: p for p in A['pictures20']}; got = {a['id']: a for a in D['작품'] if a['id'] in P20}
    if set(got) != set(P20): bad['작품그대로'].append(('빠짐·더함', sorted(set(P20) ^ set(got))))
    for k_, p in P20.items():
        if k_ in got:
            b = got[k_]['box']; 
            if not box(*b).buffer(.03).contains(Point(p[1], p[2])): bad['작품그대로'].append((k_, '자리 옮겨짐'))
    up = open(REPO + 'lab/gpt/a26/retail/upper.js', encoding='utf-8').read(); s_ = up.index('const HANG24={'); blk = up[s_:up.index('const SCULPT24', s_)]
    rows = [json.loads('[' + r.replace("'", '"').replace(',.', ',0.') + ']') for r in re.findall(r"\[('[ENSW]',[^\]]*)\]", blk)]; mine = [r for r in rows[:17]] if F == 11 else [r for r in rows[17:]]
    from 미술관_v1_공통_안 import HANG24
    if [r[:5] for r in mine] != [[float(v) if not isinstance(v, str) else v for v in r] for r in HANG24[F]] and [[r[0]] + [float(v) for v in r[1:5]] for r in mine] != [[r[0]] + [float(v) for v in r[1:]] for r in HANG24[F]]: bad['작품그대로'].append(('소장품 그림 K24 다름', len(mine)))
    info['작품 수(원작 복제, 소장 그림, 조각)'] = (len(P20), len(mine), sum(a['종류'] == '조각' for a in D['작품']))
    if [m['카운터'] for m in D['매표']] != A['ticket20']: bad['작품그대로'].append(('매표대 자리 다름',))
    # 8 보는 거리: 작품 앞 1.2 m 비움 + 벽·난간·가구까지 1.5 m(폭 2 m↑ 작품은 폭의 0.8배↑)
    VD = {}
    for a in D['작품']:
        if not a['앞']: continue
        g = ROOM[a['방']]; f = a['앞']; b = a['box']; dx, dy = FD[f]; cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; W = (b[2] - b[0]) if f in 'NS' else (b[3] - b[1]); m = 99
        for t in np.linspace(-.4, .4, 5):
            p = (cx + (t * W if f in 'NS' else 0) + dx * .12, cy + (t * W if f in 'EW' else 0) + dy * .12); ln = LineString([p, (p[0] + dx * 30, p[1] + dy * 30)])
            hs = [g.boundary] + [geo(o) for o in HARD if o['room'] == a['방'] and geo(o).distance(Point(p)) > .1 and not (o['kind'] == 'case' and geo(o).distance(box(*b)) < .15)]
            for h in hs:
                q = ln.intersection(h)
                if not q.is_empty: m = min(m, Point(p).distance(q) + .12)
        VD[a['id']] = round(m, 2); need = max(1.5, .8 * a['폭']) if a['폭'] > 2 else 1.35
        if m < need - 1e-6: bad['보는거리'].append((a['방'], a['id'], a['제목'], round(m, 2), f'{need:.2f} m 필요'))
    info['작품 앞 가장 짧은 거리(m)'] = min(VD.values()); info['보는 거리 짧은 순'] = sorted(VD.items(), key=lambda t: t[1])[:6]
    # 9 매표: 줄 2 m 자리에 가구 0, 줄이 방문 폭 다 막지 않음, 직원 자리 닿음
    for t in D['매표']:
        q = box(*t['줄']); L = max(t['줄'][2] - t['줄'][0], t['줄'][3] - t['줄'][1])
        if L < 2 - 1e-6: bad['매표'].append((t['표'], '줄 2 m 안 됨', L))
        for o in HARD:
            if geo(o).intersection(q).area > 1e-3 and o['kind'] != 'ticket': bad['매표'].append((t['표'], '줄 자리에', o['label']))
        if box(*t['카운터']).distance(q) > .15: bad['매표'].append((t['표'], '줄과 매표대 떨어짐'))
    if len(D['매표']) != (4 if F == 11 else 5): bad['매표'].append(('매표대 수',))
    # 10 표 없이 들어감: 전시실 문마다 = 매표대 3.2 m 안의 들어가는 문 또는 나가는 문만
    for d in DOORS:
        if ROOM.get(d['to']) is None or D['칸'][d['to']]['kind'] not in ('gal', 'media'): continue
        near = min(box(*t['카운터']).distance(dl(d)) for t in D['매표'])
        if not d.get('나감') and near > 2.6: bad['표없이들어감'].append((d['to'], d['label'], round(near, 2)))
    # 11 난간: 뚫린 곳 둘레 = 난간·벽으로 다 막힘(안 계단 꼭대기 폭만 트임)
    if F == 12:
        tops = [LineString([(8.05, 60.5), (9.55, 60.5)]), LineString([(67.55, 51.4), (69.05, 51.4)])]
        cov = unary_union([ln for w, ln in WL if w['kind'] in ('guard', 'wall')] + tops).buffer(.06)
        for n, h in HOLE.items():
            miss = h.boundary.difference(cov)
            if miss.length > .05: bad['난간'].append((n, '막히지 않은 길이', round(miss.length, 2)))
        for w, ln in WL:
            if w['kind'] == 'guard' and w.get('높이', 0) < 1.2: bad['난간'].append((w['label'], '1.2 m 미만'))
    else:
        for y in (62.0, 65.4):
            if not any(w['kind'] == 'guard' and abs(w['a'][1] - y) < .01 and abs(w['b'][1] - y) < .01 and abs(w['b'][0] - w['a'][0]) > 14.9 for w, _ in WL): bad['난간'].append(('다리 난간', y))
        for s in D['안계단']:
            if not any(o['kind'] == 'stairbox' and o['room'] == s['room'] for o in O): bad['난간'].append((s['name'], '아래 머리 막이 없음'))
    # 12 두 층 이어짐: 안 계단 꼭대기·바닥이 두 층 json에서 같은 자리, 뚫린 곳 = 11층 방 안
    op = IN + f'{23 - F}F/도면/{23 - F}F_v1_안.json'
    if os.path.exists(op):
        E = json.load(open(op))
        if E['안계단'] != D['안계단']: bad['두층이어짐'].append(('안 계단 좌표 다름',))
        lo, hi = (D, E) if F == 11 else (E, D); lr = {n: pg(r['poly']) for n, r in lo['칸'].items()}
        for n, p in hi['뚫린곳'].items():
            if not any(lr[r].buffer(.02).contains(pg(p)) for r in ('미디어아트관', '큰 전시실(동)')): bad['두층이어짐'].append((n, '아래 방 밖'))
        for s in hi['안계단']:
            foot = unary_union([box(*q) for q in s['fl']] + [box(*s['land'])])
            if not any(pg(p).buffer(.02).contains(foot) for p in hi['뚫린곳'].values()): bad['두층이어짐'].append((s['name'], '뚫린 곳 밖'))
    else: bad['두층이어짐'].append(('다른 층 안.json 없음',))
    for s in D['안계단']:
        if abs(s['단높이'] * s['단수'] - 4.2) > 1e-6 or s['단높이'] > .18 or s['디딤'] < .26 or s['폭'] < 1.5: bad['두층이어짐'].append((s['name'], '단 치수'))
    # 13 위아래 층 코어(10·11·12·13·14층 a26)
    def cb(f):
        q = json.load(open(REPO + f'lab/gpt/a26/src/layout20/floor-{f}F.json')); return {(c[0], c[1], c[2]): Polygon(c[3]) for c in q['cores']}
    me = cb(F)
    for f in ([10, 12] if F == 11 else [11, 13]):
        o = cb(f)
        for k_, g in me.items():
            if k_[0] in ('hall',): continue
            if k_ not in o:
                if not (k_[0] == 'esc'): bad['위아래층'].append((f'{f}층에 없음', k_))
            elif k_[0] != 'esc' and g.symmetric_difference(o[k_]).area > .5 and k_[0] != 'wc': bad['위아래층'].append((f'{f}층과 자리 다름', k_, round(g.symmetric_difference(o[k_]).area, 2)))
    # 14 EV
    for c in ('직원 EV W3', '직원 EV E3', '화물 EV W2', '화물 EV E2', '고객 EV W2', '고객 EV E2', '고객 EV 1(서)', '고객 EV 2(서)', '고객 EV 1(동)', '고객 EV 2(동)', '비상용 EV(서)', '비상용 EV(동)'):
        if c not in CORE: bad['EV'].append((c, '없음')); continue
        if not any('EV 문' in d['label'] and dl(d).distance(CORE[c]) < .06 for d in DOORS): bad['EV'].append((c, '문 없음'))
    for h, nb, ne in (('서쪽 EV 홀', 3, 2), ('동쪽 EV 홀', 3, 2), ('직원 EV 홀(서)', 2, 1), ('직원 EV 홀(동)', 2, 1)):
        k_ = [o['kind'] for o in O if o['room'] == h]
        if k_.count('bench') < nb or k_.count('equip') < ne or 'plant' not in k_: bad['EV'].append((h, '꾸밈 모자람', k_))
    # 15 쉼 자리: 전시실마다 의자, 복도 30 m 안 벤치
    for n, r in D['칸'].items():
        if r['kind'] in ('gal', 'media') and not any(o['room'] == n and o['kind'] == 'bench' for o in O): bad['쉼자리'].append((n, '앉을 곳 없음'))
        if r['kind'] in ('gal',) and not any(o['room'] == n and o['kind'] == 'cam' for o in O): bad['쉼자리'].append((n, '카메라·온습도계 없음'))
    if F == 12:
        for s in ('서', '동'):
            if sum(o.get('seat') or 0 for o in O if o['room'] == f'벤치 쉼터({s})') < 10: bad['쉼자리'].append(('12층 = 미술관 벤치(광수) 모자람', s))
    info['앉는 자리(손님)'] = sum(o.get('seat') or 0 for o in O if '직원' not in o['room'])
    # 16 휠체어
    for o in O:
        if o['kind'] == 'wheel' and not o.get('lounge'):
            w, h = o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]
            if min(w, h) < .9 - 1e-6 or max(w, h) < 1.3 - 1e-6: bad['휠체어'].append((o['room'], round(w, 2), round(h, 2)))
            for q in O:
                if q is o or SOFT(q) or q['kind'] == 'table': continue
                if geo(q).distance(geo(o)) < .08 - 1e-6 and q['room'] == o['room']: bad['휠체어'].append((o['room'], '옆 물건 0.08 m 안', q['label'], round(geo(q).distance(geo(o)), 3)))
    need = {11: ('아트 카페', '미디어아트관'), 12: ('벤치 쉼터(서)', '벤치 쉼터(동)')}[F]
    for n in need:
        if not any(o['room'] == n and o['kind'] == 'wheel' for o in O): bad['휠체어'].append((n, '휠체어 자리 없음'))
    # 17 수장고
    if F == 12:
        S = [o for o in O if o['room'] == '작품 수장고']; k_ = [o['kind'] for o in S]
        if k_.count('rail') * 2 < 10 or k_.count('rack') < 6 or 'table' not in k_: bad['수장고'].append(('레일 10줄·선반 6·작업대 모자람(전시안 12/17)', k_))
        for o in S:
            if o['kind'] not in ('rail', 'rack'): continue
            z = front(o['box'], o['face'], 1.9 if o['kind'] == 'rail' else .9)
            if not ROOM['작품 수장고'].buffer(.02).contains(z): bad['수장고'].append((o['label'], '앞이 벽'))
            for q in S:
                if q is not o and not SOFT(q) and geo(q).intersection(z).area > 1e-3: bad['수장고'].append((o['label'], '앞 막음', q['label']))
        big = max((p[5] for p in A['pictures20']), default=0)
        path_ = walk.buffer(-.9); cs = list(path_.geoms) if hasattr(path_, 'geoms') else [path_]           # 작품 수레 폭 1.8
        a_, b_ = Point(71.0, 64.1), Point(66.9, 38.2)
        if not any(c.distance(a_) < .35 and c.distance(b_) < .35 for c in cs): bad['수장고'].append(('화물 EV E2 → 수장고 문 1.8 m 길 안 이어짐',))
    # 18 화장실
    for n, c in D['코어'].items():
        if c['kind'] != 'wc': continue
        k_ = [o['kind'] for o in O if o['room'] == n]
        if 'stall' not in k_ or 'sink' not in k_ or ('남자' in n and 'urinal' not in k_): bad['화장실'].append((n, '기구 빠짐'))
        if n not in D['배관칸']: bad['화장실'].append((n, '북쪽 빈 칸 안 막음'))
    for n in ROOM:
        fx = [o for o in O if o['room'] == n]
        if n.startswith('장애인'):
            if not all(any(o['kind'] == k_ for o in fx) for k_ in ('toilet', 'grab', 'sink', 'turn')): bad['화장실'].append((n, '기구 빠짐'))
            t = [o for o in fx if o['kind'] == 'turn'][0]; c = Point((t['box'][0] + t['box'][2]) / 2, (t['box'][1] + t['box'][3]) / 2).buffer(.75)
            if not ROOM[n].buffer(.01).contains(c): bad['화장실'].append((n, '회전 원 방 밖'))
            for o in fx:
                if o is not t and not o.get('wall') and geo(o).intersection(c).area > 1e-3: bad['화장실'].append((n, '회전 원에', o['label']))
        if n.startswith('앞 화장실'):
            ds = [d for d in DOORS if d['to'] == n]
            if len(ds) != 2 or any(o['kind'] == 'stall' for o in fx) is False: bad['화장실'].append((n, '남·여 문 따로 아님', len(ds)))
    # 19 소방
    FX = D['소방']; EX = [o for o in O if o['kind'] == 'fire']; WLL = unary_union([ln for w, ln in WL if w['kind'] != 'guard']); PIPE = {n: pg(p['poly']) for n, p in D['배관칸'].items()}
    AR_ = {**ROOM, **{n: (g.difference(PIPE[n]) if n in PIPE else g) for n, g in CORE.items() if D['코어'][n]['kind'] in ('wc', 'hall', 'vest')}}
    for n, g in AR_.items():
        P = np.array([q['p'] for q in FX['S'] if q['room'] == n]); 
        if not len(P): bad['소방'].append((n, '스프링클러 없음')); continue
        if not any(q['room'] == n for q in FX['D']): bad['소방'].append((n, '감지기 없음'))
        gg = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; a, b, c, d = gg.bounds; X, Y = np.meshgrid(np.arange(a, c, .25), np.arange(b, d, .25)); m = shapely.contains_xy(gg.buffer(-.05), X, Y)
        if m.any():
            v = np.hypot(X[m][:, None] - P[:, 0], Y[m][:, None] - P[:, 1]).min(1).max()
            if v > 2.35: bad['소방'].append((n, 'S에서 먼 곳', round(float(v), 2)))
    for o in EX:
        if geo(o).distance(WLL) > .03: bad['소방'].append(('벽에 안 붙음', o['room'], o['label'], o['box']))
        fz = front(o['box'], o['face'], 1.0)
        for q in O:
            if q is not o and not SOFT(q) and q['kind'] != 'chair' and geo(q).intersection(fz).area > 1e-3: bad['소방'].append(('소화기 앞 1 m', o['room'], q['label']))
        for d in DOORS:
            if dl(d).distance(geo(o)) < .3 - 1e-6 and 'EV 문' not in d['label']: bad['소방'].append(('문틀 0.3 m 안', o['room'], d['label'], round(dl(d).distance(geo(o)), 2)))
    M2, i2, g2 = graph(walk); DF = dist(M2, i2, g2, [front(o['box'], o['face'], .6).centroid.coords[0] for o in EX], .4); w5 = {}
    for n, g in AR_.items():
        m = M2 & shapely.contains_xy(g, XX, YY) & np.isfinite(DF)
        if m.any():
            w5[n] = round(float(DF[m].max()), 1)
            if w5[n] > 20: bad['소방'].append((n, '소화기까지 걸어서', w5[n]))
    info['소화기까지 걸어서 가장 먼(m)'] = max(w5.values())
    for d in DOORS:
        if d['exit'] and not any(o['kind'] == 'exitsign' and geo(o).distance(dl(d)) < .2 for o in O): bad['소방'].append((d['label'], '유도등 없음'))
    if sum(o['kind'] == 'guide' for o in O) < 8 or sum('소화전' in o['label'] for o in EX) < 4: bad['소방'].append(('통로 유도등·소화전 모자람',))
    info['소방 개수'] = dict(스프링클러=len(FX['S']), 감지기=len(FX['D']), 소화전=sum('소화전' in o['label'] for o in EX), 소화기=sum('소화전' not in o['label'] for o in EX), 유도등=sum(o['kind'] in ('exitsign', 'guide') for o in O))
    # 20 재질 · 글자 · 사람
    for n in ROOM:
        if n not in D['재질표']: bad['재질표'].append(n)
        if not D['칸'][n]['쓰임']: bad['용도글자'].append(n)
    for n in CORE:
        if not D['코어'][n]['쓰임']: bad['용도글자'].append(n)
    for n, v in D['재질표'].items():
        for m in v:
            if any(m[k_] in ('', None) for k_ in m): bad['재질표'].append((n, m['부위']))
    if D['사람'] or any(o['kind'] == 'person' for o in O): bad['사람'].append('있음')
    lost = PLATE.difference(unary_union(list(SP.values()) + list(HOLE.values()) + [pg(z[2]) for z in A['zones'] if z[0] == 'wall'] + [box(0, 0, 0.1, 0.1)]).buffer(.08))
    for q in (lost.geoms if hasattr(lost, 'geoms') else [lost]):
        if q.area > .4: bad['용도글자'].append(('이름 없는 자리', round(q.area, 2), [round(v, 1) for v in q.bounds]))
    # 21 유리(지금 게임과 같음)
    bl = open(REPO + 'lab/gpt/a26/packs/building.js', encoding='utf-8').read(); m = re.search(r'GLASS_F\s*=\s*new Set\(\[([\d,]+)\]\)', bl); has = str(F - 1) in m.group(1).split(',')
    gl = sum(w['len'] for w in D['walls'] if w['kind'] in ('glass_ext', 'skin_ext'))
    if not D['유리안'] and has != (gl > 0): bad['유리'].append(('a26 GLASS_F와 다름', has, gl))
    info['바깥 유리(m)'] = round(gl, 1)
    # 22 벤치 무릎 · 의자 간격 · 모서리
    BN = [o for o in O if o['kind'] in ('bench', 'sofa') and o.get('face') and not o.get('lounge')]
    for o in BN:
        z = front(o['box'], o['face'], .5)
        for q in O:
            if q is o or SOFT(q) or q['room'] != o['room']: continue
            if geo(q).intersection(z).area > 1e-3: bad['벤치'].append((o['room'], o['label'], '무릎 앞 0.5 m에', q['label']))
        for w, ln in WL:
            if ln.intersection(z.buffer(-.03)).length > 1e-3: bad['벤치'].append((o['room'], o['label'], '무릎 앞 벽', w['label']))
    CH = [o for o in O if o['kind'] == 'chair' and not o.get('lounge')]
    for i, a in enumerate(CH):
        for b in CH[i + 1:]:
            if a['room'] == b['room'] and geo(a).distance(geo(b)) < .1 - 1e-6: bad['의자간격'].append((a['room'], round(geo(a).distance(geo(b)), 2)))
    FN = [o for o in O if o['kind'] in ('rack', 'rail', 'shelf', 'steel', 'counter') and not SOFT(o) and o.get('face')]
    for i, a in enumerate(FN):
        for b in FN[i + 1:]:
            if a['room'] == b['room'] and (a['face'] in 'NS') != (b['face'] in 'NS') and geo(a).distance(geo(b)) < .3 - 1e-6 and '정수기' not in a['label'] + b['label'] and a['room'] != '아트 카페': bad['모서리'].append((a['room'], a['label'], b['label'], round(geo(a).distance(geo(b)), 2)))
    gj = DIR + f'{fl}_v1_글씨검사결과.json'
    if path.endswith('_v1_안.json') and os.path.exists(gj):
        for k_, v in json.load(open(gj)).items():
            for x in v: bad['글씨'].append((k_, *x))
    cnt = {k_: len(v) for k_, v in bad.items()}; tot = sum(cnt.values())
    line = f"검사 {fl} v1: " + ' · '.join(f'{k_} {v}' for k_, v in cnt.items()) + f" → 문제 합계 {tot} (피난 가장 먼 곳 {far} m, 소화기까지 {info['소화기까지 걸어서 가장 먼(m)']} m, 통로 {len(D['aisles'])}곳, 작품 {len(D['작품'])})"
    if not quiet:
        print(line)
        for k_, v in bad.items():
            for x in v[:14]: print('  ', k_, x)
        print(json.dumps(info, ensure_ascii=False))
    if path.endswith('_v1_안.json'): json.dump(dict(한줄=line, 문제=cnt, 합계=tot, 자세히=bad, 값=info), open(DIR + f'{fl}_v1_검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
    return tot
