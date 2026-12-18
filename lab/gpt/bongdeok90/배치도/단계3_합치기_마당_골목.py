# 만들기.py 안에서 exec로 불림 (blds·img·seg2·ROADS·roads_px 등 그대로 씀) — 3차: ② 조각 합치기 ③ 마당 ① 골목 줄기
import networkx as nx
from skimage.morphology import skeletonize
from shapely.ops import linemerge
# ---- ② 한 채가 쪼개진 조각 다시 합치기 ----
hand_lanes = unary_union([roadpoly_px(r) for r in ROADS])
def compact(g): return g.area / max(g.minimum_rotated_rectangle.area, 1e-6)
N_PIECES = len(blds); changed = True
while changed:
    changed = False
    blds.sort(key=lambda b: b['px'].area)
    for i, a in enumerate(blds):
        best = None
        for j, c in enumerate(blds):
            if j == i or c.get('pid') is None or c.get('pid') != a.get('pid'): continue
            if a['px'].distance(c['px']) > 2.0: continue
            same = (a['roof0'] == '기와 한옥') or abs(a['mean'] - c['mean']) < 14
            if not same: continue
            u = unary_union([a['px'].buffer(1.2), c['px'].buffer(1.2)]).buffer(-1.2)
            if u.geom_type != 'Polygon' or u.intersects(hand_lanes): continue
            lim = 260/(S*S) if a['roof0'] == '기와 한옥' else 900/(S*S)
            if u.area > lim or compact(u) < 0.62: continue
            sc = compact(u)
            if best is None or sc > best[0]: best = (sc, j, u)
        if best:
            sc, j, u = best; c = blds[j]
            wa, wc = a['px'].area, c['px'].area
            c['mean'] = (c['mean']*wc + a['mean']*wa)/(wa+wc); c['tex'] = (c['tex']*wc + a['tex']*wa)/(wa+wc)
            c['px'] = u.simplify(1.0); c['holes'] = c['holes'] + a['holes']
            blds.pop(i); changed = True; break
# 합친 뒤 겹침 정리
_acc = None; _o = []
for b in sorted(blds, key=lambda b: -b['px'].area):
    g = b['px'] if _acc is None else b['px'].difference(_acc.buffer(0.3))
    for q in pieces(g, 60):
        nb = dict(b); nb['px'] = q; _o.append(nb); _acc = q if _acc is None else unary_union([_acc, q])
blds = _o
print('조각 합치기', N_PIECES, '→', len(blds))
# ---- ③ 마당: 기와 지붕 안쪽 밝은 네모(오목한 곳·구멍) ----
N_YARD = 0
others = lambda me: [o for o in blds if o is not me]
for b in [x for x in blds if x['roof0'] == '기와 한옥' and x['px'].area*S*S >= 50]:
    hull = b['px'].convex_hull
    for q in pieces(hull.difference(b['px'].buffer(0.3)), 25):
        if q.area > 900 or q.area > 0.6*b['px'].area: continue
        mk = rasterize(q)
        if mk.sum() < 20 or img[mk].mean() < 130: continue          # 밝은 마당 바닥만
        share = q.exterior.intersection(b['px'].buffer(1.0)).length / q.exterior.length
        if share < 0.55: continue                                   # ㄷ·ㅁ자로 둘러싸인 곳만
        # 마당 자리에 잘못 잡힌 작은 밝은 '건물'은 지움
        for o in list(blds):
            if o is b: continue
            if o['px'].intersection(q).area > 0.6*o['px'].area and o['px'].area < 1.2*q.area: blds.remove(o)
        rest = unary_union([o['px'] for o in blds if o is not b])
        q2 = q.difference(rest.buffer(0.3)) if not rest.is_empty else q
        q2 = max(pieces(q2, 20), key=lambda g: g.area, default=None)
        if q2 is None: continue
        nu = unary_union([b['px'].buffer(0.6), q2.buffer(0.6)]).buffer(-0.6)
        if not rest.is_empty: nu = nu.difference(rest.buffer(0.3))
        nu = nu.difference(hand_lanes.buffer(0.9))
        nu = max(pieces(nu, 20), key=lambda g: g.area, default=None)
        if nu is None or nu.intersection(q2).area < 0.8*q2.area: continue   # 마당이 붙지 않으면 버림
        b['px'] = nu
        b.setdefault('yards', []).append(q2); N_YARD += 1
