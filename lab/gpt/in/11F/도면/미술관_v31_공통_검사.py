# 11·12층 미술관 v3.1 검사(두 층 공통) — v3의 66가지 + 도안팀 v3 검토에서 찾은 허점 6가지(아래 extra31). v2 검사 48가지 + 도안팀 v2 검토에서 찾은 허점 18가지(아래 extra3). v2까지의 허점: (문짝 자리·우회 틈·계단 옆 난간·계단 밑·직원 자리·수장고 도는 자리·휠체어 무릎·소방 자리·에스컬·재질표)
#   check(층) = v3.1, check(층, 옛판=True) = 보관한 v3에 같은 자를 대 봄(허점이 잡히는지 확인용, 아무 파일도 안 씀)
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
K = ('겹침', '방밖', '판밖', '벽뚫음', '통로', '문앞', '문열림', '피난', '한걸음길', '복도1.8', '작품그대로', '보는거리', '매표', '표없이들어감', '난간', '두층이어짐', '위아래층', 'EV', '쉼자리', '휠체어', '수장고', '화장실', '소방', '재질표', '용도글자', '유리', '벤치', '의자간격', '모서리', '사람', '글씨',
     '문짝자리', '우회틈', '줄과나감', '계단앞', '계단옆난간', '계단밑', '직원자리', '큰작품도는자리', '휠체어무릎', '전시실소화기', '셔터', '비상조명', '시각경보기', '뜬의자', '표지', '에스컬', '미분무',
     '문가름', '표문도는자리', '직원문갇힘', '소화전25m', '앞화장실안', 'EV홀앉은폭', '셔터와문짝', '옆방화문', '재질색', '레일앞1.5', '직원의자와표문', '죽은틈', '창대칭', '휴게의자간격', '경보기벽면', '벤치와소화기', '소화기앞길', '계단꼭대기표문',
     '부착물이격', '경보기가림', '글판과가구', '문틀과칸막이', '경첩표기', 'v3그대로')
