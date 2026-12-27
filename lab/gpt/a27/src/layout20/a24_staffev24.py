# a24 S24 ① 직원 EV 서·동 (광수 12/20 18:38, a19 화물 EV 자리 x4.05~8 y57~59.6 / 거울 x72~75.95)
#  승강로 = 층마다 그 자리 방을 깎음. 문 = 북쪽(뒷방 쪽, 평면 y 59.6 면). 3D·운행 = src/lift18.js 'W3.직원 EV'·'E3.직원 EV'.
#  층별 승강장:
#   2~10층  = 옆 직원 뒷방 띠(x6.1~8, y59.6~62.6)를 뒷방에 붙임(창고 귀퉁이는 뒷방으로)
#   11·12층 = 막다른 복도 주머니(x4.05~8, y59.6~62.6) → 직원 EV 홀(카드 문 동쪽), 장애인·가족 화장실은 북쪽 복도 띠(x13.5~17, y60.5~63.2 — 미디어아트관 문 x11.6~13.4 비킴)로 옮김(복도 2.4 m 남음)
#   13·14·15층 = x4.05~9, y59.6~62.6(+위 턱) → 직원 EV 홀(카드 문 북쪽 복도), 강좌실 1·휴게실 1·영업지원팀 1과 아래 방 띠가 줄어듦
#  벽(edges)은 바뀐 칸 둘레만 다시 계산(regen_walls). 16층은 건드리지 않음. 다시 돌려도 같은 결과(멱등: 'S24EV' 표시).
import json, os, math, copy, sys
from shapely.geometry import Polygon, box, Point, LineString, MultiLineString
from shapely.ops import unary_union, linemerge
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(R))
PI = 3.14159265
EVW = (4.05, 57.0, 8.0, 59.6)


def load(f):
    return json.load(open(f'{R}/floor-{f}F.json', encoding='utf-8'))


def save(f, d):
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{R}/floor-{f}F.json', 'w', encoding='utf-8').write(txt)
    pk = f'{A}/packs/floor-{f}F.js'; old = open(pk, encoding='utf-8').read()
    open(pk, 'w', encoding='utf-8').write(old[:old.index('=') + 1] + txt + ';\n')


def M(side):
    return (lambda x: x) if side == 'W' else (lambda x: 80 - x)


def mbox(side, x0, y0, x1, y1):
    m = M(side); a, b = sorted((m(x0), m(x1)))
    return box(a, y0, b, y1)


def zpoly(z):
    rings = z[2]
    return Polygon(rings[0], rings[1:]).buffer(0)


def to_rings(P):
    P = P.buffer(0)
    gs = [g for g in getattr(P, 'geoms', [P]) if g.geom_type == 'Polygon' and g.area > 0.05]
    if not gs: return None
    g = max(gs, key=lambda g: g.area)
    g = g.simplify(0.003)
    r = lambda c: [[round(x, 3), round(y, 3)] for x, y in list(c.coords)[:-1]]
    return [r(g.exterior)] + [r(h) for h in g.interiors]


W = lambda x, y: (round(260 + x, 4), round(18 - y, 4))


def rect(x, y, a, w, dd):
    c, s_ = math.cos(a), math.sin(a)
    return Polygon([(x + u * c + v * s_, y + u * s_ - v * c) for u, v in ((-w / 2, -dd / 2), (w / 2, -dd / 2), (w / 2, dd / 2), (-w / 2, dd / 2))])


