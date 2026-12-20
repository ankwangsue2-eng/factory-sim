# 16층 정식 도면 v5 ↔ ChatGPT 판(a25, 먼저 a24) 층 자료 대조 검사 — Duet D10 (2026-12-20)
# 근거: lab/gpt/in/16F/00_최종결정.md · 진행자_결과.md 3-6·3-9·4장 · 정식도면/16F_v5_안.json(+ 가구검사_v5.py 방 경계)
# 쓰는 법(저장소 맨 위에서):
#   python3 tools/a25_16F_검사.py                 # 기본 a24 (a25가 생기면 --판 a25)
#   python3 tools/a25_16F_검사.py --판 a25 [--자료 <layout.json 또는 floor-16F.json 경로>] [--json 결과.json]
# 보는 것(정식 도면 = 기준, 판 자료 = 대상):
#   ① 문 — 정식 도면 문 16곳이 대상에도 같은 자리(가운데 0.3 m 안)·같은 폭(±0.1 m)으로 있나
#   ② 벽 — 정식 도면 벽·안 유리·오픈 선반 줄이 대상 벽으로 90% 넘게 덮이나
#   ③ 통로 51곳(손님 통로 1.2 m·서빙 길·직원 자리 0.9 m·EV 앞 비움 …) — 대상 가구가 통로 칸을 막지 않나
#   ④ 직원 자리 폭 — 바 0.95 m · 카페 0.9 m 칸이 가구 없이 비어 있나(③ 중 따로 보여 줌)
#   ⑤ 장애인·가족 화장실 — 안 치수 1.6×2.0 m 이상(대상 벽으로 잼) · 문 0.9 m 이상 · 대변기 앞 1.4 m 비움
#   ⑥ 바 문 4개 — 바 뒤쪽(직원 자리·바 주방·바 창고) 경계에 문이 정확히 4개(D1 뒷문·D2 주방·D3 창고·D4 직원)
#   ⑦ 카운터 오픈 구간만 열림 — 바·카페 뒤쪽 경계를 10 cm마다 걸으며 벽·문·카운터 어느 것도 없는 틈(30 cm 넘음) = X
#   ⑧ 자리 수 — 대상 가구에 seats[]가 있으면 정식 도면 합계(카페 56·바 60·레스토랑1 106)와 비교
#   ⑨ 낮은 벽·유리 문(v5h부터, D30) — 정식 도면 벽의 low(낮은 벽 높이 m, 위는 유리)·문의 glass:true가 대상 같은 자리에도 있나
#      (a25 꼴 layout.json에 low·glass 칸이 없으면 '확인 못 함'. a24 꼴 floor-16F.json은 높이 자료가 없어 늘 '확인 못 함')
# 끝 코드: X가 하나라도 있으면 1. 대상 자료에서 못 읽은 항목은 '확인 못 함'으로 적음(X로 세지 않음).
import json, sys, os, glob, math, argparse
from shapely.geometry import box, Point, Polygon, LineString, MultiLineString
from shapely.ops import unary_union
from shapely.affinity import scale, rotate

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# 정식 도면 = 정식도면/16F_v5*_안.json 중 가장 새 판(v5 → v5b → …), --기준 으로 바꿀 수 있음
V5 = sorted(glob.glob(os.path.join(ROOT, 'lab/gpt/in/16F/정식도면/16F_v5*_안.json')), key=lambda f: (len(os.path.basename(f)), os.path.basename(f)))[-1]
BASE = os.path.join(ROOT, 'lab/gpt/a24/src/layout20/floor-16F.json')  # 정식 도면과 같은 좌표(바닥판·구역)
OX, OZ = 260.0, 18.0  # 세계 좌표(x, z) → 평면(x-260, 18-z) — inside_model24.py와 같음

ap = argparse.ArgumentParser()
ap.add_argument('--판', default='a24')
ap.add_argument('--자료', default=None)
ap.add_argument('--json', default=None)
ap.add_argument('--기준', default=None)
A = ap.parse_args()
if A.기준: V5 = A.기준