def extra(F, D, A, O, geo, ROOM, CORE, PLATE, HOLE, DOORS, WL, walk, graph, dist, XX, YY, HARD, AR_, bad, info, front):
    U = unary_union; W = D['walls']; seg = lambda w: LineString(w.get('pts') or [w['a'], w['b']]); SOLIDW = [(w, l) for w, l in WL if w['kind'] not in ('barrier', 'guard')]
    BAR = [seg(w) for w in W if w['kind'] == 'barrier']; GT = [(w, seg(w)) for w in W if w['kind'] == 'gate']; lines = [o for o in O if o['kind'] == 'line']
    # ㄱ 미닫이 문짝이 밀려 들어갈 자리: 그림·글판·소화전·손잡이·가구·꺾인 벽·다른 문과 안 닿음
    for d in DOORS:
        if not d['slide'] or 'EV 문' in d['label'] or '샤프트' in d['label'] or '점검' in d['label']: continue
        P = d.get('문짝'); h = d['o'] == 'h'; m, c, w = (d['x'], d['y'], d['w']) if h else (d['y'], d['x'], d['w']); bx = lambda a, b: [a, c - .05, b, c + .05] if h else [c - .05, a, c + .05, b]
        if not P: k = d.get('pocket'); P = [bx(m - w, m - w / 2), bx(m + w / 2, m + w)] if k == 'both' else [bx(m - 1.5 * w, m - w / 2)] if k in ('W', 'S') else [bx(m + w / 2, m + 1.5 * w)]
        for q in P:
            g = box(*q); gi = g.buffer(-.012)
            for o in O:
                if o['kind'] in ('line', 'turn', 'cam', 'exitsign', 'wheel', 'floor', 'hang'): continue
                if geo(o).intersection(g).area > 1e-5: bad['문짝자리'].append((d['to'], d['label'][:16], o['label'][:22]))
            for w_, ln in SOLIDW + [(w_, seg(w_)) for w_ in W if w_['kind'] == 'barrier']:
                i = ln.intersection(gi)
                if i.is_empty: continue
                b = i.bounds; run, dep = (b[2] - b[0], b[3] - b[1]) if h else (b[3] - b[1], b[2] - b[0])
                if dep > .03 and run < .3: bad['문짝자리'].append((d['to'], d['label'][:16], '꺾인 벽', w_['label'][:16]))
            for e in DOORS:
                if e is not d and seg(e).intersection(gi).length > 1e-3: bad['문짝자리'].append((d['to'], d['label'][:16], '다른 문 구멍', e['label'][:16]))
            ends = [Point(q[0], c), Point(q[2], c)] if h else [Point(c, q[1]), Point(c, q[3])]
            if not PLATE.buffer(.05).contains(g): bad['문짝자리'].append((d['to'], d['label'][:16], '바닥판 밖'))
    # ㄴ 표 없이 들어갈 틈(폭 0.45 m면 지나감) · ㄷ 줄과 나가는 길
    # 나가는 문만(안에서 밀어 염)은 밖에서 못 여니 막힌 것으로 봄
    shut = walk.difference(U([b.buffer(.03) for b in BAR] + [g.buffer(.05) for _, g in GT] + [seg(d).buffer(.12) for d in DOORS if d.get('나감')] + [Polygon()])).buffer(-.22); cs = list(shut.geoms) if hasattr(shut, 'geoms') else [shut]
    tops = {'미디어아트관(12층에서 내려가는 손님)': LineString([(8.05, 60.5), (9.55, 60.5)])}
    for t in D['매표']:
        q = box(*t['줄']); n = t['방']
        if t['표'] in tops: goal = [('안 계단 꼭대기', tops[t['표']].buffer(.4))]; rm = None
        else:
            rm = next(r for r in ROOM if r.startswith({'큰 전시실 동 + 회랑': '큰 전시실' if F == 11 else '회랑'}.get(t['표'], t['표'])))
            goal = [(a['id'], box(*a['box']).buffer(1.2)) for a in D['작품'] if a['방'] == rm]
        hl = ROOM[('서' if q.centroid.x < 40 else '동') + '쪽 복도']; z0 = [c for c in cs if c.intersection(hl).area > 20]      # 손님 복도에서 시작
        for c in z0:
            hit = [k for k, g in goal if c.intersection(g.intersection(ROOM[rm] if rm else PLATE)).area > .05]
            if rm and D['칸'][rm]['kind'] in ('gal', 'media') and c.intersection(ROOM[rm]).area > .45 * ROOM[rm].area or hit and (not rm or c.intersection(ROOM[rm]).area > .3 * ROOM[rm].area): bad['우회틈'].append((t['표'], '표 없이 닿음', hit[:4])); break
        # 들어가는 문 = 매표대 옆, 폭 0.9
        gs = [(w, g) for w, g in GT if w['방'] == n]
        for w, g in gs:
            if g.length < .9 - 1e-6 or not (geo(dict(box=t['카운터'])).distance(g) < 3.2): bad['우회틈'].append((t['표'], w['label'][:14], '폭·거리', round(g.length, 2)))
            z = g.buffer(.45, cap_style=2)
            for o in HARD:
                if geo(o).intersection(z.buffer(-.02)).area > .003: bad['문앞'].append((w['label'][:14], n, o['label'][:18]))
        # 나가는 길 0.9: 줄 자리를 빼고, 들어가는 문을 막고도 방 안 → 문
        if rm or n == '서쪽 복도':
            out = walk.difference(U([b.buffer(.03) for b in BAR] + [g.buffer(.05) for w, g in GT if w['방향'] == '들어감'] + [box(*x['줄']) for x in D['매표']] + [Polygon()])).buffer(-.39); oc = list(out.geoms) if hasattr(out, 'geoms') else [out]
            if rm:
                ex = [d for d in DOORS if d['to'] == rm]; core = ROOM[rm].buffer(-.9).difference(U([geo(o).buffer(.45) for o in HARD if o['room'] == rm] + [Polygon()])); core = max(core.geoms, key=lambda g: g.area) if hasattr(core, 'geoms') else core
                hall = ROOM[('서' if ROOM[rm].centroid.x < 40 else '동') + '쪽 복도']
                if not any(c.intersection(core).area > .4 * core.area and any(c.distance(Point(d['x'], d['y'])) < .5 for d in ex) and c.intersection(hall).area > .5 for c in oc): bad['줄과나감'].append((t['표'], '줄을 피해 나가는 0.9 m 길 없음'))
            elif not any(c.distance(Point(8.8, 60.6)) < .5 and c.distance(Point(12.0, 64.2)) < .5 for c in oc): bad['줄과나감'].append((t['표'], '줄을 피해 나가는 0.9 m 길 없음'))
    # ㄹ 계단 앞(꼭대기·바닥) 1.5 m 비움 + 의자·줄 1.0 m 밖
    E_ = [('안 계단(서) 꼭대기', box(8.05, 60.5, 9.55, 62.0)), ('안 계단(동) 꼭대기', box(67.55, 49.9, 69.05, 51.4))] if F == 12 else [('안 계단(서) 바닥', box(8.05, 51.56, 9.55, 53.06)), ('안 계단(동) 바닥', box(65.95, 49.9, 67.45, 51.4))]
    for n, z in E_:
        for o in lines + HARD:
            if geo(o).intersection(z).area > 1e-3: bad['계단앞'].append((n, o['label'][:20]))
            elif o['kind'] in ('bench', 'line') and geo(o).distance(z) < (.5 if o['kind'] == 'bench' else 0) - 1e-6: bad['계단앞'].append((n, '0.5 m 안', o['label'][:20], round(geo(o).distance(z), 2)))
        for b in BAR:
            if b.intersection(z.buffer(-.03)).length > .01: bad['계단앞'].append((n, '칸막이가 막음'))
    if F == 11:
        for o in lines:
            v = min(geo(o).distance(box(*q)) for s in D['안계단'] for q in s['fl'] + [s['land']])
            if v < 1.2 - 1e-6: bad['계단앞'].append(('안 계단 옆 줄 1.2 m 안', o.get('표'), round(v, 2)))
    # ㅁ 계단 옆 떨어짐 막는 난간(벽 쪽 0.1 m 안 빼고 다)
    gd = U([l.buffer(.12) for w, l in WL if w['kind'] in ('guard',) and w.get('높이', 0) >= 1.2 and '안 계단 옆' in w['label']] + [l.buffer(.12) for w, l in SOLIDW] + [Polygon()])
    for s in D['안계단']:
        f0, f1 = s['fl']; L = s['land']
        ed = [LineString([(q[k], q[1]), (q[k], q[3])]) for q in (f0, f1, L) for k in (0, 2)] + [LineString([(L[0], L[k]), (L[2], L[k])]) for k in (1, 3)]
        foot = U([box(*f0), box(*f1), box(*L)]).buffer(.11, join_style=2).buffer(-.11, join_style=2); op = foot.exterior; tr = [LineString([(f0[0], f0[1]), (f0[2], f0[1])]), LineString([(f1[0], f1[3] if '서' in s['name'] else f1[1]), (f1[2], f1[3] if '서' in s['name'] else f1[1])])]
        miss = op.difference(gd).difference(U(tr).buffer(.13, cap_style=3))
        if miss.length > .15: bad['계단옆난간'].append((s['name'], '난간 없는 옆 길이', round(miss.length, 2)))
    # ㅂ 계단 밑 높이 2.1 m 안 되는 곳(판 두께 0.30) = 막이로 덮임
    if F == 11:
        for s in D['안계단']:
            f0, f1 = s['fl']; L = s['land']; up = '서' in s['name']; k = .3 / .175 * .27
            low = U([box(*f0), box(*L), box(f1[0], f1[1], f1[2], f1[1] + k) if up else box(f1[0], f1[3] - k, f1[2], f1[3])]).difference(U([geo(o).buffer(.06) for o in O if o['kind'] == 'stairbox'] + [Polygon()]))
            if low.area > .02: bad['계단밑'].append((s['name'], '낮은데 안 막은 넓이', round(low.area, 2)))
        for o in HARD:
            if o['kind'] == 'casein' and '붙박이' in o['label'] and LineString([(o['box'][0], o['box'][1]), (o['box'][0], o['box'][3])]).difference(U([geo(q).buffer(.06) for q in O if q['kind'] == 'stairbox'])).length < .05: continue      # 등 전체가 막이에 붙은 붙박이
            if o['kind'] == 'casein' and any(geo(o).distance(box(*q)) < .5 - 1e-6 for s in D['안계단'] for q in s['fl'] + [s['land']]) and o['room'] == '큰 전시실(동)': bad['계단밑'].append(('계단 옆 0.5 m 안', o['label'][:18], [round(v, 2) for v in o['box']]))
    # ㅅ 매표 직원 자리 0.9 × 0.9(등 뒤로 드나듦) · 매표대 옆 · 들어갈 길 0.6
    hd = [(o, geo(o)) for o in HARD]; wl = U([l.buffer(.04) for _, l in SOLIDW]); rch = walk.difference(U([b.buffer(.03) for b in BAR] + [Polygon()])).buffer(-.27); rc = list(rch.geoms) if hasattr(rch, 'geoms') else [rch]
    for t in D['매표']:
        c = box(*t['카운터']); st = min((o for o in O if o['label'] == '매표 직원 의자'), key=lambda o: geo(o).distance(c)); p = geo(st).centroid; ok = False
        for i in np.arange(-.85, -.04, .05):
            for j in np.arange(-.85, -.04, .05):
                z = box(p.x + i, p.y + j, p.x + i + .9, p.y + j + .9).buffer(-.045)
                if not z.intersects(wl) and not any(g.intersection(z).area > 1e-4 for o, g in hd if o is not st) and not any(l.intersects(z) for l in BAR) and not any(geo(x).intersection(z).area > .01 for x in lines): ok = True; break
            if ok: break
        if not ok: bad['직원자리'].append((t['표'], '0.9 × 0.9 m 안 나옴'))
        if geo(st).distance(c) > .45: bad['직원자리'].append((t['표'], '매표대에서 멂', round(geo(st).distance(c), 2)))
        hz = Point(18.3, 55) if p.x < 40 else Point(61.7, 55)
        if not any(q.distance(p) < .55 and q.distance(hz) < .5 for q in rc): bad['직원자리'].append((t['표'], '직원이 들어갈 0.55 m 길 없음'))
    # ㅇ 수장고: 문 안 2.5 × 2.5 도는 자리 · 끌어낸 레일 앞 1.0 · 작업대 ↔ 레일 1.2
    if F == 12:
        S = [o for o in O if o['room'] == '작품 수장고' and not (o.get('wall') or o.get('mark'))]; g = ROOM['작품 수장고'].buffer(.02); d = next(d for d in DOORS if d['to'] == '작품 수장고')
        if not any(g.contains(z := box(68 + i, j, 70.5 + i, j + 2.5)) and z.distance(Point(d['x'], d['y'])) < 1.0 and not any(geo(o).intersection(z).area > 1e-3 for o in S) for i in np.arange(0, 1, .05) for j in np.arange(36.5, 41, .05)): bad['큰작품도는자리'].append(('문 안 2.5 × 2.5 m 안 비었음',))
        RL = [o for o in S if o['kind'] == 'rail']
        for o in RL:
            z = front(o['box'], o['face'], 2.9)
            for q in S:
                if q is not o and geo(q).intersection(z).area > 1e-3: bad['큰작품도는자리'].append(('끌어낸 레일 앞 1.0 m 안', o['label'][-3:], q['label'][:12]))
        for q in S:
            if q['kind'] == 'table':
                v = min(geo(q).distance(U([geo(o), front(o['box'], o['face'], 1.9)])) for o in RL)
                if v < 1.2 - 1e-6: bad['큰작품도는자리'].append(('작업대 ↔ 끌어낸 레일', round(v, 2)))
    # ㅈ 휠체어 자리: 탁자 폭 안 · 맞은편 의자와 무릎 0.9 · 옆 의자 0.2
    for o in O:
        if o['kind'] != 'wheel' or o.get('lounge'): continue
        T = [q for q in O if q['kind'] == 'table' and q['room'] == o['room'] and geo(q).intersection(geo(o)).area > 1e-3]
        for t in T:
            i = geo(t).intersection(geo(o)).bounds; h = (i[2] - i[0]) >= (i[3] - i[1]); a, b = (o['box'][0], o['box'][2]) if h else (o['box'][1], o['box'][3]); c, d = (t['box'][0], t['box'][2]) if h else (t['box'][1], t['box'][3])
            if a < c - .021 or b > d + .021: bad['휠체어무릎'].append((o['room'], '탁자 밖으로', round(max(c - a, b - d), 2)))
            dep = (t['box'][3] - t['box'][1]) if h else (t['box'][2] - t['box'][0]); kn = (i[3] - i[1]) if h else (i[2] - i[0])
            for q in O:
                if q['kind'] != 'chair' or q['room'] != o['room'] or geo(q).distance(geo(t)) > .1: continue
                qa, qb = (q['box'][0], q['box'][2]) if h else (q['box'][1], q['box'][3]); opp = (q['box'][1] < t['box'][1]) != (o['box'][1] < t['box'][1]) if h else (q['box'][0] < t['box'][0]) != (o['box'][0] < t['box'][0])
                if opp and qb > a and qa < b and dep - kn < .4 - 1e-6: bad['휠체어무릎'].append((o['room'], '맞은편 의자 무릎 자리', round(dep - kn, 2)))
        for q in O:
            if q['kind'] == 'chair' and q['room'] == o['room'] and geo(q).distance(geo(o)) < .2 - 1e-6: bad['휠체어무릎'].append((o['room'], '옆 의자', round(geo(q).distance(geo(o)), 2)))
    # ㅊ 소방 자리: 전시실 안 소화기 0 · 셔터 줄 · 비상조명 · 시각경보기 · 미분무
    for o in O:
        if o['kind'] == 'fire' and D['칸'].get(o['room'], {}).get('kind') in ('gal', 'media'): bad['전시실소화기'].append((o['room'], o['label']))
    FX = D['소방']; SH = FX.get('셔터', []); GL = U([l for w, l in WL if w['kind'] in ('glass_ext', 'glass_court', 'glass_shop')] + [Polygon()])
    for n, g in CORE.items():
        if D['코어'][n]['kind'] == 'esc' and not any(len(q['line']) > 3 and Polygon(q['line']).buffer(.01).contains(g) for q in SH): bad['셔터'].append((n, '둘레 셔터 자리 없음'))
    if F == 11:
        for x in (32.42, 47.58):
            if not any(len(q['line']) == 2 and abs(q['line'][0][0] - x) < .2 and LineString(q['line']).length + sum(d['w'] for d in DOORS if d.get('옆문') == '다리' and abs(d['x'] - x) < .2) > 3.05 for q in SH): bad['셔터'].append(('다리 끝 실내 천장 속 셔터 없음', x))
    for w in W:
        if w['kind'] == 'shutter': bad['셔터'].append(('바깥 다리 가운데 셔터(매달 천장 없음)', w['label'][:20]))
    for q in SH:
        l = LineString(q['line'])
        for o in HARD:
            if o['kind'] != 'fframe' and geo(o).distance(l) < .3 - 1e-6: bad['셔터'].append((q['이름'][:14], '줄 밑에', o['label'][:18]))
    for key, r in (('비상조명', 6.), ('시각경보기', 14.)):
        for n, g in AR_.items():
            if n == '아치 다리' and key == '시각경보기': continue
            P = [q['p'] for q in FX.get(key, []) if q['room'] == n and 'p' in q]; g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; m = shapely.contains_xy(g, XX, YY)
            if not P: bad[key].append((n, '자리 없음')); continue
            v = min_far(XX[m], YY[m], P)
            if v > r: bad[key].append((n, '가장 먼 곳', round(v, 1)))
            if key == '시각경보기':
                sw = U([l for w, l in WL if w['kind'] in ('wall', 'wall_ext', 'wall_ext2', 'wall_arch', 'skin_ext', 'wall_court')])
                for p in P:
                    if Point(p).distance(sw) > .12: bad[key].append((n, p, '벽 없는 데 뜸'))
                    if any(geo(o).distance(Point(p)) < .15 for o in O if o['kind'] in ('art', 'sign', 'fire')): bad[key].append((n, p, '그림·글판·소화전에 붙음'))
                    if Point(p).distance(GL) < .1 or any(seg(d).distance(Point(p)) < .3 for d in DOORS): bad[key].append((n, p, '유리·문 위'))
    for n in ('작은 전시실 1(서)', '큰 전시실(동)', '작품 수장고'):
        if n in ROOM and not all('미분무' in q.get('종류', '') for q in FX['S'] if q['room'] == n): bad['미분무'].append((n, '종이 그림 방인데 물 스프링클러'))
    # EV 홀: 고객 EV 문 앞 2.2 m(앉은 다리 0.45 넣고)
    for d in DOORS:
        if 'EV 문' in d['label'] and abs(abs(d['x'] - 40) - 13.7) < .05:
            z = box(min(d['x'], d['x'] + (2.2 if d['x'] < 40 else -2.2)), d['y'] - d['w'] / 2, max(d['x'], d['x'] + (2.2 if d['x'] < 40 else -2.2)), d['y'] + d['w'] / 2)
            for o in HARD:
                q = U([geo(o), front(o['box'], o['face'], .45)]) if o['kind'] == 'bench' and o.get('face') else geo(o)
                if o['room'].endswith('EV 홀') and q.intersection(z).area > 1e-3: bad['EV'].append((o['room'], '고객 EV 문 앞 2.2 m 안(앉은 다리)', o['label']))
    # ㅋ 뜬 의자: 관람 의자는 벽에 등(0.15 안) 아니면 양쪽 1.0 m 넘게 떨어져 가운데
    for o in O:
        if not o.get('관람') or D['칸'][o['room']]['kind'] == 'media': continue
        b = o['box']; h = b[2] - b[0] > b[3] - b[1]; g = ROOM[o['room']]; v = [g.boundary.distance(LineString([(b[0], y), (b[2], y)]) if h else LineString([(x, b[1]), (x, b[3])])) for x, y in ((b[0], b[1]), (b[2], b[3]))]
        if .15 < min(v) < .6 or (.15 < min(v) < 1. and '빛' in o['room']): bad['뜬의자'].append((o['room'], o['label'], '벽에서', round(min(v), 2)))
    # ㅌ 동 ↔ 서 안내 표지 · 에스컬 앞 · 재질표 글자
    if F == 12:
        P = [geo(o) for o in O if o['kind'] in ('sign', 'hang') and '맞은편' in o['label']]
        for n, x, y in (('고객 EV W2 앞', 11.5, 43.8), ('고객 EV E2 앞', 68.5, 43.8), ('안 계단(서) 꼭대기', 8.8, 61.5), ('회랑 나가는 문', 62.2, 55), ('서쪽 EV 홀', 28, 66), ('동쪽 EV 홀', 52, 66)):
            if not any(p.distance(Point(x, y)) < 5.5 for p in P): bad['표지'].append((n, '"맞은편 = 11층 다리" 없음'))
    else:
        for x in (15., 61.):
            for o in HARD:
                if geo(o).intersection(box(x, 46.05, x + 4, 49.0)).area > 1e-3: bad['에스컬'].append(('내리는 곳 3 m 안', o['label'][:18]))
            if sum(o['kind'] == 'hang' and box(x, 27, x + 4, 50).contains(geo(o)) for o in O) < 2: bad['에스컬'].append(('천장 매단 안내판 2개 없음', x))
    for n, v in D['재질표'].items():
        if n in D['칸'] and D['칸'][n]['kind'] != 'gal' and any('스포트 레일' in m['재료'] for m in v): bad['재질표'].append((n, '작품 방이 아닌데 작품 스포트 레일'))
        if n in D['칸'] and D['칸'][n]['kind'] == 'wc' and not any('월넛' in m['재료'] for m in v): bad['재질표'].append((n, '월넛 칸막이 빠짐'))
    # ㅍ 앞 화장실: 소변기 · 가림벽 · 칸 0.9
    for n in ROOM:
        if not n.startswith('앞 화장실'): continue
        fx = [o for o in O if o['room'] == n]
        if not any(o['kind'] == 'urinal' for o in fx): bad['화장실'].append((n, '남자 소변기 0'))
        if sum(o['kind'] == 'screen' for o in fx) < 2: bad['화장실'].append((n, '입구 가림벽 없음'))
        for o in fx:
            if o['kind'] == 'stall' and min(o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]) < .9 - 1e-6: bad['화장실'].append((n, '칸 폭', round(min(o['box'][2] - o['box'][0], o['box'][3] - o['box'][1]), 2)))
    extra3(F, D, O, geo, ROOM, CORE, PLATE, HOLE, DOORS, WL, walk, graph, dist, XX, YY, HARD, bad, info, front, seg, SOLIDW, BAR, GT, lines, SH)
    # ㅎ 통로 이름표가 아니라 직접 잰 폭
    if F == 11:
        cn = [o for o in HARD if o['room'] == '아트숍' and o['kind'] == 'counter'][0]; v = min(geo(cn).distance(geo(o)) for o in HARD if o['room'] == '아트숍' and o['box'][0] > cn['box'][2])
        if v < 1.4 - 1e-6: bad['통로'].append(('아트숍 가운데 길', round(v, 2)))
