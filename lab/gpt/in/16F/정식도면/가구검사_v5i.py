# 16층 정식 도면 v5e 가구 — v5e 새 검사(도안팀 검토 #1·#2·#5·#6·#8·#10): 문 여는 자리·미닫이 문짝 자리 / 의자 등받이 뒤 0.15·앉은 뒤 0.45 m / 스툴 뒤 0.3 m(통로와 따로) / 스툴은 선반·카운터 밑 0.25 m까지만 밀어 넣음
# (옛 v5d 머리말) 16층 정식 도면 v5d 가구 (예외 1곳: aisle['exc'] — 광수 승인) (주문 단말 = 탁자 위라 겹침 검사 밖, 대신 탁자 안에 있는지 따로 봄) 기계 검사: 겹침 / 통로 비움·폭 / 유리 앞 0.9 m / 방 밖·코어 침범 / 벽선 뚫음 / 장애인 화장실 치수
import json, sys
from shapely.geometry import box, Point, Polygon, LineString
from shapely.ops import unary_union
from shapely.affinity import scale
D = json.load(open(sys.argv[1]))   # v5i: 도면 파일을 인자로
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-16F.json'))
plate = Polygon(F['plate'][0])
zz = {i: Polygon(z[2][0]) for i, z in zip(F['zoneIDs'], F['zones'])}
cores = unary_union([Polygon(c[3]).buffer(0) for c in F['cores'] if c[0] != 'hall'])
def mir(g): return scale(g, xfact=-1, yfact=1, origin=(40, 0))
def geo(o):
    if o['shape'] == 'poly': return Polygon(o['pts']).buffer(0)
    return box(*o['box']) if o['shape'] == 'rect' else Point(*o['c']).buffer(o['r'], 32)
YW = 61.6
TWE = box(65.5, YW, 67.9, 63.8)
rooms = {
 ('E', '전망 바'): plate.intersection(box(56, 57.7, 65.5, 63.8).union(box(65.5, 57.7, 76, YW))),
 ('E', '바 직원 자리'): box(65.95, 60.7, 75.99, YW).union(box(67.9, YW, 75.99, 61.65)).union(box(69.0, 61.6, 70.4, 62.0)),
 ('E', '바 주방'): box(67.9, 61.65, 72.0, 63.8), ('E', '바 창고'): box(72.0, 61.65, 75.99, 62.6),
 ('E', '장애인·가족 화장실'): TWE, ('W', '장애인·가족 화장실'): mir(TWE),
 ('W', '전망 카페'): plate.intersection(unary_union([box(4, 57.7, 8, 62.6), box(8, 57.7, 12.1, 63.8), box(12.1, 57.7, 14.5, YW),
                                              box(14.5, 57.7, 18.4, 63.8), box(18.4, 57.7, 24, 61.7), box(21.9, 61.7, 24, 62.6)])),
 ('W', '카페 직원 자리'): box(18.4, 61.7, 21.9, 62.6), ('W', '카페 준비실'): box(18.4, 62.6, 24.0, 63.8),
 ('E', '복도 대기'): plate.intersection(box(44, 60, 56, 65.6)), ('W', '복도 대기'): plate.intersection(box(24, 60, 36, 65.6)),
 ('E', '식당 창고·직원 휴게'): zz['16F-05'], ('W', '식당 창고·직원 휴게'): zz['16F-09'],
 ('E', 'EV 홀'): box(50.7, 65.6, 53.7, 77.46), ('W', 'EV 홀'): box(26.3, 65.6, 29.3, 77.46),
 ('C', '전망 레스토랑 1'): zz['16F-07'], ('C', '주방 1(오픈형)'): zz['16F-15'],
}
rooms = {k: v.buffer(0.001) for k, v in rooms.items()}
glass = [LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] == 'glass_ext']
pl = LineString(F['plate'][0] + [F['plate'][0][0]])
for b in (box(56, 58.65, 59.36, 61.0), box(20.82, 58.9, 24, 61.0), box(29.3, 76.9, 45.157, 78.1)):
    glass.append(pl.intersection(b))
G = unary_union(glass)
wl = [(w, LineString([w['a'], w['b']])) for w in D['walls'] if w['kind'] in ('wall', 'glass_int', 'glass_ext', 'pass')]

bad = []
FIREK = ('exitsign', 'guide', 'fire')
O = [o for o in D['objs'] if o['kind'] not in ('zone', 'sign', 'tablet', 'onc') + FIREK]
def tuck_ok(a, b):   # 스툴(tuck)을 선반·카운터 밑에 밀어 넣은 것: 스툴 가운데가 가구 안쪽 0.25 m 안이면 괜찮음
    for s_, f_ in ((a, b), (b, a)):
        if s_.get('tuck') and f_['kind'] in ('ledge', 'counter'):
            c = Point(*s_['c']); fg = geo(f_)
            return (not fg.contains(c)) or fg.exterior.distance(c) <= 0.25 + 1e-6
    return False
