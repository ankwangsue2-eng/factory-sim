# a24 S24: 직원 쉬는 곳 구조 (광수 12/20 18:38 "ㅇㅋㅇㅋ", 기록 docs/doan/부장에게_1218/광수결정_1218.md 맨 아래)
#  ① 2~7층 북쪽 묶음(직원 통로 10.2 + 짧은 휴게 3.1 + 창고 2.9 + 쓰레기 4.3) → 8층과 같은 휴게 20.5㎡ 한 칸(서·동)
#     창고·쓰레기는 옆 직원 뒷방으로(선반 'stock' + 분리수거함 'bin', 7층은 냉장 'cold')
#  ② 2~13층 짧은 휴게 가구 = 같은 틀: 탁자 1 + 의자 6 + 벽 벤치 1(2석) + 정수기 = 8석 (support20, 그리기 = cinema/section12.js)
#     11~13층 옛 units20 소파·정수기는 뺌(같은 틀로 통일)
# 다시 돌려도 같은 결과(멱등). json 고친 뒤 packs/floor-*.js 를 같은 내용으로 다시 씀.
import json, os, math, copy
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(R))
PI = 3.14159265
r3 = lambda v: round(v + 0.0, 4)


def load(f):
    return json.load(open(f'{R}/floor-{f}F.json', encoding='utf-8'))


def save(f, d):
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{R}/floor-{f}F.json', 'w', encoding='utf-8').write(txt)
    pk = f'{A}/packs/floor-{f}F.js'; old = open(pk, encoding='utf-8').read()
    open(pk, 'w', encoding='utf-8').write(old[:old.index('=') + 1] + txt + ';\n')


def zone_of(d, zid):
    return d['zones'][d['zoneIDs'].index(zid)]


def zpoly(z):
    return unary_union([Polygon(p).buffer(0) for p in z[2]])


def mirror_item(it):
    k, x, y, a, w, dd = it
    return [k, r3(80 - x), y, r3(-a), w, dd]


# 휴게 20.5㎡ 표준 가구(서쪽 기준, 동쪽은 거울) — 8층 짧은 휴게(서) 모양 기준
REST_W = [
    ['table', 6.3, 66.95, 0.0, 1.7, 0.8],
    ['chair', 5.72, 66.3, PI, 0.46, 0.46], ['chair', 6.3, 66.3, PI, 0.46, 0.46], ['chair', 6.88, 66.3, PI, 0.46, 0.46],
    ['chair', 5.72, 67.6, 0.0, 0.46, 0.46], ['chair', 6.3, 67.6, 0.0, 0.46, 0.46], ['chair', 6.88, 67.6, 0.0, 0.46, 0.46],
    ['rest', 8.585, 69.1, -1.570796, 1.12, 0.51],
    ['water', 8.76, 71.45, -1.570796, 0.37, 0.39],
]
REST_E = [mirror_item(i) for i in REST_W]
# 뒷방으로 옮긴 창고·쓰레기: 빈 벽 자리를 찾아 선반 1 + 분리수거함 1(7층은 냉장고) — place_wall()로
BACK_ITEMS = [('stock', 1.42, 0.51), ('bin', 0.9, 0.45)]
BACK_ITEMS7 = [('stock', 1.42, 0.51), ('cold', 1.2, 0.6)]


def tmpl8():
    d8 = load(8)
    zw, ze = zone_of(d8, '8F-21'), zone_of(d8, '8F-12')
    ew = [e for e in d8['edges'] if e[6] == '8F-21']; ee = [e for e in d8['edges'] if e[6] == '8F-12']
    return zw, ze, ew, ee


def is_rest_item(it, side):
    x, y = it[1], it[2]
    xx = x if side == 'W' else 80 - x
    return 4.0 < xx < 9.1 and 65.5 < y < 72.8