D = json.load(open(V5, encoding='utf-8'))
Fb = json.load(open(BASE, encoding='utf-8'))
plate = Polygon(Fb['plate'][0]).buffer(0)
zz = {i: Polygon(z[2][0]).buffer(0) for i, z in zip(Fb['zoneIDs'], Fb['zones'])}


def mir(g): return scale(g, xfact=-1, yfact=1, origin=(40, 0))


def geo(o):
    if o.get('shape') == 'poly': return Polygon(o['pts']).buffer(0)
    if o.get('shape') == 'circle' or ('c' in o and 'r' in o): return Point(*o['c']).buffer(o['r'], 32)
    return box(*o['box'])


# 방 경계(가구검사_v5.py와 같은 값)
YW = 61.6
TWE = box(65.5, YW, 67.9, 63.8)
def zone_of(room, fallback):  # 정식 도면의 직원 자리 구역(zone 물건) — 판마다 카운터 길이가 바뀌어도 따라감(v5d부터 카페 3.5 m)
    zs = [box(*o['box']) for o in D['objs'] if o.get('kind') == 'zone' and o.get('room') == room and o.get('box')]
    return unary_union(zs) if zs else fallback
BOH = {  # 손님이 못 들어가는 뒤쪽 — 경계는 벽·문·카운터로만 닫혀야 함
    '바 뒤쪽(직원 자리·바 주방·바 창고)': unary_union([zone_of('바 직원 자리', box(65.95, 60.7, 75.99, YW)), box(74.85, 60.45, 75.99, 60.7), box(67.9, YW, 75.99, 61.65), box(67.9, 61.65, 72.0, 63.8), box(72.0, 61.65, 75.99, 62.6)]),
    '카페 뒤쪽(직원 자리·준비실 — v5h부터 오픈 바·뒷방)': unary_union([zone_of('카페 직원 자리', box(18.4, 61.7, 20.9, 62.6)), box(18.4, 62.6, 24.0, 63.8)]),
}
BAR_BOH = BOH['바 뒤쪽(직원 자리·바 주방·바 창고)']
EXT = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] == 'glass_ext'] + [plate.exterior])

# ---------- 대상 자료 읽기 ----------
def wseg(cx, cz, a, L):
    dx, dz = math.cos(a) * L / 2, math.sin(a) * L / 2
    return [(cx - dx - OX, OZ - (cz - dz)), (cx + dx - OX, OZ - (cz + dz))]


def to_plan(p):
    x, y = p[0], p[1]
    return (x - OX, OZ - y) if x > 150 else (x, y)


COUNTER_RE = ('bar', 'counter', 'pos', 'pass', 'pick', '카운터', '픽업', '계산', '선반')
SEAT_KINDS = ('chair', 'stool', 'sofa', 'bench', 'seat', 'W', 'DC', 'S', '의자', '스툴', '소파')