for i in range(len(O)):
    gi = geo(O[i])
    for j in range(i + 1, len(O)):
        if gi.intersection(geo(O[j])).area > 1e-6 and not tuck_ok(O[i], O[j]):
            bad.append(('겹침', O[i]['room'], O[i]['kind'], O[i]['label'], O[j]['kind'], O[j]['label']))
for a in D['aisles']:
    ab = Polygon(a['poly']) if 'poly' in a else box(*a['box'])
    w = a.get('w', min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1]))
    if a.get('exc'): print('예외(광수 승인)', a['name'], '— 폭', w, '/ 기준', a['minw']); continue
    if w + 1e-6 < a['minw']: bad.append(('통로 폭 모자람', a['side'], a['name'], round(w, 2), a['minw']))
    for o in O:
        if geo(o).intersection(ab).area > 1e-6: bad.append(('통로 막힘', a['side'], a['name'], o['kind'], o['label'], o['c'] if 'c' in o else o.get('box')))
for o in O:
    g = geo(o)
    if not o['win'] and g.distance(G) < 0.9 - 1e-6:
        bad.append(('유리 앞 0.9 m 안', o['side'], o['room'], o['kind'], o['label'], round(g.distance(G), 2)))
    if not rooms[(o['side'], o['room'])].contains(g): bad.append(('방 밖으로 나감', o['side'], o['room'], o['kind'], o['label']))
    if g.intersection(cores).area > 1e-6: bad.append(('코어 침범', o['side'], o['room'], o['label']))
    for w, ln in wl:
        if ln.intersects(g.buffer(-0.03)): bad.append(('벽선 뚫음', o['side'], o['room'], o['kind'], o['label'], w['kind'], w['a'], w['b']))
# 장애인·가족 화장실 치수 (안 치수 = 벽 중심선 - 벽 두께 0.1 m)
for sd in 'EW':
    ws = [w for w in D['walls'] if w['side'] == sd and w.get('frame') and '화장실' in (w['label'] or '') and w['kind'] == 'wall']
    t = TWE if sd == 'E' else mir(TWE)
    iw, idp = t.bounds[2] - t.bounds[0] - 0.1, t.bounds[3] - t.bounds[1] - 0.1
    if iw < 1.6 - 1e-6 or idp < 2.0 - 1e-6: bad.append(('장애인 화장실 법 최소(폭 1.6 x 깊이 2.0) 못 미침', sd, round(iw, 2), round(idp, 2)))
    dr = [w for w in D['walls'] if w['side'] == sd and w['kind'] == 'door' and '화장실' in w['label']][0]
    dw = abs(dr['b'][0] - dr['a'][0]); print(f'{sd} 장애인 화장실: 벽 중심 {t.bounds[2]-t.bounds[0]:.2f} x {t.bounds[3]-t.bounds[1]:.2f} m, 안 {iw:.2f} x {idp:.2f} m, 문 폭 {dw:.2f} m')
    if dw < 0.9 - 1e-6: bad.append(('화장실 문 0.9 m 못 미침', sd))
for t in [o for o in D['objs'] if o['kind'] == 'tablet']:
    if not any(geo(o).contains(geo(t)) for o in D['objs'] if o['kind'] == 'table'): bad.append(('주문 단말이 탁자 밖', t['box']))
for t in [o for o in D['objs'] if o['kind'] == 'onc']:
    if not any(geo(o).contains(geo(t)) for o in D['objs'] if o['kind'] == 'counter'): bad.append(('카운터 위 물건이 카운터 밖', t['label']))