# ---------------------------------------------------------------- 벽 다시 계산
def regen_walls(d, win):
    """win(평면 다각형) 안의 벽(edges)을 방·코어 경계로 다시 만듦. 바깥벽·벽 메움 칸·같은 방 안은 벽 없음. 문 자리는 비움."""
    plate = unary_union([Polygon(p).buffer(0) for p in d['plate']]) if d.get('plate') else None
    cells = []
    for z, i in zip(d['zones'], d['zoneIDs']):
        cells.append((z[0], i, zpoly(z)))
    for c in d['cores']:
        if c[0] == 'hall': continue
        cells.append((c[0], c[1], Polygon(c[3]).buffer(0)))
    sol = [Polygon(p[0] if isinstance(p[0][0], list) else p).buffer(0) for p in d.get('solids', [])]

    def who(x, y):
        if x < 4.0 or x > 76.0: return 'OUT'
        if plate is not None and not plate.contains(Point(x, y)): return 'OUT'
        for k, i, P in cells:
            if P.contains(Point(x, y)):
                return 'OUT' if k == 'wall' else (k, i)
        for P in sol:
            if P.contains(Point(x, y)): return 'OUT'
        return 'COR'
    # 1) 옛 벽: 창 안 부분 잘라 냄
    keep = []
    for e in d['edges']:
        X, Z, a, L = e[:4]; x, y = X - 260, 18 - Z
        p = (x - math.cos(a) * L / 2, y + math.sin(a) * L / 2); q = (x + math.cos(a) * L / 2, y - math.sin(a) * L / 2)
        ln = LineString([p, q])
        if not ln.intersects(win.buffer(-0.001)): keep.append(e); continue
        rest = ln.difference(win.buffer(-0.001))
        for g in getattr(rest, 'geoms', [rest]):
            if g.is_empty or g.length < 0.02: continue
            (u0, v0), (u1, v1) = g.coords[0], g.coords[-1]
            cx, cy = (u0 + u1) / 2, (v0 + v1) / 2
            e2 = list(e); e2[0], e2[1] = W(cx, cy); e2[3] = round(g.length, 4); keep.append(e2)
    # 2) 새 벽: 창 안 모든 경계선
    lines = []
    for k, i, P in cells:
        for g in getattr(P, 'geoms', [P]):
            for ring in [g.exterior] + list(g.interiors):
                lines.append(LineString(ring.coords))
    net = unary_union(lines).intersection(win)
    segs = []
    for g in getattr(net, 'geoms', [net]):
        if g.geom_type != 'LineString' or g.is_empty: continue
        cs = list(g.coords)
        for (x0, y0), (x1, y1) in zip(cs, cs[1:]):
            L = math.hypot(x1 - x0, y1 - y0)
            if L < 0.015: continue
            mx, my = (x0 + x1) / 2, (y0 + y1) / 2; nx, ny = -(y1 - y0) / L, (x1 - x0) / L
            A_, B_ = who(mx + nx * .09, my + ny * .09), who(mx - nx * .09, my - ny * .09)
            if A_ == B_ or 'OUT' in (A_, B_): continue
            own = B_ if A_ == 'COR' else A_
            segs.append(((x0, y0), (x1, y1), own))
    # 같은 주인·같은 직선끼리 잇기
    merged = []
    for own in {s[2] for s in segs}:
        ml = linemerge(MultiLineString([LineString([s[0], s[1]]) for s in segs if s[2] == own]))
        for g in getattr(ml, 'geoms', [ml]):
            cs = list(g.coords)
            # 꺾이는 점에서 나눔
            run = [cs[0]]
            for j in range(1, len(cs)):
                run.append(cs[j])
                if j < len(cs) - 1:
                    a1 = math.atan2(cs[j][1] - cs[j - 1][1], cs[j][0] - cs[j - 1][0]); a2 = math.atan2(cs[j + 1][1] - cs[j][1], cs[j + 1][0] - cs[j][0])
                    if abs((a1 - a2 + PI) % (2 * PI) - PI) > 0.01: merged.append((run, own)); run = [cs[j]]
            merged.append((run, own))
    # 문 자리 비우기 + edges 꼴로
    doors = [(x[0] - 260, 18 - x[1], x[3]) for x in d['doors']]
    out = []
    for run, own in merged:
        ln = LineString([run[0], run[-1]])
        cut = ln
        for dx, dy, dw in doors:
            if ln.distance(Point(dx, dy)) < 0.06:
                (x0, y0), (x1, y1) = run[0], run[-1]; L = ln.length; ux, uy = (x1 - x0) / L, (y1 - y0) / L
                gap = LineString([(dx - ux * dw / 2, dy - uy * dw / 2), (dx + ux * dw / 2, dy + uy * dw / 2)]).buffer(0.05, cap_style=2)
                cut = cut.difference(gap)
        for g in getattr(cut, 'geoms', [cut]):
            if g.is_empty or g.length < 0.02: continue
            (u0, v0), (u1, v1) = g.coords[0], g.coords[-1]
            a = math.atan2(-(v1 - v0), (u1 - u0))  # 화면 좌표(Z = 18 - y)
            X, Z = W((u0 + u1) / 2, (v0 + v1) / 2)
            k, i = own
            out.append([X, Z, round(a, 8), round(g.length, 4), 0.16, k, i, 'S24EV'])
    d['edges'] = keep + out
    return len(out)


def door(d, x, y, a, w, kind, ident):
    X, Z = W(x, y)
    if not any(abs(q[0] - X) < .02 and abs(q[1] - Z) < .02 for q in d['doors']):
        d['doors'].append([X, Z, a, w, kind, ident])