def read_target():
    """대상 자료 → dict(walls=[LineString], doors=[(LineString, w, label)], furn=[(geom, kind, label, seats)], src, notes)"""
    notes = []
    path = A.자료
    if not path:
        cand = sorted(glob.glob(os.path.join(ROOT, 'lab/gpt', A.판, '**/16F*/layout.json'), recursive=True)) + \
               sorted(glob.glob(os.path.join(ROOT, 'lab/gpt', A.판, '**/layout.json'), recursive=True))
        cand = [c for c in cand if '16F' in c]  # 다른 층 layout.json(예 B1) 집지 않게
        path = cand[0] if cand else os.path.join(ROOT, 'lab/gpt', A.판, 'src/layout20/floor-16F.json')
    if not os.path.exists(path):
        sys.exit(f'대상 자료가 없음: {path} (--자료 로 경로를 주세요)')
    J = json.load(open(path, encoding='utf-8'))
    T = dict(walls=[], doors=[], furn=[], raw=[], real=[], src=os.path.relpath(path, ROOT), notes=notes)
    if 'edges' in J and 'doors' in J and 'plate' in J:  # a24 꼴(floor-NF.json)
        for e in J['edges']:
            T['walls'].append(LineString(wseg(e[0], e[1], e[2], e[3])))
            T['real'].append(T['walls'][-1])  # 진짜 벽(구역 테두리 빼고) — 벽이 통로 막는지 볼 때만 씀
        for d in J['doors']:
            s = wseg(d[0], d[1], d[2], d[3])
            T['doors'].append((LineString(s), d[3], f'{d[4]}·{d[5]}'))
        for u in J.get('units20', []):
            _, kind, x, y, ang, w, dp = u[:7]
            g = rotate(box(x - w / 2, y - dp / 2, x + w / 2, y + dp / 2), -ang, origin=(x, y), use_radians=True)
            T['furn'].append((g, kind, u[0], None))
        for l in J.get('lounge24', []):
            T['furn'].append((box(*l[1:5]), l[0], 'lounge24', None))
        notes.append('a24 꼴 자료: 벽 = edges, 문 = doors, 가구 = units20 + lounge24만(식탁·소품은 그림 코드 안이라 자료에 없음 — 통로 막힘은 이 둘로만 봄)')
        # a24 꼴엔 손님문 옆 유리·카운터 칸막이 같은 '구역 테두리'가 zones 다각형에 있음 → 벽 후보로도 씀
        for z in J.get('zones', []):
            for ring in z[2]:
                T['walls'].append(LineString([to_plan(p) for p in ring] + [to_plan(ring[0])]))
        notes.append('a24 꼴: 구역(zones) 테두리도 벽으로 침(가게 경계가 edges에 없을 때가 있어서)')
        return T
    # a25 꼴(진행자_결과.md 3-6 layout.json · furniture.json) — 필드 이름이 조금 달라도 읽게
    def seg_of(w):
        if 'a' in w and 'b' in w: return [to_plan(w['a']), to_plan(w['b'])]
        if 'x0' in w: return [to_plan((w['x0'], w['y0'])), to_plan((w['x1'], w['y1']))]
        if 'x' in w and ('len' in w or 'w' in w):
            L = w.get('len', w.get('w')); a = w.get('ang', w.get('angle', 0)); x, y = w['x'], w.get('y', w.get('z'))
            return [(x - math.cos(a) * L / 2, y - math.sin(a) * L / 2), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2)]
        return None
    for w in J.get('walls', []):
        s = seg_of(w)
        if not s: continue
        k = w.get('kind', 'wall')
        T['raw'].append((LineString(s), w))  # ⑨ 낮은 벽·유리 문 대조용(필드 그대로)
        if k == 'door': T['doors'].append((LineString(s), LineString(s).length, w.get('label', w.get('id', ''))))
        else: T['walls'].append(LineString(s)); T['real'].append(T['walls'][-1])
    for d in J.get('doors', []):
        s = seg_of(d)
        if s: T['doors'].append((LineString(s), LineString(s).length, d.get('label', d.get('id', ''))))
    fpath = os.path.join(os.path.dirname(path), 'furniture.json')
    FJ = json.load(open(fpath, encoding='utf-8')) if os.path.exists(fpath) else J
    items = FJ.get('items', FJ.get('furniture', FJ.get('objs', [])) if isinstance(FJ, dict) else FJ)
    for o in items:
        if str(o.get('kind', '')) in ('zone', 'sign', 'exitsign', 'guide', 'fire', 'tablet'): continue  # 바닥 구역 표시·간판·유도등(문 위·바닥 매립)·매립 소화기·탁자 위 단말은 통로를 안 막음(v5g)
        try:
            if 'box' in o: g = box(*o['box'])
            elif 'pts' in o: g = Polygon(o['pts']).buffer(0)
            elif 'c' in o and 'r' in o: g = Point(*o['c']).buffer(o['r'], 24)
            elif 'x' in o and 'w' in o:
                x, y, w, dp, a = o['x'], o.get('y', o.get('z')), o['w'], o.get('d', o.get('depth', o['w'])), o.get('ang', o.get('angle', 0))
                g = rotate(box(x - w / 2, y - dp / 2, x + w / 2, y + dp / 2), -a, origin=(x, y), use_radians=True)
            else: continue
        except Exception:
            continue
        T['furn'].append((g, str(o.get('kind', o.get('type', ''))), str(o.get('id', o.get('label', ''))), o.get('seats')))
    if not T['walls']: notes.append('layout.json에서 벽을 못 읽음')
    if not T['furn']: notes.append('가구를 못 읽음(furniture.json 없음?)')
    return T