# ---------- v5e 새 검사 ----------
import math
solid = [o for o in O if o['kind'] not in ('chair', 'staffchair', 'stool')]
allwall = unary_union([ln for w, ln in wl] + [pl])
# (1) 여닫이 문 여는 자리(문짝 반원)에 가구 없음 / 미닫이 문짝이 들어갈 벽이 문 폭만큼 있음(옆에 다른 문·유리 없음)
from shapely.geometry import Polygon as PG
doors = [w for w in D['walls'] if w['kind'] == 'door']
for w in doors:
    a, b = w['a'], w['b']; L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    if w.get('sv'):
        vx, vy = w['sv']; leaves = [((a[0], a[1]), (ux, uy), L)] if L <= 1.2 else [((a[0], a[1]), (ux, uy), L / 2), ((b[0], b[1]), (-ux, -uy), L / 2)]
        for (hx, hy), (dx, dy), l in leaves:
            pts = [(hx, hy)] + [(hx + l * (math.cos(t) * dx + math.sin(t) * vx), hy + l * (math.cos(t) * dy + math.sin(t) * vy)) for t in [k * math.pi / 2 / 16 for k in range(17)]]
            sw = PG(pts).buffer(0)
            for o in O:
                if geo(o).intersection(sw).area > 1e-4: bad.append(('문 여는 자리에 가구', w['side'], w['label'], o['kind'], o['label']))
    elif w.get('slide'):
        segs = []
        if w['slide'] in ('+', 'both'): segs.append(LineString([b, (b[0] + ux * L / (2 if w['slide'] == 'both' else 1), b[1] + uy * L / (2 if w['slide'] == 'both' else 1))]))
        if w['slide'] in ('-', 'both'): segs.append(LineString([a, (a[0] - ux * L / (2 if w['slide'] == 'both' else 1), a[1] - uy * L / (2 if w['slide'] == 'both' else 1))]))
        for sg in segs:
            for v in D['walls']:
                if v is w or v['kind'] in ('wall', 'glass_int'): continue   # 유리 자동문은 붙박이 유리 옆으로 미끄러짐
                if LineString([v['a'], v['b']]).intersection(sg.buffer(0.02)).length > 0.03: bad.append(('미닫이 문짝 들어갈 벽에 다른 문·유리', w['side'], w['label'], v['kind'], v['label']))
            if not plate.buffer(0.05).contains(sg): bad.append(('미닫이 문짝이 층 밖', w['side'], w['label']))
    elif '미닫이' not in (w['label'] or ''): bad.append(('문 여는 방법 없음', w['side'], w['label']))
    else:
        bad.append(('미닫이인데 문짝 자리(slide) 안 적음', w['side'], w['label']))
# (2) 의자 등받이 뒤: 0.15 m는 무엇이든 비움, 0.45 m(앉으면 뒤로 빠짐)는 벽·가구·다른 의자와 안 겹침, 등 맞댄 의자끼리 0.45 m 띠가 겹치면 안 됨
BACK = {'N': (0, -1), 'S': (0, 1), 'E': (-1, 0), 'W': (1, 0)}
def strip(o, d):
    x0, y0, x1, y1 = o['box']; dx, dy = BACK[o['face']]
    if dx == 0: return box(x0, y1, x1, y1 + d) if dy > 0 else box(x0, y0 - d, x1, y0)
    return box(x1, y0, x1 + d, y1) if dx > 0 else box(x0 - d, y0, x0, y1)
WAIT11 = []   # 레스토랑 1 = 106석 광수 결정(#11) 대기 → 따로 셈
chairs = [o for o in O if o['kind'] in ('chair', 'staffchair')]
for o in chairs:
    for d, nm in ((0.15, '등받이 뒤 0.15 m'), (0.45, '앉은 뒤 0.45 m')):
        st = strip(o, d); hit = []
        room = rooms[(o['side'], o['room'])]
        if st.difference(room).area > 1e-4: hit.append('방 밖·유리')
        if st.intersects(allwall) and st.intersection(allwall).length > 1e-3: hit.append('벽')
        for q in O:
            if q is o: continue
            if geo(q).intersection(st).area > 1e-6: hit.append(q['kind'] + ':' + (q['label'] or ''))
        if d == 0.45:
            for q in chairs:
                if q is o or BACK[q['face']] != tuple(-v for v in BACK[o['face']]): continue
                if strip(q, 0.45).intersection(st).area > 1e-6: hit.append('등 맞댄 의자')
        if hit:
            bad.append(('의자 ' + nm + ' 모자람', o['side'], o['room'], o['box'], sorted(set(hit))[:3]))
# (3) 스툴(창가·바) 뒤 0.3 m는 통로·가구와 따로
AISLE = [(a, Polygon(a['poly']) if 'poly' in a else box(*a['box'])) for a in D['aisles'] if not a.get('exc')]
for o in [o for o in O if o['kind'] == 'stool']:
    c = Point(*o['c']); ang = o.get('ang', {'N': math.pi / 2, 'S': -math.pi / 2}.get(o['face'], 0))
    bx, by = -math.cos(ang), -math.sin(ang)
    z = LineString([(c.x, c.y), (c.x + bx * 0.3, c.y + by * 0.3)]).buffer(o['r'], 16).difference(c.buffer(o['r'], 32))
    for a, ag in AISLE:
        if ag.intersection(z).area > 1e-4: bad.append(('스툴 뒤 0.3 m가 통로를 먹음', o['side'], o['room'], o['c'], a['name']))
    for q in O:
        if q is not o and q['kind'] not in ('ledge', 'counter') and geo(q).intersection(z).area > 1e-4: bad.append(('스툴 뒤 0.3 m에 가구', o['side'], o['c'], q['kind'], q['label']))