def lturn(a, b, w=.9):                                                    # 폭 a 문 → 폭 b 길로 90° 꺾을 때 지나갈 수 있는 가장 긴 물건(폭 w)
    t = np.linspace(.05, math.pi / 2 - .05, 400); return float((a / np.cos(t) + b / np.sin(t) - w / (np.sin(t) * np.cos(t))).min())
def extra3(F, D, O, geo, ROOM, CORE, PLATE, HOLE, DOORS, WL, walk, graph, dist, XX, YY, HARD, bad, info, front, seg, SOLIDW, BAR, GT, lines, SH):
    U = unary_union; E = Polygon(); W = D['walls']; GAL = [n for n, r in D['칸'].items() if r['kind'] in ('gal', 'media')]
    solid = U([l for _, l in SOLIDW] + [l for w, l in WL if w['kind'] == 'guard']); hard = U([geo(o) for o in HARD] + [E]); bars = U(BAR + [E]); gates = U([g for _, g in GT] + [E])
    void = U(list(HOLE.values()) + [E]); floor = U(list(ROOM.values())).buffer(.01).difference(void)
    def zone(d, dep, sh=.0):                                                # 문 폭 그대로 앞뒤로 dep
        w = d['w'] / 2 - sh; return [box(d['x'] - w, d['y'], d['x'] + w, d['y'] + dep), box(d['x'] - w, d['y'] - dep, d['x'] + w, d['y'])] if d['o'] == 'h' else [box(d['x'], d['y'] - w, d['x'] + dep, d['y'] + w), box(d['x'] - dep, d['y'] - w, d['x'], d['y'] + w)]
    # v3-1 문가름: 전시실 문(폭 전체) 앞뒤 1.5 m(나가는 문만은 0.9 m)에 칸막이·표 문·가구 0 — 문 가운데를 가르는 칸막이, 0.5~0.8 m 전실이 여기서 걸림
    for d in DOORS:
        if d['to'] not in GAL: continue
        dep = .9 if d.get('나감') else 1.5
        for z in zone(d, dep, .03):
            z = z.buffer(-.03)
            if bars.intersection(z).length > .01: bad['문가름'].append((d['to'], d['label'][:14], f'문 앞 {dep} m 안에 칸막이', '문에서', round(seg(d).distance(bars.intersection(z)), 2)))
            for w, g in GT:
                if g.intersection(z).length > .01: bad['문가름'].append((d['to'], d['label'][:14], f"문 ↔ '{w['방향']}' 문 사이", round(seg(d).distance(g.intersection(z)), 2)))
            for o in HARD:
                if geo(o).intersection(z).area > 1e-3: bad['문가름'].append((d['to'], d['label'][:14], f'문 앞 {dep} m 안', o['label'][:18]))
    for n in GAL:                                                            # 들어가는 문과 나가는 문이 따로인지
        ds = [d for d in DOORS if d['to'] == n]
        if not any(d.get('나감') for d in ds) or not any(not d.get('나감') for d in ds): bad['문가름'].append((n, '들어가는 문·나가는 문이 따로 아님', len(ds)))
    # v3-2 표 문: 유효 폭 1.0↑, 양쪽에 Ø1.5 도는 자리(문에 닿게) — 곧게 지나가면(앞 1.5 m 안 꺾임) 그것도 됨, 90° 꺾임은 0.9×1.3 휠체어를 계산해 1.6 m↑
    free = floor.difference(hard).difference(U([solid, bars, gates]).buffer(.002)); C15 = free.buffer(-.745); st = []
    for w, g in GT:
        if w['방향'] == '양쪽': continue                                     # 안 계단 위 = 휠체어가 안 다님(폭은 아래 계단꼭대기표문에서)
        if g.length < 1.1 - 1e-6: bad['표문도는자리'].append((w['방'], w['방향'], '표 문 폭 1.1 m 안 됨', round(g.length, 2)))
        (ax, ay), (bx, by) = g.coords[0], g.coords[-1]; h = abs(ay - by) < 1e-6; m = g.centroid
        for s in (1, -1):
            hw = g.length / 2; z = box(m.x - hw, min(m.y, m.y + s * 1.02), m.x + hw, max(m.y, m.y + s * 1.02)) if h else box(min(m.x, m.x + s * 1.02), m.y - hw, max(m.x, m.x + s * 1.02), m.y + hw)
            if C15.intersection(z).area > 1e-4: st.append((w['방'], w['방향'], 'Ø1.5')); continue
            q = 1.5; z = box(m.x - .5, min(m.y, m.y + s * q), m.x + .5, max(m.y, m.y + s * q)) if h else box(min(m.x, m.x + s * q), m.y - .5, max(m.x, m.x + s * q), m.y + .5)
            if free.buffer(.003).contains(z.buffer(-.01)): st.append((w['방'], w['방향'], '곧은 길 1.0×1.5')); continue
            ray = LineString([(m.x, m.y + s * .02), (m.x, m.y + s * 3)] if h else [(m.x + s * .02, m.y), (m.x + s * 3, m.y)]); hit = ray.intersection(U([solid, bars, gates, hard.boundary])); b = hit.distance(m) if not hit.is_empty else 3; L = lturn(g.length, b)
            if b >= 1.4 - 1e-6 and L >= 1.6: st.append((w['방'], w['방향'], f'꺾인 길 {b:.2f} m, 0.9 폭 휠체어 {L:.2f} m까지'))
            else: bad['표문도는자리'].append((w['방'], w['방향'], '앞이 좁음', round(b, 2), '꺾어 지나가는 가장 긴 길이', round(L, 2)))
    info['표 문 양쪽 도는 자리'] = st
    # v3-3 직원문·코어 문·화장실 문이 표 산 사람 자리 안에 갇히지 않음(칸막이·표 문을 못 넘는 것으로 보고 손님 복도에서 닿나)
    pub = walk.difference(U([bars.buffer(.03), gates.buffer(.05)] + [seg(d).buffer(.12) for d in DOORS if d.get('나감')])).buffer(-.3); ps = list(pub.geoms) if hasattr(pub, 'geoms') else [pub]
    for d in DOORS:
        if d['to'] in GAL or d.get('옆문') or any(t in d['label'] for t in ('배관', '계단 A', '계단 B', '샤프트')): continue
        hs = [ROOM[f'{s}쪽 복도'] for s in '서동']; zs = [z for z in zone(d, 1.0) if any(z.buffer(-.05).intersection(h).area > .3 * z.area for h in hs)]
        if not zs: continue
        if not any(p.intersection(z).area > .05 and any(p.intersection(h).area > 20 for h in hs) for p in ps for z in zs): bad['직원문갇힘'].append((d['to'], d['label'][:20], '손님 복도에서 표 없이 못 감'))
    # v3-4 옥내소화전까지 걸어서 25 m(여유 두고 24.5)
    M, ix, gr = graph(walk); P = [front(o['box'], o['face'], .6).centroid.coords[0] for o in O if o['kind'] == 'fire' and '소화전' in o['label']]; DH = dist(M, ix, gr, P, .4); far = {}
    for n, g in ROOM.items():
        m = M & shapely.contains_xy(g, XX, YY) & np.isfinite(DH)
        if m.any():
            i = np.argmax(np.where(m, DH, -1)); far[n] = round(float(DH.flat[i]), 1)
            if far[n] > 24.5: bad['소화전25m'].append((n, far[n], (round(XX.flat[i], 1), round(YY.flat[i], 1))))
    info['옥내소화전까지 걸어서 가장 먼(m)'] = max(far.values()); info['소화전 방별'] = far
    # v3-5 앞 화장실: 가림벽이 문 폭을 다 가림 + 복도에서 소변기가 안 보임 · 칸 깊이 1.3 × 폭 0.9, 칸 문 앞 0.9 · 세면대 앞 1.1 · 안쪽 길 0.85
    for n in ROOM:
        if not n.startswith('앞 화장실'): continue
        fx = [o for o in O if o['room'] == n]; sc = [geo(o) for o in fx if o['kind'] == 'screen']; ob_ = [o for o in fx if not SOFT(o)]; s = 1 if ROOM[n].centroid.x > 40 else -1; blk = U(sc + [l.buffer(.03) for _, l in SOLIDW])
        rm = ROOM[n].difference(LineString([(ROOM[n].bounds[0], 34.4), (ROOM[n].bounds[2], 34.4)]).buffer(.03))
        for d in [d for d in DOORS if d['to'] == n]:
            y0, y1 = d['y'] - d['w'] / 2, d['y'] + d['w'] / 2; near = [q for q in sc if abs(q.centroid.x - d['x']) < 2 and q.bounds[1] < y1 and q.bounds[3] > y0]; cov = sum(min(q.bounds[3], y1) - max(q.bounds[1], y0) for q in near)
            if cov < d['w'] - 1e-6: bad['앞화장실안'].append((n, d['label'][:6], '가림벽이 문을 가린 몫', f"{cov / d['w'] * 100:.0f}%"))
            for u in fx:
                if u['kind'] != 'urinal': continue
                c = geo(u).union(front(u['box'], u['face'], .5)); see = 0
                for vx in np.arange(.3, 3.01, .3):
                    for vy in np.arange(y0 - 2, y1 + 2.01, .1):
                        for t in (c.centroid, geo(u).centroid):
                            r = LineString([(d['x'] - s * vx, vy), (t.x, t.y)]); yy = vy + (t.y - vy) * vx / (vx + abs(t.x - d['x']))
                            if y0 < yy < y1 and not LineString([(d['x'] + s * .04, yy + (t.y - yy) * .04 / abs(t.x - d['x'])), (t.x, t.y)]).intersects(blk): see += 1
                if see: bad['앞화장실안'].append((n, '복도에서 소변기가 보임', u['label'][:10], see))
            inn = rm.difference(U([geo(o) for o in ob_])).buffer(-.42); inn = list(inn.geoms) if hasattr(inn, 'geoms') else [inn]; q = Point(d['x'] + s * .6, d['y']); me = [p for p in inn if p.distance(q) < .1]; i7 = rm.difference(U([geo(o) for o in ob_])).buffer(-.345); me7 = [p for p in (i7.geoms if hasattr(i7, 'geoms') else [i7]) if p.distance(q) < .1]
            for o in fx:
                if o['kind'] in ('urinal', 'stall', 'sink') and (geo(o).centroid.y < 34.4) == (d['y'] < 34.4) and not any(p.distance(front(o['box'], o['face'], .55)) < .02 for p in (me7 if o['kind'] == 'urinal' else me)): bad['앞화장실안'].append((n, o['label'][:14], '문에서 못 감(칸·세면대 0.84 m, 소변기 0.7 m 길)'))
        for o in fx:
            b = o['box']
            if o['kind'] == 'stall':
                f = o['face']; dep = b[2] - b[0] if f in 'EW' else b[3] - b[1]; wid = b[3] - b[1] if f in 'EW' else b[2] - b[0]
                if dep < 1.3 - 1e-6 or wid < .9 - 1e-6: bad['앞화장실안'].append((n, o['label'], '칸 깊이·폭', round(dep, 2), round(wid, 2)))
                if not rm.buffer(.03).contains(front(b, f, .9)) or any(geo(q).intersection(front(b, f, .9)).area > 1e-3 for q in ob_ if q is not o): bad['앞화장실안'].append((n, o['label'], '칸 문 앞 0.9 m 막힘'))
            if o['kind'] == 'sink':
                z = front(b, o['face'], 1.1)
                for q in ob_:
                    if q is not o and geo(q).intersection(z).area > 1e-3: bad['앞화장실안'].append((n, '세면대 앞 1.1 m 안', q['label'][:14], round(geo(o).distance(geo(q)), 2)))
            if o['kind'] == 'urinal':
                z = front(b, o['face'], .75)
                if not rm.buffer(.03).contains(z) or any(geo(q).intersection(z).area > 1e-3 for q in ob_ if q is not o and q['kind'] != 'urinal'): bad['앞화장실안'].append((n, '소변기 앞 0.75 m 막힘'))
    # v3-6 고객 EV 홀: 앉은 다리(0.45) 앞에서 맞은편 벽까지 2.2 m — EV 문 앞만이 아니라 벤치 전부
    for o in O:
        if o['kind'] == 'bench' and o['room'] in ('서쪽 EV 홀', '동쪽 EV 홀'):
            v = (o['box'][0] - 26.3 if o['box'][0] < 40 else 53.7 - o['box'][2]) - .45; info['EV 홀 앉은 뒤 남는 폭(m)'] = min(round(v, 2), info.get('EV 홀 앉은 뒤 남는 폭(m)', 9))
            if v < 2.2 - 1e-6: bad['EV홀앉은폭'].append((o['room'], round(v, 2)))
    # v3-7 방화셔터 줄 ↔ 자동문 문짝 0.35 · v3-8 셔터 옆 따로 선 방화문(다리 끝·에스컬)
    for q in SH:
        l = LineString(q['line'])
        for d in DOORS:
            for p in d.get('문짝') or []:
                if box(*p).distance(l) < .35 - 1e-6: bad['셔터와문짝'].append((q['이름'][:12], d['to'], round(box(*p).distance(l), 2)))
    if F == 11:
        for x, sw in ((32.42, 'W'), (47.58, 'E')):
            dr = [d for d in DOORS if d.get('옆문') == '다리' and abs(d['x'] - x) < .05]; s_ = [q for q in SH if len(q['line']) == 2 and abs(q['line'][0][0] - x) < .2]
            if not dr: bad['옆방화문'].append(('다리 끝', x, '옆 방화문 없음')); continue
            if dr[0]['swing'] != sw or dr[0]['w'] < .9: bad['옆방화문'].append(('다리 끝', x, '열리는 쪽·폭'))
            ys = [sorted((s_[0]['line'][0][1], s_[0]['line'][1][1])), [dr[0]['y'] - dr[0]['w'] / 2, dr[0]['y'] + dr[0]['w'] / 2]] + [[o['box'][1], o['box'][3]] for o in O if o['kind'] == 'fframe' and abs((o['box'][0] + o['box'][2]) / 2 - x) < .1]
            c = U([LineString([(0, a), (0, b)]) for a, b in ys]).length
            if c < 3.39: bad['옆방화문'].append(('다리 끝', x, '3.4 m 중 안 막힌 틈', round(3.4 - c, 2)))
        for n, g in CORE.items():
            if D['코어'][n]['kind'] != 'esc': continue
            dr = [seg(d) for d in DOORS if d.get('옆문') == '에스컬' and seg(d).distance(g) < .3]
            if not dr: bad['옆방화문'].append((n, '옆 방화문 없음')); continue
            for y in (30.95, 46.05):
                v = min(l.distance(LineString([(g.bounds[0], y), (g.bounds[2], y)])) for l in dr)
                if v > 3: bad['옆방화문'].append((n, '셔터 끝에서 3 m 넘음', round(v, 2)))
    if any(k_ in str(q.get('쪽문', '')) for q in SH for k_ in ('없음',)): bad['옆방화문'].append(('셔터 옆문 없음이라고 적힘',))
    # v3-9 재질 이름과 색(검은/흰) · 젖는 방 나무 판
    for n, v in D['재질표'].items():
        for m in v:
            h = m['hex'].split('/')[0].strip().lstrip('#'); lum = sum(int(h[i:i + 2], 16) * k_ for i, k_ in ((0, .299), (2, .587), (4, .114)))
            if '검은' in m['재료'] and lum > 110 or m['재료'].startswith('흰') and lum < 170: bad['재질색'].append((n, m['재료'][:16], m['hex']))
            if '칸막이' in m['부위'] and 'HPL' not in m['재료']: bad['재질색'].append((n, '젖는 방 칸막이가 나무 판', m['재료'][:12]))
    # v3-10 끌어낸 레일(1.9) 앞에 사람 자리 1.5 · v3-11 매표 직원 의자 ↔ 표 문 0.5
    for o in O:
        if o['kind'] == 'rail':
            for q in HARD:
                if q is not o and q['room'] == o['room'] and geo(q).intersection(front(o['box'], o['face'], 3.4 - 1e-6)).area > 1e-3: bad['레일앞1.5'].append((o['label'][-3:], q['label'][:10], round(geo(q).distance(front(o['box'], o['face'], 1.9)), 2)))
        if o['label'] == '매표 직원 의자':
            for w, g in GT:
                if geo(o).distance(g) < .5 - 1e-6: bad['직원의자와표문'].append((w['방'], w['방향'], round(geo(o).distance(g), 2)))
    # v3-12 죽은 틈: 매표 칸막이 안쪽에서 줄 자리를 빼면 폭 0.9로 못 쓰는 조각(문 바로 앞 빼고) 1.0 ㎡ 넘음
    for n in GAL:
        ds = [d for d in DOORS if d['to'] == n]; g = ROOM[n].difference(U([bars.buffer(.03), gates.buffer(.03), hard] + [geo(o) for o in lines])); en = [d for d in ds if not d.get('나감')] or ds; ps_ = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if any(p.distance(seg(d)) < .1 for d in en) and p.area < .4 * ROOM[n].area]; near = U([p for l in lines for p in ps_ if p.distance(geo(l)) < .1] + [E])
        near = near.union(U([p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.area < .2 * ROOM[n].area] + [E]))
        r = near.difference(near.buffer(-.44).buffer(.46)).difference(U([z for d in ds for z in zone(d, 1.5)] + [E]))
        for p in (r.geoms if hasattr(r, 'geoms') else [r]):
            if p.area > 1.0: bad['죽은틈'].append((n, round(p.area, 2), [round(v, 1) for v in p.bounds]))
    # v3-13 빛 전시실 서·동 북쪽 창 길이 같음 · v3-14 직원 휴게 의자 사이 0.35 · v3-15 경보기는 방 안쪽 벽면
    if F == 12:
        gl = [sum(LineString(w['pts']).intersection(box(*b)).length for w in W if w['kind'] in ('wall_ext', 'wall_ext2') and w.get('pts')) for b in ((29.4, 77, 33.2, 78.2), (46.8, 77, 50.6, 78.2))]
        if abs(gl[0] - gl[1]) > .1: bad['창대칭'].append(('북쪽 막힌 벽 서·동', [round(v, 2) for v in gl]))
    ch = [o for o in O if o['kind'] == 'chair' and '직원 휴게' in o['room']]
    for i, a in enumerate(ch):
        for b in ch[i + 1:]:
            if a['room'] == b['room'] and geo(a).distance(geo(b)) < .35 - 1e-6: bad['휴게의자간격'].append((a['room'], round(geo(a).distance(geo(b)), 2)))
    AR_ = {**ROOM, **{n: g for n, g in CORE.items()}}
    for q in D['소방'].get('시각경보기', []):
        if q['room'] in AR_ and not AR_[q['room']].buffer(-.03).contains(Point(q['p'])): bad['경보기벽면'].append((q['room'], q['p']))
    # v3-16 소화기 ↔ 벤치 0.8 · v3-17 카페·매장 소화기 앞 길 1.2
    for o in O:
        if o['kind'] != 'fire': continue
        for q in HARD:
            if q['kind'] == 'bench' and not q.get('lounge') and q['room'] == o['room'] and geo(q).distance(geo(o)) < .8 - 1e-6: bad['벤치와소화기'].append((o['room'], q['label'][:12], round(geo(q).distance(geo(o)), 2)))
            if q['room'] == o['room'] and geo(q).intersection(front(o['box'], o['face'], 1.2)).area > 1e-3: bad['소화기앞길'].append((o['room'], q['label'][:14], round(geo(q).distance(geo(o)), 2)))
    # v3-18 안 계단 꼭대기 ↔ 표 문 1.1 m↑, 표 문 = 계단 폭만큼(1.5↑)
    if F == 12:
        for n, tp in (('안 계단(서)', LineString([(8.05, 60.5), (9.55, 60.5)])), ('안 계단(동)', LineString([(67.55, 51.4), (69.05, 51.4)]))):
            for w, g in GT:
                if g.distance(tp) < 2.5:
                    if g.length < 1.5 - 1e-6: bad['계단꼭대기표문'].append((n, '표 문이 계단(1.5)보다 좁음', round(g.length, 2)))
                    if g.distance(tp) < 1.05 - 1e-6: bad['계단꼭대기표문'].append((n, '계단에 너무 가까움', round(g.distance(tp), 2)))