def merge_north(f, d, zw8, ze8, ew8, ee8):
    """2~7층: 북쪽 4칸 → 휴게 20.5 한 칸."""
    out = []
    for side in ('W', 'E'):
        box_ = box(4.0, 65.5, 9.05, 72.8) if side == 'W' else box(70.95, 65.5, 76.0, 72.8)
        ids = []
        for z, zid in zip(d['zones'], d['zoneIDs']):
            if z[0] in ('staff', 'store') and zpoly(z).centroid.within(box_):
                ids.append(zid)
        if not ids:
            continue
        rest = [i for i in ids if '휴게' in zone_of(d, i)[1]]
        if len(ids) == 1 and rest and abs(zpoly(zone_of(d, rest[0])).area - 20.45) < 0.3:
            out.append((side, rest[0], 'already')); continue
        assert len(rest) == 1 and len(ids) == 4, (f, side, ids)
        rid = rest[0]
        src = ze8 if side == 'E' else zw8
        zr = zone_of(d, rid); zr[2] = copy.deepcopy(src[2])
        kill = [i for i in ids if i != rid]
        keep = [(z, i) for z, i in zip(d['zones'], d['zoneIDs']) if i not in kill]
        d['zones'] = [z for z, i in keep]; d['zoneIDs'] = [i for z, i in keep]
        d['edges'] = [e for e in d['edges'] if e[6] not in ids]
        for e in (ee8 if side == 'E' else ew8):
            e2 = list(e); e2[6] = rid; d['edges'].append(e2)
        d['doors'] = [x for x in d['doors'] if x[5] not in ids]
        d['doors'].append([331.5 if side == 'E' else 268.5, -47.6, 0.0, 0.9, 'card', rid])
        out.append((side, rid, 'merged', kill))
    return out


def furnish(f, d):
    sup = d.setdefault('support20', [])
    # 옛 휴게 가구 뺌(rest 벤치·새 가구 모두) → 표준 틀
    sup[:] = [s for s in sup if not (s[0] in ('rest', 'chair', 'table', 'water') and (is_rest_item(s, 'W') or is_rest_item(s, 'E')))]
    sup.extend(copy.deepcopy(REST_W)); sup.extend(copy.deepcopy(REST_E))
    if d.get('units20'):
        ids = {i for z, i in zip(d['zones'], d['zoneIDs']) if z[0] == 'staff' and '휴게' in z[1]}
        d['units20'] = [u for u in d['units20'] if not (u[0] in ids and u[1] in ('sofa', 'water') and (is_rest_item(['x', u[2], u[3]], 'W') or is_rest_item(['x', u[2], u[3]], 'E')))]


def rect(x, y, a, w, dd):
    c, s_ = math.cos(a), math.sin(a)
    return Polygon([(x + u * c + v * s_, y + u * s_ - v * c) for u, v in ((-w / 2, -dd / 2), (w / 2, -dd / 2), (w / 2, dd / 2), (-w / 2, dd / 2))])


def obstacles(d):
    obs = []
    for u in d.get('support20', []) or []:
        obs.append(rect(*u[1:6]))
    for u in d.get('units20', []) or []:
        obs.append(rect(u[2], u[3], u[4], u[5], u[6]))
    for r in d.get('retail20', []) or []:
        for fx in r.get('fixtures', []):
            try: obs.append(rect(float(fx[2]), float(fx[3]), float(fx[4]), float(fx[5]), float(fx[6])))
            except Exception: pass
    for c in d['cores']:
        obs.append(Polygon(c[3]).buffer(0))
    if d.get('solids'):
        for p in d['solids']: obs.append(Polygon(p[0] if isinstance(p[0][0], list) else p).buffer(0))
    return unary_union(obs) if obs else Polygon()


def room_doors(d, zid):
    return [(x[0] - 260, 18 - x[1], x[3]) for x in d['doors'] if len(x) > 5 and x[5] == zid]