for i, a in enumerate(D['aisles']):
    pass
# (4) v5g 소방 설비: 벽에 붙음 / 앞 1 m 비움(가구 없음) / 여닫이 문 열린 폭 + 0.3 m 밖 / 피난구 유도등은 실제 피난 문(문 선) 위에만
FX = [o for o in D['objs'] if o['kind'] in FIREK]
wall_all = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] != 'door'] + [LineString(c) for c in [Polygon(cc[3]).exterior.coords for cc in F['cores']]] + [LineString(Polygon(z[2][0]).exterior.coords) for z in F['zones']])
door_ln = [(w, LineString([w['a'], w['b']])) for w in D['walls'] if w['kind'] == 'door']
swings = []
for w in doors:
    if not w.get('sv'): continue
    a, b = w['a'], w['b']; L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; vx, vy = w['sv']
    lv = [((a[0], a[1]), (ux, uy), L)] if L <= 1.2 else [((a[0], a[1]), (ux, uy), L / 2), ((b[0], b[1]), (-ux, -uy), L / 2)]
    for (hx, hy), (dx, dy), l in lv:
        pts = [(hx, hy)] + [(hx + l * (math.cos(t) * dx + math.sin(t) * vx), hy + l * (math.cos(t) * dy + math.sin(t) * vy)) for t in [k * math.pi / 2 / 16 for k in range(17)]]
        swings.append((w, PG(pts).buffer(0.3)))
FD = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
for o in FX:
    g = geo(o)
    if o['kind'] == 'exitsign':
        if not any(ln.distance(g) < 0.2 and any(k in w['label'] for k in ('손님 문', '비상문', '입구')) for w, ln in door_ln): bad.append(('피난구 유도등이 피난 문 위가 아님', o['side'], o['label']))
        continue
    if o['kind'] == 'guide': continue
    if g.distance(wall_all) > 0.02: bad.append(('소방 설비가 벽에 안 붙음', o['side'], o['label']))
    x0, y0, x1, y1 = o['box']; dx, dy = FD[o['face']]
    fr = box(x1, y0, x1 + 1, y1) if dx > 0 else box(x0 - 1, y0, x0, y1) if dx < 0 else box(x0, y1, x1, y1 + 1) if dy > 0 else box(x0, y0 - 1, x1, y0)
    for q in O:
        if q['kind'] in ('chair', 'staffchair', 'stool'): continue
        if geo(q).intersection(fr).area > 1e-4: bad.append(('소방 설비 앞 1 m에 가구', o['side'], o['label'], q['label']))
    for w, sw in swings:
        if sw.intersection(g).area > 1e-6: bad.append(('소방 설비가 문 열린 폭 + 0.3 m 안', o['side'], o['label'], w['label']))
# (5) v5g 피난 통로: 카페·바 안 빈 바닥(가구·의자·스툴 빼고)에서 폭 0.9 m 길이 손님 문 ↔ 비상문을 잇고, 모든 손님 자리가 그 길 1.0 m 안(소파·벤치 1.6 m)
EXITS = {}
for w in D['walls']:
    if w['kind'] == 'door' and any(k in w['label'] for k in ('손님 문', '비상문')) and w['side'] in 'EW':
        EXITS.setdefault(w['side'], []).append(w)
for sd, rm in (('W', '전망 카페'), ('E', '전망 바')):
    free = rooms[(sd, rm)].difference(unary_union([geo(o) for o in O if o['side'] == sd and o['room'] == rm and o['kind'] not in ('zone',)]))
    path = free.buffer(-0.45, join_style=2).buffer(0.45, join_style=2)   # 0.9 m 폭이 지나가는 곳만
    comps = list(path.geoms) if hasattr(path, 'geoms') else [path]
    ex = EXITS.get(sd, [])
    def comp_of(w):
        ln = LineString([w['a'], w['b']]).buffer(0.6)
        for i, c in enumerate(comps):
            if c.intersection(ln).area > 0.05: return i
        return None
    ids = [comp_of(w) for w in ex]
    if len(ex) < 2: bad.append(('피난 출구 2곳 아님', sd, rm, len(ex)))
    elif None in ids or len(set(ids)) != 1: bad.append(('피난 통로(0.9 m)로 손님 문 ↔ 비상문이 안 이어짐', sd, rm, ids))
    else:
        P = comps[ids[0]]; far = 0
        for o in O:
            if o['side'] == sd and o['room'] == rm and o['seat'] > 0:
                dd = geo(o).distance(P); lim = 1.6 if o['kind'] in ('sofa', 'bench') else 1.0   # 소파(벤치)는 탁자 끝으로 미끄러져 나옴
                if dd > lim: bad.append(('손님 자리가 피난 통로에서 1 m 넘게 떨어짐', sd, rm, o['kind'], o.get('c') or o.get('box')))
        dists = [LineString([w['a'], w['b']]).distance(LineString([v['a'], v['b']])) for w in ex for v in ex if w is not v]
        print(f'{sd} {rm}: 출구 {len(ex)}곳, 출구끼리 {max(dists):.1f} m, 피난 통로 0.9 m 이어짐 O')