def extra31(F, D, O, geo, DOORS, bad, info, old):
    U = unary_union; seg = lambda w: LineString([w['a'], w['b']]); FX = [o for o in O if o['kind'] in ('fire', 'guide', 'sign') and '비상 호출' not in o['label']]; mn = {}
    def leaf(d):                                                            # 문이 열릴 때 쓸고 가는 네모(여닫이) 또는 밀려 간 문짝(미닫이)
        if d['slide']: return [box(*q) for q in d.get('문짝') or []]
        if not d.get('swing'): return []
        r = d['w'] / 2 if d.get('double') else d['w']; dx, dy = FD[d['swing']]; (ax, ay), (bx, by) = d['a'], d['b']
        return [box(min(ax, bx, ax + dx * r), min(ay, by, ay + dy * r), max(ax, bx, bx + dx * r), max(ay, by, by + dy * r))]
    low = U([Polygon()])
    for d in DOORS:
        ev = 'EV 문' in d['label'] or '샤프트' in d['label'] or '배관' in d['label']
        g = U([seg(d)] + ([] if ev else leaf(d)))
        for o in FX:                                                        # ① 벽에 붙는 것 ↔ 문 구멍·문짝 자리 0.30
            if o['room'] != d['frm'] and o['room'] != d['to'] and d['frm'] != '코어' and not d.get('옆문'): continue      # 벽 너머 다른 방
            v = geo(o).distance(g)
            if v < 1.2: mn[o['label'][:14] + ' ↔ ' + d['label'][:12]] = round(min(v, mn.get(o['label'][:14] + ' ↔ ' + d['label'][:12], 9)), 3)
            if v < .3 - 1e-6: bad['부착물이격'].append((o['room'], o['label'][:22], d['to'], d['label'][:22], round(v, 3)))
    TL = [o for o in O if o['kind'] in ('stairbox', 'stall', 'screen', 'case', 'rack', 'shelf', 'rail', 'locker', 'bench', 'sofa', 'screenm') or not SOFT(o) and (o.get('h') or 0) >= 1.5 and o['kind'] != 'plant']
    for q in D['소방'].get('시각경보기', []):                               # ② 경보기 앞·옆 0.30에 높은 것·계단 막음·앉는 자리
        for d in DOORS:
            for b in d.get('문짝') or []:
                if box(*b).distance(Point(q['p'])) < .15 and q['room'] in (d['frm'], d['to']): bad['경보기가림'].append((q['room'], q['p'], '자동문 문짝 자리', d['label'][:14]))
        for o in TL:
            v = geo(o).distance(Point(q['p']))
            if o['room'] == q['room'] and v < .3 - 1e-6: bad['경보기가림'].append((q['room'], q['p'], o['label'][:20], round(v, 3)))
    if F == 12:
        P = {n: sorted([q['p'] for q in D['소방']['시각경보기'] if q['room'] == f'빛 전시실({n})']) for n in '서동'}
        if sorted([round(80 - x, 2), round(y, 2)] for x, y in P['동']) != sorted([round(x, 2), round(y, 2)] for x, y in P['서']): bad['경보기가림'].append(('빛 전시실 서·동 경보기가 거울이 아님', P))
    for i, o in enumerate(FX):                                              # ③ 글판·표지 ↔ 가구 겹침 0, 글판·소화기·유도등끼리 0.10
        for q in O:
            if o['kind'] == 'sign' and not SOFT(q) and q['kind'] != 'stool' and geo(q).intersection(geo(o)).area > 1e-6: bad['글판과가구'].append((o['label'][:22], q['label'][:18]))
        for q in FX[i + 1:]:
            if o['room'] == q['room'] and geo(o).distance(geo(q)) < .1 - 1e-6: bad['글판과가구'].append((o['label'][:22], q['label'][:18], round(geo(o).distance(geo(q)), 3)))
    for d in DOORS:                                                         # ④ 문 구멍 ↔ 매표 칸막이·표 문 0.10(문틀 자리)
        if any(t in d['label'] for t in ('배관', '샤프트')): continue
        for w in D['walls']:
            if w['kind'] in ('barrier', 'gate') and seg(d).distance(seg(w)) < .1 - 1e-6: bad['문틀과칸막이'].append((d['label'][:20], w['label'][:16], round(seg(d).distance(seg(w)), 3)))
        if d.get('swing') and not d.get('double'):                          # ⑤ 한 짝 여닫이는 경첩 자리·열린 끝이 숫자로 있고 말과 맞음
            c = d.get('경첩자리'); e = d.get('열린끝')
            if not c or not e: bad['경첩표기'].append((d['label'][:24], '경첩 자리 없음')); continue
            if c != d[d['경첩']] or abs(math.dist(c, e) - d['w']) > .002 or (e[0] - c[0]) * FD[d['swing']][0] + (e[1] - c[1]) * FD[d['swing']][1] < d['w'] - .002: bad['경첩표기'].append((d['label'][:24], '숫자가 안 맞음'))
            if '남쪽' in d['label'] and '경첩' in d['label'] and abs(c[1] - min(d['a'][1], d['b'][1])) > 1e-6: bad['경첩표기'].append((d['label'][:24], '말은 남쪽, 자리는 북쪽'))
            z = LineString([c, e]).buffer(.03)
            for o in O:
                if not o.get('mark') and o['kind'] not in ('exitsign', 'cam', 'fframe') and geo(o).intersection(z).area > 1e-4: bad['경첩표기'].append((d['label'][:24], '열린 문짝에 닿음', o['label'][:18]))
    info['벽 부착물 ↔ 문 가장 가까운 순(m)'] = sorted(mn.items(), key=lambda t: t[1])[:8]
    if old and os.path.exists(old):                                         # ⑥ v3에서 그대로여야 하는 것: 작품·매표대·방·유리·바깥벽·안 계단·사람 0
        E = json.load(open(old)); W = lambda J, *k: [(w['kind'], w.get('pts') or [w['a'], w['b']]) for w in J['walls'] if w['kind'] in k]
        for k in ('작품', '매표', '칸', '코어', '뚫린곳', '안계단', '판', '유리안', '사람'):
            if E[k] != D[k]: bad['v3그대로'].append((k, '바뀜'))
        for k in ('wall', 'wall_ext', 'wall_ext2', 'wall_arch', 'skin_ext', 'glass_ext', 'glass_court', 'glass_shop', 'guard', 'open'):
            if W(E, k) != W(D, k): bad['v3그대로'].append((k, '벽 바뀜'))