def carve(d, P, into=None):
    """P를 방에서 뺌(into 방에는 붙임). 1㎡ 미만 남은 조각은 가장 길게 맞닿은 이웃 방에 붙이고 그 방은 지움."""
    changed, dead = [], []
    for z, i in zip(d['zones'], d['zoneIDs']):
        if i == into or z[0] == 'wall': continue
        Q = zpoly(z)
        if Q.intersection(P).area > 0.01:
            rest = Q.difference(P)
            changed.append((i, round(Q.area, 2), round(rest.area, 2)))
            if rest.area < 1.0:
                dead.append((i, rest))
            else:
                z[2] = to_rings(rest)
    if into:
        z = d['zones'][d['zoneIDs'].index(into)]
        z[2] = to_rings(unary_union([zpoly(z), P]))
    ids = [i for i, _ in dead]
    for i, rest in dead:
        if rest.area > 0.02:
            best = None
            for z, j in zip(d['zones'], d['zoneIDs']):
                if j in ids or z[0] == 'wall': continue
                sh = rest.buffer(0.02).intersection(zpoly(z)).area
                if sh > 0.001 and (best is None or sh > best[0]): best = (sh, z)
            if best: best[1][2] = to_rings(unary_union([zpoly(best[1]), rest]))
    if ids:
        keep = [(z, i) for z, i in zip(d['zones'], d['zoneIDs']) if i not in ids]
        d['zones'] = [z for z, i in keep]; d['zoneIDs'] = [i for z, i in keep]
        d['doors'] = [x for x in d['doors'] if not (len(x) > 5 and x[5] in ids)]
    return changed, ids


def new_zone(d, kind, name, P, zid):
    if zid in d['zoneIDs']:
        z = d['zones'][d['zoneIDs'].index(zid)]; z[2] = to_rings(P); return
    d['zones'].append([kind, name, to_rings(P)]); d['zoneIDs'].append(zid)


def clear_items(d, P, tag):
    """P와 겹치는 집기 지움(개수 보고)."""
    n = 0
    if d.get('support20'):
        b = len(d['support20']); d['support20'] = [s for s in d['support20'] if not rect(*s[1:6]).intersects(P)]; n += b - len(d['support20'])
    if d.get('units20'):
        b = len(d['units20']); d['units20'] = [u for u in d['units20'] if not rect(u[2], u[3], u[4], u[5], u[6]).intersects(P)]; n += b - len(d['units20'])
    for r in d.get('retail20') or []:
        b = len(r['fixtures'])
        r['fixtures'] = [fx for fx in r['fixtures'] if not rect(float(fx[2]), float(fx[3]), float(fx[4]), float(fx[5]), float(fx[6])).intersects(P)]
        n += b - len(r['fixtures'])
    return n