print('소방 설비', len(FX), '개 검사')
print('의자 등받이 검사: 의자', len(chairs), '개, 스툴', sum(1 for o in O if o['kind'] == 'stool'), '개, 문', len(doors), '개')
if WAIT11: print('광수 결정 대기(#11 레스토랑 106석) — 의자 뒤 모자람', len(WAIT11), '개 (문제 수에 안 넣음)')
# (6) v5i: 남쪽 벽 앞 줄 — 실제 통로 폭 / 탁자 사이 드나드는 틈 / 유리 보는 자리 수
NEWG = G.buffer(0.02)
if any(w['kind'] == 'glass_ext' and max(w['a'][1], w['b'][1]) < 58.9 for w in D['walls']): bad.append(('남쪽 유리가 남음',))
def back(o):   # 앉았을 때 뒤로 차지하는 자리까지
    if o['kind'] == 'chair': return geo(o).union(strip(o, 0.45))
    if o['kind'] == 'stool':
        c = Point(*o['c']); an = o.get('ang', math.pi / 2)
        return LineString([(c.x, c.y), (c.x - math.cos(an) * 0.3, c.y - math.sin(an) * 0.3)]).buffer(o['r'], 16)
    return geo(o)
for sd, rm, x0, x1 in (('W', '전망 카페', 5.65, 19.6), ('E', '전망 바', 60.4, 74.4)):
    R_ = [o for o in O if o['room'] == rm and o['kind'] != 'plant']
    so = [o for o in R_ if geo(o).centroid.y < 58.66 and x0 - .1 <= geo(o).centroid.x <= x1 or o['kind'] == 'sofa' and o['box'][1] < 58]
    lo = [o for o in R_ if geo(o).centroid.y < 60.0]
    no = [o for o in R_ if o not in lo and o not in so and geo(o).intersects(box(x0, 58, x1, 64))]
    wd = unary_union([back(o) for o in so if o['kind'] != 'ledge']).distance(unary_union([back(o) for o in no]))
    print(f'{sd} {rm}: 벽 앞 줄 ↔ 북쪽 가구 가장 좁은 통로(앉은 자리 빼고) {wd:.2f} m')
    if wd < 1.2 - 2e-3: bad.append(('벽 앞 통로 1.2 m 모자람', sd, round(wd, 2)))
    tb = sorted([o['box'] for o in so if o['kind'] == 'table'])
    if tb:
        gp = min(b[0] - a[2] for a, b in zip(tb, tb[1:])); print(f'   작은 탁자 {len(tb)}개, 탁자 사이 드나드는 틈 {gp:.2f} m')
        if gp < 0.5 - 1e-6: bad.append(('작은 탁자 사이 틈 0.5 m 모자람', sd, round(gp, 2)))
    view = wall = 0
    for o in R_:
        if not o['seat'] or o['kind'] == 'sofa': continue
        c = geo(o).centroid; an = o.get('ang', {'N': math.pi / 2, 'S': -math.pi / 2, 'E': 0, 'W': math.pi}[o['face']])
        ray = LineString([(c.x, c.y), (c.x + 1.3 * math.cos(an), c.y + 1.3 * math.sin(an))])
        if c.y < 60.7 and ray.intersects(NEWG): view += 1
        elif c.y < 60 and ray.intersects(unary_union([ln for w, ln in wl if w['kind'] == 'wall'])): wall += 1
    print(f'   바로 앞이 진짜 유리인 자리 {view}, 바로 앞이 막힌 벽인 자리 {wall}')
n = len(O)
print('검사한 가구', n, '개, 통로', len(D['aisles']), '곳')
for b in bad: print('X', *b)
print('기계 검사 문제', len(bad), '건')
sys.exit(1 if bad else 0)