T = read_target()
X, OK, NA = [], [], []
def bad(cat, *msg): X.append((cat, ' '.join(str(m) for m in msg)))
def good(cat, msg): OK.append((cat, msg))
def na(cat, msg): NA.append((cat, msg))

W_T = unary_union(T['walls']) if T['walls'] else None
DOOR_T = T['doors']
FURN = [f for f in T['furn'] if not f[0].is_empty]
# 정식 도면 문: kind door. 기준 가운데·폭
V5_DOORS = [w for w in D['walls'] if w['kind'] == 'door']

# ① 문
hit = 0
for w in V5_DOORS:
    L = LineString([w['a'], w['b']]); c = L.interpolate(.5, normalized=True)
    best = None
    for s, wd, lab in DOOR_T:
        dd = s.interpolate(.5, normalized=True).distance(c)
        if best is None or dd < best[0]: best = (dd, wd, lab)
    if best and best[0] <= .3 and abs(best[1] - L.length) <= .1: hit += 1
    else:
        bad('① 문', f"{w['side']} {w['label']} (가운데 {c.x:.2f},{c.y:.2f} · 폭 {L.length:.2f})",
            f"→ 가장 가까운 대상 문 {best[0]:.2f} m 떨어짐·폭 {best[1]:.2f}" if best else '→ 대상 문 없음')
good('① 문', f'정식 도면 문 {len(V5_DOORS)}곳 중 {hit}곳 맞음')

# ② 벽
if W_T is None: na('② 벽', '대상 벽 자료 없음')
else:
    nw = 0
    for w in D['walls']:
        if w['kind'] not in ('wall', 'glass_int', 'pass'): continue
        L = LineString([w['a'], w['b']]); n = max(2, int(L.length / .1)); cov = 0
        for i in range(n + 1):
            p = L.interpolate(i / n, normalized=True)
            if p.distance(W_T) <= .15: cov += 1
        r = cov / (n + 1); nw += 1
        if r < .9: bad('② 벽', f"{w['side']} {w['kind']} {w['label'] or ''} {tuple(round(v,2) for v in w['a'])}→{tuple(round(v,2) for v in w['b'])} 덮임 {r*100:.0f}%")
    good('② 벽', f'정식 도면 벽 줄 {nw}개 대조')

# ③ 통로 · ④ 직원 자리
staff_names = ('직원 서는 자리', '직원 길', '서빙 길', '작업 공간', '뒷방', '세척기 문')  # 뒤 셋 = v5h 카페 오픈 바
n_block = 0
for a in D['aisles']:
    ab = Polygon(a['poly']) if 'poly' in a else box(*a['box'])
    hits = [f for f in FURN if f[0].intersection(ab).area > 0.01]
    cat = '④ 직원 자리·서빙 길' if any(s in a['name'] for s in staff_names) else '③ 통로'
    if hits:
        n_block += 1
        bad(cat, f"{a['side']} {a['name']}(최소 {a['minw']} m) 막힘:", ', '.join(f'{k}({lab})' for _, k, lab, _ in hits[:4]) + (f' 외 {len(hits)-4}' if len(hits) > 4 else ''))