def floor_ev(f):
    d = load(f)
    rep = {'층': f}
    for side in ('W', 'E'):
        m = M(side); sgn = 1 if side == 'W' else -1
        S = mbox(side, *EVW)
        tag = side + '3'
        # 이미 했으면 건너뜀
        if any(c[0] == 'ev' and c[1] == tag for c in d['cores']):
            rep[side] = '이미'; continue
        ring = [list(map(lambda v: round(v, 3), c)) for c in list(S.exterior.coords)[:-1]]
        win_parts = [S.buffer(0.02, join_style=2)]
        n_items = clear_items(d, S.buffer(0.05, join_style=2), tag)
        if f in (11, 12):  # 장애인·가족 화장실(EV 자리) → 북쪽 복도 띠로 먼저 옮김
            WC = mbox(side, 13.5, 60.5, 17.0, 63.2)
            for z, i in zip(d['zones'], d['zoneIDs']):
                if z[0] == 'wc' and '장애인' in z[1] and zpoly(z).intersection(S).area > 1:
                    z[2] = to_rings(WC); z[1] = z[1].replace('(옮김)', '(EV 옆으로 옮김)')
                    d['doors'] = [x for x in d['doors'] if not (len(x) > 5 and x[5] == i)]
                    door(d, m(15.25), 63.2, 0.0 if side == 'W' else PI, 1.0, 'slide', i)
            n_items += clear_items(d, WC, tag)
        ch, dead = carve(d, S)
        d['cores'].append(['ev', tag, '직원 EV', ring])
        # 승강장
        if f <= 10:
            back = [i for z, i in zip(d['zones'], d['zoneIDs']) if z[0] == 'staff' and '뒷방' in z[1] and zpoly(z).intersects(mbox(side, 6.1, 59.6, 8, 62.6))]
            assert back, (f, side, '뒷방 없음')
            Lnd = mbox(side, 6.1, 59.6, 8, 62.6)
            n_items += clear_items(d, mbox(side, 6.1, 59.6, 8, 61.0), tag)
            ch2, dead2 = carve(d, Lnd, into=back[0]); ch += ch2; dead += dead2
            win_parts.append(mbox(side, 3.95, 56.9, 8.1, 62.7))
            # 옛 창고 문(벽 x6.1)이 EV 자리면 지움
            d['doors'] = [x for x in d['doors'] if not S.buffer(0.03).contains(Point(x[0] - 260, 18 - x[1]))]
        elif f in (11, 12):
            Lnd = mbox(side, 4.05, 59.6, 8, 62.6)
            hid = f'{f}F-S{side}'
            ch2, dead2 = carve(d, Lnd); ch += ch2; dead += dead2
            new_zone(d, 'staff', '직원 EV 홀(' + ('서' if side == 'W' else '동') + ')', Lnd, hid)
            door(d, m(8.0), 61.55, -PI / 2, 1.0, 'card', hid)
            win_parts += [mbox(side, 3.95, 56.9, 8.1, 62.7), mbox(side, 13.4, 60.4, 17.1, 63.3)]
        else:  # 13·14·15
            top = 62.9 if any(zpoly(z).contains(Point(m(8.5), 62.75)) for z in d['zones']) else 62.6
            Lnd = unary_union([mbox(side, 4.05, 59.6, 9.0, 62.6), mbox(side, 8.0, 62.6, 9.0, top)])
            hid = f'{f}F-S{side}'
            n_items += clear_items(d, Lnd.buffer(0.05, join_style=2), tag)
            ch2, dead2 = carve(d, Lnd); ch += ch2; dead += dead2
            new_zone(d, 'staff', '직원 EV 홀(' + ('서' if side == 'W' else '동') + ')', Lnd, hid)
            door(d, m(8.5), top, 0.0 if side == 'W' else PI, 0.9, 'card', hid)
            win_parts.append(mbox(side, 3.95, 56.9, 9.1, top + 0.1))
        # EV 문(북쪽 면)
        door(d, m(7.05), 59.6, 0.0 if side == 'W' else PI, 1.1, 'ev', 'core')
        n_w = regen_walls(d, unary_union(win_parts))
        rep[side] = dict(깎은방=ch, 지운방=dead, 지운집기=n_items, 새벽=n_w)
    save(f, d)
    return rep


def floor1_ev():
    """1층(layout198/floor-1F.json): 명품 잡화 1·3 귀퉁이 → 승강로 + 직원 EV 홀(x4.05~9, y59.6~62.6, 카드 문 북쪽 복도)."""
    fn = os.path.join(os.path.dirname(R), 'layout198', 'floor-1F.json')
    d = json.load(open(fn, encoding='utf-8'))
    d['zoneIDs'] = list(d['zones199'])
    rep = {'층': 1}
    for side in ('W', 'E'):
        m = M(side); tag = side + '3'
        if any(c[0] == 'ev' and c[1] == tag for c in d['cores']):
            rep[side] = '이미'; continue
        S = mbox(side, *EVW)
        Lnd = mbox(side, 4.05, 59.6, 9.0, 62.6)
        ch, dead = carve(d, S); ch2, dead2 = carve(d, Lnd)
        d['cores'].append(['ev', tag, '직원 EV', [list(map(lambda v: round(v, 3), c)) for c in list(S.exterior.coords)[:-1]]])
        hid = 'S24' + side
        new_zone(d, 'staff', '직원 EV 홀(' + ('서' if side == 'W' else '동') + ')', Lnd, hid)
        door(d, m(8.5), 62.6, 0.0 if side == 'W' else PI, 0.9, 'card', hid)
        door(d, m(7.05), 59.6, 0.0 if side == 'W' else PI, 1.1, 'ev', 'core')
        n_w = regen_walls(d, mbox(side, 3.95, 56.9, 9.1, 62.7))
        rep[side] = dict(깎은방=ch + ch2, 지운방=dead + dead2, 새벽=n_w)
    for z, i in zip(d['zones'], d['zoneIDs']):
        if len(z) < 4: z.append({'bid': i})
    d['zones199'] = d.pop('zoneIDs')
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(fn, 'w', encoding='utf-8').write(txt)
    open(f'{A}/packs/floor-1F.js', 'w', encoding='utf-8').write('window.sectionFloors12[0]=' + txt + '\n')
    return rep


if __name__ == '__main__':
    if sys.argv[1:] == ['1']:
        print(json.dumps(floor1_ev(), ensure_ascii=False)); raise SystemExit
    fl = [int(a) for a in sys.argv[1:]] or [x for x in range(2, 16)]
    assert 16 not in fl
    for f in fl:
        print(json.dumps(floor_ev(f), ensure_ascii=False))