def place_wall(P, w, dd, obs, doors, keep=None, gap=0.02, far=True):
    """P 벽에 등 대고 놓을 자리(x,y,a) — 방 안, 집기·코어와 안 겹침, 문 앞 1.0 m 비움. 문에서 먼 자리 먼저."""
    ring_ = list(P.exterior.coords)
    best = None
    keepout = unary_union([Point(x, y).buffer(max(1.0, wd / 2 + 0.3)) for x, y, wd in doors] + ([keep] if keep is not None else []))
    inner = P.buffer(-0.015)
    for i in range(len(ring_) - 1):
        (x0, y0), (x1, y1) = ring_[i], ring_[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        if L < w + 0.04: continue
        tx, ty = (x1 - x0) / L, (y1 - y0) / L
        for sgn in (1, -1):
            mx, my = -ty * sgn, tx * sgn  # 안쪽 후보
            px, py = (x0 + x1) / 2 + mx * 0.05, (y0 + y1) / 2 + my * 0.05
            if P.contains(Point(px, py)): break
        n = int((L - w) / 0.1) + 1
        for j in range(n + 1):
            t = w / 2 + 0.02 + (L - w - 0.04) * (j / max(n, 1))
            cx = x0 + tx * t + mx * (dd / 2 + gap); cy = y0 + ty * t + my * (dd / 2 + gap)
            # -v = 바깥(벽) 쪽: (-sin a, cos a) = (-mx, -my)
            a = math.atan2(mx, -my)
            q = rect(cx, cy, a, w, dd)
            if not inner.contains(q) or q.intersects(obs) or q.intersects(keepout): continue
            dist = min([math.hypot(cx - x, cy - y) for x, y, wd in doors] or [9])
            sc = dist if far else -dist
            if best is None or sc > best[0]: best = (sc, round(cx, 3), round(cy, 3), round(a, 6))
    return best[1:] if best else None


def clear_mine(d):
    d['support20'] = [s for s in d.get('support20', []) if not (len(s) > 6 and s[6] == 's24x')]


def back_room(f, d):
    """뒷방(화물 EV 옆, 서·동)에 옛 창고·쓰레기 몫: 선반 + 분리수거함(7층 냉장고)."""
    sup = d.setdefault('support20', [])
    out = []
    for zid, z in zip(d['zoneIDs'], d['zones']):
        if not (z[0] == 'staff' and '뒷방' in z[1]): continue
        P = zpoly(z)
        ev = box(4.05, 57, 8, 62.6) if P.centroid.x < 40 else box(72, 57, 75.95, 62.6)  # 직원 EV·승강장 자리 비움
        for k, w, dd in (BACK_ITEMS7 if f == 7 else BACK_ITEMS):
            pos = place_wall(P, w, dd, obstacles(d), room_doors(d, zid), keep=ev)
            if pos: sup.append([k, pos[0], pos[1], pos[2], w, dd, 's24x']); out.append((zid, k))
            else: out.append((zid, k, '자리 없음'))
    return out


def store_chairs(f, d):
    """매장 창고마다 직원 의자 1~2개(4㎡ 이상 2개) — 벽에 등, 문 앞·선반 피함. 손님 눈에 안 보임(창고 안)."""
    sup = d.setdefault('support20', [])
    res = []
    for zid, z in zip(d['zoneIDs'], d['zones']):
        if not (z[0] == 'store' and z[1].startswith('매장 창고')): continue
        P = zpoly(z); want = 2 if P.area >= 4.0 else 1; got = 0
        for i in range(want):
            pos = place_wall(P, 0.46, 0.46, obstacles(d).buffer(0.05), room_doors(d, zid))
            if not pos: break
            sup.append(['chair', pos[0], pos[1], pos[2], 0.46, 0.46, 's24x']); got += 1
        res.append((zid, z[1], round(P.area, 1), got))
    # 식당 주방(주방이 창고 겸함, 규칙 42) = 높은 의자 1, 직원 EV 홀 = 벽 벤치 1(2석, EV 문 앞 1.5 m 비움)
    for zid, z in zip(d['zoneIDs'], d['zones']):
        P = zpoly(z)
        if z[0] in ('kitchen', 'store') and (z[1].startswith('주방(') or z[1].startswith('주방 창고(')):
            pos = place_wall(P, 0.4, 0.4, obstacles(d).buffer(0.05), room_doors(d, zid))
            if pos: sup.append(['stool', pos[0], pos[1], pos[2], 0.4, 0.4, 's24x'])
            res.append((zid, z[1], round(P.area, 1), 1 if pos else 0))
        elif z[0] == 'staff' and z[1].startswith('직원 EV 홀'):
            evd = [Point(x[0] - 260, 18 - x[1]).buffer(1.5) for x in d['doors'] if x[4] == 'ev' and P.buffer(0.1).contains(Point(x[0] - 260, 18 - x[1]))]
            pos = place_wall(P, 1.12, 0.51, obstacles(d).buffer(0.05), room_doors(d, zid), keep=unary_union(evd) if evd else None)
            if pos: sup.append(['rest', pos[0], pos[1], pos[2], 1.12, 0.51, 's24x'])
            res.append((zid, z[1], round(P.area, 1), 2 if pos else 0))
    return res


def check_rest(f, d):
    """가구가 방 안 + 서로 안 겹침 + 문 앞 1.2 m 비움."""
    bad = []
    for side in ('W', 'E'):
        rid = [i for z, i in zip(d['zones'], d['zoneIDs']) if z[0] == 'staff' and '휴게' in z[1] and zpoly(z).centroid.within(box(4, 65, 9.1, 73) if side == 'W' else box(70.9, 65, 76, 73))]
        if not rid: bad.append((side, '휴게 없음')); continue
        P = zpoly(zone_of(d, rid[0]))
        its = [s for s in d['support20'] if s[0] in ('table', 'chair', 'rest', 'water') and is_rest_item(s, side)]
        polys = []
        for k, x, y, a, w, dd in its:
            c, s_ = math.cos(a), math.sin(a)
            pts = [(x + u * c + v * s_, y + u * s_ - v * c) for u, v in ((-w / 2, -dd / 2), (w / 2, -dd / 2), (w / 2, dd / 2), (-w / 2, dd / 2))]
            q = Polygon(pts)
            if not P.buffer(-0.02).contains(q): bad.append((side, k, x, y, '방 밖'))
            for k2, q2 in polys:
                if k != 'table' and k2 != 'table' and q.intersection(q2).area > 0.001: bad.append((side, k, x, y, '겹침', k2))
            polys.append((k, q))
        door = box(8.05, 65.6, 8.95, 66.8) if side == 'W' else box(71.05, 65.6, 71.95, 66.8)
        for k, q in polys:
            if q.intersects(door): bad.append((side, k, '문 앞'))
        seats = sum(1 for k, q in polys if k == 'chair') + 2 * sum(1 for k, q in polys if k == 'rest')
        if seats < 6: bad.append((side, '의자', seats))
    return bad


def floor1():
    fn = os.path.join(os.path.dirname(R), 'layout198', 'floor-1F.json')
    d = json.load(open(fn, encoding='utf-8')); d['zoneIDs'] = d['zones199']
    clear_mine(d); sc = store_chairs(1, d); d.pop('zoneIDs')
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(fn, 'w', encoding='utf-8').write(txt)
    open(f'{A}/packs/floor-1F.js', 'w', encoding='utf-8').write('window.sectionFloors12[0]=' + txt + '\n')
    print(1, '직원 EV 홀 벤치', [(x[0], x[3]) for x in sc])


if __name__ == '__main__':
    floor1()
    zw8, ze8, ew8, ee8 = tmpl8()
    for f in [x for x in range(2, 18) if x != 16]:  # 16층은 광수 대기 — 손대지 않음
        d = load(f)
        r = merge_north(f, d, zw8, ze8, ew8, ee8) if f <= 7 else []
        if f in (14, 15, 17): sc = (clear_mine(d), store_chairs(f, d))[1]; (save(f, d) if any(x[3] for x in sc) else None); print(f, '창고 의자', sum(x[3] for x in sc), '/', len(sc)); continue
        clear_mine(d)
        br = back_room(f, d) if f <= 7 else []
        furnish(f, d)
        sc = store_chairs(f, d)
        print('   뒷방', br); print('   창고 의자', [(x[0], x[3]) for x in sc if x[3] < 1] or 'O', sum(x[3] for x in sc), '/', len(sc), '곳')
        bad = check_rest(f, d)
        save(f, d)
        print(f, r, '검사', bad or 'O')