print('새 마당', N_YARD)
# ---- ① 골목 줄기: 건물·길 아닌 땅의 뼈대, 폭 1 m 넘는 곳 ----
occ = np.zeros_like(img, np.uint8)
for b in blds: fill_geom(occ, b['px'], 1)
cv2.fillPoly(occ, [np.int32(np.array(THEATRE_PX))], 1)
road8 = np.zeros_like(img, np.uint8); fill_geom(road8, roads_px, 1)
free = ((occ == 0) & (road8 == 0)).astype(np.uint8)
dist = cv2.distanceTransform(free, cv2.DIST_L2, 5)
sk = skeletonize(free > 0) & (dist >= 2.1)          # 반폭 0.5 m 넘음 = 폭 1 m 넘는 틈
roadnear = cv2.dilate(road8, np.ones((11, 11), np.uint8))
G = nx.Graph(); ys, xs = np.nonzero(sk); Pset = set(zip(xs.tolist(), ys.tolist()))
for (x, y) in Pset:
    G.add_node((x, y))
    for dx, dy in ((1,0),(0,1),(1,1),(1,-1)):
        if (x+dx, y+dy) in Pset: G.add_edge((x, y), (x+dx, y+dy))
# 대각·직각 중복 연결로 생긴 작은 삼각형 정리 → 최소 신장 나무
G = nx.minimum_spanning_tree(G)
def chains(H):
    key = [n for n in H if H.degree(n) != 2]; seen = set(); out = []
    for k in key:
        for nb in H.neighbors(k):
            if (k, nb) in seen: continue
            path = [k, nb]; seen |= {(k, nb), (nb, k)}; prev, cur = k, nb
            while H.degree(cur) == 2:
                nx_ = [z for z in H.neighbors(cur) if z != prev][0]
                seen |= {(cur, nx_), (nx_, cur)}; prev, cur = cur, nx_; path.append(cur)
            out.append(path)
    return out
for it in range(6):   # 짧은 잔가지(2.5 m 안, 길에 안 닿음) 제거
    rm = []
    for c in chains(G):
        e0, e1 = c[0], c[-1]
        tip = [e for e in (e0, e1) if G.degree(e) == 1 and not roadnear[e[1], e[0]]]
        if tip and len(c) < 11 and not (G.degree(e0) == 1 and G.degree(e1) == 1):
            rm += [n for n in c if G.degree(n) <= 2]
    if not rm: break
    G.remove_nodes_from(rm); G.remove_nodes_from([n for n in list(G) if G.degree(n) == 0])
# 길에 닿는 덩어리만 남김(갇힌 마당·틈은 버림), 너무 작은 것 버림
keep = set()
for comp in nx.connected_components(G):
    if len(comp) >= 12 and any(roadnear[y, x] for x, y in comp): keep |= comp
G = G.subgraph(keep).copy()
CH = [c for c in chains(G) if len(c) >= 3]
# 줄기 잇기: 갈림길에서 가장 곧게 이어지는 두 토막을 한 줄기로
def dirv(c, at_start):
    pts = c if at_start else c[::-1]; a = np.array(pts[0], float); b = np.array(pts[min(8, len(pts)-1)], float)
    v = b - a; n = np.linalg.norm(v); return v/n if n else v
ends = {}
for i, c in enumerate(CH):
    ends.setdefault(c[0], []).append((i, True)); ends.setdefault(c[-1], []).append((i, False))
parent = list(range(len(CH)))
def fnd(x):
    while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
    return x