# 벽이 통로를 막나(D30: v5h에서 없앤 카페 준비실 앞벽처럼 '없어져야 할 벽'이 대상에 남아 있으면 여기서 걸림)
if W_T is not None:
    for a in D['aisles']:
        ab = (Polygon(a['poly']) if 'poly' in a else box(*a['box'])).buffer(-.06)
        if ab.is_empty: continue
        cut = sum(w.intersection(ab).length for w in T['real'])
        if cut > .3:
            cat = '④ 직원 자리·서빙 길' if any(s in a['name'] for s in staff_names) else '③ 통로'
            bad(cat, f"{a['side']} {a['name']}: 대상 벽이 통로 안을 {cut:.1f} m 지나감(없어져야 할 벽?)")
good('③ 통로', f"통로 {len(D['aisles'])}곳 중 막힘 {n_block}곳" + ('' if FURN else ' (대상 가구 0 — 확인 못 함)'))
if not FURN: na('③ 통로', '대상 가구 자료가 없어 통로 막힘은 확인 못 함')

# ⑤ 장애인·가족 화장실
for sd, t in (('E', TWE), ('W', mir(TWE))):
    x0, y0, x1, y1 = t.bounds; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if W_T is None: na('⑤ 화장실', f'{sd} 대상 벽 없음'); continue
    WD = unary_union([W_T] + [d[0] for d in DOOR_T])  # 문도 방을 닫는 선
    def ray(dx, dy):  # 가운데에서 벽(또는 문)까지 정확한 거리
        hitg = LineString([(cx, cy), (cx + dx * 4, cy + dy * 4)]).intersection(WD)
        if hitg.is_empty: return None
        return min(Point(cx, cy).distance(g) for g in getattr(hitg, 'geoms', [hitg]))
    rx, lx, uy, dy = ray(1, 0), ray(-1, 0), ray(0, 1), ray(0, -1)
    if None in (rx, lx, uy, dy): bad('⑤ 화장실', f'{sd} 장애인·가족 화장실 벽이 닫혀 있지 않음(가운데에서 벽 못 찾음)'); continue
    iw, idp = rx + lx - .1, uy + dy - .1   # 벽 두께 반쪽씩(0.05 m×2) 뺌 — 가구검사_v5와 같은 셈
    dr = [d for d in DOOR_T if d[0].distance(t) < .2 and d[0].interpolate(.5, normalized=True).y > y1 - .3]
    dw = max([d[1] for d in dr], default=0)
    msg = f'{sd} 안 {iw:.2f}×{idp:.2f} m · 문 {dw:.2f} m'
    if iw < 1.6 - 1e-6 or idp < 2.0 - 1e-6 or dw < .9 - 1e-6: bad('⑤ 화장실', msg, '(기준 1.6×2.0 · 문 0.9)')
    else: good('⑤ 화장실', msg)

# ⑥ 바 문 4개
# 바의 문 = 바 뒤쪽 안이나 경계(0.2 m)에 가운데가 있는 문(D2 주방·D3 창고는 뒤쪽 안쪽 칸막이 문)
bdoors = [d for d in DOOR_T if d[0].interpolate(.5, normalized=True).distance(BAR_BOH) < .2]
if len(bdoors) == 4: good('⑥ 바 문', '바 뒤쪽 경계 문 4개')
else: bad('⑥ 바 문', f'바 뒤쪽 경계 문 {len(bdoors)}개(4개여야 함):', ', '.join(f'{lab}({w:.2f} m)' for _, w, lab in bdoors) or '없음')