def min_far(X, Y, P): return float(np.min([np.hypot(X - p[0], Y - p[1]) for p in P], axis=0).max())
def check(F, path=None, quiet=False, 옛판=False):
    fl = f'{F}F'; DIR = IN + f'{fl}/도면/'; V_ = 'v3' if 옛판 else 'v3.1'; path = path or DIR + ('_보관/' if 옛판 else '') + f'{fl}_{V_}_안.json'; D = json.load(open(path)); A = json.load(open(REPO + f'lab/gpt/a26/src/layout20/floor-{fl}.json'))
    bad = {k: [] for k in K}; info = {}; O = D['objs']; geo = lambda o: box(*o['box'])
    ROOM = {}
    for n, r in D['칸'].items():
        g = pg(r['poly'])
        for h in r.get('구멍', []): g = g.difference(Polygon(h))
        ROOM[n] = g
    CORE = {n: pg(c['poly']) for n, c in D['코어'].items()}; SP = {**ROOM, **CORE}; PLATE = unary_union([Polygon(p).buffer(0.005) for p in D['판']]); HOLE = {n: pg(p) for n, p in D['뚫린곳'].items()}
    DOORS = [w for w in D['walls'] if w['kind'] == 'door']; WL = [(w, LineString(w.get('pts') or [w['a'], w['b']])) for w in D['walls'] if w['kind'] not in ('door', 'open', 'shutter', 'gate')]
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
        if a['kind'] in ('line', 'fframe'): continue
        for w, ln in WL:
            if a['kind'] == 'exitsign' and w['kind'] == 'barrier': continue      # 유도등은 문 위 2.1 m, 칸막이는 1.0 m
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
    D['칸_zone'] = {r['zone']: n for n, r in D['칸'].items()}
    # 7 작품 = a26 그대로(자리·개수·K24)
    P20 = {(D['칸_zone'][p[0][:6]], p[0][7:]): p for p in A['pictures20']}; ids = {k[1] for k in P20}; got = {(a['방'], a['id']): a for a in D['작품'] if a['id'] in ids}      # 방까지 같이 봄(빛 전시실 두 곳의 그림 번호 F1~F3이 같아 3점이 안 세어지던 것)
    if set(got) != set(P20): bad['작품그대로'].append(('빠짐·더함', sorted(set(P20) ^ set(got))))
    for k_, p in P20.items():
        if k_ in got:
            b = got[k_]['box']; 
            if not box(*b).buffer(.03).contains(Point(p[1], p[2])): bad['작품그대로'].append((k_, '자리 옮겨짐'))
    up = open(REPO + 'lab/gpt/a26/retail/upper.js', encoding='utf-8').read(); s_ = up.index('const HANG24={'); blk = up[s_:up.index('const SCULPT24', s_)]
    rows = [json.loads('[' + r.replace("'", '"').replace(',.', ',0.') + ']') for r in re.findall(r"\[('[ENSW]',[^\]]*)\]", blk)]; mine = [r for r in rows[:17]] if F == 11 else [r for r in rows[17:]]
    from 미술관_v31_공통_안 import HANG24, SCULPT24
    if [r[:5] for r in mine] != [[float(v) if not isinstance(v, str) else v for v in r] for r in HANG24[F]] and [[r[0]] + [float(v) for v in r[1:5]] for r in mine] != [[r[0]] + [float(v) for v in r[1:]] for r in HANG24[F]]: bad['작품그대로'].append(('소장품 그림 K24 다름', len(mine)))
    info['작품 수(원작 복제, 소장 그림, 조각)'] = (len(P20), len(mine), sum(a['종류'] == '조각' for a in D['작품'])); info['영상 벽'] = sum(a['종류'] == '영상 벽' for a in D['작품'])
    if sum(info['작품 수(원작 복제, 소장 그림, 조각)']) + info['영상 벽'] != len(D['작품']): bad['작품그대로'].append(('합계가 목록과 다름', len(D['작품'])))
    for x, y, _ in SCULPT24[F]:
        if not any(a['종류'] == '조각' and box(*a['box']).centroid.distance(Point(x, y)) < .01 for a in D['작품']): bad['작품그대로'].append(('조각 옮겨짐', x, y))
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
        VD[a['id']] = round(m, 2); need = max(1.5, .8 * a['폭']) if a['폭'] > 2 else 1.5
        if m < need - 1e-6 and m >= 1.35 and any(o['kind'] == 'sculpt' and o['room'] == a['방'] and geo(o).distance(box(*b)) < 1.5 for o in O): info.setdefault('알고 둔 것(조각 자리 = 광수 결정이라 못 옮김, 보는 거리 1.35~1.5 m)', []).append((a['id'], a['제목'], round(m, 2))); continue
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
    op = path.replace(fl, f'{23 - F}F')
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
            if q is not o and not SOFT(q) and geo(q).intersection(fz).area > 1e-3: bad['소방'].append(('소화기 앞 1 m', o['room'], q['label']))
        for d in DOORS:
            nd = .3 + (0 if 'EV 문' in d['label'] or '샤프트' in d['label'] else d['w'] / (2 if d.get('double') else 1) if not d['slide'] else 0)
            if d.get('경첩') and not d['slide']:                            # v3.1: 한 짝 문은 경첩 쪽 벽만 문짝이 덮음 → 손잡이 쪽은 0.3
                k_ = d[d['경첩']]; z_ = d['b' if d['경첩'] == 'a' else 'a']
                if geo(o).distance(Point(z_)) < geo(o).distance(Point(k_)): nd = .3
            if dl(d).distance(geo(o)) < nd - 1e-6: bad['소방'].append((f'문 열린 폭 + 0.3 = {nd:.2f} m 안', o['room'], d['label'], round(dl(d).distance(geo(o)), 2)))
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
    info['소방 개수'] = dict(스프링클러=len(FX['S']), 감지기=len(FX['D']), 소화전=sum('소화전' in o['label'] for o in EX), 소화기=sum('소화전' not in o['label'] for o in EX), 유도등=sum(o['kind'] in ('exitsign', 'guide') for o in O), 비상조명=len(FX.get('비상조명', [])), 시각경보기=len(FX.get('시각경보기', [])), 셔터=len(FX.get('셔터', [])))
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
            if a['room'] == b['room'] and geo(a).distance(geo(b)) < .15 - 1e-6: bad['의자간격'].append((a['room'], '옆 0.15 m 안', round(geo(a).distance(geo(b)), 2)))
            ta, tb = (min((o for o in O if o['kind'] == 'table' and o['room'] == q['room']), key=lambda o: geo(o).distance(geo(q)), default=None) for q in (a, b))
            if a['room'] == b['room'] and ta is not tb and geo(a).distance(geo(b)) < .5 - 1e-6: bad['의자간격'].append((a['room'], '다른 탁자 의자와 등 사이 0.5 m 안', round(geo(a).distance(geo(b)), 2)))
    FN = [o for o in O if o['kind'] in ('rack', 'rail', 'shelf', 'steel', 'counter') and not SOFT(o) and o.get('face')]
    for i, a in enumerate(FN):
        for b in FN[i + 1:]:
            if a['room'] == b['room'] and (a['face'] in 'NS') != (b['face'] in 'NS') and geo(a).distance(geo(b)) < .3 - 1e-6 and '정수기' not in a['label'] + b['label']: bad['모서리'].append((a['room'], a['label'], b['label'], round(geo(a).distance(geo(b)), 2)))
    extra(F, D, A, O, geo, ROOM, CORE, PLATE, HOLE, DOORS, WL, walk, graph, dist, XX, YY, HARD, AR_, bad, info, front)
    extra31(F, D, O, geo, DOORS, bad, info, None if 옛판 else DIR + f'_보관/{fl}_v3_안.json')
    gj = DIR + f'{fl}_v3.1_글씨검사결과.json'
    if path.endswith('_v3.1_안.json') and os.path.exists(gj):
        for k_, v in json.load(open(gj)).items():
            for x in v: bad['글씨'].append((k_, *x))
    cnt = {k_: len(v) for k_, v in bad.items()}; tot = sum(cnt.values())
    line = f"검사 {fl} {V_}: " + ' · '.join(f'{k_} {v}' for k_, v in cnt.items()) + f" → 문제 합계 {tot} (피난 가장 먼 곳 {far} m, 소화기까지 {info['소화기까지 걸어서 가장 먼(m)']} m, 통로 {len(D['aisles'])}곳, 작품 {len(D['작품'])})"
    if not quiet:
        print(line)
        for k_, v in bad.items():
            for x in v[:14]: print('  ', k_, x)
        print(json.dumps(info, ensure_ascii=False))
    if path.endswith('_v3.1_안.json'): json.dump(dict(한줄=line, 문제=cnt, 합계=tot, 자세히=bad, 값=info), open(DIR + f'{fl}_v3.1_검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
    return tot