for node, lst in ends.items():
    if len(lst) < 2: continue
    pairs = []
    for i in range(len(lst)):
        for j in range(i+1, len(lst)):
            (ci, si), (cj, sj) = lst[i], lst[j]
            if ci == cj: continue
            dev = np.degrees(np.arccos(np.clip(-np.dot(dirv(CH[ci], si), dirv(CH[cj], sj)), -1, 1)))
            pairs.append((dev, lst[i], lst[j]))
    used = set()
    for dev, a_, b_ in sorted(pairs, key=lambda t: t[0]):
        if dev > 40 or a_ in used or b_ in used: continue
        used |= {a_, b_}; parent[fnd(a_[0])] = fnd(b_[0])
groups = {}
for i in range(len(CH)): groups.setdefault(fnd(i), []).append(i)
STROKES = []
for g in groups.values():
    ml = linemerge([LineString(CH[i]) for i in g])
    for ln in (ml.geoms if hasattr(ml, 'geoms') else [ml]):
        pts = list(ln.coords)
        wl = [dist[int(round(y)), int(round(x))] for x, y in pts if 0 <= int(round(y)) < H and 0 <= int(round(x)) < W]
        w = float(np.clip(np.median(wl)*2*S if wl else 1.2, 1.0, 4.0))
        STROKES.append(dict(line=ln.simplify(1.5), w=round(w, 1)))
# 줄기 끝이 큰길·작은 길 가까이(3 m 안)면 그 길 중심선까지 늘여 이음
netl = [LineString(r['pts']) for r in ROADS]
for st in STROKES:
    pts = list(st['line'].coords)
    for j in (0, -1):
        pe = Point(pts[j])
        if roadnear[int(min(max(pe.y,0),H-1)), int(min(max(pe.x,0),W-1))]:
            k = min(netl, key=lambda k: k.distance(pe))
            if k.distance(pe) < 45:
                q = k.interpolate(k.project(pe)).coords[0]
                if LineString([pts[j], q]).intersects(theatre.buffer(3)): continue   # 극장을 뚫고 잇지 않음
                if j == 0: pts.insert(0, q)
                else: pts.append(q)
    st['line'] = LineString(pts)
STROKES = [s_ for s_ in STROKES if s_['line'].length*S >= 4.0 and s_['line'].buffer(s_['w']/S/2).intersection(theatre).area < 1]
# 길망(큰길·작은 길)에 이어지지 않는 줄기 덩어리는 버림
_net = [roadpoly_px(r) for r in ROADS]; _sp = [s_['line'].buffer(s_['w']/S/2, cap_style=2) for s_ in STROKES]
_ok = set(); _grow = unary_union(_net); ch_ = True
while ch_:
    ch_ = False
    for i, g in enumerate(_sp):
        if i not in _ok and g.buffer(0.3).intersects(_grow): _ok.add(i); _grow = unary_union([_grow, g]); ch_ = True
STROKES = [STROKES[i] for i in sorted(_ok)]
for i, s_ in enumerate(STROKES):
    ROADS.append(dict(id=f'S{i+1:03d}', name='골목(사진 틈)', w=s_['w'], center_line=False, lanes=0, alley=True,
                      pts=[(round(x,1), round(y,1)) for x, y in s_['line'].coords]))
# 골목 자리에 걸친 건물 가장자리는 잘라 냄(겹침 0)
lp = unary_union([roadpoly_px(r) for r in ROADS if r['id'].startswith('S')])
_o = []
for b in blds:
    for q in pieces(b['px'].difference(lp.buffer(0.4)), 60):
        nb = dict(b); nb['px'] = q; _o.append(nb)
blds = _o
L_STROKE = [s_['line'].length*S for s_ in STROKES]
print('마당 가진 건물', sum(1 for b in blds if b.get('yards')))
print('골목 줄기', len(STROKES), '평균 길이 %.1f m' % (np.mean(L_STROKE) if L_STROKE else 0), '건물', len(blds))