# ⑦ 카운터 오픈 구간만 열림
CNT = unary_union([f[0] for f in FURN if any(k in (f[1] + f[2]).lower() for k in COUNTER_RE)]) if FURN else None
for nm, g in BOH.items():
    ring = g.exterior; n = int(ring.length / .1); gap = 0; gaps = []; start = None
    for i in range(n + 1):
        p = ring.interpolate(i / n, normalized=True)
        if p.distance(EXT) < .2: closed = True  # 바깥 유리·바닥판 끝
        else:
            closed = (W_T is not None and p.distance(W_T) <= .15) or any(d[0].distance(p) <= .1 for d in DOOR_T) or (CNT is not None and not CNT.is_empty and p.distance(CNT) <= .2)
        if not closed:
            if start is None: start = p
            gap += .1 * ring.length / n / .1
        else:
            if start is not None and gap > .3: gaps.append((start, gap))
            start = None; gap = 0
    if start is not None and gap > .3: gaps.append((start, gap))
    if gaps: bad('⑦ 오픈 구간', f'{nm}: 벽·문·카운터 없는 틈 {len(gaps)}곳 —', ', '.join(f'({s.x:.2f},{s.y:.2f})부터 {l:.1f} m' for s, l in gaps[:6]))
    else: good('⑦ 오픈 구간', f'{nm}: 틈 0(열린 곳은 카운터뿐)')

# ⑨ 낮은 벽·유리 문(v5h부터)
SPEC = [w for w in D['walls'] if w.get('low') or w.get('glass')]
if SPEC:
    for w in SPEC:
        L = LineString([w['a'], w['b']]); want = ('low', w['low']) if w.get('low') else ('glass', True)
        near = [o for g, o in T.get('raw', []) if g.distance(L.interpolate(.5, normalized=True)) <= .15 and g.length > .5 * L.length]
        name = f"{w['side']} {(w.get('label') or '')[:30]}"
        if not near: na('⑨ 낮은 벽·유리 문', f'{name}: 대상에 필드 있는 벽·문 자료 없음(a24 꼴이거나 자리에 없음 — ①②에서 자리는 봄)'); continue
        if not any(want[0] in o for o in near): na('⑨ 낮은 벽·유리 문', f'{name}: 대상 자료에 {want[0]} 칸이 없음'); continue
        ok = any((abs(float(o.get('low') or 0) - want[1]) <= .1) if want[0] == 'low' else bool(o.get('glass')) for o in near)
        if ok: good('⑨ 낮은 벽·유리 문', f'{name}: {want[0]} 맞음')
        else: bad('⑨ 낮은 벽·유리 문', f'{name}: {want[0]} 다름 — 정식 {want[1]} / 대상 ' + ', '.join(str(o.get(want[0])) for o in near))

# ⑧ 자리 수
seat_items = [f for f in FURN if f[3]]
if seat_items:
    def cnt(poly): return sum(len(f[3]) for f in seat_items if poly.contains(f[0].centroid))
    want = {'카페': (D['합계']['카페'], plate.intersection(box(4, 57.7, 24, 63.8))), '바': (D['합계']['바'], plate.intersection(box(56, 57.7, 76, 63.8))), '레스토랑1': (D['합계']['레스토랑1'], zz['16F-07'])}
    for k, (n, poly) in want.items():
        got = cnt(poly)
        (good if got == n else bad)('⑧ 자리 수', f'{k} {got}석(정식 도면 {n})')
else: na('⑧ 자리 수', '대상 가구에 seats[]가 없어 못 셈(a25 furniture.json에 seats[]가 오면 셈)')

print(f'== 16층 정식 도면({os.path.basename(V5)}) ↔ {A.판} 대조 — 대상 자료 {T["src"]}')
for n in T['notes']: print('  ※', n)
cats = sorted({c for c, _ in OK + X + NA})
for c in cats:
    xs = [m for cc, m in X if cc == c]
    print(f'\n[{c}] ' + ('X ' + str(len(xs)) if xs else 'O'))
    for cc, m in OK:
        if cc == c: print('   ·', m)
    for m in xs[:25]: print('   X', m)
    if len(xs) > 25: print(f'   … X {len(xs)-25}개 더(--json 에 전부)')
    for cc, m in NA:
        if cc == c: print('   ? 확인 못 함:', m)
print(f'\n합계: X {len(X)}건 · 확인 못 함 {len(NA)}건')
if A.json:
    json.dump(dict(판=A.판, 자료=T['src'], X=X, OK=OK, 확인못함=NA, notes=T['notes']), open(A.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sys.exit(1 if X else 0)
