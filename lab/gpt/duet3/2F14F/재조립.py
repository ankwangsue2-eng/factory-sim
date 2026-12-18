# 2~14층 재조립 — 1층 19.10 뼈대에 옛 위층 매장을 옮겨 담기 (할일.md 10번, Duet3). a19 코드는 안 고침, 읽기만.
# 실행: python3 lab/gpt/duet3/2F14F/재조립.py 2F [3F ...]   (뼈대만: --skeleton)
# 2~10층은 이 파일 → 벽선.py(매장 벽선 매끈하게) → 매장집기.py → (6층만) 수유실_6F.py 차례로 돌릴 것. 이 파일만 다시 돌리면 2~10층 벽선이 옛 모양으로 돌아감.
# 막음 자투리 붙이기(jaturi, 부계정 12/18)는 이 파일 main과 11F_12F_새안/새안.py build 안에서 자동 — 다시 돌려도 '막음' 칸 안 생김, 점검표 38번.
# 좌표 = 평면 m (x 동+, y 북+). 3D 게임 좌표는 X = 260 + x, Z = 18 − y.
# 원본: lab/gpt/a19/src/layout198/floor-1F.json(1층 뼈대) · floor-NF.json(옛 위층) · a19/cinema/plan.js(영화관·중정 둘레)
import json, re, os, sys, math
from shapely.geometry import Polygon, box, Point, LineString, MultiPolygon
from shapely.ops import unary_union, linemerge
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(H, '../../../..'))
L = os.path.join(R, 'lab/gpt/a19/src/layout198')
def J(f):
    p = os.path.join(L, f'floor-{f}.json')
    if os.path.exists(p): return json.load(open(p, encoding='utf-8'))
    # layout198에 없는 층(17F) = a19 packs/floor-<층>.js 의 sectionFloors12 자료(같은 꼴)를 읽기만 (부계정 12/18)
    import subprocess
    js = ("global.window={sectionFloors12:[]};require('%s');console.log(JSON.stringify(window.sectionFloors12[%d]))"
          % (os.path.join(R, f'lab/gpt/a19/packs/floor-{f}.js'), int(f[:-1]) - 1))
    return json.loads(subprocess.check_output(['node', '-e', js]).decode())
F1 = J('1F')

def poly(rings): return Polygon(rings[0], rings[1:]).buffer(0)
def parts(g):
    if g.is_empty: return []
    return list(g.geoms) if hasattr(g, 'geoms') else [g]
def clean(g, a=0.3):
    g = g.buffer(0)
    return unary_union([p for p in parts(g) if p.geom_type == 'Polygon' and p.area >= a]) if not g.is_empty else g

# 영화관·중정 둘레 (cinema/plan.js:27 PLAN.boundary 그대로)
COURT = Polygon([(40 - 20 * math.cos(i * math.pi / 80), 14 - 10 * math.sin(i * math.pi / 80)) for i in range(81)] +
                [(60, 59), (58, 61.5), (55, 62), (25, 62), (22, 61.5), (20, 59)]).buffer(0)
PLATE1 = Polygon([(X - 260, 18 - Z) for X, Z in F1['perimeter199']]).buffer(0)

# ───── 1층 뼈대: 위층까지 올라가는 것만 (1층에만 있는 공원 쪽 피난 출구는 뺌)
GROUND_ONLY = {'피난 출구(공원 쪽)'}
SK = []
for k, cid, nm, ring in F1['cores']:
    if nm in GROUND_ONLY: continue
    SK.append(dict(k=k, id=cid, n=nm, g=Polygon(ring).buffer(0)))
for z in F1['zones']:   # EV 홀(1층 손님 EV 앞) = 위층에도 그대로 둠
    if z[0] == 'hall' and 'EV 홀' in z[1]:
        SK.append(dict(k='hall', id=('A' if '서' in z[1] else 'B'), n=z[1], g=poly(z[2])))
# A·B 여자 화장실이 통로 쪽으로 튀어나온 2.1×0.6 m(y 65.0~65.6) 없앰 → 통로 쪽 벽 y 65.6 한 줄, 입구 가림벽은 화장실 안으로(광수 12/18 09:08).
# 위층 전부 이 뼈대를 씀. 1층 a19는 안 고침 — lab/gpt/in/19_14_모을것.md에 같은 변경 적음(이어짐 비교도 이 모양 기준).
WC_TRIM = {'A': box(12.4, 64.9, 14.5, 65.6), 'B': box(65.5, 64.9, 67.6, 65.6)}
for s in SK:
    if s['k'] == 'wc' and '여자' in s['n'] and s['id'] in WC_TRIM: s['g'] = s['g'].difference(WC_TRIM[s['id']]).buffer(0)
# 광수 12/18 14:10: ① 남·여 화장실 사이 벽 꺾임(x 11.8~12.4 / 67.6~68.2, y 73.3~) 없앰 → 칸막이벽 한 줄 직선(x 12.4 / 67.6)으로 바깥 곡선까지
#   ② 화장실은 뒤를 벽으로 메우지 않고 둥근 바깥벽 곡선까지 채움 ③ 배관 샤프트 DS·PS-W·E는 네모 그대로 윗변만 수평으로 바깥벽 안쪽 면까지(남는 곡선 띠는 바깥벽 두께)
#   1층 a19는 안 고침 — lab/gpt/in/19_14_모을것.md에 같은 줄(이어짐 비교도 이 모양 기준).
WC_SPLIT = {'A': 12.4, 'B': 67.6}
HALL_EXT = {}
for cid, xs in WC_SPLIT.items():
    m_ = next(t for t in SK if t['k'] == 'wc' and t['id'] == cid and '남자' in t['n']); w_ = next(t for t in SK if t['k'] == 'wc' and t['id'] == cid and '여자' in t['n'])
    kink = w_['g'].intersection(box(min(xs, 11.8 if cid == 'A' else 68.2), 73.0, max(xs, 11.8 if cid == 'A' else 68.2), 90)).buffer(0)
    m_['g'] = unary_union([m_['g'], kink]).buffer(0); w_['g'] = w_['g'].difference(kink).buffer(0)
for t in SK:
    if t['k'] == 'wc' and t['id'] in WC_SPLIT:   # 바깥 곡선까지
        b_ = t['g'].bounds; others = unary_union([u['g'] for u in SK if u is not t])
        up = box(b_[0], b_[1], b_[2], 90).intersection(PLATE1).difference(others).buffer(0)
        up = max([q for q in (list(up.geoms) if hasattr(up, 'geoms') else [up]) if q.intersects(t['g'].buffer(0.01))], key=lambda q: q.area, default=None)
        if up is not None: t['g'] = unary_union([t['g'], up]).buffer(0.001, join_style=2).buffer(-0.001, join_style=2)
    if t['k'] == 'hall' and 'EV 홀' in t['n']:   # EV 홀 = 뒤 바깥벽 끝까지(윗변을 바깥벽까지, 옆 방 경계는 홀 옆선 곧게) — 광수 12/18 16:18
        b_ = t['g'].bounds; others = unary_union([u['g'] for u in SK if u is not t])
        up = box(b_[0], b_[1], b_[2], 90).intersection(PLATE1).difference(others).buffer(0)
        up = max([q for q in (list(up.geoms) if hasattr(up, 'geoms') else [up]) if q.intersects(t['g'].buffer(0.01))], key=lambda q: q.area, default=None)
        if up is not None: HALL_EXT[t['id']] = unary_union([t['g'], up]).buffer(0.001, join_style=2).buffer(-0.001, join_style=2)   # 방 번호 안 바뀌게 jaturi()에서 끼움
    if t['k'] == 'shaft' and t['id'] in ('DS·PS-W', 'DS·PS-E'):   # 윗변을 수평으로 바깥벽 안쪽 면까지 + 옆선 곧게(11자) — 1층 a19 자료의 계단 위 ㄱ자 귀(x 22.7~23.2 / 56.8~57.3, y 75.8~)는 뺌(광수 12/18 16:47, 그 자리는 계단 뒤 벽)
        xa, xb = (23.2, 26.3) if t['id'] == 'DS·PS-W' else (53.7, 56.8)
        t['g'] = t['g'].intersection(box(xa, -90, xb, 200)).buffer(0)
        b_ = t['g'].bounds
        ytop = min(max((q.bounds[3] for q in [PLATE1.intersection(box(b_[0] + (b_[2] - b_[0]) * k / 40 - 1e-3, -90, b_[0] + (b_[2] - b_[0]) * k / 40 + 1e-3, 90))] if not q.is_empty), default=b_[3]) for k in range(41))
        t['g'] = box(b_[0], b_[1], b_[2], ytop)   # 네모 그대로, 윗변 = 바깥벽이 샤프트 폭 안에서 가장 낮게 지나는 높이(그 위 곡선 띠는 바깥벽 두께)
SKU = unary_union([s['g'] for s in SK])
ESCU = unary_union([s['g'] for s in SK if s['k'] == 'esc'])
# 1층 문(EV·계단·부속실·화장실)을 위층에 그대로 (뼈대 문)
SKDOORS = []
for d in F1['doors']:
    X, Z, a, w, t = d[:5]
    if t == 'slide' and len(d) > 5 and str(d[5]).startswith('wc'): t = 'wc'   # 장애인 화장실 미닫이
    if t == 'card' and any(s_['k'] == 'shaft' and s_['g'].buffer(0.2).contains(Point(X - 260, 18 - Z)) for s_ in SK):
        t = 'shaft'   # 배관·환기 샤프트 점검문 0.9 m(1층 a19 카드 문 자리 그대로 — DS·PS-W·E는 EV 홀 쪽 x 26.3/53.7, C-PS는 통로 쪽 y 62) (광수 12/18 14:09)
    if t in ('ev', 'fire', 'wc', 'shaft'):
        if t == 'wc' and abs((18 - Z) - 65.0) < 0.01 and any(b.bounds[0] < X - 260 < b.bounds[2] for b in WC_TRIM.values()): Z = 18 - 65.6   # 여자 화장실 문 = 반듯한 벽 y 65.6 위
        p = Point(X - 260, 18 - Z)
        if not SKU.buffer(0.2).contains(p): continue
        # 계단 몸통에서 바로 밖으로 난 문 = 1층 지상 피난 출구 → 위층엔 없음(위층 계단은 부속실로만)
        on = [s['k'] for s in SK if s['g'].buffer(0.2).contains(p)]
        if t == 'fire' and on == ['stair']: continue
        SKDOORS.append(dict(x=X - 260, y=18 - Z, a=a, w=w, t=t))

def ev_front(d, depth=2.2, full=False):
    nx, ny = -math.sin(d['a']), -math.cos(d['a'])
    for sg in (1, -1):
        if not SKU.contains(Point(d['x'] + sg * nx * 1.2, d['y'] + sg * ny * 1.2)):
            ex, ey = d['x'] + sg * nx * depth, d['y'] + sg * ny * depth
            hw = d['w'] / 2 + 0.3
            if full:   # 짧은 뼈대 면(4.5 m 안)은 면 전체 폭으로 비움 → 옆에 0.3 m 턱이 안 남음
                cs = [s_['g'] for s_ in SK if s_['g'].buffer(0.2).contains(Point(d['x'], d['y'])) and s_['k'] != 'hall']
                if cs:
                    b_ = cs[0].bounds
                    if abs(ny) > .5:
                        a0, a1 = min(b_[0], d['x'] - hw), max(b_[2], d['x'] + hw)
                        if a1 - a0 <= 4.5: return box(a0, min(d['y'], ey), a1, max(d['y'], ey))
                    else:
                        a0, a1 = min(b_[1], d['y'] - hw), max(b_[3], d['y'] + hw)
                        if a1 - a0 <= 4.5: return box(min(d['x'], ex), a0, max(d['x'], ex), a1)
            return box(min(d['x'], ex) - (hw if abs(ny) > .5 else 0), min(d['y'], ey) - (hw if abs(nx) > .5 else 0),
                       max(d['x'], ex) + (hw if abs(ny) > .5 else 0), max(d['y'], ey) + (hw if abs(nx) > .5 else 0))
    return Polygon()
def is_cargo(d): return any(s['g'].buffer(0.2).contains(Point(d['x'], d['y'])) and '화물' in s['n'] for s in SK)
EVFRONT = unary_union([ev_front(d) for d in SKDOORS if d['t'] == 'ev' and not is_cargo(d)]
                      + [ev_front(d, 1.8, True) for d in SKDOORS if d['t'] in ('fire', 'wc')]).difference(SKU)

def plate_of(f):
    try:
        import subprocess
        js = ("global.window={sectionFloors12:[]};require('%s');const D=window.sectionFloors12[%d];"
              "console.log(JSON.stringify(D&&D.plate||null))") % (os.path.join(R, f'lab/gpt/a19/packs/floor-{f}.js'), int(f[:-1]) - 1)
        out = json.loads(subprocess.check_output(['node', '-e', js]).decode())
    except Exception:
        out = None
    if not out: return PLATE1, '1층 바깥 둘레(같은 외곽)'
    pl = unary_union([Polygon(r).buffer(0) for r in out]) if isinstance(out[0][0], list) else Polygon(out).buffer(0)
    return pl, 'a19 packs 바닥판(plate)'

STAFFCOR = ('뒷길', 'EV 홀', '직원 통로', '뒷방')
YCUT = None
COURT0, SK0, SKDOORS0 = COURT, list(SK), list(SKDOORS)
COURT_LABEL = '영화관·중정\n(백화점 아님)'
OUTSIDE = []
CARGO_TOP = {'16F': 'over', '17F': 'gone'}
CUR_F = None
def set_floor(plate):
    """층마다 바닥판이 다르면(8층부터 작아짐) 바닥 밖 뼈대는 빼고, 중정 = 바닥판 사이 뚫린 곳."""
    global COURT, SK, SKU, ESCU, SKDOORS, EVFRONT, COURT_LABEL, OUTSIDE
    if plate.equals(PLATE1) or plate.symmetric_difference(PLATE1).area < 1:
        COURT, SK, SKDOORS, COURT_LABEL, OUTSIDE = COURT0, list(SK0), list(SKDOORS0), '영화관·중정\n(백화점 아님)', []
    else:
        SK = [s for s in SK0 if s['g'].intersection(plate).area >= (0.5 if s['k'] in ('esc', 'hall') else 0.15) * s['g'].area]
        OUTSIDE = [s for s in SK0 if s not in SK]
        hole = clean(plate.convex_hull.difference(plate), 30)
        big = [p for p in parts(hole) if p.area > 30 and p.distance(Point(40, 40)) < 15]
        COURT = unary_union(big) if big else Polygon()
        COURT_LABEL = '중정(뚫린 곳)'
        cg = CARGO_TOP.get(CUR_F)   # 화물 EV W2·E2는 a19 운행대로 15층까지만 섬 → 16층 = 승강로 상부(문 없음), 17층 = 없음(부계정 12/18)
        cu = Polygon()
        if cg:
            cargo = [s for s in SK if s['k'] == 'ev' and '화물' in s['n']]
            cu = unary_union([s['g'] for s in cargo]).buffer(0.2) if cargo else Polygon()
            if cg == 'over': SK = [dict(s, k='shaft', n='화물 EV 승강로 상부(15층까지 섬)') if s in cargo else s for s in SK]
            else:
                SK = [s for s in SK if s not in cargo]
                OUTSIDE = OUTSIDE + [dict(s, why='없앰(화물 EV는 15층까지 — 승강로 상부는 16층에서 끝)') for s in cargo]
        U = unary_union([s['g'] for s in SK]).buffer(0.2)
        SKDOORS = [d for d in SKDOORS0 if U.contains(Point(d['x'], d['y'])) and not cu.contains(Point(d['x'], d['y']))]
    if CUR_F and CUR_F[:-1].isdigit() and int(CUR_F[:-1]) >= 5:   # 영화관 환기 샤프트 C-PS는 1~4층만 — 4층 천장 안 가로 덕트로 DS·PS-E에 합쳐 옥상으로(광수 12/18 13:25)
        SK = [s for s in SK if not ('환기' in s['n'])]
    SKU = unary_union([s['g'] for s in SK])
    SKDOORS = [d for d in SKDOORS if d['t'] != 'shaft' or any(s_['k'] == 'shaft' and '승강로' not in s_['n'] and s_['g'].buffer(0.2).contains(Point(d['x'], d['y'])) for s_ in SK)]   # 없앤 샤프트·승강로 상부엔 점검문 없음
    ESCU = unary_union([s['g'] for s in SK if s['k'] == 'esc'])
    EVFRONT = unary_union([ev_front(d) for d in SKDOORS if d['t'] == 'ev' and not is_cargo(d)]
                          + [ev_front(d, 1.8, True) for d in SKDOORS if d['t'] in ('fire', 'wc')]).difference(SKU)
def build(f):
    global CUR_F
    CUR_F = f
    O = J(f)
    plate, plate_src = plate_of(f)
    if O.get('bridges') and not plate.equals(PLATE1):
        plate = unary_union([plate] + [Polygon(b).buffer(0) for b in O['bridges']]).buffer(0.01, join_style=2).buffer(-0.01, join_style=2)
        plate_src += ' + 옛 층 연결 다리(bridges)'
    global YCUT
    YCUT = None
    if not (plate.equals(PLATE1) or plate.symmetric_difference(PLATE1).area < 1):
        cps = [s for s in SK0 if '환기' in s['n'] and s['g'].intersection(plate).area > 0.3 * s['g'].area and not plate.contains(s['g'])] if int(f[:-1]) < 5 else []   # 5층부터 C-PS 없음
        for s in cps:   # 1층 자리 C-PS 샤프트가 중정 위로 걸치면 둘레 바닥을 3 m 내밂
            plate = unary_union([plate, s['g'].buffer(3.0, join_style=2)]).buffer(0)
            plate_src += ' + C-PS 샤프트 둘레 바닥 3 m 내밂'
        sb = [Polygon(b).buffer(0) for b in O.get('bridges', []) if Polygon(b).centroid.y < 40]
        YCUT = min(b.bounds[1] for b in sb) if sb else 24.0
        set_floor(plate)
        fr_ = unary_union([ev_front(d, 1.8, True) for d in SKDOORS if d['t'] in ('fire', 'wc')] + [ev_front(d) for d in SKDOORS if d['t'] == 'ev'])
        fr_ = unary_union([fr_] + [box(s_['g'].bounds[0], s_['g'].bounds[1] - 3, s_['g'].bounds[2], s_['g'].bounds[3] + 3) for s_ in SK if s_['k'] == 'esc'])   # 에스컬 양 끝 3 m 타고내리는 바닥
        sticks = unary_union([s_['g'] for s_ in SK] + [fr_]).difference(plate)
        if sticks.area > 0.05:   # 1층 뼈대(계단·부속실·EV)가 바닥판 끝에 조금 걸치면 바닥을 뼈대만큼 내밂(뼈대 자리는 1층 그대로)
            plate = unary_union([plate, unary_union([s_['g'] for s_ in SK] + [fr_])]).buffer(0)
            plate_src += f' + 1층 뼈대·뼈대 문 앞이 걸친 곳 {sticks.area:.1f} ㎡ 내밂'
    set_floor(plate)
    if YCUT is not None:   # 뼈대 피난 문(부속실 등) 앞이 바닥판 복도와 안 이어지면 1.8 m 폭 길을 냄
        from shapely.ops import nearest_points
        main_ = max(parts(clean(plate.difference(SKU), 1.0)), key=lambda q: q.area)
        for d in SKDOORS:
            if d['t'] not in ('fire', 'wc'): continue
            f1 = ev_front(d, 1.8, True)
            if f1.is_empty: continue
            if f1.difference(plate).area < 0.05 and main_.buffer(0.05).contains(f1.representative_point()): continue
            p2 = nearest_points(f1, main_.difference(f1.buffer(0.01)))[1]
            b0 = f1.bounds; bx = box(min(b0[0], p2.x - 2.4), min(b0[1], p2.y - 2.4), max(b0[2], p2.x + 2.4), max(b0[3], p2.y + 2.4))
            add = clean(bx.difference(SKU), 0.3)
            plate = unary_union([plate, add]).buffer(0.01, join_style=2).buffer(-0.01, join_style=2)
            plate_src += f" + 피난 문 ({d['x']:.0f}, {d['y']:.0f}) 앞 복도까지 길 {add.difference(plate).area if False else add.area:.1f} ㎡"
        set_floor(plate)
    if YCUT == 24.0 and any(s_['k'] == 'esc' for s_ in SK):   # 남쪽 다리 없는 날개 층: 날개 끝 남쪽은 바깥(중정 아님) → 중정은 에스컬 남쪽 끝 위로만
        global COURT
        ey = min(s_['g'].bounds[1] for s_ in SK if s_['k'] == 'esc')
        COURT = clean(COURT.intersection(box(-10, ey, 90, 90)), 1.0)
    old_cores = [dict(k=k, id=cid, n=nm, g=Polygon(r).buffer(0)) for k, cid, nm, r in O['cores']]
    old_z = [dict(k=z[0], n=z[1], g=poly(z[2])) for z in O['zones']]
    # 뼈대 비교 (같은 묶음 id + 같은 종류 + 같은 이름이면 짝)
    cmp = []
    used = set()
    for s in SK:
        if s['k'] == 'hall': continue
        best = None
        for i, c in enumerate(old_cores):
            if i in used: continue
            if c['k'] == s['k'] and (c['id'] == s['id'] or c['n'] == s['n']) and c['n'].split('(')[0] == s['n'].split('(')[0]:
                d = c['g'].hausdorff_distance(s['g'])
                if best is None or d < best[0]: best = (d, i)
        if best and best[0] < 12:
            used.add(best[1]); c = old_cores[best[1]]
            cmp.append(dict(n=f"{s['id']} {s['n']}", k=s['k'], st='그대로' if best[0] <= 0.1 else '옮김', d=round(best[0], 2)))
        else:
            cmp.append(dict(n=f"{s['id']} {s['n']}", k=s['k'], st='새로(1층 줄)', d=None))
    for s in OUTSIDE:
        if s['k'] != 'hall': cmp.append(dict(n=f"{s['id']} {s['n']}", k=s['k'], st=s.get('why', '없앰(이 층 바닥판 밖 — 아래층에서 끝남)'), d=None))
    for i, c in enumerate(old_cores):
        if i not in used: cmp.append(dict(n=f"{c['id']} {c['n']}", k=c['k'], st='없앰(위층에만)', d=None))
    # ESC 앞 3 m (손님 길로 비워 둠)
    keep = []
    for s in SK:
        if s['k'] == 'esc':
            x0, y0, x1, y1 = s['g'].bounds
            keep += [box(x0, y0 - 3, x1, y0), box(x0, y1, x1, y1 + 3)]
    KEEP = unary_union(keep)
    RING = COURT.buffer(3.0, join_style=2)
    if YCUT is not None: RING = RING.intersection(box(-10, YCUT, 90, 90))
    CARGOF = unary_union([ev_front(d) for d in SKDOORS if d['t'] == 'ev' and is_cargo(d)] or [Polygon()]).difference(SKU)
    BLOCK = unary_union([SKU, RING, KEEP, EVFRONT, CARGOF])
    zones = []
    log = []
    for z in old_z:
        g = clean(z['g'].intersection(plate).difference(BLOCK), 1.0)
        lost = z['g'].area - g.area
        if not g.is_empty: zones.append(dict(k=z['k'], n=z['n'], g=g, old=z['g']))
        if lost > 0.5: log.append(f"{z['n']}: 1층 뼈대·에스컬 앞 3 m·뼈대 문 앞·중정 둘레 3 m 주 복도에 걸린 {lost:.1f} ㎡ 뺌")
    # 1층 줄 맞추기: 옛 에스컬(서 x 10.5~14.5 / 동 65.5~69.5) 앞 매장 → 1층처럼 x 12 / 68 까지
    for z in zones:
        x0, y0, x1, y1 = z['g'].bounds
        if abs(x1 - 10.5) < 0.15 and y0 > 24 and y1 < 50 and z['k'] not in ('store',):
            add = box(10.5, y0, 12, y1).difference(BLOCK)
            z['g'] = clean(z['g'].union(add)); log.append(f"{z['n']}: 1층 화장품 1 줄에 맞춰 동쪽 면 x 10.5 → 12 (+{add.area:.1f} ㎡)")
        if abs(x0 - 69.5) < 0.15 and y0 > 24 and y1 < 50 and z['k'] not in ('store',):
            add = box(68, y0, 69.5, y1).difference(BLOCK)
            z['g'] = clean(z['g'].union(add)); log.append(f"{z['n']}: 1층 명품 잡화 2 줄에 맞춰 서쪽 면 x 69.5 → 68 (+{add.area:.1f} ㎡)")
    ZU = unary_union([z['g'] for z in zones])
    # 비게 된 자리 = 옛 뼈대·옛 에스컬 자리 중 새 뼈대·방에 안 든 곳
    old_core_u = unary_union([c['g'] for c in old_cores])
    freed = clean(old_core_u.intersection(plate).difference(BLOCK).difference(ZU), 0.8)
    cor0 = clean(plate.difference(BLOCK).difference(ZU).difference(freed), 0.05)
    freed_cor = []
    for p in parts(freed):
        # 가장 길게 맞닿은 방에 붙임 — 복도와 더 길게 닿으면 복도로 둠. 계단·EV 홀 거치는 방이 생기지 않게 방 쪽은 매장·직원 방만.
        sh = [(p.boundary.intersection(z['g'].buffer(0.05)).length, z) for z in zones if z['k'] not in ('hall',)]
        sh.sort(key=lambda t: -t[0])
        cl = p.boundary.intersection(cor0.buffer(0.05)).length
        c = p.centroid
        if sh and sh[0][0] > max(cl, 0.8):
            z = sh[0][1]; z['g'] = clean(z['g'].union(p)); log.append(f"빈자리 ({c.x:.1f}, {c.y:.1f}) {p.area:.1f} ㎡ → {z['n']}에 붙임")
        elif cl > 0:
            log.append(f"빈자리 ({c.x:.1f}, {c.y:.1f}) {p.area:.1f} ㎡ → 복도")
            if p.area >= 15: freed_cor.append(p)
        else:
            zones.append(dict(k='void', n='벽 두께(옛 뼈대 자리, 막음)', g=p, old=None)); log.append(f"빈자리 ({c.x:.1f}, {c.y:.1f}) {p.area:.1f} ㎡ → 들어갈 길이 없어 막음")
    # 화물 EV 문 앞 2.2 m는 직원 뒷길로(손님 복도로 안 나오게), 직원 뒷길 폭 1.8 m 되게 옆 직원 방을 조금 깎음
    # (1층과 같게) 화물 EV 문 앞은 남자 화장실 문 앞과 겹치는 작은 홀 → 복도로 둠. 2.2 m 안에 방만 없으면 됨
    for d in []:
        core = [s_['g'] for s_ in SK if s_['g'].buffer(0.2).contains(Point(d['x'], d['y']))][0]
        bx = core.bounds; e = ev_front(d, 2.4).bounds
        # 문 난 면 전체 길이로 넓힘
        fr = (box(e[0], bx[1], e[2], bx[3]) if abs(e[2] - e[0]) < abs(e[3] - e[1]) + 9 and (abs(d['x'] - bx[0]) < .2 or abs(d['x'] - bx[2]) < .2) else box(bx[0], e[1], bx[2], e[3])).difference(SKU)
        hs = [z for z in zones if any(t in z['n'] for t in STAFFCOR)]
        if not hs: continue
        h = min(hs, key=lambda z: z['g'].distance(fr))
        if h['g'].distance(fr) > 1.0: continue
        add = fr.difference(unary_union([z['g'] for z in zones if z is not h] + [EVFRONT]))
        h['g'] = clean(h['g'].union(add).buffer(0.01).buffer(-0.01), 0.05); log.append(f"{h['n']}: 화물 EV 문 앞 2.2 m를 직원 뒷길로 (+{add.area:.1f} ㎡)")
    for h in [z for z in zones if any(t in z['n'] for t in STAFFCOR)]:
        thin = h['g'].difference(h['g'].buffer(-0.9, join_style=2).buffer(0.9, join_style=2).buffer(0.02))
        for t_ in [q for q in parts(thin) if q.area > 0.3]:
            for r in [z for z in zones if z['k'] in ('staff', 'store') and not any(t in z['n'] for t in STAFFCOR) and z['g'].area < 12 and z['g'].distance(t_) < 0.1]:
                bd = t_.buffer(0.35, join_style=2).intersection(r['g'])
                if bd.area < 0.05: continue
                bx_, rb = bd.bounds, r['g'].bounds
                cutb = box(bx_[0], rb[1], bx_[2], rb[3]) if (bx_[2] - bx_[0]) < (bx_[3] - bx_[1]) else box(rb[0], bx_[1], rb[2], bx_[3])
                cutb = cutb.intersection(r['g'])
                if r['g'].area - cutb.area < 2.5: continue
                r['g'] = clean(r['g'].difference(cutb), 0.05); h['g'] = clean(h['g'].union(cutb).buffer(0.01).buffer(-0.01), 0.05)
                log.append(f"{h['n']}: 직원 길 1.8 m 되게 {r['n']} 한 면을 {cutb.area:.1f} ㎡ 깎아 붙임")
    ZU = unary_union([z['g'] for z in zones])
    cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
    # 뼈대 문(계단 부속실·화장실) 앞이 큰 복도와 떨어진 웅덩이가 되면, 문 방향으로 2 m 폭 길을 큰 복도까지 냄
    for it in range(2):
        comp = parts(cor); big = max(comp, key=lambda q: q.area); done_ = False
        for d in SKDOORS:
            if d['t'] not in ('fire', 'wc'): continue
            fr = ev_front(d, 1.0)
            pk = [q for q in comp if q is not big and q.intersects(fr)]
            if not pk: continue
            nx, ny = -math.sin(d['a']), -math.cos(d['a'])
            if SKU.contains(Point(d['x'] + nx * 1.2, d['y'] + ny * 1.2)): nx, ny = -nx, -ny
            for L2 in range(2, 16):
                ex, ey = d['x'] + nx * L2, d['y'] + ny * L2
                ch = box(min(d['x'], ex) - (1.0 if abs(ny) > .5 else 0), min(d['y'], ey) - (1.0 if abs(nx) > .5 else 0),
                         max(d['x'], ex) + (1.0 if abs(ny) > .5 else 0), max(d['y'], ey) + (1.0 if abs(nx) > .5 else 0)).difference(SKU)
                if ch.intersects(big): break
            for z in zones:
                if z['g'].intersects(ch) and z['k'] not in ('void',):
                    cut = z['g'].intersection(ch).area
                    z['g'] = clean(z['g'].difference(ch), 0.3); log.append(f"{z['n']}: 1층 뼈대 문 ({d['x']:.1f},{d['y']:.1f}) 앞에서 복도까지 2 m 길 내느라 {cut:.1f} ㎡ 뺌")
            ZU = unary_union([z['g'] for z in zones])
            cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
            cor = clean(cor.buffer(-0.1, join_style=2).buffer(0.1, join_style=2).intersection(cor), 0.05)
            done_ = True; break
        if not done_: break
    for z in zones:
        if z['k'] == 'void': continue
        r_ = 0.9 if any(t in z['n'] for t in STAFFCOR) else 0.6
        g = z['g'].buffer(-r_, join_style=2).buffer(r_, join_style=2).intersection(z['g'])
        ps = sorted(parts(clean(g, 0.05)), key=lambda q: -q.area)
        if ps:
            keep_ = [ps[0]] + [q for q in ps[1:] if q.area >= 8]
            gone = z['g'].area - sum(q.area for q in keep_)
            if gone > 0.3: log.append(f"{z['n']}: 폭 1.2 m(직원 길 1.8 m) 안 되는 꼬리, 떨어진 조각 {gone:.1f} ㎡ 떼어 냄")
            z['g'] = unary_union(keep_)
    for z in list(zones):   # 직원 통로가 화물 EV·화장실 앞 홀로 끊겨 두 갈래면 따로 방(1층 북쪽 카드 문 자리)
        if any(t in z['n'] for t in STAFFCOR) and len(parts(z['g'])) > 1:
            ps = sorted(parts(z['g']), key=lambda q: -q.area); z['g'] = ps[0]
            for q in ps[1:]:
                cd = min([dd for dd in F1['doors'] if dd[4] == 'card'], key=lambda dd: q.distance(Point(dd[0] - 260, 18 - dd[1])))
                cx, cy = cd[0] - 260, 18 - cd[1]
                if q.distance(Point(cx, cy)) < 1.0:
                    q = clean(q.difference(box(cx - 3, cy - 3, cx + 3, cy)), 0.3)
                    q = clean(q.union(box(min(q.bounds[0], cx - 0.5), cy, max(q.bounds[2], cx + 0.5), cy + 0.3)).difference(SKU).difference(unary_union([w['g'] for w in zones if w is not z])), 0.3)
                    fixed = dict(x=cx, y=cy, w=cd[3], dx=1.0, dy=0.0)
                else: fixed = None
                zones.append(dict(k='staff', n=z['n'].replace('직원 EV 홀·뒷길', '직원 통로(북, 카드 문)'), g=q, old=None, fixed_door=fixed))
                log.append(f"{z['n']}: 화물 EV 앞 홀 너머 북쪽 갈래 {q.area:.1f} ㎡를 따로 직원 통로로(1층 카드 문 자리)")
    # 북서·북동 구석(화물 EV·화장실 뒤): 1층 줄에 깎여 손님 복도에 안 닿는 작은 매장이 남으면 → 구석 전체를 직원 휴게로(1층 카드 문)
    POCKETS = unary_union([box(3.5, 65.4, 9.3, 78.5), box(70.7, 65.4, 76.5, 78.5)])
    dropped = []
    if YCUT is not None:
        for z in list(zones):
            if z['k'] in ('void', 'staff', 'store', 'shaft') or z.get('old') is None: continue
            if z['g'].area < 0.4 * z['old'].area and z['g'].area < 20 and z['g'].intersection(POCKETS).area < 0.6 * z['g'].area:
                zones.remove(z); dropped.append(z)
    for z in list(zones):   # 뼈대에 잘려 두 조각 난 방: 큰 쪽만 그 방, 구석 쪽 조각은 따로(구석 규칙), 나머지 작은 조각은 복도·막음으로
        if z['k'] == 'void': continue
        ps = parts(z['g'])
        if len(ps) < 2: continue
        free_ = plate.difference(SKU).difference(unary_union([w['g'] for w in zones]))
        ps = sorted(ps, key=lambda q: -q.area * (1 if q.boundary.intersection(free_.buffer(0.05)).length > 0.85 else 0.01))
        z['g'] = ps[0]
        for q in ps[1:]:
            if q.intersection(POCKETS).area > 0.6 * q.area:
                zones.append(dict(k=z['k'], n=z['n'], g=q, old=None))
                log.append(f"{z['n']}: 뼈대에 잘려 북쪽 구석에 떨어진 {q.area:.1f} ㎡는 따로 봄")
            else:
                log.append(f"{z['n']}: 1층 뼈대(EV·계단)에 잘려 떨어진 작은 쪽 {q.area:.1f} ㎡는 방에서 뺌(복도나 막음)")
    kiosk = {}
    for side, pk, cx in (('서', box(3.5, 65.4, 9.3, 78.5), 8.5), ('동', box(70.7, 65.4, 76.5, 78.5), 71.5)):
        cy = 65.6
        inn = [z for z in zones if z['k'] != 'void' and z['g'].intersection(pk).area > 0.6 * z['g'].area]
        bad = [z for z in inn if z['k'] not in ('staff', 'store') and z['g'].area < 30]
        if not bad: continue
        g = unary_union([z['g'] for z in inn] + [box(cx - 0.5, cy, cx + 0.5, cy + 0.6)]).difference(SKU)
        g = clean(g.difference(unary_union([w['g'] for w in zones if w not in inn])), 0.3)
        g0 = g.intersection(pk)
        g0 = g0.buffer(-0.45, join_style=2).buffer(0.45, join_style=2).intersection(g0)
        stub = box(cx - 0.5, cy, cx + 0.5, cy + 3).difference(SKU).difference(unary_union([w['g'] for w in zones if w not in inn]))
        g = max(parts(clean(g0.union(stub).difference(SKU), 0.3)), key=lambda q: q.area)
        st = [z for z in inn if z['k'] == 'staff']
        nm = st[0]['n'] if st else f'짧은 휴게({side})'
        for z in inn: zones.remove(z)
        zones.append(dict(k='staff', n=nm, g=g, old=None, pocket=pk, fixed_door=dict(x=cx, y=cy, w=0.9, dx=1.0, dy=0.0)))
        kiosk[side] = bad
        log.append(f"{', '.join(z['n'] for z in bad)}: 1층 화장실·화물 EV 줄에 깎여 " + ', '.join(f"{z['g'].area:.1f}" for z in bad) +
                   f" ㎡만 남고 손님 복도에 안 닿음 → 매장 자리 없애고 {side}쪽 구석을 '{nm}' 한 방({g.area:.1f} ㎡)으로, 문은 1층 카드 문 자리")
    ZU = unary_union([z['g'] for z in zones])
    cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
    # 복도 찌꺼기: 큰 고리에서 떨어진 조각·폭 1.2 m 못 되는 막힌 틈 → 맞닿은 방에 붙임(에스컬 옆 틈은 난간 틈으로 막음)
    RCQ = []   # 둥근 열기로 깎인 볼록 모서리 호 조각(round_corners가 되돌림)
    for it in range(3):
        comp = parts(cor); big = max(comp, key=lambda q: q.area)
        bits = [q for q in comp if q is not big]
        op = big.buffer(-0.6).buffer(0.6)
        op_m = big.buffer(-0.6, join_style=2).buffer(0.6, join_style=2)   # 네모 열기: 둥근 열기와의 차이 = 볼록 모서리 호 조각
        bits += [q for q in parts(big.difference(op.buffer(0.05))) if q.area > 0.05]
        if not bits: break
        for q in bits:
            c = q.centroid
            cq_ = clean(q.intersection(op_m), 0.01)
            if not cq_.is_empty: RCQ.append(cq_)
            if q.intersection(KEEP).area > 0.5 * q.area or q.intersection(EVFRONT).area > 0.5 * q.area:
                continue
            if q.buffer(0.1).intersects(ESCU) and q.area >= 3:
                zones.append(dict(k='void', n='에스컬 옆 틈(난간으로 막음)', g=q, old=None)); log.append(f"복도 틈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → 에스컬 옆 난간 틈(1층과 같은 자리)"); continue
            sh = [(q.boundary.intersection(z['g'].buffer(0.05)).length, z) for z in zones if z['k'] not in ('void',)]
            sh.sort(key=lambda t: -t[0])
            thin_ = q.buffer(-0.3).is_empty
            if thin_ and q.area < 4:
                zones.append(dict(k='void', n='벽 두께(막음)', g=q, old=None)); log.append(f"복도 틈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → 벽 두께로 채움"); continue
            if sh and sh[0][0] > 0.3:
                z = sh[0][1]; z['g'] = clean(z['g'].union(q).buffer(0.01).buffer(-0.01), 0.05); log.append(f"복도 틈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → {z['n']}에 붙임")
            else:
                zones.append(dict(k='void', n='벽 두께(바깥벽 안쪽 띠, 막음)', g=q, old=None)); log.append(f"복도 틈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → 바깥벽 두께로 채움")
        ZU = unary_union([z['g'] for z in zones])
        cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
    # 3 m 폭이 안 되는 막다른 복도 홈(넓이 4 ㎡ 넘고 문·뼈대 문 앞 아님) → 가장 길게 맞닿은 매장에 붙임
    opn = cor.buffer(-1.4).buffer(1.4)
    for q in parts(cor.difference(opn.buffer(0.02))):
        if q.area < 4 or q.intersection(unary_union([EVFRONT, KEEP])).area > 0.3 * q.area: continue
        Lm = q.boundary.intersection(opn.buffer(0.06)).length
        if Lm >= 3.0 and q.area / Lm < 1.5: continue   # 얕은 오목(넓게 트임)은 길로 둠
        sh = sorted([(q.boundary.intersection(z['g'].buffer(0.05)).length, z) for z in zones if z['k'] not in ('void', 'staff', 'store')], key=lambda t: -t[0])
        qb = box(*q.bounds).intersection(cor)
        if qb.area < 1.6 * q.area: q = qb   # 둥근 자국 없이 네모로
        if sh and sh[0][0] > 1.0:
            z = sh[0][1]; z['g'] = clean(z['g'].union(q).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.05)
            c = q.centroid; log.append(f"막다른 복도 홈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → {z['n']}에 붙임")
    # 북쪽 EV 홀 옆 막힌 길(x 29.3~32.5 / 47.5~50.7, 위층에만 있던 EV 3·4 자리) → 구석에서 밀려난 작은 매장을 옮겨 앉힘
    if YCUT is not None:
        for side, sb_ in (('서', box(29.3, 65.4, 32.5, 79)), ('동', box(47.5, 65.4, 50.7, 79))):
            g = clean(sb_.intersection(plate).difference(SKU).difference(unary_union([z['g'] for z in zones])), 1.0)
            if g.is_empty or g.area < 15: continue
            g = max(parts(g), key=lambda q: q.area)
            ks = kiosk.get(side, [])
            if ks:
                k0 = ks[0]; nm = ' · '.join(k['n'] for k in ks) if len(ks) > 1 else k0['n']
                zones.append(dict(k=k0['k'], n=nm, g=g, old=None))
                log.append(f"{nm}: 구석 자리 대신 북쪽 EV 홀 옆 막힌 길(위층에만 있던 고객 EV 3·4 자리) {g.area:.1f} ㎡로 옮김 — 다리 쪽 손님 복도로 문")
            else:
                zones.append(dict(k='store', n='공용 창고(북)', g=g, old=None))
                log.append(f"북쪽 EV 홀 옆 막힌 길 {g.area:.1f} ㎡ → 공용 창고(옮길 매장 없음)")
    for z in list(zones):   # 구석 휴게방은 구석 안만(바깥벽 띠는 벽 두께로)
        if z.get('pocket') is not None:
            out = clean(z['g'].difference(z['pocket']), 0.05)
            if not out.is_empty:
                z['g'] = max(parts(clean(z['g'].intersection(z['pocket']), 0.3)), key=lambda q: q.area)
                for q in parts(out): zones.append(dict(k='void', n='벽 두께(바깥벽 안쪽 띠, 막음)', g=q, old=None))
                log.append(f"{z['n']}: 구석 밖으로 붙었던 바깥벽 띠 {out.area:.1f} ㎡는 벽 두께로 되돌림")
    if YCUT is not None:   # 막다른 복도 홈(입구 3.2 m 안, 문·뼈대 문 없음) → 밀려난 방을 거기에, 없으면 옆 방에 붙임
        ZU = unary_union([z['g'] for z in zones])
        cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
        main_ = cor.buffer(-1.6, join_style=2).buffer(1.6, join_style=2).intersection(cor)
        skd = unary_union([Point(d['x'], d['y']).buffer(0.4) for d in SKDOORS] + [EVFRONT, CARGOF])
        cands = [q for q in parts(clean(cor.difference(main_.buffer(0.01)), 15))]
        for p in freed_cor:   # 옛 뼈대 빈자리 홈: 위·아래 방 벽 끝(입구 선)까지 넓혀서 하나로 봄
            c = p.centroid; W = c.x < 40
            nb = [z for z in zones if z['k'] not in ('void', 'shaft') and z['g'].boundary.intersection(p.buffer(0.3)).length > 1.0]
            up = [z for z in nb if z['g'].centroid.y > c.y]; dn = [z for z in nb if z['g'].centroid.y < c.y]
            sk = [s['g'] for s in SK if s['g'].distance(p) < 0.3]
            dn_y = [g.bounds[3] for g in [z['g'] for z in dn] + [g for g in sk if g.centroid.y < c.y]]
            if not (up and dn_y): continue
            xm = min(z['g'].bounds[2] for z in up) if W else max(z['g'].bounds[0] for z in up)
            y0 = max(dn_y); y1 = max(z['g'].bounds[3] for z in up)
            bx = box(-10, y0, xm, y1) if W else box(xm, y0, 90, y1)
            cands += [q for q in parts(clean(cor.intersection(bx), 15)) if q.intersects(p)]
        for q in cands:
            rest_ = cor.difference(q.buffer(0.01))
            touch = q.boundary.intersection(rest_.buffer(0.05))
            tl = touch.length; nt = len(parts(touch.buffer(0.1)))
            if os.environ.get('DBG'): print('CAND', f, round(q.centroid.x,1), round(q.centroid.y,1), round(q.area,1), round(tl,2), nt, q.intersects(skd))
            if nt != 1 or tl > 4.5 or q.intersects(skd): continue
            if any(z.get('door') for z in []): continue
            # 옆 방 문이 이 홈으로만 나 있으면 안 됨: 홈 밖 복도에 닿는 면이 그 방에 남아야 함
            if any(z['g'].boundary.intersection(q.buffer(0.05)).length > 0.85 and z['g'].boundary.intersection(rest_.buffer(0.05)).length < 0.85 for z in zones if z['k'] not in ('void', 'shaft')): continue
            c = q.centroid
            dz = [z for z in dropped if (z['g'].centroid.x < 40) == (c.x < 40)]
            if dz:
                z = dz[0]; dropped.remove(z)
                nz = dict(k=z['k'], n=z['n'], g=q, old=None); zones.append(nz)
                log.append(f"{z['n']}: 옛 자리가 1층 뼈대에 밀려, 막다른 복도 홈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡로 옮김")
                ab = [w for w in zones if w is not nz and w['k'] not in ('void', 'shaft') and w['g'].centroid.y > c.y and w['g'].boundary.intersection(q.buffer(0.05)).length > 3]
                if ab:   # 위 방과의 사이 벽이 비스듬하면 같은 넓이 비율로 곧은 벽으로 다시 나눔
                    w = ab[0]; U = clean(w['g'].union(q).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.05)
                    lo, hi = U.bounds[1], U.bounds[3]
                    for _ in range(40):
                        m = (lo + hi) / 2
                        if U.intersection(box(-10, -30, 90, m)).area < q.area: lo = m
                        else: hi = m
                    m = round((lo + hi) / 2 / 0.1) * 0.1
                    nz['g'] = clean(U.intersection(box(-10, -30, 90, m)), 0.3); w['g'] = clean(U.difference(box(-10, -30, 90, m)), 0.3)
                    log.append(f"{nz['n']}·{w['n']} 사이 벽을 y {m:.1f} 곧은 벽으로")
            else:
                sh = sorted(((z['g'].boundary.intersection(q.buffer(0.05)).length, z) for z in zones if z['k'] not in ('void', 'shaft')), key=lambda t: -t[0])
                if sh and sh[0][0] > 1.0:
                    z = sh[0][1]; z['g'] = clean(z['g'].union(q).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.05)
                    log.append(f"막다른 복도 홈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → {z['n']}에 붙임")
        for z in dropped:
            nb = [w for w in zones if w['k'] == z['k']]
            if nb:
                w = min(nb, key=lambda w: w['g'].distance(z['g']))
                log.append(f"{z['n']}: 1층 뼈대 자리에 밀려 {z['g'].area:.1f} ㎡만 남음 → 방은 없애고 가까운 {w['n']}을 같이 씀")
                w['n'] = f"{w['n']} ({z['n']} 겸용)"
            else:
                log.append(f"{z['n']}: 1층 뼈대 자리에 밀려 {z['g'].area:.1f} ㎡만 남아 없앰")
    if YCUT is not None:   # 남쪽 끝(다리·에스컬 앞보다 남쪽) 막다른 복도 → 맞닿은 매장 안으로
        ZU = unary_union([z['g'] for z in zones])
        cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
        for q in parts(clean(cor.intersection(box(-10, -30, 90, YCUT)), 2.0)):
            sh = sorted(((z['g'].boundary.intersection(q.buffer(0.05)).length, z) for z in zones if z['k'] not in ('void', 'staff', 'store', 'shaft')), key=lambda t: -t[0])
            if sh and sh[0][0] > 1.0:
                z = sh[0][1]; z['g'] = clean(z['g'].union(q).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.05)
                c = q.centroid; log.append(f"남쪽 끝 막다른 복도 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → {z['n']} 매장 안으로(중정 쪽 유리벽)")
    if not any('장애' in s_['n'] for s_ in SK):   # 1층 장애인·가족 화장실(남쪽 끝)이 이 층 바닥판 밖 → 북쪽 화장실 쪽 방 모서리에 새로 1곳씩
        ZU = unary_union([z['g'] for z in zones])
        cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
        for wx in (12.0, 68.0):
            W_ = Point(wx, 70.0); best = None
            for z in zones:
                if z['k'] in ('void', 'shaft', 'hall', 'wc') or z.get('pocket') is not None or any(t in z['n'] for t in STAFFCOR): continue
                if z['g'].area < 25 or (z['g'].centroid.x < 40) != (wx < 40): continue
                e = z['g'].boundary.intersection(cor.buffer(0.05))
                for ln in [q for q in parts(e) if q.geom_type == 'LineString']:
                    for pc in straight_pieces(ln):
                        if pc.length < 2.4 + 2.2: continue
                        a, b = Point(pc.coords[0]), Point(pc.coords[-1])
                        E, F = (a, b) if a.distance(W_) <= b.distance(W_) else (b, a)
                        ux, uy = (F.x - E.x) / pc.length, (F.y - E.y) / pc.length
                        if max(abs(ux), abs(uy)) < 0.995: continue   # 비스듬한 벽 말고 곧은 벽 모서리만
                        ux, uy = (round(ux), 0.0) if abs(ux) > abs(uy) else (0.0, round(uy))   # 축에 딱 맞춤
                        for sg in (1, -1):
                            nx, ny = -uy * sg, ux * sg
                            if z['g'].contains(Point(E.x + ux * 1.2 + nx * 0.5, E.y + uy * 1.2 + ny * 0.5)): break
                        r = Polygon([(E.x, E.y), (E.x + ux * 2.4, E.y + uy * 2.4), (E.x + ux * 2.4 + nx * 2.6, E.y + uy * 2.4 + ny * 2.6), (E.x + nx * 2.6, E.y + ny * 2.6)])
                        if z['g'].intersection(r).area < r.area * 0.97: continue
                        d_ = E.distance(W_)
                        if best is None or d_ < best[0]: best = (d_, z, r, E, ux, uy, nx, ny)
            if best is None: log.append(f"장애인·가족 화장실({'서' if wx < 40 else '동'}): 넣을 방 모서리를 못 찾음"); continue
            _, z, r, E, ux, uy, nx, ny = best
            r = max(parts(clean(r.intersection(z['g']), 0.3)), key=lambda q: q.area)
            dp_ = r.exterior.interpolate(r.exterior.project(Point(E.x + ux * 1.2, E.y + uy * 1.2)))
            z['g'] = max(parts(clean(z['g'].difference(r), 0.3)), key=lambda q: q.area)
            zones.append(dict(k='wc', n='장애인·가족 화장실', g=r, old=None, via_txt='손님 복도(미닫이 1.0 m)',
                              fixed_door=dict(x=dp_.x, y=dp_.y, w=1.0, dx=ux, dy=uy, slide=True)))
            log.append(f"장애인·가족 화장실({'서' if wx < 40 else '동'}): 1층 자리(남쪽 끝)가 이 층 바닥 밖이라 {z['n']} 복도 쪽 모서리 ({E.x:.1f}, {E.y:.1f})에 2.4×2.6 m 새로(그만큼 {z['n']} 줄임)")
    ZU = unary_union([z['g'] for z in zones])
    cor = clean(plate.difference(unary_union([SKU, COURT])).difference(ZU), 0.05)
    cor = clean(cor.buffer(-0.1, join_style=2).buffer(0.1, join_style=2).intersection(cor), 0.05)
    left = clean(plate.difference(unary_union([SKU, COURT, cor] + [z['g'] for z in zones])), 0.1)
    for q in parts(left):
        zones.append(dict(k='void', n='벽 두께(막음)', g=q, old=None))
    if not left.is_empty: log.append(f"바닥판 끝·뼈대 벽 사이 자투리 {len(parts(left))}곳 {left.area:.1f} ㎡ → 벽 두께로 채움")
    from collections import Counter
    cnt = Counter(z['n'] for z in zones if z['k'] != 'void'); seen = Counter()
    for z in zones:
        if z['k'] != 'void' and cnt[z['n']] > 1:
            seen[z['n']] += 1; n_ = z['n']
            z['n'] = n_.replace('(', f" {seen[n_]}(", 1) if '(' in n_ else f"{n_} {seen[n_]}"
    for z in zones:   # 큰 막힌 자투리는 '벽 두께'가 아니라 설비 공간
        if z['k'] == 'void' and z['n'].startswith('벽 두께') and z['g'].area > 5: z['n'] = '설비 공간(막음)'
    for z in zones:   # 직원 EV W3·E3를 없앴으므로 'EV 홀'이 아님 → 뒷방
        if '직원 EV 홀·뒷길' in z['n']: z['n'] = z['n'].replace('직원 EV 홀·뒷길', '직원 뒷방(화물 EV 옆)')
    log = [l.replace('직원 EV 홀·뒷길', '직원 뒷방(화물 EV 옆)') for l in log]
    for z in zones: z['g'] = clean(z['g'].buffer(0), 0.01)
    # 번호: 정문(남)에서 시계 반대 방향
    def ang(z):
        c = z['g'].representative_point(); return (math.atan2(c.y - 34, c.x - 40) + math.pi / 2) % (2 * math.pi)
    zones.sort(key=ang)
    for i, z in enumerate(zones): z['id'] = f'{f}-{i + 1:02d}'
    for i, z1 in enumerate(zones):   # 방끼리 겹친 곳은 화장실·작은 방 쪽을 남기고 큰 방에서 뺌
        for z2 in zones[i + 1:]:
            if 'void' in (z1['k'], z2['k']): continue
            ov = z1['g'].intersection(z2['g']).area
            if ov <= 0.05: continue
            zl = z2 if (z1['k'] == 'wc') or (z2['k'] != 'wc' and z2['g'].area > z1['g'].area) else z1
            zk = z1 if zl is z2 else z2
            zl['g'] = max(parts(clean(zl['g'].difference(zk['g']), 0.3)), key=lambda q: q.area)
            log.append(f"{zl['n']}·{zk['n']} 겹친 {ov:.1f} ㎡ → {zl['n']}에서 뺌")
    # 12-가-1: 남쪽 계단 아래 좁은 띠(바깥벽까지)로만 이어진 매장은 계단에서 나눔. 띠 = 큰 쪽 창고, 입구 낼 면 없는 쪽 = 옆 매장 창고
    for st_ in [s_ for s_ in SK if s_['k'] == 'stair' and s_['g'].centroid.y < 0]:
        b = st_['g'].bounds; band = box(b[0], -40, b[2], b[1])
        for z in [z for z in zones if z['k'] not in ('void', 'shaft', 'wc', 'store')]:
            sb_ = z['g'].intersection(band)
            if sb_.area < 0.5: continue
            pcs_ = sorted([q for q in parts(clean(z['g'].difference(band), 0.3)) if q.area > 3], key=lambda q: -q.area)
            if len(pcs_) < 2: continue
            gap = sb_.bounds[3] - sb_.bounds[1]; gmin = st_['g'].distance(plate.exterior)
            n0 = z['n']; z['g'] = pcs_[0]
            nid = len(zones)
            new_ = []
            for q in pcs_[1:]:
                side = '서쪽' if q.centroid.x < pcs_[0].centroid.x else '동쪽'
                e = q.boundary.intersection(cor.buffer(0.08))
                segs = [s_ for s_ in getattr(e, 'geoms', [e]) if s_.geom_type == 'LineString']
                ok = False; mx = 0.0
                for s_ in segs:
                    for qq in straight_pieces(s_):
                        mx = max(mx, qq.length)
                        if qq.length < 2.0: continue
                        a_, b_ = qq.coords[0], qq.coords[-1]; m_ = qq.interpolate(0.5, normalized=True)
                        if faces_court(dict(g=q), dict(x=m_.x, y=m_.y, w=1.8, dx=b_[0] - a_[0], dy=b_[1] - a_[1])): ok = True
                if ok:
                    nz = dict(k=z['k'], n=f'{n0}·{side} 칸', g=q, old=None, split_of=z['id'])
                    log.append(f"{n0}: 남쪽 계단({b[0]:.2f}~{b[2]:.2f}, 아래 끝 y {b[1]:.1f}) 아래 바깥벽까지 {gmin:.2f}~{gap:.2f} m 띠로만 이어져 계단에서 나눔 → {side} 칸 {q.area:.0f} ㎡는 따로 입구(가운데 복도 쪽)")
                else:
                    nb = max([w for w in zones if w is not z and w['k'] not in ('void', 'shaft', 'wc', 'store')], key=lambda w: w['g'].boundary.intersection(q.buffer(0.1)).length)
                    nz = dict(k='store', n=f"창고({nb['n']})", g=q, old=None, split_of=z['id'])
                    log.append(f"{n0}: 계단에서 나눈 {side} 조각 {q.area:.0f} ㎡는 가운데 복도에 닿는 곧은 벽이 {mx:.1f} m뿐이라(입구 1.8 m 못 냄) 옆 {nb['n']}의 창고로")
                new_.append(nz)
            st_z = dict(k='store', n=f'창고({n0})', g=clean(sb_, 0.05), old=None, split_of=z['id'])
            log.append(f"{n0}: 계단 아래 띠 {sb_.area:.1f} ㎡(폭 {b[2] - b[0]:.2f} m × {gap:.2f} m)는 {n0}의 창고로(매장 뒷문)")
            new_.append(st_z)
            for nz in new_:
                nid += 1; nz['id'] = f'{f}-{nid:02d}'; zones.append(nz)
    return dict(f=f, name=O['name'], plate=plate, plate_src=plate_src, zones=zones, cor=cor, cmp=cmp, log=log, old=O, keep=KEEP, rcq=RCQ)


# ───── 16·17층 손질 (부계정 12/18): 1층 줄 화장실·화물 EV 때문에 갈라진 방을 a19 명세 이름대로 다시 묶음
def upper_rooms(P):
    f = P['f']; Z = P['zones']
    if f == '16F':
        bar = [z for z in Z if z['n'] == '전망 바']; r3 = [z for z in Z if z['n'] == '전망 레스토랑 3']
        if bar and r3:   # 바가 레스토랑 3 남쪽에 갇혀 문을 못 냄 → 서쪽 레스토랑 2와 거울로 한 가게(레스토랑 3 · 전망 바)
            r3[0]['g'] = clean(unary_union([r3[0]['g'], bar[0]['g']]).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.3)
            r3[0]['n'] = '전망 레스토랑 3 · 전망 바'; Z.remove(bar[0])
            P['log'].append('전망 바: 전망 레스토랑 3 남쪽에 갇혀 복도로 문을 못 냄 → 레스토랑 3과 한 가게로(서쪽 레스토랑 2와 거울)')
        for z in Z:
            if z['n'].startswith('짧은 휴게'):
                side = z['n'][-2]; z['n'] = f'식당 창고·직원 휴게({side})'
                P['log'].append(f"짧은 휴게({side}) → 식당 창고·직원 휴게({side}) (화장실 뒤 구석, 1층 카드 문 자리)")
    if f == '17F':   # 동쪽 남자 화장실 옆(옛 장애인 화장실 자리)이 막다른 복도로 남음 → 서쪽 레스토랑과 거울로 '전망 바'
        cor = P['cor']
        g = clean(cor.intersection(box(70.95, 62.0, 80, 80)).difference(EVFRONT), 3.0)
        if not g.is_empty:
            g = max(parts(g), key=lambda q: q.area)
            Z.append(dict(k='fnb', n='전망 바', g=g, old=None))
            P['cor'] = clean(cor.difference(g), 0.05)
            P['log'].append(f"동쪽 남자 화장실 옆 막다른 복도 {g.area:.1f} ㎡ → 전망 바(a19 17층 명세 '전망 바', 서쪽 전망 레스토랑과 거울)")
        for z in Z:   # 옛 EMBERLY 전망 레스토랑(99 ㎡) 자리에 1층 줄 A 화장실이 들어와 35 ㎡만 남음 → 식당은 16층으로, 여기는 라운지·바 팬트리
            if z['n'] == '전망 레스토랑(주방 포함)':
                z['n'] = 'VIP 라운지·전망 바 팬트리(개수대·창고)'; z['k'] = 'staff'
                P['log'].append(f"전망 레스토랑 EMBERLY: 1층 줄 A 화장실(x 9~15)이 옛 자리에 들어와 {z['g'].area:.1f} ㎡만 남음(주방 포함 식당 안 됨) → VIP 라운지·전망 바 팬트리로. 식당은 16층 전망 레스토랑 1~3 (광수 확인)")
    for i, z in enumerate(Z): z['id'] = f'{f}-{i + 1:02d}'
def round_corners(P):
    """둥근 모서리 조각 되돌림(점검 43 '방 사이 경계 곡선 0', 부계정 12/18): 복도 볼록 모서리를 둥글게 깎아(열기) 생긴 호 모양 '벽 두께(막음)' 조각은
    나중에 옆 방에 붙어 방·복도 경계가 둥근 호가 됨 → 번호 매긴 뒤·문·주방 정한 뒤(다른 방 번호·문·주방 안 바뀜) 호 쪽 이웃(복도 또는 그 자리를 받은 방)에 돌려줘 모서리를 곧게."""
    Z = P['zones']
    for cq in P.get('rcq', []):
        own = [w for w in Z if w['k'] != 'wall' and w['g'].intersection(cq).area > 0.002]
        if not own: continue
        cq = clean(unary_union([w['g'].intersection(cq) for w in own]), 0.005)
        if cq.is_empty: continue
        nb = [(cq.boundary.intersection(P['cor'].buffer(0.03)).length, 'cor')] + [(cq.boundary.intersection(w['g'].buffer(0.03)).length, w) for w in Z if w not in own and w['k'] not in ('void', 'wall')]
        L_, o = max(nb, key=lambda t: t[0])
        if L_ < 0.2: continue
        for w in own: w['g'] = w['g'].difference(cq.buffer(0.001, join_style=2)).buffer(0)
        if o == 'cor': P['cor'] = clean(unary_union([P['cor'], cq]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
        else: o['g'] = clean(unary_union([o['g'], cq]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
        c = cq.centroid
        P['log'].append(f"둥근 모서리 조각 ({c.x:.1f}, {c.y:.1f}) {cq.area:.2f} ㎡(" + ','.join(w['id'] for w in own) + f") → {'복도' if o == 'cor' else o['n']}에 돌려줘 곧은 모서리")
    Z[:] = [z for z in Z if not z['g'].is_empty and z['g'].area > 1e-4]
# ───── 문: 방마다 복도(손님·직원)로 난 자기 문 하나 — 옛 문 자리가 그 면에 있으면 그대로, 없으면 맞닿은 면 가운데
def straight_pieces(ln):
    """꺾인 선을 곧은 토막으로 (5° 넘게 꺾이면 끊음)"""
    c = [p for i, p in enumerate(ln.coords) if i == 0 or math.dist(p, ln.coords[i - 1]) > 1e-6]
    if len(c) < 2: return []
    out, cur = [], [c[0]]
    for i in range(1, len(c)):
        cur.append(c[i])
        if i + 1 < len(c):
            a1 = math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]); a2 = math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0])
            if abs((a2 - a1 + math.pi) % (2 * math.pi) - math.pi) > math.radians(5): out.append(LineString(cur)); cur = [c[i]]
    if len(cur) > 1: out.append(LineString(cur))
    return out
def local_dir(q, m_):   # 문 자리에서 벽 토막 방향(꺾인 벽이면 그 자리 짧은 토막)
    c_ = list(q.coords); best_ = None
    for i in range(len(c_) - 1):
        sg = LineString([c_[i], c_[i + 1]])
        if sg.length < 1e-6: continue
        dd = sg.distance(m_)
        if best_ is None or dd < best_[0]: best_ = (dd, c_[i], c_[i + 1])
    return best_[2][0] - best_[1][0], best_[2][1] - best_[1][1]
def doors(P):
    O = P['old']
    oldd = [(d[0] - 260, 18 - d[1], d[3], d[4]) for d in O['doors']]
    staff = unary_union([z['g'] for z in P['zones'] if any(s in z['n'] for s in STAFFCOR)] or [Polygon()])
    halls = unary_union([s['g'] for s in SK if s['k'] in ('hall', 'vest')])
    for z in P['zones']:
        z['door'] = None; z['via'] = None
        if z['k'] == 'shaft': z['via'] = '점검구(옆 뼈대 샤프트 쪽)'; continue
        if z['k'] == 'void': z['via'] = '막음(사람 안 다님)'; continue
        if z.get('fixed_door'): z['door'] = z['fixed_door']; z['via'] = z.get('via_txt', '손님 복도(직원 카드 문, 1층과 같은 자리)'); continue
        targets = [('손님 복도', P['cor'])]
        own = [w for w in P['zones'] if w is not z and '(' in z['n'] and w['n'] == z['n'][z['n'].index('(') + 1:-1]]
        if own: targets = [('주인 매장 안', own[0]['g'])]
        if any(t in z['n'] for t in STAFFCOR): targets = [('손님 복도(직원 문)', P['cor'])]
        elif not staff.is_empty: targets.append(('직원 통로', staff))
        best = None
        for nm, T in targets:
            e = z['g'].boundary.intersection(T.buffer(0.08))
            segs = [s for s in parts(e) if hasattr(s, 'length') and s.length >= 0.85] if not e.is_empty else []
            if e.geom_type in ('LineString', 'MultiLineString'):
                segs = [s for s in (e.geoms if hasattr(e, 'geoms') else [e]) if s.length >= 0.85]
            else:
                segs = [s for s in getattr(e, 'geoms', [e]) if s.geom_type == 'LineString' and s.length >= 0.85]
            if not segs: continue
            L_ = sum(s.length for s in segs)
            # 매장 창고는 직원 통로 먼저, 매장은 손님 복도 먼저
            pri = 0 if nm == '주인 매장 안' else (0 if (nm == '손님 복도') == (z['k'] not in ('store', 'staff')) else 1)
            cand = (pri, -L_, nm, segs)
            if best is None or cand[:2] < best[:2]: best = cand
        if not best:
            z['via'] = '없음'; continue
        _, _, nm, segs = best
        pcs = [q for s_ in segs for q in straight_pieces(s_) if q.length >= 0.85]
        seg = None; pt = None
        for x, y, w, t in oldd:   # 옛 문이 놓인 곧은 벽 토막이 있으면 거기
            hit = [q for q in pcs if q.distance(Point(x, y)) < 0.25 and q.length >= min(w, 1.8) * 0.6]
            if hit: seg = max(hit, key=lambda q: q.length); pt = (x, y, w); break
        if seg is None: seg = max(pcs or segs, key=lambda q: q.length)
        if pt is None:
            m = seg.interpolate(0.5, normalized=True); pt = (m.x, m.y, 1.8 if z['k'] not in ('store', 'staff') else 0.9)
        (a, b) = seg.coords[0], seg.coords[-1]
        w_ = min(pt[2], seg.length - 0.1); t_ = seg.project(Point(pt[0], pt[1]))
        t_ = min(max(t_, w_ / 2 + 0.1), seg.length - w_ / 2 - 0.1); m_ = seg.interpolate(t_); pt = (m_.x, m_.y, pt[2])
        # 문 방향 = 문 자리의 벽 방향(꺾인 벽이면 그 자리 토막의 방향)
        c_ = list(seg.coords); best_ = None
        for i in range(len(c_) - 1):
            sg = LineString([c_[i], c_[i + 1]])
            if sg.length < 1e-6: continue
            dd = sg.distance(m_)
            if best_ is None or dd < best_[0]: best_ = (dd, c_[i], c_[i + 1])
        a, b = best_[1], best_[2]
        z['door'] = dict(x=pt[0], y=pt[1], w=w_, dx=b[0] - a[0], dy=b[1] - a[1])
        z['via'] = nm; z['_pcs'] = pcs
    # 12-가-2: 손님 매장 주 입구는 가운데 복도(중정 쪽) 벽으로. 그 벽에 곧은 토막(2.0 m 이상)이 없으면 까닭을 남김
    for z in P['zones']:
        if not is_shop(z) or z.get('fixed_door') or z['via'] != '손님 복도' or faces_court(z): continue
        e = z['g'].boundary.intersection(P['cor'].buffer(0.08))
        segs = [s_ for s_ in getattr(e, 'geoms', [e]) if s_.geom_type == 'LineString']
        pcs = [q for s_ in segs for q in straight_pieces(s_) if q.length >= 2.0]
        best = None
        for q in pcs:
            w_ = max(1.8, min(z['door']['w'], q.length - 0.2)); a, b = q.coords[0], q.coords[-1]
            mg_ = 0.5 if q.length >= w_ + 1.0 else 0.1
            for t in [i / 8 for i in range(9)]:
                tt = min(max(t * q.length, w_ / 2 + mg_), q.length - w_ / 2 - mg_); m_ = q.interpolate(tt)
                dx_, dy_ = local_dir(q, m_); d = dict(x=m_.x, y=m_.y, w=w_, dx=dx_, dy=dy_)
                if faces_court(z, d):
                    sc = (COURT.distance(m_), -q.length)
                    if best is None or sc < best[0]: best = (sc, d, q)
        if best:
            ext_ = z['g'].boundary.intersection(P['plate'].exterior.buffer(0.15))
            rail = sum(l.length for l in getattr(ext_, 'geoms', [ext_]) if l.geom_type == 'LineString' and l.length > 0 and l.interpolate(0.5, normalized=True).distance(Point(40, 34)) < 30) if YCUT is not None and z['g'].centroid.y < 24 else 0
            if rail > 2.0:
                P.setdefault('log9', []).append(f"{z['id']} {z['n']}: 중정 쪽 둥근 면 {rail:.1f} m는 바로 앞이 뚫린 중정(난간)이라 복도를 붙일 바닥이 없음. 매장 안쪽을 3 m 깎아 복도를 내면 매장 넓이가 약 {rail * 3:.0f} ㎡ 줄고 손님이 난간 앞 막다른 길로 들어가게 됨 → 복도를 내지 않고, 입구를 북쪽 손님 복도 벽(중정 쪽을 봄)으로 옮김")
            z['moved9'] = f"({z['door']['x']:.1f},{z['door']['y']:.1f}) → ({best[1]['x']:.1f},{best[1]['y']:.1f})"
            z['door'] = best[1]; z['_pcs'] = [best[2]]
        else:
            z['why9'] = '중정 쪽 면이 손님 복도에 2.0 m 넘게 닿지 않음'
    # 두 문이 2.2 m 안에 붙어 문짝이 부딪치면 큰 방 문을 다른 곧은 벽 토막 가운데로
    D = [z for z in P['zones'] if z.get('door')]
    for i, z1 in enumerate(D):
        for z2 in D[i + 1:]:
            if math.hypot(z1['door']['x'] - z2['door']['x'], z1['door']['y'] - z2['door']['y']) >= 2.2: continue
            zb, zo = (z1, z2) if z1['g'].area >= z2['g'].area else (z2, z1)
            done_ = False
            for zb, zo in ((zb, zo), (zo, zb)):
                if zb.get('fixed_door') or not zb.get('_pcs'): continue
                o_ = Point(zo['door']['x'], zo['door']['y']); opts = []
                for q in zb['_pcs']:
                    if q.length < 1.8: continue
                    a, b = q.coords[0], q.coords[-1]; w_ = min(zb['door']['w'], q.length - 0.2)
                    for t in [i / 8 for i in range(9)]:
                        tt = min(max(t * q.length, w_ / 2 + 0.1), q.length - w_ / 2 - 0.1); m_ = q.interpolate(tt)
                        dx_, dy_ = local_dir(q, m_); d = dict(x=m_.x, y=m_.y, w=w_, dx=dx_, dy=dy_)
                        if m_.distance(o_) > 2.5 and all(m_.distance(Point(w['door']['x'], w['door']['y'])) > 2.2 for w in D if w is not zb and w is not zo) and (not is_shop(zb) or faces_court(zb, d)): opts.append((abs(tt - q.length / 2), d))
                if opts: zb['door'] = min(opts, key=lambda o: o[0])[1]; done_ = True; break
            if not done_: continue
    for z in P['zones']: z.pop('_pcs', None)

# ───── 12-가-3 주방 칸: 7층 식당·카페 모두와 14층 직원 식당. 개수대·수전·배기 후드·덕트·뒷문. 모양은 가게마다 다르게
KSHAPE = ['ㄱ자', 'ㅣ자(옆 벽)', '뒤쪽 ㅡ자 + 옆 통로', 'ㅣ자 + 가운데 조리대', 'ㄷ자', '깊은 ㄱ자']
def wall_pcs(K, T, minlen):   # K가 T에 닿은 선을 이어 붙여, 거의 곧은(굽음 0.2 m 안) 토막 → 곧은 토막 목록
    from shapely.ops import linemerge
    e = K.boundary.intersection(T.buffer(0.08))
    ls = [s_ for s_ in getattr(e, 'geoms', [e]) if s_.geom_type == 'LineString' and s_.length > 0.01]
    if not ls: return []
    mg = linemerge(ls); mg = list(getattr(mg, 'geoms', [mg]))
    out = []
    for l in mg:
        ch = LineString([l.coords[0], l.coords[-1]])
        if l.length >= minlen and l.hausdorff_distance(ch) < 0.2: out.append(ch)
        else: out += [q for q in straight_pieces(l) if q.length >= minlen]
    return out
# 작은 주방(광수 결정, ㎡): 손님 문 반대쪽(뒤) 곧은 네모 하나 — 자동 모양(ㄱ·ㅣ·ㄷ자) 대신. 10층 반려동물 카페 39㎡ → 주방 약 10㎡ + 좌석 약 29㎡ (광수 12/18 19:31 '2')
#   원인(부계정 12/18 19:4x): 예전 tgt가 7·16층 fnb와 14층 직원 식당만 골라서, 10층 fnb는 주방 없이 지나감(점검표에도 'fnb마다 주방' 항목 없음 → 45번).
SMALL_K = {('10F', '반려동물 카페'): 10.0}
# 옆 세로 띠 주방(광수 결정): (층, 가게) → (쪽, ㎡). 가게 그 쪽 끝을 세로 곧은 벽 하나로 잘라 한 덩어리 주방(뒤 바깥 곡선벽까지), ㄱ자로 감싸지 않음.
#   14층 직원 식당: 옛 자동 '깊은 ㄱ자'(북쪽 띠 + 동쪽 띠) → 동쪽(EV 홀 옆) 세로 띠 약 86 ㎡, 북쪽 띠는 식당에 합침(광수 12/18 20:39 '그렇게 해')
SIDE_K = {('14F', '직원 식당'): ('동', 86.0)}
# fnb인데 주방을 안 넣는 곳(점검 45 '질문' = 광수 확인 대기, 고치지 않음)
KITCHEN_Q = {('17F', '전망 바'): '17층 전망 바 = 주방 없음, 옆 VIP 라운지·전망 바 팬트리(개수대·창고, 17F-07)를 씀 — 바(음료·간단 안주)라 팬트리로 되는지 광수 확인 대기'}
def kitchens(P):
    f = P['f']; Z = P['zones']; cor = P['cor']
    tgt = [z for z in Z if (f in ('7F', '16F') and z['k'] == 'fnb') or (f == '14F' and z['n'] == '직원 식당') or (z['k'] == 'fnb' and (f, z['n']) in SMALL_K)]
    nid = max(int(z['id'].split('-')[1]) for z in Z); made = []
    for i, z in enumerate(sorted(tgt, key=lambda z: z['id'])):
        d = z['door']; L_ = math.hypot(d['dx'], d['dy']) or 1; tx, ty = d['dx'] / L_, d['dy'] / L_; nx, ny = -ty, tx
        if not z['g'].buffer(0.01).contains(Point(d['x'] + nx * 0.4, d['y'] + ny * 0.4)): nx, ny = -nx, -ny
        U = lambda x, y: (x - d['x']) * tx + (y - d['y']) * ty
        V = lambda x, y: (x - d['x']) * nx + (y - d['y']) * ny
        cs = list(z['g'].exterior.coords); us = [U(*c) for c in cs]; vs = [V(*c) for c in cs]
        u0, u1, v1 = min(us), max(us), max(vs)
        def uvbox(ua, ub, va, vb):   # u·v 사각형 → 평면 다각형
            P4 = [(ua, va), (ub, va), (ub, vb), (ua, vb)]
            return Polygon([(d['x'] + u * tx + v * nx, d['y'] + u * ty + v * ny) for u, v in P4])
        shape = 4 if z['g'].area > 200 else (i * 5 + len(z['n'])) % len(KSHAPE)
        if shape == 4 and z['g'].area <= 200: shape = 5
        frac = [0.30, 0.26, 0.31, 0.29, 0.32, 0.34][shape]
        # 주방 뒷문 자리 S: 앞벽(가운데 복도에 닿은 벽)에서 주 입구와 2.5 m 넘게 떨어진, 앞벽 끝에 가까운 곳
        Sc = []
        for q in wall_pcs(z['g'], cor, 1.3):
            for t in [j / 10 for j in range(11)]:
                tt = min(max(t * q.length, 0.65), q.length - 0.65); m_ = q.interpolate(tt)
                if m_.distance(Point(d['x'], d['y'])) > d['w'] / 2 + 1.6: Sc.append((abs(U(m_.x, m_.y)), m_))
        Sc.sort(key=lambda c: -c[0]); Ss = []
        for _, m_ in Sc:
            if all(m_.distance(o) > 1.0 for o in Ss): Ss.append(m_)
        g0 = z['g']; best = None; shape0 = shape
        big16 = f == '16F' and z['g'].area > 150
        if big16: shape0 = 1   # 전망 식당: 창가(북쪽 곡선 유리)는 손님 자리 → 주방은 옆 벽 띠만(ㅣ자), 창가 띠(ㄱ·ㄷ자) 안 씀
        small = SMALL_K.get((f, z['n'])); side_k = SIDE_K.get((f, z['n']))
        for shape in ([] if small or side_k else [1, 3] if big16 else [shape0] + [k_ for k_ in (0, 2, 5, 1, 3) if k_ != shape0]):
            frac = [0.30, 0.26, 0.31, 0.29, 0.32, 0.34][shape]
            for S in (Ss[:8] or [None]):
                us_ = U(S.x, S.y) if S else (u1 if u1 >= -u0 else u0); far = 1 if us_ >= 0 else -1
                def band(extra, wide=True):   # S에서 옆벽까지(또는 S 둘레만) 앞에서 뒤까지 이어진 띠
                    if far > 0: return uvbox(us_ - 0.65 - extra, (u1 + 1) if wide else us_ + 0.65 + extra, -1, v1 + 1)
                    return uvbox((u0 - 1) if wide else us_ - 0.65 - extra, us_ + 0.65 + extra, -1, v1 + 1)
                wide = g0.intersection(band(0.5)).area < 0.8 * frac * g0.area
                def make(k):
                    bd = 1.4 + 4.5 * k
                    B = lambda m: uvbox(u0 - 1, u1 + 1, v1 - bd * m, v1 + 1)
                    other = uvbox(u1 - 1.4 - k, u1 + 1, -1, v1 + 1) if far < 0 else uvbox(u0 - 1, u0 + 1.4 + k, -1, v1 + 1)
                    g = [unary_union([B(1.0), band(0.5, wide)]),
                         band(0.6 + 3.0 * k, False),
                         unary_union([B(1.1), band(0.3, False)]),
                         band(1.4 + 3.0 * k, False),
                         unary_union([B(1.0), band(0.6, wide), other]),
                         unary_union([B(1.3), band(0.2, wide)])][shape]
                    return clean(g0.intersection(g), 0.2)
                lo, hi = 0.0, 1.5
                for _ in range(30):
                    m = (lo + hi) / 2; K = make(m)
                    if K.area < frac * g0.area: lo = m
                    else: hi = m
                K = make(hi); pk = parts(K)
                if not pk: continue
                K = max(pk, key=lambda q: q.area); one = K.area > 0.9 * sum(q.area for q in pk)
                dl = parts(clean(g0.difference(K), 0.3))
                if not dl: continue
                din = max(dl, key=lambda q: q.area); rest = [q for q in dl if q is not din]
                if rest: K = clean(unary_union([K] + rest).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.2); pk2 = parts(K); one = one and len(pk2) == 1; K = max(pk2, key=lambda q: q.area)
                # 뒷문: 주방이 손님 복도에 닿은 벽(주 입구에서 2.5 m 넘게) → 없으면 자기 창고·직원 통로
                back = None; bvia = None
                for nm, T in [('손님 복도(영업 전·후 물건 들임)' if f != '14F' else '복도(식재료 들임)', cor)] + [(f"{w['n']}", w['g']) for w in Z if (w['k'] == 'staff' or w['n'] == f"창고({z['n']})") and w is not z]:
                    DP = [Point(w['door']['x'], w['door']['y']) for w in Z if w.get('door') and w is not z] + [Point(w['back']['x'], w['back']['y']) for w in Z if w.get('back')]
                    cand = []
                    for q in wall_pcs(K, T, 1.1):
                        for t_ in [j / 6 for j in range(7)]:
                            m2 = q.interpolate(min(max(t_ * q.length, 0.55), q.length - 0.55))
                            if m2.distance(Point(d['x'], d['y'])) > 2.5 and all(m2.distance(o) > 2.2 for o in DP): cand.append((q, m2))
                    if cand:
                        q, m2 = max(cand, key=lambda c: (c[0].length, -abs(c[0].project(c[1]) - c[0].length / 2))); a_, b_ = q.coords[0], q.coords[-1]
                        back = dict(x=m2.x, y=m2.y, w=min(1.0, q.length - 0.1), dx=b_[0] - a_[0], dy=b_[1] - a_[1]); bvia = nm; break
                op_ = K.buffer(-1.2, join_style=2).buffer(1.2, join_style=2)
                rok = K.area <= 0.42 * g0.area and not op_.is_empty and K.difference(op_).area < 0.15 * K.area   # 2.4 m 폭 덩어리가 대부분
                nodup = not any(sh_ == shape and abs(a_ - K.area) < 3 for sh_, a_ in made)   # 다른 가게 주방과 같은 모양·같은 크기 아님
                sc = (back is not None, one, not rest, rok, nodup, -abs(K.area - frac * g0.area))
                if best is None or sc > best[0]: best = (sc, K, din, back, bvia, shape)
                if back is not None and one and not rest and rok and nodup: break
            if best[0][:5] == (True, True, True, True, True): break
        if small:   # 뒤쪽 곧은 네모: 가게 뒤(손님 문 반대쪽 v 끝)에서 앞쪽으로 깊이 t, 넓이 ≈ small
            lo, hi = 0.5, v1 + 1
            for _ in range(40):
                m = (lo + hi) / 2
                if g0.intersection(uvbox(u0 - 1, u1 + 1, v1 - m, v1 + 1)).area < small: lo = m
                else: hi = m
            K = max(parts(clean(g0.intersection(uvbox(u0 - 1, u1 + 1, v1 - hi, v1 + 1)), 0.2)), key=lambda q: q.area)
            din = max(parts(clean(g0.difference(K), 0.3)), key=lambda q: q.area)
            # 뒷문: 손님 복도 → 직원 방·자기 창고 → 뼈대 EV 홀(영업 전·후 물건 들임: 화물 EV → 복도 → EV 홀), 주 입구·다른 문(뼈대 문 포함)에서 띄움
            back = None; bvia = None
            DP = [Point(w['door']['x'], w['door']['y']) for w in Z if w.get('door') and w is not z] + [Point(q_['x'], q_['y']) for q_ in SKDOORS]
            for nm, T in ([('손님 복도(영업 전·후 물건 들임)', cor)] + [(w['n'], w['g']) for w in Z if (w['k'] == 'staff' or w['n'] == f"창고({z['n']})") and w is not z]
                          + [(f"{s_['n']}(영업 전·후 물건 들임 — 화물 EV에서 복도 거쳐)", s_['g']) for s_ in SK if s_['k'] == 'hall']):
                cand = []
                for q in wall_pcs(K, T, 1.1):
                    for t_ in [j / 6 for j in range(7)]:
                        m2 = q.interpolate(min(max(t_ * q.length, 0.55), q.length - 0.55))
                        if m2.distance(Point(d['x'], d['y'])) > 2.5 and all(m2.distance(o) > 2.2 for o in DP): cand.append((q, m2))
                if cand:
                    q, m2 = max(cand, key=lambda c: (c[0].length, -abs(c[0].project(c[1]) - c[0].length / 2))); a_, b_ = q.coords[0], q.coords[-1]
                    back = dict(x=m2.x, y=m2.y, w=min(1.0, q.length - 0.1), dx=b_[0] - a_[0], dy=b_[1] - a_[1]); bvia = nm; break
            best = (None, K, din, back, bvia, 2)
            P['log'].append(f"{z['n']}: 작은 주방(광수 12/18 19:31 '2') = 손님 문 반대쪽 뒤 곧은 네모, 깊이 {hi:.2f} m")
        if side_k:   # 옆 세로 띠: x = xk 세로 곧은 벽 하나로 가게 동(서)쪽 끝을 주방으로(넓이 ≈ side_k[1], 0.1 m 단위)
            sd, tgt_a = side_k; b0 = g0.bounds
            gK = g0.difference(unary_union(list(HALL_EXT.values()) or [Polygon()])).buffer(0)   # 뒤에 EV 홀이 바깥벽까지 가져갈 자리는 빼고 넓이를 맞춤(jaturi hall_ext)
            sideb = (lambda xk: box(xk, b0[1] - 1, b0[2] + 1, b0[3] + 1)) if sd == '동' else (lambda xk: box(b0[0] - 1, b0[1] - 1, xk, b0[3] + 1))
            lo, hi = b0[0], b0[2]
            for _ in range(50):
                xk = (lo + hi) / 2; a_ = gK.intersection(sideb(xk)).area
                if (a_ > tgt_a) == (sd == '동'): lo = xk
                else: hi = xk
            xk = round((lo + hi) / 2 / 0.1) * 0.1
            K = max(parts(clean(g0.intersection(sideb(xk)), 0.2)), key=lambda q: q.area)
            din = max(parts(clean(g0.difference(K), 0.3)), key=lambda q: q.area)
            # 뒷문: EV 홀(직원·식재료 들임, 광수 '뒷문은 직원 복도/EV 홀 쪽') → 직원 방 → 복도. 주 입구·다른 문(뼈대 문 포함)에서 띄움
            back = None; bvia = None
            DP = [Point(w['door']['x'], w['door']['y']) for w in Z if w.get('door') and w is not z] + [Point(q_['x'], q_['y']) for q_ in SKDOORS]
            for nm, T in ([(f"{s_['n']}(식재료·직원 들임 — 화물 EV에서 직원 복도 거쳐)", s_['g']) for s_ in SK if s_['k'] == 'hall']
                          + [(w['n'], w['g']) for w in Z if w['k'] == 'staff' and w is not z] + [('복도(식재료 들임)', cor)]):
                cand = []
                for q in wall_pcs(K, T, 1.1):
                    for t_ in [j / 6 for j in range(7)]:
                        m2 = q.interpolate(min(max(t_ * q.length, 0.55), q.length - 0.55))
                        if m2.distance(Point(d['x'], d['y'])) > 2.5 and all(m2.distance(o) > 2.2 for o in DP): cand.append((q, m2))
                if cand:
                    q, m2 = max(cand, key=lambda c: (c[0].length, -abs(c[0].project(c[1]) - c[0].length / 2))); a_, b_ = q.coords[0], q.coords[-1]
                    back = dict(x=m2.x, y=m2.y, w=min(1.0, q.length - 0.1), dx=b_[0] - a_[0], dy=b_[1] - a_[1]); bvia = nm; break
            best = (None, K, din, back, bvia, 1)
            P['log'].append(f"{z['n']}: 주방 = {sd}쪽 세로 띠 한 덩어리(x {xk:.1f} 곧은 벽, 광수 12/18 20:39) — 옛 ㄱ자(북쪽 띠 + {sd}쪽 띠)의 북쪽 띠는 식당에 합침")
        _, K, din, back, bvia, shape = best; made.append((shape, K.area))
        op_ = K.buffer(-0.8, join_style=2).buffer(0.8, join_style=2).intersection(K)   # 1.6 m 안 되는 가지는 홀로 돌려줌(뒷문이 붙은 곳은 남김)
        if not op_.is_empty:
            Kn = max(parts(clean(op_, 0.2)), key=lambda q: q.area); sl = clean(K.difference(Kn), 0.05)
            keep_ = not back or Kn.buffer(0.1).contains(Point(back['x'], back['y']))
            if keep_ and sl.area > 0.05:
                dn = clean(unary_union([din] + [q for q in parts(sl) if q.distance(din) < 0.1]), 0.2)
                if len(parts(dn)) == 1:
                    lost = sum(q.area for q in parts(sl) if q.distance(din) >= 0.1)
                    if lost < 0.5: din = max(parts(dn), key=lambda q: q.area); K = clean(unary_union([Kn] + [q for q in parts(sl) if q.distance(din) >= 0.1]), 0.2); K = max(parts(K), key=lambda q: q.area); P['log'].append(f"{z['n']}: 주방에서 폭 1.6 m 안 되는 가지 {sl.area:.1f} ㎡를 홀로")
        xs = None
        if K.area > 0.42 * g0.area and back:   # 주방이 너무 크면 뒷문 둘레만 주방, 나머지는 주방 안 창고
            # 나누는 벽 = 곧은 선 하나(옛: 뒷문 둘레 원 → 주방·창고 사이가 둥근 호, 점검 43 — 광수 '방 경계는 곧은 선', 부계정 12/18).
            #   방향 후보 = 가게 벽(2 m↑ 곧은 변)과 나란·직각, 뒷문 쪽 반평면을 넓혀 가며 주방 ≈ 0.32 × 가게 넓이.
            bp = Point(back['x'], back['y'])
            def hp(u, r):   # bp에서 u 쪽으로 r까지의 반평면(큰 네모)
                ux, uy = u; px, py = -uy, ux
                return Polygon([(bp.x + ux * r + px * 300, bp.y + uy * r + py * 300), (bp.x + ux * r - px * 300, bp.y + uy * r - py * 300),
                                (bp.x - ux * 300 - px * 300, bp.y - uy * 300 - py * 300), (bp.x - ux * 300 + px * 300, bp.y - uy * 300 + py * 300)])
            ec = list(g0.exterior.coords); dirs = []
            for a_, b_ in zip(ec, ec[1:]):
                L2 = math.dist(a_, b_)
                if L2 < 2.0: continue
                ex, ey = (b_[0] - a_[0]) / L2, (b_[1] - a_[1]) / L2
                for u in ((ex, ey), (-ex, -ey), (-ey, ex), (ey, -ex)):
                    if all(abs(u[0] * v[0] + u[1] * v[1]) < 0.9995 or u[0] * v[0] + u[1] * v[1] < 0 for v in dirs): dirs.append(u)
            best_k = None
            for u in dirs:
                lo, hi = -40.0, 40.0
                for _ in range(40):
                    r = (lo + hi) / 2; kk = [q for q in parts(clean(K.intersection(hp(u, r)), 0.2)) if q.distance(bp) < 0.2]
                    if kk and kk[0].area < 0.32 * g0.area: lo = r
                    else: hi = r
                kk = [q for q in parts(clean(K.intersection(hp(u, hi)), 0.2)) if q.distance(bp) < 0.2]
                if not kk: continue
                rest_ = parts(clean(K.difference(kk[0]), 0.3))
                cut_ = kk[0].boundary.intersection(unary_union(rest_).buffer(0.05)) if rest_ else None
                ok_ = (len(rest_) == 1 and kk[0].boundary.intersection(din.buffer(0.08)).length >= 1.0 and cut_ is not None and cut_.length >= 1.2
                       and abs(K.area - kk[0].area - rest_[0].area) < 0.3)
                sc_ = (ok_, -abs(kk[0].area - 0.32 * g0.area) - 2.0 * abs(rest_[0].area - kk[0].area) / max(kk[0].area, 1) if rest_ else -99)
                if best_k is None or sc_ > best_k[0]: best_k = (sc_, kk, u)
            # 옛 방식(뒷방 둘레 원)으로 창고가 생기는 경우만 곧은 선으로 바꿈 — 창고가 안 생기던 가게(원 조각을 주방에 다시 합침)는 옛 결과 그대로
            lo, hi = 1.0, 40.0
            for _ in range(30):
                r = (lo + hi) / 2; ko = [q for q in parts(clean(K.intersection(bp.buffer(r)), 0.2)) if q.distance(bp) < 0.2]
                if ko and ko[0].area < 0.32 * g0.area: lo = r
                else: hi = r
            ko = [q for q in parts(clean(K.intersection(bp.buffer(hi)), 0.2)) if q.distance(bp) < 0.2]
            old_store = False
            if ko and ko[0].boundary.intersection(din.buffer(0.08)).length >= 1.0:
                xo = clean(K.difference(ko[0]), 0.3)
                if not xo.is_empty:
                    xqo = max(parts(xo), key=lambda q: q.area); eo = xqo.boundary.intersection(ko[0].buffer(0.05))
                    lso = [l for l in getattr(eo, 'geoms', [eo]) if l.geom_type == 'LineString' and l.length > 0.01]
                    mo = linemerge(lso) if lso else None
                    old_store = bool(mo) and any(l.length >= 1.2 for l in getattr(mo, 'geoms', [mo]))
            kk = (best_k[1] if best_k and best_k[0][0] else []) if old_store else ko
            if kk and kk[0].boundary.intersection(din.buffer(0.08)).length >= 1.0:
                xs = clean(K.difference(kk[0]), 0.3); K = kk[0]
                if xs.is_empty: xs = None
        sn = lambda dd: dict(dd, x=K.exterior.interpolate(K.exterior.project(Point(dd['x'], dd['y']))).x, y=K.exterior.interpolate(K.exterior.project(Point(dd['x'], dd['y']))).y) if dd else dd
        back = sn(back)
        if abs(K.area + din.area + (xs.area if xs is not None else 0) - g0.area) > 0.5: P['log'].append(f"{z['n']}: 주방·홀 넓이 합이 {g0.area - K.area - din.area:.1f} ㎡ 모자람(확인)")
        z['g'] = din
        # 배식구·주방 문 = 주방과 홀 사이 곧은 벽 가운데
        pcs = wall_pcs(K, din, 1.0)
        q = max(pcs, key=lambda q: q.length); m_ = q.interpolate(0.5, normalized=True); a, b = q.coords[0], q.coords[-1]
        pass_d = sn(dict(x=m_.x, y=m_.y, w=min(0.9, q.length - 0.2), dx=b[0] - a[0], dy=b[1] - a[1]))
        # 주 입구가 주방 벽에 걸리면 홀 벽 안으로 옮김
        dl_ = LineString([(d['x'] - tx * d['w'] / 2, d['y'] - ty * d['w'] / 2), (d['x'] + tx * d['w'] / 2, d['y'] + ty * d['w'] / 2)])
        if dl_.intersection(K.buffer(0.3)).length > 0.01:
            op = [o for o in [(abs(tt - dl_.length), qq) for qq in wall_pcs(din, cor, d['w'] + 0.6) for tt in [0]] ]
            opts = []
            for qq in wall_pcs(din, cor, d['w'] + 0.6):
                for t in [j / 10 for j in range(11)]:
                    tt = min(max(t * qq.length, d['w'] / 2 + 0.3), qq.length - d['w'] / 2 - 0.3); mm = qq.interpolate(tt)
                    dd = dict(x=mm.x, y=mm.y, w=d['w'], dx=qq.coords[-1][0] - qq.coords[0][0], dy=qq.coords[-1][1] - qq.coords[0][1])
                    if mm.distance(K) > d['w'] / 2 + 0.3 and faces_court(dict(g=din), dd) and (not back or mm.distance(Point(back['x'], back['y'])) > 2.5): opts.append((mm.distance(Point(d['x'], d['y'])), dd))
            if opts:
                nd = min(opts, key=lambda o: o[0])[1]; P['log'].append(f"{z['n']}: 주 입구가 주방 벽에 걸려 ({d['x']:.1f},{d['y']:.1f}) → ({nd['x']:.1f},{nd['y']:.1f})"); z['door'] = nd; d = nd
        # 집기: 후드(조리 줄)·덕트는 주방 가장 뒤, 개수대·수전은 옆
        Ki = K.buffer(-0.75)
        Ki = max(parts(Ki), key=lambda q: q.area) if not Ki.is_empty else K
        pts = [Point(c) for c in Ki.exterior.coords]
        hp = max(pts, key=lambda p: V(p.x, p.y) + 0.01 * U(p.x, p.y)); sp = max(pts, key=lambda p: p.distance(hp))
        def rect(cx, cy, w, h):
            return Polygon([(cx + sx * w / 2 * tx + sy * h / 2 * nx, cy + sx * w / 2 * ty + sy * h / 2 * ny) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        hood = rect(hp.x, hp.y, 2.4 if K.area > 25 else 1.8, 0.9).intersection(K)
        sink = rect(sp.x, sp.y, 1.2, 0.6).intersection(K); tap = Point(sp.x + nx * -0.15, sp.y + ny * -0.15)
        if small:   # 작은 주방: 개수대는 뒷문 반대쪽 옆벽에 벽 따라 세로로(앞쪽 끝) — 뒷문·배식구 문 여는 자리를 막지 않게
            ub = U(back['x'], back['y']) if back else u1
            su = (u0 + 0.35) if ub > (u0 + u1) / 2 else (u1 - 0.35); sv = (v1 - hi) + 0.25 + 0.6
            sx_, sy_ = d['x'] + su * tx + sv * nx, d['y'] + su * ty + sv * ny
            sink = rect(sx_, sy_, 0.6, 1.2).intersection(K)
            tap = Point(sx_ + (-tx if su == u0 + 0.35 else tx) * 0.15, sy_ + (-ty if su == u0 + 0.35 else ty) * 0.15)
        nid += 1
        kz = dict(k='kitchen', n=f"주방({z['n']})", g=K, old=None, id=f'{f}-{nid:02d}', door=pass_d, via='주인 매장 안(주방 문·배식구)',
                  fixed_door=pass_d, back=back, back_via=bvia, shape=('뒤쪽 네모(작은 주방, 손님 문 반대쪽)' if small else f"{side_k[0]}쪽 세로 띠(한 덩어리, EV 홀 옆)" if side_k else KSHAPE[shape]),
                  fix=dict(hood=hood, sink=sink, tap=tap, duct=Point(hp.x, hp.y)))
        Z.append(kz)
        if xs is not None:
            xq = max(parts(xs), key=lambda q: q.area)
            pass   # linemerge = 맨 위에서 가져옴
            e_ = xq.boundary.intersection(K.buffer(0.05)); ls_ = [l for l in getattr(e_, 'geoms', [e_]) if l.geom_type == 'LineString' and l.length > 0.01]
            sh = list(getattr(linemerge(ls_), 'geoms', [linemerge(ls_)])) if ls_ else []
            sh = [l for l in sh if l.length >= 1.2]
            if sh:
                q = max(sh, key=lambda q: q.length); m_ = q.interpolate(0.5, normalized=True); dx_, dy_ = local_dir(q, m_)
                m_ = xq.exterior.interpolate(xq.exterior.project(m_))
                nid += 1
                Z.append(dict(k='store', n=f"주방 창고({z['n']})", g=xq, old=None, id=f'{f}-{nid:02d}', via='주방 안(주방 거쳐 들어감)', fixed_door=dict(x=m_.x, y=m_.y, w=0.9, dx=dx_, dy=dy_)))
                Z[-1]['door'] = Z[-1]['fixed_door']
                P['log'].append(f"{z['n']}: 가게 모양(대각선 띠 + 뒤쪽 쐐기)이라 주방이 42 %를 넘어, 뒷문 둘레 {K.area:.1f} ㎡만 주방, 뒤쪽 {xq.area:.1f} ㎡는 주방 창고로")
            else: kz['g'] = unary_union([K, xq])
        # 이 가게의 창고 문이 주방 벽에 걸리면 홀 쪽으로, 홀에 안 닿으면 주방 쪽(표에 그렇게 적음)
        for w in Z:
            if w['n'] != f"창고({z['n']})" or not w.get('door') or w.get('fixed_door'): continue
            for nm_, T in [('주인 매장 안', din), ('주인 매장 주방 거쳐', K)]:
                pcs_ = wall_pcs(w['g'], T, 1.0)
                if pcs_:
                    q = max(pcs_, key=lambda q: q.length); m_ = q.interpolate(0.5, normalized=True)
                    w['door'] = dict(x=m_.x, y=m_.y, w=min(w['door']['w'], q.length - 0.2), dx=q.coords[-1][0] - q.coords[0][0], dy=q.coords[-1][1] - q.coords[0][1]); w['via'] = nm_; break
        P['log'].append(f"{z['n']}: 주방 {kz['shape']} {K.area:.1f} ㎡(홀 {din.area:.1f} ㎡) · 개수대·수전·배기 후드·덕트 · 뒷문 → " + (bvia or '없음(바깥벽·옆 가게뿐)'))
        if back is None: kz['why_back'] = '주방이 손님 복도·창고·직원 통로에 1.1 m 넘게 닿지 않음'


def fix16_kitchens(P):   # 16층 작은 레스토랑 2·3: 자동 주방이 복도에 안 닿아 뒷문을 못 냄 → 북쪽 복도 벽(y 62.6)에 붙은 3 m 폭 주방으로 다시(부계정 12/18)
    if P['f'] != '16F': return
    Z = P['zones']; cor = P['cor']
    for kz in [z for z in Z if z['k'] == 'kitchen' and not z.get('back')]:
        own = [z for z in Z if f"주방({z['n']})" == kz['n']][0]
        U_ = clean(unary_union([own['g'], kz['g']]).buffer(0.01, join_style=2).buffer(-0.01, join_style=2), 0.3)
        W = U_.centroid.x < 40
        bx = box(8.0, 59.4, 11.4, 63.9) if W else box(68.0, 58.8, 72.0, 63.9)   # 동쪽은 크기를 달리(같은 모양 복사 금지, 점검 17)
        K = clean(U_.intersection(bx), 0.3); din = max(parts(clean(U_.difference(K), 0.3)), key=lambda q: q.area)
        K = max(parts(K), key=lambda q: q.area)
        bw = wall_pcs(K, cor, 1.1); pw = wall_pcs(K, din, 1.0)
        if not bw or not pw: P['log'].append(f"{own['n']}: 주방 다시 그리기 실패(복도·홀 벽 없음)"); continue
        q = max(bw, key=lambda q: q.length); m_ = q.interpolate(0.5, normalized=True); a, b = q.coords[0], q.coords[-1]
        back = dict(x=m_.x, y=m_.y, w=min(1.0, q.length - 0.1), dx=b[0] - a[0], dy=b[1] - a[1])
        q = max(pw, key=lambda q: q.length); m_ = q.interpolate(0.5, normalized=True); a, b = q.coords[0], q.coords[-1]
        pas = dict(x=m_.x, y=m_.y, w=min(0.9, q.length - 0.2), dx=b[0] - a[0], dy=b[1] - a[1])
        x0, y0, x1, y1 = K.bounds
        hood = box(x0 + 0.1, y0 + 0.1, x1 - 0.1, y0 + 1.0).intersection(K)   # 남쪽 바깥벽 따라 조리 줄 + 후드
        sx = x0 + 0.7 if W else x1 - 0.7
        sink = box(sx - 0.3, y1 - 2.6, sx + 0.3, y1 - 1.4).intersection(K)   # 옆 벽 개수대
        own['g'] = din; kz['g'] = K; kz['back'] = back; kz['back_via'] = '손님 복도(영업 전·후 물건 들임)'; kz['door'] = kz['fixed_door'] = pas
        kz['shape'] = '복도 쪽 네모(ㅁ자)'
        kz['fix'] = dict(hood=hood, sink=sink, tap=Point(sx, y1 - 2.0), duct=Point((x0 + x1) / 2, y0 + 0.5))
        kz.pop('why_back', None)
        P['log'].append(f"{own['n']}: 자동 주방이 복도에 안 닿아 뒷문 못 냄 → 북쪽 복도 벽에 붙은 주방 {K.area:.1f} ㎡(홀 {din.area:.1f} ㎡)로 다시, 뒷문 = 손님 복도(영업 전·후)")
# ───── 점검 (평면에서 판정되는 것만 자동, 나머지는 '평면 밖')
# ───── 막음 자투리 붙이기 (부계정 12/18, 광수 08:51 "뒷공간·자투리 없이 다 써라, 전에 말했는데 안 지켜짐" — RULES 8장)
# 차례: 재조립 main(문·주방 뒤) · 새안.build(11·12층) 끝에서 부름 → 다시 돌려도 '막음' 칸이 안 남음. 뼈대(EV·계단·화장실·샤프트)는 안 건드림.
#  (광수 12/18 09:06 "파란 샤프트도 없애라, 들어갈 수도 없다. 벽면까지 다 방으로") — 사람이 못 들어가는 칸(샤프트·덮개판·막음)을 새로 만들지 않음
#  ① 얇은 띠(0.6 m 깎으면 사라짐 — 벽 두께) = 닿은 방들에 가까운 쪽끼리 나눠 붙임(보로노이), 방이 없으면 뼈대 사람 방·복도
#  ② 두꺼운 칸: 방과 1 m 넘게 닿으면 그 방에 → 방 끝이 둥근 바깥벽을 따라 둥글게 끝남
#     에스컬 옆 틈(중정 끝 ↔ 에스컬 사이 1 m) = 손님 통로에 합침(통로가 넓어짐)
#     방에 못 닿는 칸(뼈대 뒤·바깥벽 사이) = 닿는 뼈대 사람 방(화장실·부속실·비상 승강장·계단실·EV 홀)을 바깥벽까지 넓힘 — EV 승강로·DS/PS 샤프트는 안 넓힘
JT_TAG = '막음 자투리 붙임(12/18)'
JT_ESC = '에스컬 옆 덮개판(에스컬 틀·중정 난간 겸함)'
JT_SHAFT = '설비 샤프트(바깥벽 쪽 배관·덕트)'
JT_WALL = '바깥벽 두께(메움)'   # kind 'wall' = 3D에서 꽉 찬 벽(공간 아님)
JT_CORE = ('wc', 'vest', 'stair', 'hall')   # 넓혀 붙일 수 있는 뼈대 방(사람이 드나듦)
def is_jaturi(z): return z['k'] in ('void', 'shaft') and ('막음' in z['n'] or z['n'] in (JT_SHAFT, JT_ESC))
def _vsplit(piece, owners):
    """piece를 owners(이름, 모양) 중 가장 가까운 것끼리 나눔 → {i: 모양}. 주인에 안 닿는 조각은 닿은 이웃 조각 주인에게."""
    from shapely.ops import voronoi_diagram
    from shapely.geometry import MultiPoint
    pts, lab = [], []
    for i, (_, g) in enumerate(owners):
        e = g.boundary.intersection(piece.buffer(0.4))
        for ln in parts(e):
            if ln.geom_type not in ('LineString', 'LinearRing'): continue
            n = max(2, int(ln.length / 0.1) + 1)
            for k in range(n): p = ln.interpolate(k / (n - 1), normalized=True); pts.append((round(p.x, 4), round(p.y, 4))); lab.append(i)
    if not pts: return {}
    uniq = {}
    for p, i in zip(pts, lab): uniq.setdefault(p, i)
    if len(set(uniq.values())) == 1: return {next(iter(uniq.values())): piece}
    vd = voronoi_diagram(MultiPoint(list(uniq)), envelope=piece.buffer(20).envelope)
    from shapely import STRtree
    P_ = [Point(p) for p in uniq]; L_ = list(uniq.values()); tr = STRtree(P_)
    own = {}
    for cell in parts(vd):
        hit = [j for j in tr.query(cell) if cell.covers(P_[j])]
        if not hit: continue
        i = L_[hit[0]]; own.setdefault(i, []).append(cell)
    comps = []
    for i, cs in own.items():
        bits = [b for c in cs for b in parts(piece.intersection(c)) if b.geom_type == 'Polygon' and b.area > 1e-7]
        try: gi = unary_union(bits)
        except Exception: from shapely import set_precision; gi = unary_union([set_precision(b, 1e-4) for b in bits])
        for q in parts(gi):
            if q.geom_type == 'Polygon' and q.area > 1e-6: comps.append([q, i, q.distance(owners[i][1]) < 0.02])
    for _ in range(len(comps) + 1):   # 떨어진 조각은 맞닿은 조각 주인에게
        lone = [c for c in comps if not c[2]]
        if not lone: break
        moved = False
        for c in lone:
            nb = sorted(((c[0].boundary.intersection(d[0].buffer(0.01)).length, d) for d in comps if d[2] and d is not c), key=lambda t: -t[0])
            if nb and nb[0][0] > 1e-4: c[1] = nb[0][1][1]; c[2] = True; moved = True
        if not moved:
            for c in lone: c[1] = min(range(len(owners)), key=lambda i: c[0].distance(owners[i][1])); c[2] = True
    out = {}
    for q, i, _ in comps: out.setdefault(i, []).append(q)
    return {i: unary_union(v) for i, v in out.items()}
def hall_ext(P):
    """EV 홀을 뒤 바깥벽 끝까지(광수 16:18) — 번호 매긴 뒤에 뼈대 모양을 바꿔 끼우고 그 자리를 방·복도에서 뺌(방 번호 그대로)."""
    global SKU
    for i, s_ in enumerate(SK):
        if s_['k'] == 'hall' and s_['id'] in HALL_EXT and not s_.get('ext'):
            add = HALL_EXT[s_['id']].intersection(P['plate'].buffer(0.01)).difference(s_['g']).buffer(0)
            if add.area < 1e-4: continue
            SK[i] = dict(s_, g=unary_union([s_['g'], add]).buffer(0), ext=True)
            for z in P['zones']: z['g'] = z['g'].difference(add).buffer(0)
            P['cor'] = P['cor'].difference(add).buffer(0)
            P['log'].append(f"{s_['n']}: 뒤 바깥벽 끝까지 밀어 넣음 +{add.area:.2f} ㎡(옆 방 경계는 홀 옆선 곧게, 광수 12/18 16:18)")
    P['zones'][:] = [z for z in P['zones'] if not z['g'].is_empty and z['g'].area > 1e-4]
    for z in list(P['zones']):   # 홀을 넓히며 떨어져 나간 방 조각(뼈대 뒤 섬) = 막음 자투리로 넘겨 jaturi가 벽·옆 방으로
        ps = sorted([q for q in parts(z['g']) if q.geom_type == 'Polygon'], key=lambda q: -q.area)
        if z['k'] in ('void', 'wall') or len(ps) < 2: continue
        z['g'] = ps[0]
        for q in ps[1:]: P['zones'].append(dict(k='void', n='떨어진 조각(막음)', g=q, old=None, door=None, via='막음', id=z['id'] + '·조각'))
    SKU = unary_union([s_['g'] for s_ in SK])
def jaturi(P):
    global SKU
    hall_ext(P)
    Z = P['zones']; log = P['log']
    M = [z for z in Z if is_jaturi(z)]
    if not M: return []
    a0 = {z['id']: z['g'].area for z in Z}; rep = []; M0 = list(M)
    for z in M: Z.remove(z)
    U = unary_union([z['g'] for z in M]).buffer(0)
    esc = unary_union([z['g'] for z in M if z['n'].startswith('에스컬 옆 틈')] or [Polygon()])
    fill = lambda g: g.buffer(0.004, join_style=2).buffer(-0.004, join_style=2)
    orphan = []
    def give(z, add, why):
        if add.is_empty or add.area < 1e-5: return
        if z != 'cor':   # 방에 안 닿는 조각(떨어진 섬)은 방에 안 붙이고 바깥벽 두께로
            far_ = [q for q in parts(add) if q.distance(z['g']) > 0.01]
            if far_: orphan.extend(far_); add = add.difference(unary_union(far_)).buffer(0)
            if add.is_empty or add.area < 1e-5: return
        if z == 'cor':
            P['cor'] = fill(unary_union([P['cor'], add])).buffer(0); rep.append(('복도', add.area, why)); return
        g = fill(unary_union([z['g'], add])).buffer(0)
        if len(parts(g)) > 1:   # 좌표 반올림 틈(0.03 m 안)은 메움
            g2 = g.buffer(0.03, join_style=2).buffer(-0.03, join_style=2).buffer(0)
            if len(parts(g2)) == 1: g = unary_union([g, g2.difference(unary_union([w['g'] for w in Z if w is not z]).buffer(0))]).buffer(0)
        ps = sorted(parts(g), key=lambda q: -q.area)
        if len(ps) > 1 and sum(q.area for q in ps[1:]) > 0.01: log.append(f"{JT_TAG}: {z['n']} 붙인 조각 일부 {sum(q.area for q in ps[1:]):.2f} ㎡ 떨어짐")
        z['g'] = ps[0] if sum(q.area for q in ps[1:]) <= 0.01 else g
        rep.append((z['id'], add.area, why))
    # 사람이 드나드는 뼈대 방(화장실·부속실·비상 승강장·계단실·EV 홀 — EV 승강로·DS/PS 샤프트 빼고) = 넓혀 붙일 수 있는 주인
    # 화장실 뒤 = 화장실을 넓힘(쓰는 방) · 계단·부속실·비상 승강장·EV 홀 뒤 = 아무도 안 가는 구석 → 바깥벽을 두껍게(꽉 찬 벽, 광수 12/18 13:13)
    # 뼈대 줄(계단·부속실·비상 승강장·EV·비상 EV·화장실·샤프트·EV 홀) 뒤 = 전부 바깥벽 두께(꽉 찬 벽) — 화장실도 네모 그대로(광수 12/18 13:13·13:25)
    PX = [dict(k='wc' if s_['k'] == 'wc' else 'wall', n=f"{s_['n']} 바깥벽 쪽(넓힘)" if s_['k'] == 'wc' else JT_WALL, g=s_['g'], sk=s_, adds=[]) for s_ in SK if s_['k'] != 'esc']   # 화장실 뒤 = 화장실(광수 14:10), 나머지 뼈대 뒤 = 벽
    def give2(o, add, why, c):
        if add.is_empty or add.area < 1e-5: return
        if isinstance(o, dict) and 'sk' in o:
            o['adds'].append(add); rep.append((o['sk']['id'], add.area, why))
            if add.area > 0.3: log.append(f"{JT_TAG}: 자투리 ({c.x:.1f}, {c.y:.1f}) {add.area:.2f} ㎡ → {o['sk']['n']}({o['sk']['id']}) 뒤 바깥벽을 두껍게(꽉 찬 벽)")
        else:
            give(o, add, why)
            if add.area > 0.3: log.append(f"{JT_TAG}: 자투리 ({c.x:.1f}, {c.y:.1f}) {add.area:.1f} ㎡ → {'복도' if o == 'cor' else o['n']}에 붙임(바깥벽까지)")
    def cands(q, lim):
        o = [(L_, z) for z in Z if z['k'] not in ('hall', 'void', 'shaft') for L_ in [q.boundary.intersection(z['g'].buffer(0.05)).length] if L_ > lim]
        o += [(L_, x) for x in PX for L_ in [q.boundary.intersection(x['g'].buffer(0.05)).length] if L_ > lim]
        L_ = q.boundary.intersection(P['cor'].buffer(0.05)).length
        if L_ > lim: o.append((L_, 'cor'))
        return sorted(o, key=lambda t: -t[0])
    def gm(o): return P['cor'] if o == 'cor' else o['g']
    # ② 두꺼운 칸: 에스컬 옆 틈 = 손님 통로 · 방과 1 m↑ 닿으면 그 방 · 아니면 닿는 사람 방(뼈대 방 포함)·복도끼리 나눔
    thick = U.buffer(-0.3, join_style=2).buffer(0.3, join_style=2).intersection(U)
    thick = unary_union([q for q in parts(thick) if q.geom_type == 'Polygon' and q.area > 0.5] or [Polygon()])
    for q in parts(thick):
        if q.is_empty: continue
        c = q.centroid
        if q.intersection(esc).area > 0.5 * q.area:
            give('cor', q, '에스컬 옆'); log.append(f"{JT_TAG}: 에스컬 옆 틈 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ → 손님 통로에 합침(통로가 그만큼 넓어짐, 광수 12/18 09:06)"); continue
        sh = [t for t in cands(q, 1.0) if t[1] != 'cor' and 'sk' not in t[1]]
        ow = [(o, gm(o)) for _, o in sh] or [(o, gm(o)) for _, o in cands(q, 0.3)] or [(o, gm(o)) for _, o in cands(q, 0.02)]
        if not ow: log.append(f"{JT_TAG}: 자투리 ({c.x:.1f}, {c.y:.1f}) {q.area:.1f} ㎡ 닿는 사람 방 없음 — 남김"); continue
        for i, g in _vsplit(q, ow).items(): give2(ow[i][0], g, '두꺼운 칸', c)
    # ① 얇은 띠: 닿은 방끼리 → 없으면 뼈대 사람 방·복도 → 없으면 가장 가까운 방
    thin = U.difference(thick.buffer(0.001)) if not thick.is_empty else U
    for q in parts(thin.buffer(0)):
        if q.geom_type != 'Polygon' or q.area < 1e-5: continue
        c = q.centroid
        ow = [(z, z['g']) for z in Z if z['k'] not in ('hall', 'void', 'shaft') and q.boundary.intersection(z['g'].buffer(0.03)).length > 0.02]
        ow += [(x, x['g']) for x in PX if q.boundary.intersection(x['g'].buffer(0.03)).length > 0.02]   # 뼈대 뒤 띠는 바로 앞 뼈대 사람 방으로(먼 방 꼬리 안 생기게)
        if not ow: ow = [(o, gm(o)) for _, o in cands(q, 0.02)]
        if not ow:
            z = min((z for z in Z if z['k'] not in ('hall', 'void', 'shaft')), key=lambda z: z['g'].distance(q)); ow = [(z, z['g'])]
        for i, g in _vsplit(q, ow).items(): give2(ow[i][0], g, '얇은 띠', c)
    new = []
    for x in [x for x in PX if x['k'] == 'wc' and x['adds']]:   # 화장실 뒤 조각 = 그 화장실 뼈대 칸에 합쳐 한 방으로(따로 칸 안 만듦, 광수 12/18 16:2x)
        g = unary_union([fill(w) for w in x['adds']]).buffer(0).difference(SKU).buffer(0)
        if g.area < 1e-5: continue
        i_ = next(i for i, t in enumerate(SK) if t is x['sk'] or (t['id'] == x['sk']['id'] and t['n'] == x['sk']['n']))
        SK[i_] = dict(SK[i_], g=unary_union([SK[i_]['g'], g]).buffer(0.001, join_style=2).buffer(-0.001, join_style=2))
        log.append(f"{JT_TAG}: {x['sk']['n']}({x['sk']['id']}) 뒤 조각 {g.area:.2f} ㎡를 화장실 칸에 합침")
    SKU = unary_union([t['g'] for t in SK])
    W_ = [q for x in PX if x['k'] == 'wall' for q in x['adds']] + orphan
    if W_:   # 뼈대 줄 뒤 벽 조각을 이어진 것끼리 한 칸으로(얇은 조각도 빠짐없이)
        g = unary_union([fill(w) for w in W_]).buffer(0).difference(SKU).buffer(0)
        ps = [q for q in parts(g) if q.geom_type == 'Polygon' and q.area >= 1e-6]
        big_ = [q for q in ps if q.area >= 0.01]; dust = [q for q in ps if q.area < 0.01]
        for q in dust:   # 먼지 조각(0.01 ㎡ 밑)은 가까운 벽 조각에 합침, 없으면 맞닿은 방에
            near = [i for i, w in enumerate(big_) if w.distance(q) < 0.05]
            if near: i = min(near, key=lambda i: big_[i].distance(q)); big_[i] = unary_union([big_[i], q]); continue
            nb = [z for z in Z if z['k'] not in ('hall', 'void', 'shaft', 'wall') and z['g'].distance(q) < 0.02]
            if nb: give(nb[0], q, '먼지 조각')
        for q in big_:
            sk_ = min(SK, key=lambda t: t['g'].distance(q))
            new.append(dict(k='wall', n=JT_WALL, g=q, old=None, door=None, via='벽(꽉 찬 바깥벽, 공간 아님)', id=None, core_of=sk_['id']))
    Z.extend(new)
    log.append(f"{JT_TAG}: 막음 칸 {len(M)}곳 {sum(z['g'].area for z in M):.1f} ㎡ 없앰(" + ', '.join(z['id'] for z in M) + ")")
    # 새 칸 번호 = 없앤 칸 번호 중 가장 가까운 것(번호표 그대로 이어지게)
    free_ = [z for z in M if z['id'].split('-')[1].isdigit()]; used = {z['id'] for z in Z if z.get('id')}
    for nz in sorted(new, key=lambda z: -z['g'].area):
        if free_:
            m = min(free_, key=lambda z: z['g'].distance(nz['g']) - z['g'].intersection(nz['g']).area); free_.remove(m); nz['id'] = m['id']
        else:
            k_ = max([60] + [int(i.split('-')[1]) for i in used | {z['id'] for z in M0} if i.split('-')[1].isdigit()]) + 1; nz['id'] = f"{P['f']}-{k_:02d}"   # 61번부터(뒤 단계가 붙이는 번호 6F-41 등과 안 겹치게)
        used.add(nz['id'])
    for z in Z: z['g'] = clean(z['g'], 0.01) if z['k'] not in ('void', 'wall') else z['g']
    gone_ = [z for z in Z if z['g'].is_empty and z in new]   # 0.01 ㎡ 밑 벽 조각(벽 그림 선 굵기 안) = 버림
    for z in gone_: Z.remove(z); new.remove(z)
    P['jaturi'] = dict(gone=[(z['id'], z['n'], round(z['g'].area, 2)) for z in M0], new=[(z['id'], z['n'], round(z['g'].area, 2)) for z in new], rep=rep,
                       grew={z['id']: (round(a0[z['id']], 1), round(z['g'].area, 1)) for z in Z if z['id'] in a0 and abs(z['g'].area - a0[z['id']]) > 0.05})
    return rep

def sk_stagger(Z, cut=False, P=None):
    """뼈대 칸(샤프트·승강로·계단·부속실·화장실·EV) 옆선과 그 위·아래로 붙은 방 옆선이 0.65 m 안에서 어긋난 곳(방이 뼈대 옆으로 삐져나옴, 옆은 벽·빈 곳).
    cut=True면 방에서 뼈대 옆선 바깥 띠를 잘라 바깥벽 두께(wall)로 → 한 직선(광수 12/18 16:34, 승강로 크기는 안 줄임)."""
    out = []
    S = [t for t in SK if t['k'] not in ('esc', 'hall')]
    for t in S:
        x0, y0, x1, y1 = t['g'].bounds
        for z in [z for z in Z if z['k'] not in ('wall', 'void')]:
            h = z['g']
            for e_ in (box(x0, y1 - 0.02, x1, y1 + 0.02), box(x0, y0 - 0.02, x1, y0 + 0.02), box(x0 - 0.02, y0, x0 + 0.02, y1), box(x1 - 0.02, y0, x1 + 0.02, y1)):
                if h.intersection(e_).area < 0.3 * 0.04: continue
                hx0, hy0, hx1, hy1 = h.bounds; horiz = e_.bounds[3] - e_.bounds[1] < 0.05
                sides = (('L', x0 - hx0, box(hx0 - 1, y0, x0, y1), box(-90, -90, x0, 200)), ('R', hx1 - x1, box(x1, y0, hx1 + 1, y1), box(x1, -90, 200, 200))) if horiz else \
                        (('D', y0 - hy0, box(x0, hy0 - 1, x1, y0), box(-90, -90, 200, y0)), ('U', hy1 - y1, box(x0, y1, x1, hy1 + 1), box(-90, y1, 200, 200)))
                for side, d, strip, half in sides:
                    if not (0.02 < d < 0.65): continue
                    others = unary_union([w['g'] for w in Z if w is not z and w['k'] not in ('wall', 'void')] + [u['g'] for u in SK if u is not t] or [Polygon()])
                    if strip.intersection(others).area > 0.05 * max(strip.area, 1e-6): continue
                    out.append((t['id'], t['n'], z, side, round(d, 2), half))
    if cut and out:
        cutg = []
        for tid, tn, z, side, d, half in out:
            piece = z['g'].intersection(half).buffer(0)
            if piece.area < 1e-4: continue
            rest = max(parts(clean(z['g'].difference(half), 0.05)), key=lambda q: q.area)
            z['g'] = rest; cutg.append(piece)
            P['log'].append(f"뼈대 옆선 맞춤: {z['n']}({z['id']})이 {tn}({tid}) 옆으로 {d} m 삐져나와 그 띠 {piece.area:.2f} ㎡를 바깥벽 두께로(한 직선, 광수 12/18 16:34)")
        if cutg:
            g = unary_union(cutg).buffer(0)
            used = {z['id'] for z in Z}
            for q in parts(g):
                if q.geom_type != 'Polygon' or q.area < 1e-4: continue
                k_ = max([60] + [int(i.split('-')[1]) for i in used if i.split('-')[1].isdigit()]) + 1; nid = f"{P['f']}-{k_:02d}"; used.add(nid)
                Z.append(dict(k='wall', n=JT_WALL, g=q, old=None, door=None, via='벽(꽉 찬 바깥벽, 공간 아님)', id=nid))
    return out
def shaft_fill(P):
    """샤프트·승강로 상부(사람이 안 쓰는 칸) 옆의 바깥벽 두께 띠를 샤프트에 합쳐 넓힘 → 샤프트 옆선 = 아래·위 방 옆선(한 직선), ㄱ자 꺾임·짧은 검정 줄 없음.
    방은 안 자름. 계단·부속실·화장실·운행 EV는 크기 그대로(광수 12/18 16:41 — 단계 7을 바로잡음)."""
    global SKU
    Z = P['zones']
    for i, t in enumerate(SK):
        if t['k'] != 'shaft': continue
        x0, y0, x1, y1 = t['g'].bounds; add = []
        for w in [z for z in Z if z['k'] == 'wall'] + [z for z in Z if z['k'] not in ('wall', 'void')]:
            for e_, band in ((box(x0 - 0.02, y0 + 0.05, x0 + 0.02, y1 - 0.05), box(-90, y0, x0 + 0.001, y1)), (box(x1 - 0.02, y0 + 0.05, x1 + 0.02, y1 - 0.05), box(x1 - 0.001, y0, 200, y1))):
                if w['k'] != 'wall':   # 방은 안 자름 — 단 샤프트 옆 바깥벽 곡선 쪽으로 붙은 손톱만 한 꼬리(폭 0.4 m 밑)만
                    pc = w['g'].intersection(band).intersection(box(*band.bounds).intersection(box(min(x0, x1) - 0.6, y0, max(x0, x1) + 0.6, y1))).buffer(0)
                    if pc.area < 1e-4 or not pc.buffer(-0.2).is_empty or pc.area > 0.3 or pc.distance(t['g']) > 0.45: continue
                    add.append(pc); w['g'] = max(parts(clean(w['g'].difference(pc.buffer(0.001, join_style=2)), 0.05)), key=lambda q: q.area); continue
                if w['g'].intersection(e_).area < 0.3 * 0.04: continue
                pc = w['g'].intersection(band).buffer(0)
                if pc.area < 1e-4: continue
                pb = pc.bounds   # 다른 뼈대(계단 등) 뒤에 있는 쐐기는 그 뼈대 몫(벽) — 샤프트에 안 합침
                if any(u is not t and min(pb[2], u['g'].bounds[2]) - max(pb[0], u['g'].bounds[0]) > 0.05 and u['g'].bounds[3] <= pb[1] + 0.1 for u in SK): continue
                add.append(pc); w['g'] = w['g'].difference(pc.buffer(0.001, join_style=2)).buffer(0)
        if add:
            g = unary_union([t['g']] + add).buffer(0.002, join_style=2).buffer(-0.002, join_style=2)
            SK[i] = dict(t, g=g, core=t.get('core', t['g']))
            P['log'].append(f"{t['n']}({t['id']}): 옆 바깥벽 두께 띠 {sum(q.area for q in add):.2f} ㎡를 합쳐 넓힘 — 옆 방 선과 한 직선(ㄱ자 꺾임 없앰, 광수 12/18 16:41)")
    Z[:] = [z for z in Z if not (z['k'] == 'wall' and (z['g'].is_empty or z['g'].area < 1e-4))]
    SKU = unary_union([t['g'] for t in SK])
def shaft_kink(Z):   # 점검: 샤프트 옆(왼·오른 면)에 붙은 바깥벽 두께 띠 = ㄱ자 꺾임·짧은 검정 줄
    out = []
    for t in [t for t in SK if t['k'] == 'shaft']:
        x0, y0, x1, y1 = t['g'].bounds
        for w in [z for z in Z if z['k'] == 'wall']:
            wb = w['g'].bounds
            if any(u is not t and min(wb[2], u['g'].bounds[2]) - max(wb[0], u['g'].bounds[0]) > 0.05 and u['g'].bounds[3] <= wb[1] + 0.1 for u in SK): continue   # 계단 등 뒤 쐐기는 벽이 맞음
            if any(w['g'].intersection(e_).area >= 0.3 * 0.04 for e_ in (box(x0 - 0.02, y0 + 0.05, x0 + 0.02, y1 - 0.05), box(x1 - 0.02, y0 + 0.05, x1 + 0.02, y1 - 0.05))):
                out.append((t['id'], t['n'], w['id']))
    return out
def room_kinks(P, fix=False):
    """방 경계 짧은 꺾임(1 m 미만 턱): ① 뼈대 옆에 붙은 1 m 미만 꼬리 → 뼈대 옆선에 맞춰 잘라 바깥벽 두께로 ② 바깥벽 쪽 1 m 미만 홈(벽·빈 곳) → 방을 곧게 넓힘.
    바깥 곡선벽에 닿는 변은 그대로. 뼈대 크기 그대로(광수 12/18 16:55)."""
    global SKU
    Z = P['zones']; out = []; SKU = unary_union([t['g'] for t in SK])
    sq = lambda g, r: g.buffer(-r, join_style=2).buffer(r, join_style=2)
    rooms = [z for z in Z if z['k'] not in ('wall', 'void', 'shaft', 'kitchen', 'passage', 'wc') and z['g'].area > 3]
    for z in rooms:
        g = z['g']; op = sq(g, 0.5)
        if op.is_empty: continue
        tail = g.difference(op.buffer(0.001, join_style=2)).buffer(0)
        for q in parts(tail):
            if q.geom_type != 'Polygon' or q.area < 0.02 or q.area > 0.3 * g.area: continue
            if q.distance(SKU) > 0.03 or q.boundary.intersection(SKU.buffer(0.03)).length < 0.05 or q.area > 1.5: continue
            out.append(('꼬리', z, q))
        others = unary_union([w['g'] for w in Z if w is not z and w['k'] != 'wall'] + [SKU, P['cor']])
        cl = g.buffer(0.5, join_style=2).buffer(-0.5, join_style=2).intersection(P['plate'])
        notch = cl.difference(g).difference(others.buffer(0.001)).buffer(0)
        for q in parts(notch):
            if q.geom_type != 'Polygon' or q.area < 0.02 or q.boundary.intersection(g.buffer(0.03)).length < 0.3: continue
            out.append(('홈', z, q))
    if fix and out:
        cut = []
        for kind_, z, q in out:
            if kind_ == '꼬리':
                z['g'] = max(parts(clean(z['g'].difference(q.buffer(0.001, join_style=2)), 0.05)), key=lambda r: r.area)
                wct = max([(q.boundary.intersection(t['g'].buffer(0.03)).length, i) for i, t in enumerate(SK) if t['k'] == 'wc'] or [(0, None)])
                if wct[1] is not None and wct[0] >= q.boundary.intersection(unary_union([t['g'] for t in SK if t['k'] != 'wc'] or [Polygon()]).buffer(0.03)).length:
                    i = wct[1]; SK[i] = dict(SK[i], g=unary_union([SK[i]['g'], q]).buffer(0.001, join_style=2).buffer(-0.001, join_style=2))   # 화장실 옆 꼬리 = 화장실에
                else: cut.append(q)
            else:
                z['g'] = unary_union([z['g'], q]).buffer(0.001, join_style=2).buffer(-0.001, join_style=2)
                for w in [w for w in Z if w['k'] == 'wall']: w['g'] = w['g'].difference(q.buffer(0.001, join_style=2)).buffer(0)
            c = q.centroid; P['log'].append(f"방 경계 꺾임 고침: {z['n']}({z['id']}) {kind_} ({c.x:.1f}, {c.y:.1f}) {q.area:.2f} ㎡ → " + ('잘라 바깥벽 두께로(뼈대 옆선에 맞춤)' if kind_ == '꼬리' else '방을 곧게 넓힘(바깥벽까지)'))
        if cut:
            used = {z['id'] for z in Z}
            for q in parts(unary_union(cut).buffer(0)):
                if q.geom_type != 'Polygon' or q.area < 1e-4: continue
                k_ = max([60] + [int(i.split('-')[1]) for i in used if i.split('-')[1].isdigit()]) + 1; nid = f"{P['f']}-{k_:02d}"; used.add(nid)
                Z.append(dict(k='wall', n=JT_WALL, g=q, old=None, door=None, via='벽(꽉 찬 바깥벽, 공간 아님)', id=nid))
        Z[:] = [z for z in Z if not z['g'].is_empty and z['g'].area > 1e-4]
    return out
def join_west(P):
    """S 계단 뒤 창고(x 27.8~31.6, y −11~−8.4)를 매장 안 통로로 — 가운데 매장과 그 '·서쪽 칸'을 계단 뒤로 이어 한 매장처럼 오감(광수 12/18 16:51).
    옆 두 칸이 같은 매장(이름·서쪽 칸)일 때만. SE 계단 뒤 창고 F는 다른 브랜드라 그대로."""
    for z in P['zones']:
        if z['k'] != 'store' or not z['n'].startswith('창고(') or not z['g'].contains(Point(29.7, -9.7)): continue
        own = z['n'][3:-1]
        nb = {w['n'] for w in P['zones'] if w is not z and z['g'].boundary.intersection(w['g'].buffer(0.05)).length > 0.3}
        six = P['f'] == '6F' and own == '수유실·기저귀 교환'   # 6층: 수유실_6F.py가 뒤에 수유실 30 ㎡ + 가족 휴게실로 나눔 — 이 통로는 가족 휴게실 쪽에만 닿음(광수 12/18 17:42)
        if own in nb and f'{own}·서쪽 칸' in nb and ('수유실' not in own or six):
            a = z['g'].area
            z.update(k='passage', n=f'{own} 매장 안 통로(서쪽 칸과 이음)', door=None, via='주인 매장 안(양쪽 매장 바닥과 이어짐, 폭 3.8 m)')
            P['log'].append(f"{z['id']} 창고({own}) {a:.1f} ㎡ → 매장 안 통로: {own}과 {own}·서쪽 칸을 S 계단 뒤로 이음(그 매장 창고는 그만큼 줄어듦, 광수 12/18 16:51)")
            if six: P['log'].append(f"{z['id']}: 6층은 수유실_6F.py가 뒤에 이름을 '가족 휴게실 매장 안 통로(서쪽 칸과 이음)'로 바꿈 — 가족 휴게실(6F-41)과 가족 휴게실·서쪽 칸(6F-37)을 이음, 수유실 30 ㎡에는 안 닿음(광수 12/18 17:42)")
# ───── 매장별 창고 (부계정 12/18, 광수 17:04): 실제 한국 백화점 = 집하장은 공용, 층마다 후방에 매장별 작은 창고 칸.
# 2~10층에서 자기 창고('창고(이름)'·'매장 창고(이름)', 식당은 주방)가 없는 매장마다, 같은 쪽(동/서) '직원 뒷방(화물 EV 옆)' 안을
# 칸막이로 나눠 '매장 창고(<매장 이름>)' 칸(3~6 ㎡, 칸마다 직원 문 0.9 m, 뒷방 가운데 통로 0.9 m 이상)을 만듦.
# 바깥 벽·다른 방·매장 모양은 안 바꿈. 칸은 벽선.py가 뒷방에서 떼어 가는 자리(BLK·TOP)를 피해서 놓음 → 벽선.py 뒤에도 그대로.
# 칸 자리(서쪽 좌표, 동쪽은 x → 80 − x 거울): 문 쪽 면 N/S/E/W.
SC_SHOPK = ('shop', 'lux', 'jew', 'fnb')
SC_A = [(12.4, 59.6, 14.5, 61.2, "N"), (10.2, 59.6, 12.4, 61.2, "N"), (8.0, 59.6, 10.2, 61.2, "N")]   # 뒷방 띠가 3 m 깊이일 때(띠 북쪽 1.4 m = 통로, 수레 1.1 m + 여유)
SC_B = [(12.4, 59.6, 14.5, 61.72, 'W')]                                                              # 띠가 2.1 m뿐일 때(8~10층 서) — 띠 끝 한 칸, 나머지 띠 = 통로
SC_K = [(4.0, 59.8, 6.1, 62.6, 'E'), (4.0, 57.0, 6.1, 59.8, 'E'), (6.1, 57.0, 8.0, 58.6, 'N')]          # 화물 EV 아래 네모(x 4~8): 서쪽 벽 두 칸 + 남쪽 한 칸, 가운데 x 6.1~8 = 통로
SC_AVOID = unary_union([box(11.7, 57.5, 14.5, 59.6), box(14.5, 49.0, 17.0, 62.6), box(65.5, 57.5, 68.3, 59.6), box(63.0, 49.0, 65.5, 62.6), box(8.0, 62.6, 9.2, 63.3), box(70.8, 62.6, 72.0, 63.3)])   # 벽선.py BLK·TOP
def _sc_rect(r, east):
    x0, y0, x1, y1, fc = r
    if east: x0, x1, fc = 80 - x1, 80 - x0, {'E': 'W', 'W': 'E'}.get(fc, fc)
    return box(x0, y0, x1, y1), fc
def has_store_of(Z, z):
    n = z['n']
    if any(w['k'] == 'store' and (w['n'] in (f'창고({n})', f'매장 창고({n})', f'주방 창고({n})')) for w in Z): return True
    return z['k'] == 'fnb' and any(w['k'] == 'kitchen' and w['n'] == f'주방({n})' for w in Z)
def shop_list(Z): return [z for z in Z if z['k'] in SC_SHOPK and not z.get('split_of') and '·서쪽 칸' not in z['n']]
def shop_stores(P):
    f = P['f']
    if not (f[:-1].isdigit() and 2 <= int(f[:-1]) <= 10): return
    Z = P['zones']; P['sc'] = []
    need = [z for z in shop_list(Z) if not has_store_of(Z, z)]
    if not need: return
    used = {z['id'] for z in Z}; nid = 81
    for side in ('서', '동'):
        east = side == '동'
        sh = [z for z in need if (z['g'].centroid.x >= 40) == east]
        if not sh: continue
        room = next(z for z in Z if z['k'] == 'staff' and z['n'].startswith('직원 뒷방') and z['n'].endswith(f'({side})'))
        F = room['g'].difference(SC_AVOID)
        strip3 = _sc_rect((8.0, 59.6, 14.5, 62.6, 'N'), east)[0]
        cand = (SC_A if strip3.difference(F).area < 0.05 else SC_B) + SC_K
        slots = []
        for r in cand:
            g, fc = _sc_rect(r, east)
            if g.difference(F).area > 0.05: continue
            slots.append((g.intersection(F), fc))
        slots.sort(key=lambda s: -s[0].area)
        sh.sort(key=lambda z: (not ('대형' in z['n'] or z['k'] in ('lux', 'jew')), -z['g'].area))
        if len(sh) > len(slots):
            P['log'].append(f"매장별 창고: {side}쪽 뒷방 칸 {len(slots)}개 < 매장 {len(sh)}곳 — 남은 매장 {', '.join(z['n'] for z in sh[len(slots):])} 창고 못 넣음")
        rem = room['g']
        for z, (g, fc) in zip(sh, slots):
            while f'{f}-{nid}' in used: nid += 1
            cid = f'{f}-{nid}'; used.add(cid)
            x0, y0, x1, y1 = g.bounds
            rem = rem.difference(g)
            face = {'N': LineString([(x0, y1), (x1, y1)]), 'S': LineString([(x0, y0), (x1, y0)]), 'E': LineString([(x1, y0), (x1, y1)]), 'W': LineString([(x0, y0), (x0, y1)])}[fc]
            open_ = face.intersection(rem.buffer(0.3).difference(unary_union([s for s, _ in slots[:len(sh)] if s is not g] or [Polygon()]).buffer(0.05)))
            seg = max(parts(open_), key=lambda q: q.length) if not open_.is_empty else face
            m = seg.interpolate(0.5, normalized=True)
            d = dict(x=round(m.x, 3), y=round(m.y, 3), w=0.9, dx=(1.0 if fc in 'NS' else 0.0), dy=(0.0 if fc in 'NS' else 1.0))
            Z.append(dict(k='store', n=f"매장 창고({z['n']})", g=g, old=None, door=d, via=f'직원 뒷방({side}) 안(직원 문)', id=cid))
            P['sc'].append((cid, z['n'], side, round(g.area, 2), room['id']))
            P['log'].append(f"매장별 창고: {cid} 매장 창고({z['n']}) {g.area:.1f} ㎡ — {room['id']} 직원 뒷방({side}) 안 칸막이, 직원 문 0.9 m(뒷방 통로 쪽)")
        a0 = room['g'].area; room['g'] = rem.buffer(0)
        P['log'].append(f"매장별 창고: {room['id']} 직원 뒷방({side}) {a0:.1f} → {room['g'].area:.1f} ㎡(남은 곳 = 가운데 통로·작업 자리)")
def back_aisle(Z, z, skd=()):
    """뒷방 모든 문(자기 문·안쪽 창고 칸 문)을 하나로 잇는 남은 통로 폭(m)."""
    P_ = z['g']; pts = [Point(z['door']['x'], z['door']['y'])] if z.get('door') else []
    pts += [Point(o['door']['x'], o['door']['y']) for o in Z if o is not z and o.get('door') and o['k'] != 'wall' and P_.distance(Point(o['door']['x'], o['door']['y'])) < 0.35]
    def ok(w):
        e = P_.buffer(-w / 2)
        return not e.is_empty and any(all(c.distance(q) <= w / 2 + 0.15 for q in pts) for c in parts(e))
    if not ok(0.05): return 0.0
    lo, hi = 0.0, 6.0
    for _ in range(25):
        m_ = (lo + hi) / 2; lo, hi = (m_, hi) if ok(m_) else (lo, m_)
    return round(lo, 2)
def is_shop(z): return z['k'] not in ('store', 'staff', 'void', 'shaft', 'wc', 'kitchen', 'core', 'wall', 'passage') and not any(t in z['n'] for t in STAFFCOR)
def faces_court(z, d=None):   # 주 입구가 가운데 복도를 봄: 문 바깥 방향이 중정 쪽(가까운 중정 점과 각 53° 안), 중정까지 9.5 m 안
    from shapely.ops import nearest_points
    d = d or z.get('door')
    if not d: return False
    L_ = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L_, d['dy'] / L_; nx, ny = -uy, ux
    if z['g'].buffer(0.01).contains(Point(d['x'] + nx * 0.4, d['y'] + ny * 0.4)): nx, ny = -nx, -ny
    if COURT.is_empty: return True   # 16·17층: 바닥판이 북쪽 띠뿐이라 중정이 없음 → 문이 손님 복도로 나면 됨(부계정 12/18)
    p = Point(d['x'], d['y']); q = nearest_points(p, COURT)[1]
    vx, vy = q.x - p.x, q.y - p.y; vl = math.hypot(vx, vy) or 1
    return COURT.distance(p) <= 9.5 and (nx * vx + ny * vy) / vl >= 0.6
def sign_of(z):   # 간판 = 주 입구 위, 같은 벽 안쪽 0.35 m에 입구 폭 + 1.2 m
    d = z.get('door')
    if not d or not is_shop(z): return None
    L_ = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L_, d['dy'] / L_; nx, ny = -uy, ux
    if not z['g'].buffer(0.01).contains(Point(d['x'] + nx * 0.4, d['y'] + ny * 0.4)): nx, ny = -nx, -ny
    h = (d['w'] + 1.2) / 2; cx, cy = d['x'] + nx * 0.35, d['y'] + ny * 0.35
    ln = LineString([(cx - ux * h, cy - uy * h), (cx + ux * h, cy + uy * h)]).intersection(z['g'].buffer(-0.05))
    if ln.geom_type == 'LineString' and ln.length > d['w']:
        (ax_, ay_), (bx_, by_) = ln.coords[0], ln.coords[-1]
        return dict(x0=round(ax_, 2), y0=round(ay_, 2), x1=round(bx_, 2), y1=round(by_, 2), 자리='주 입구 위(가운데 복도 쪽 같은 벽)')
    return dict(x0=round(cx - ux * h, 2), y0=round(cy - uy * h, 2), x1=round(cx + ux * h, 2), y1=round(cy + uy * h, 2), 자리='주 입구 위(가운데 복도 쪽 같은 벽)')
def _arcs(ln, minturn=12):   # 선에서 둥근 호(짧은 토막 3개↑가 같은 쪽으로 조금씩 꺾여 합 12°↑) 찾기
    c = [p for i, p in enumerate(ln.coords) if i == 0 or math.dist(p, ln.coords[i - 1]) > 1e-6]; out = []; run = []; s0 = 0
    def flush():
        if len(run) >= 3 and sum(abs(t) for _, t in run) >= minturn:
            L = LineString(c[run[0][0] - 1:run[-1][0] + 2]); inner = LineString(c[run[0][0]:run[-1][0] + 1])
            if L.length >= 1.0 and inner.length >= 0.2: out.append((L, sum(t for _, t in run)))   # 꺾이는 점들 길이 0.2 m 안 = 눈에 안 보이는 mm 둥글림(뺌)
    for i in range(1, len(c) - 1):
        a = math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]); b = math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0])
        t = math.degrees((b - a + math.pi) % (2 * math.pi) - math.pi)
        ok = 0.3 < abs(t) < 35 and math.dist(c[i - 1], c[i]) < 2.5 and math.dist(c[i], c[i + 1]) < 2.5; sg = 1 if t > 0 else -1
        if ok and (not run or sg == s0): run.append((i, t)); s0 = sg
        else:
            flush(); run = [(i, t)] if ok else []; s0 = sg
    flush(); return out
def room_curves(P):
    """점검 43: 방 사이 경계(방↔방·방↔복도·방↔뼈대)에 둥근 호 0 — 바깥 곡선벽 위의 변은 뺌, 중정 둘레를 따라 도는 매장 앞벽(설계 곡벽,
    중정에서 2.5~6 m·중정 반대쪽으로 볼록)은 '중정 곡벽'으로 따로 셈(광수 '방 경계는 곧은 선(바깥 곡선벽에 닿는 변 말고)', 부계정 12/18)."""
    Z = P['zones']; pe = P['plate'].exterior if P['plate'].geom_type == 'Polygon' else unary_union([q.exterior for q in parts(P['plate'])])
    cc = COURT.centroid
    items = [(z['id'], z['n'], z['g']) for z in Z if z['k'] not in ('wall', 'void')] + [('복도', '복도', P['cor'])] + [(f"뼈대 {t['id']}", t['n'], t['g']) for t in SK]
    bad, court = [], []
    for i, (ia, na, ga) in enumerate(items):
        for ib, nb_, gb in items[i + 1:]:
            if ia.startswith('뼈대') and ib.startswith('뼈대'): continue
            if ga.is_empty or gb.is_empty or ga.distance(gb) > 0.05: continue
            sh = ga.boundary.intersection(gb.buffer(0.03))
            ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString']
            if not ls or sum(l.length for l in ls) < 1.0: continue
            m_ = linemerge(ls)
            for l in getattr(m_, 'geoms', [m_]):
                for L, tt in _arcs(l):
                    if L.difference(pe.buffer(0.4)).length < 0.2 * L.length: continue   # 바깥 곡선벽 위
                    ds = [L.interpolate(k / 10, normalized=True).distance(COURT) for k in range(11)]
                    mid = L.interpolate(0.5, normalized=True); ch = LineString([L.coords[0], L.coords[-1]]).interpolate(0.5, normalized=True)
                    row = (ia, na, ib, nb_, L, tt)
                    if '복도' in (ia, ib) and 2.5 <= min(ds) and max(ds) <= 6.0 and mid.distance(cc) >= ch.distance(cc): court.append(row)
                    else: bad.append(row)
    return bad, court
def straight_arcs(P):
    """점검 43에 걸린 작은 호(둥근 모서리 말고 남은 것)를 양 끝을 잇는 곧은 선으로: 호와 곧은 선 사이 조각(2 ㎡ 안)을 맞은편에 넘김(뼈대는 안 바꿈)."""
    bad, _ = room_curves(P); Z = P['zones']; byid = {z['id']: z for z in Z}
    for ia, na, ib, nb_, L, tt in bad:
        c_ = list(L.coords)
        if len(c_) < 3: continue
        Rg = Polygon(c_).buffer(0)
        if Rg.is_empty or Rg.area > 2.0: continue
        G_ = lambda i: P['cor'] if i == '복도' else (byid[i]['g'] if i in byid else None)
        def put(i, g):
            if i == '복도': P['cor'] = g
            elif i in byid: byid[i]['g'] = g
        for src, dst in ((ia, ib), (ib, ia)):
            if src.startswith('뼈대'): continue
            gs = G_(src); piece = gs.intersection(Rg) if gs is not None else None
            if piece is None or piece.area < 1e-6: continue
            put(src, max(parts(clean(gs.difference(Rg.buffer(0.0005, join_style=2)), 0.05)), key=lambda q: q.area))
            if not dst.startswith('뼈대'): put(dst, clean(unary_union([G_(dst), piece]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05))
            m_ = L.centroid
            P['log'].append(f"둥근 호 곧게: {na}({ia})↔{nb_}({ib}) ({m_.x:.1f}, {m_.y:.1f}) 호 {L.length:.1f} m → 곧은 선, {piece.area:.2f} ㎡ {src}→{dst if not dst.startswith('뼈대') else '없앰(뼈대 쪽)'}")
# ───── 점검 46: 방 사이 경계 사선 0 (광수 12/18 20:39, 14층 직원 휴게실 1 ↔ 탈의실 비스듬한 벽 → 반듯한 직선)
#   뿌리: 옛 위층 바닥판(지금과 다른 바깥 곡선) 모양을 따라 그었던 방 경계가 새 바닥판에도 비스듬하게 남음.
#   빼는 것: ① 바깥벽 위 변 ② 중정 곡벽(방↔복도 경계가 중정 둘레 2.5~6 m) ③ 방사 칸막이(중정 고리 → 바깥벽까지 곧게 가는 방↔방 벽, RULES 5장 '칸막이는 방사 방향')
OK46 = set()   # 옛: 2~10·13층은 보고만(광수 12/18 20:39) → 광수 12/18 21:36 '모든 층 사선 경계 90도로' — 모든 층 고침(square46), 어기면 멈춤
def room_diags(P, minlen=1.0, minoff=2.0):
    Z = P['zones']; pe = P['plate'].exterior if P['plate'].geom_type == 'Polygon' else unary_union([q.exterior for q in parts(P['plate'])])
    items = [(z['id'], z['n'], z['g']) for z in Z if z['k'] not in ('wall', 'void')] + [('복도', '복도', P['cor'])] + [(f"뼈대 {t['id']}", t['n'], t['g']) for t in SK]
    bad, skip = [], []
    for i, (ia, na, ga) in enumerate(items):
        for ib, nb_, gb in items[i + 1:]:
            if ia.startswith('뼈대') and ib.startswith('뼈대'): continue
            if ga.is_empty or gb.is_empty or ga.distance(gb) > 0.05: continue
            sh = ga.boundary.intersection(gb.buffer(0.03))
            ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString' and not l.is_empty and l.length > 0]   # 빈 선 빼기(11·12 새안에서 멈추던 것, 부계정 12/18)
            if not ls: continue
            m_ = linemerge(ls)
            for l in getattr(m_, 'geoms', [m_]):
                for q in straight_pieces(l):
                    a, b = q.coords[0], q.coords[-1]; L = math.dist(a, b)
                    if L < minlen: continue
                    an = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 90; off = min(an, 90 - an)
                    if off < minoff: continue
                    row = dict(a=ia, na=na, b=ib, nb=nb_, L=round(L, 2), off=round(off, 1), p=(round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2)))
                    if q.difference(pe.buffer(0.4)).length < 0.2 * q.length: continue   # ① 바깥벽 위
                    dc = [Point(c).distance(COURT) for c in (a, b)]; ds = [q.interpolate(k / 10, normalized=True).distance(COURT) for k in range(11)]
                    if '복도' in (ia, ib) and 2.5 <= min(ds) and max(ds) <= 6.0: skip.append(dict(row, why='중정 곡벽')); continue   # ②
                    # ③ 옛 '방사 칸막이' 빼기는 없앰(광수 12/18 21:36 — 방↔방 칸막이도 가로·세로로)
                    bad.append(row)
    return bad, skip
STRAIGHT46 = ('14F', '15F', '16F', '17F')   # 고치는 층(광수 12/18 20:39 — 14층 + 같은 뿌리 15~17층)
def straight_split(P):
    """14·15층 서·동 날개: 위 방(휴게실 1·영업지원팀 1 등) ↔ 아래 방(탈의실·MD팀 등) 사이 비스듬한 벽 → 가로 곧은 벽(위 방 넓이 그대로),
    아래 방 복도 쪽 둘레 1 m 미만 턱·사선(중정 고리 따라 기운 변) → 세로 곧은 벽 하나(아래 방 아래쪽 곧은 변 x)로. 광수 12/18 20:39."""
    f = P['f']
    if f not in STRAIGHT46: return
    Z = P['zones']
    isdiag = lambda q: q.length > 1.0 and 2.0 < (lambda an: min(an, 90 - an))(math.degrees(math.atan2(q.coords[-1][1] - q.coords[0][1], q.coords[-1][0] - q.coords[0][0])) % 90)
    jobs = []
    for side in ('서', '동'):
        M = (lambda x: x) if side == '서' else (lambda x: 80 - x)
        A = [z for z in Z if z['k'] not in ('void', 'wall', 'wc') and z['g'].contains(Point(M(9.0), 62.0))]
        if not A: continue
        A = A[0]; diag = []; B = None
        for w in Z:
            if w is A or w['k'] in ('void', 'wall', 'wc') or w['g'].distance(A['g']) > 0.05: continue
            sh = A['g'].boundary.intersection(w['g'].buffer(0.03))
            ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString']
            dg = [q for l in ls for q in straight_pieces(l) if isdiag(q)]
            if dg and w['g'].centroid.y < A['g'].centroid.y: B, diag = w, dg; break
        if B is None: continue
        U = clean(unary_union([A['g'], B['g']]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
        lo, hi = U.bounds[1], U.bounds[3]
        for _ in range(50):
            m = (lo + hi) / 2
            if U.intersection(box(-10, m, 90, 120)).area > A['g'].area: lo = m
            else: hi = m
        jobs.append((side, A, B, diag, U, (lo + hi) / 2))
    mc = round(sum(j[5] for j in jobs) / len(jobs) / 0.05) * 0.05 if jobs else None   # 서·동 같은 높이(좌우 대칭)
    for side, A, B, diag, U, _ in jobs:
        m = mc; aA, aB = A['g'].area, B['g'].area
        gA = max(parts(clean(U.intersection(box(-10, m, 90, 120)), 0.3)), key=lambda q: q.area)
        gB = max(parts(clean(U.difference(gA), 0.3)), key=lambda q: q.area)
        # 아래 방 복도 쪽 세로 벽: 아래쪽(남쪽 끝 0.5 m 위) 곧은 변 x에 맞춤 → 그 밖 사선 조각은 복도로, 위 방 옆~그 x 사이 턱(1 m 미만)은 복도에서 받음
        yb = gB.bounds[1] + 0.5
        ln = gB.intersection(LineString([(-10, yb), (90, yb)]))
        XE = round((ln.bounds[2] if side == '서' else ln.bounds[0]) / 0.05) * 0.05
        xa = gA.bounds[2] if side == '서' else gA.bounds[0]
        wcs = [w for w in Z if w['k'] == 'wc' and w['g'].distance(B['g']) < 0.05 and w['g'].bounds[1] > gB.bounds[1] - 0.1]
        WCU = unary_union([w['g'] for w in wcs] or [Polygon()])
        half = box(-10, -40, XE, 120) if side == '서' else box(XE, -40, 90, 120)
        notch = unary_union([q for q in parts(clean(box(min(xa, XE), gB.bounds[1], max(xa, XE), m).intersection(P['cor']), 0.001)) if q.distance(gB) < 0.01 and q.area < 4.0] or [Polygon()])   # 위 방 옆~세로 벽 사이 복도 홈·턱(15층 MD팀 옆 1.6 m 홈 포함)
        gB2 = clean(unary_union([gB, notch]).intersection(half).difference(WCU).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.3)
        gB2 = max(parts(gB2), key=lambda q: q.area)
        out_ = clean(unary_union([gB.difference(half)] + [w['g'].difference(half) for w in wcs]), 0.001)
        for w in wcs:
            g_ = w['g'].intersection(half).buffer(0)
            w['g'] = max(parts(clean(g_, 0.3)), key=lambda q: q.area)
            fd = w.get('fixed_door')
            if fd and abs(fd['x'] - XE) < 0.3: w['fixed_door'] = dict(fd, x=XE)
        P['cor'] = clean(unary_union([P['cor'].difference(notch.buffer(0.001, join_style=2)), out_]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
        A['g'], B['g'] = gA, gB2
        P['log'].append(f"{A['n']} ↔ {B['n']}({side}): 비스듬한 벽(옛 위층 바닥판 선, {diag[0].length:.1f} m) → y {m:.2f} 가로 곧은 벽(광수 12/18 20:39) · "
                        f"{A['n']} {aA:.1f}→{gA.area:.1f} ㎡, {B['n']} {aB:.1f}→{gB2.area:.1f} ㎡(복도 쪽 턱·홈 {notch.area:.1f} ㎡ 받음, 중정 고리 따라 기운 변 {out_.area:.1f} ㎡ 복도로 → 세로 벽 x {XE:.2f} 한 줄)")
    # 방↔복도 짧은 사선(중정 고리 따라 기운 변, 16층 전망 레스토랑 2·3 등): 방 아래쪽 곧은 변 끝 x에서 세로 곧은 벽 → 기운 조각은 복도로
    bad, _ = room_diags(P); byid = {z['id']: z for z in Z}
    for r in bad:
        if '복도' not in (r['a'], r['b']): continue
        z = byid.get(r['a'] if r['b'] == '복도' else r['b'])
        if z is None or z['k'] in ('wc', 'wall', 'void'): continue
        W = z['g'].centroid.x < 40; g = z['g']; yb = g.bounds[1] + 0.05
        ln = g.intersection(LineString([(-10, yb), (90, yb)]))
        if ln.is_empty: continue
        XE = round((ln.bounds[2] if W else ln.bounds[0]) / 0.05) * 0.05
        half = box(-10, -40, XE, 120) if W else box(XE, -40, 90, 120)
        cut = clean(g.difference(half), 0.001)
        if cut.is_empty or cut.area > 3.0: continue
        z['g'] = max(parts(clean(g.intersection(half), 0.3)), key=lambda q: q.area)
        P['cor'] = clean(unary_union([P['cor'], cut]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
        P['log'].append(f"{z['n']}: 복도 쪽 비스듬한 변({r['L']} m {r['off']}°, 중정 고리 따라 기운 선) → x {XE:.2f} 세로 곧은 벽, 기운 조각 {cut.area:.1f} ㎡ 복도로(광수 12/18 20:39 같은 뿌리)")
# ───── 사선 경계 → 가로·세로 곧은 벽(90°) 공통 함수 (광수 12/18 21:36 "비스듬하게 된 거 다 고치고 다 똑바로 사각 90도")
#   점검 46(room_diags)에 걸린 방↔방·방↔복도 경계를 모든 층 같은 틀로 곧게. 바깥 곡선벽·중정 곡벽은 건물 모양이라 그대로(room_diags가 뺌).
#   ① 바깥 곡선벽을 따라 기운 작은 상자 방(창고 1.8×2.6 m 등, 12 ㎡ 안) → 같은 넓이의 가로·세로 네모(바깥벽 쪽은 곡선까지)
#   ② 나머지 사선 토막 → ㄱ자(꺾임 1번) 또는 ㄹ자(가운데 한 번 비켜 넓이 그대로). 매장은 넓이 ±3 % 안(SQ_SHOP), 다른 방 ±15 %(SQ_ROOM) 안에서 ㄱ자 먼저
#   ③ 바뀐 방의 문·주방 뒷문·주방 기구를 새 벽 위·안으로. 넓이 바뀜은 P['sq46']에 적음(층 점검표·보고 표)
#   재조립.py main 끝·벽선.py fix 끝·11F_12F_새안 build 끝에서 부름 → 앞으로 생기는 사선도 자동으로 곧게.
SQ_SHOP, SQ_ROOM = 0.03, 0.15
def _sq_loose(g, r=1.5):   # 폭 3 m 안 되는 곳 넓이(가게가 실처럼 길쭉하면 큼) — 손님이 쓰기 좋은 네모진 모양을 고르려고
    return g.difference(g.buffer(-r, join_style=2).buffer(r, join_style=2)).area
WALLFIX = {f'{i}F' for i in range(2, 11)}   # 벽선.py 층(그 파일 끝에서 square46)
def _sq_get(P, k):
    if k == '복도': return P['cor']
    return next((z['g'] for z in P['zones'] if z['id'] == k), None)
def _sq_put(P, k, g, keep_big=True):
    g = g.buffer(0.002, join_style=2).buffer(-0.002, join_style=2).buffer(0)
    if k == '복도': P['cor'] = clean(g, 0.05); return []
    z = next(z for z in P['zones'] if z['id'] == k); ps = sorted(parts(clean(g, 0.0005)), key=lambda q: -q.area)
    z['g'] = ps[0] if ps else Polygon(); return ps[1:]   # 떨어진 조각은 돌려줌
def _sq_door_side(P):
    """문마다 문 바깥쪽에 있는 칸(복도·방 id) — 고친 뒤 같은 칸과 맞닿은 벽 위로 문을 다시 놓기 위함"""
    out = {}
    for z in P['zones']:
        for key in ('door', 'back'):
            d = z.get(key)
            if not d: continue
            L = math.hypot(d['dx'], d['dy']) or 1; nx, ny = -d['dy'] / L, d['dx'] / L
            for s in (1, -1):
                q = Point(d['x'] + s * nx * 0.3, d['y'] + s * ny * 0.3)
                if z['g'].contains(q): continue
                if P['cor'].contains(q): out[(z['id'], key)] = '복도'; break
                w = next((w['id'] for w in P['zones'] if w is not z and w['g'].contains(q)), None)
                if w: out[(z['id'], key)] = w; break
    return out
def _sq_fix_doors(P, side, ch):
    moved = set()
    for z in P['zones']:
        for key in ('door', 'back'):
            d = z.get(key); t = side.get((z['id'], key))
            if not d or t is None or (z['id'] not in ch and t not in ch): continue
            L = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L, d['dy'] / L
            ends = [Point(d['x'] + s * ux * d['w'] / 2, d['y'] + s * uy * d['w'] / 2) for s in (-1, 0, 1)]
            T = _sq_get(P, t)
            if T is None: continue
            sh = z['g'].boundary.intersection(T.buffer(0.03))
            if all(sh.distance(q) < 0.01 for q in ends): continue
            ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString' and l.length > 0.05]
            if not ls: continue
            mg = linemerge(ls); pcs = [q for l in getattr(mg, 'geoms', [mg]) for q in straight_pieces(l) if q.length >= d['w'] + 0.2]
            if not pcs: continue
            p0 = Point(d['x'], d['y']); outs = []
            for q in sorted(pcs, key=lambda q: (round(q.distance(p0), 1), -q.length)):
                m = min(0.5, (q.length - d['w']) / 2)
                for f_ in [None] + [k / 8 for k in range(9)]:
                    tt = q.project(p0) if f_ is None else f_ * q.length
                    tt = min(max(tt, d['w'] / 2 + m), q.length - d['w'] / 2 - m)
                    a_, b_, c_ = q.interpolate(tt - d['w'] / 2), q.interpolate(tt + d['w'] / 2), q.interpolate(tt)
                    outs.append(dict(d, x=c_.x, y=c_.y, dx=b_.x - a_.x, dy=b_.y - a_.y))
            okc = [o for o in outs if key != 'door' or not is_shop(z) or faces_court(z, o)]   # 매장 주 입구는 가운데 복도(중정 쪽)를 보는 면
            okc.sort(key=lambda o: math.hypot(o['x'] - d['x'], o['y'] - d['y']))
            n = (okc or outs)[0] if not okc or key != 'door' or not is_shop(z) else okc[0]
            if (n['dx'] * d['dx'] + n['dy'] * d['dy']) < 0: n.update(dx=-n['dx'], dy=-n['dy'])
            z[key] = n; moved.add(z['id'])
            if key == 'door' and z.get('fixed_door'): z['fixed_door'] = n
            if math.hypot(n['x'] - d['x'], n['y'] - d['y']) > 0.02: P['log'].append(f"{z['id']} {z['n']}: {'문' if key == 'door' else '뒷문'} ({d['x']:.2f}, {d['y']:.2f}) → ({n['x']:.2f}, {n['y']:.2f}) 곧은 새 벽 위로, 폭 {d['w']:g} m 그대로")
        if z['k'] == 'kitchen' and z.get('fix') and z['id'] in ch:   # 개수대·후드가 새 벽에 걸리면 가장 조금 안으로
            from shapely.affinity import translate
            for k, dot in (('sink', 'tap'), ('hood', 'duct')):
                q = z['fix'][k]
                if q.is_empty or q.difference(z['g'].buffer(0.005)).area < 1e-4: continue
                mv = next(((x, y) for r in [i / 20 for i in range(1, 300)] for tt in range(32) for x, y in [(r * math.cos(tt * math.pi / 16), r * math.sin(tt * math.pi / 16))] if z['g'].buffer(-0.02).contains(translate(q, x, y))), None)
                if mv: z['fix'][k] = translate(q, *mv); z['fix'][dot] = translate(z['fix'][dot], *mv)
    return moved   # 문 옮긴 방도 바뀐 칸으로
def _sq_box(P, z, rows):
    """① 바깥벽 따라 기운 작은 상자 방 → 같은 넓이 가로·세로 네모, 바깥벽 쪽은 곡선까지. 내준·받은 자리는 가장 길게 맞닿은 이웃(주인 매장)과 주고받음."""
    g = z['g']; A0 = g.area; pe = P['plate'].exterior if P['plate'].geom_type == 'Polygon' else unary_union([q.exterior for q in parts(P['plate'])])
    nb = {}
    for r in rows:
        o = r['b'] if r['a'] == z['id'] else r['a']
        if o.startswith('뼈대'): return False
        nb[o] = nb.get(o, 0) + r['L']
    own = max(nb, key=nb.get); G = _sq_get(P, own)
    c = g.centroid; w0 = pe.interpolate(pe.project(c)); vx, vy = w0.x - c.x, w0.y - c.y
    ax = 0 if abs(vx) >= abs(vy) else 1; sg = 1 if (vx if ax == 0 else vy) > 0 else -1   # 바깥벽 쪽 = 가까운 축 방향
    mrr = g.minimum_rotated_rectangle; cc = list(mrr.exterior.coords)
    e1, e2 = math.dist(cc[0], cc[1]), math.dist(cc[1], cc[2])
    a1 = math.atan2(cc[1][1] - cc[0][1], cc[1][0] - cc[0][0])
    along_wall = e1 if abs(math.cos(a1) if ax == 1 else math.sin(a1)) > 0.7 else e2   # 바깥벽을 따라가는 변 길이 = 폭
    U = unary_union([g, G]); best = None
    for w in (along_wall, ):
        lo_c = (c.y if ax == 0 else c.x) - w / 2; hi_c = lo_c + w
        def mk(s):
            if ax == 0: b = box(min(s, s + sg * 60), lo_c, max(s, s + sg * 60), hi_c)
            else: b = box(lo_c, min(s, s + sg * 60), hi_c, max(s, s + sg * 60))
            return b.intersection(P['plate'])
        base = (c.x if ax == 0 else c.y); lo, hi = base - sg * 6, base + sg * 6   # s를 바깥으로 밀수록 넓이 줄어듦
        for _ in range(60):
            m = (lo + hi) / 2
            if mk(m).area > A0: lo = m
            else: hi = m
        nbx = mk((lo + hi) / 2)
        if nbx.difference(U.buffer(0.02)).area > 0.05: continue   # 다른 방·복도·뼈대로 넘어가면 안 됨
        best = nbx
    if best is None: return False
    nz = clean(best, 0.05); rest = U.difference(nz.buffer(0.001, join_style=2))
    z['g'] = max(parts(nz), key=lambda q: q.area); left = _sq_put(P, own, rest)
    for q in left: z['g'] = unary_union([z['g'], q]).buffer(0)
    P['log'].append(f"사선 경계 90°: {z['n']}({z['id']}) 바깥벽 따라 기운 상자({rows[0]['off']}°) → 가로·세로 네모 {A0:.1f}→{z['g'].area:.1f} ㎡, 바깥벽 쪽은 곡선까지, 남은 자리 {own}에(광수 12/18 21:36)")
    return True
def _sq_faces(P, A_, B_, path):
    """A↔B 맞닿은 선과 새 곧은 길(path) 사이 조각들 → [(내줄 칸, 받을 칸, 조각)] (조각이 두 칸 밖으로 나가면 None)"""
    from shapely.ops import polygonize
    GA, GB = _sq_get(P, A_), _sq_get(P, B_)
    sh = GA.boundary.intersection(GB.buffer(0.03))
    ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString' and l.length > 1e-3]
    if not ls: return None
    net = unary_union(ls + [LineString(path)]); mv = []
    for t in polygonize(net):
        t = t.buffer(0).intersection(P['plate'])
        if t.area < 1e-4: continue
        ia, ib = t.intersection(GA).area, t.intersection(GB).area
        if max(ia, ib) < 0.9 * t.area: return None   # 조각이 두 칸 밖(다른 방·뼈대)으로 나감
        if min(ia, ib) > 0.1 * t.area: continue     # 길과 상관없는 닫힌 칸(두 칸 걸침) — 건너뜀
        mv.append((A_, B_, t.intersection(GA)) if ia >= ib else (B_, A_, t.intersection(GB)))
    return mv
def _sq_apply(P, mv):
    for s_, t_, pc in mv:
        if pc.area < 1e-5: continue
        left = _sq_put(P, s_, _sq_get(P, s_).difference(pc.buffer(0.0005, join_style=2)))
        _sq_put(P, t_, unary_union([_sq_get(P, t_), pc] + left))
def _sq_nm(P, k): return '복도' if k == '복도' else next(z['n'] for z in P['zones'] if z['id'] == k)
def _sq_root(P, k):   # 딸린 방(주방(X)·창고(X)·매장 창고(X)…)의 맨 위 주인 방 id
    byn = {z['n']: z['id'] for z in P['zones']}; z = next(z for z in P['zones'] if z['id'] == k); seen = set()
    while '(' in z['n'] and z['n'].endswith(')') and z['id'] not in seen:
        seen.add(z['id']); o = byn.get(z['n'][z['n'].index('(') + 1:-1])
        if o is None or o == z['id']: break
        z = next(w for w in P['zones'] if w['id'] == o)
    return z['id']
def _sq_group(P, k):
    r = _sq_root(P, k); return [z['id'] for z in P['zones'] if z['k'] not in ('wall', 'void') and _sq_root(P, z['id']) == r]
def _sq_cut(P, A_, B_, area0, side=None):
    """방↔방 칸막이 전체를 곧은 벽으로. 다른 가게끼리면 가게 묶음(가게 + 딸린 주방·창고)끼리 먼저 나눔.
    두 쪽 넓이 = 처음 넓이 그대로(작은 쪽에 맞춤). 후보 = 한 줄(세로·가로) + 복도 쪽 끝을 그대로 두고 꺾이는 ㄱ자(가게 앞면·문 그대로).
    고르는 차례: 1 m 안 되는 띠 없음 → 문 잃음 없음 → 꺾임 적음 → 덜 옮김."""
    from shapely.ops import split as _split
    if '복도' in (A_, B_) or A_.startswith('뼈대') or B_.startswith('뼈대'): return False
    ZD = {z['id']: z for z in P['zones']}
    if _sq_root(P, A_) != _sq_root(P, B_): MA, MB = _sq_group(P, A_), _sq_group(P, B_)
    else: MA, MB = [A_], [B_]
    GA = unary_union([ZD[k]['g'] for k in MA]); GB = unary_union([ZD[k]['g'] for k in MB])
    if GA.area > GB.area: A_, B_, MA, MB, GA, GB = B_, A_, MB, MA, GB, GA
    tgt = sum(area0.get(k, ZD[k]['g'].area) for k in MA)
    U = clean(unary_union([GA, GB]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
    if len(parts(U)) != 1: return False
    x0, y0, x1, y1 = U.bounds; BIG = 200
    sh = GA.boundary.intersection(GB.buffer(0.03)); ls = [l for l in getattr(sh, 'geoms', [sh]) if l.geom_type == 'LineString' and l.length > 1e-3]
    if not ls: return False
    mg = linemerge(ls); ends = [pt for l in getattr(mg, 'geoms', [mg]) for pt in (l.coords[0], l.coords[-1])]
    cpt = [e for e in ends if P['cor'].distance(Point(e)) < 0.1]   # 복도에 닿은 끝(가게 앞면 쪽)
    far = [e for e in ends if e not in cpt]
    def divide(line):
        try: pcs = [q for q in parts(_split(U, line)) if q.area > 0.05]
        except Exception: return None
        if len(pcs) < 2: return None
        pa = [q for q in pcs if q.intersection(GA).area >= q.intersection(GB).area]
        if not pa or len(pa) == len(pcs): return None
        return clean(unary_union(pa), 0.05), clean(unary_union([q for q in pcs if q not in pa]), 0.05)
    def members(na, nb):   # 묶음 안 방마다 새 모양: 제 몫 ∩ 새 칸 + 새로 받은 자리는 가장 길게 맞닿은 같은 묶음 방에
        out = {}
        for M, N in ((MA, na), (MB, nb)):
            for k in M: out[k] = ZD[k]['g'].intersection(N)
            gain = clean(N.difference(unary_union([ZD[k]['g'] for k in M]).buffer(0.001, join_style=2)), 0.001)
            for q in parts(gain):
                k = max(M, key=lambda k: (q.boundary.intersection(out[k].buffer(0.03)).length, out[k].area)); out[k] = unary_union([out[k], q])
        for k in out:
            g = clean(out[k].buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
            ps = sorted(parts(g), key=lambda q: -q.area)
            if not ps or sum(q.area for q in ps[1:]) > 0.3: return None
            if ps[0].area > 2.0 and len(parts(ps[0].buffer(-0.4, join_style=2))) != 1: return None   # 한 줄·한 점으로만 붙은 두 덩어리
            out[k] = ps[0]
        return out
    def lose(k, g):   # 문(가운데)이 새 모양 둘레 위에 없으면 문 잃음(두 쪽 사이 문은 새 벽 위로 옮기면 됨)
        lost = 0
        for key in ('door', 'back'):
            d = ZD[k].get(key)
            if not d or sh.distance(Point(d['x'], d['y'])) < 0.1 or (side or {}).get((k, key)) in MA + MB: continue   # 묶음 안쪽 문은 새 벽 위로 옮기면 됨
            p_ = Point(d['x'], d['y'])
            if ZD[k]['g'].boundary.distance(p_) > 0.05: continue   # 처음부터 둘레 위에 없던 문
            lost += int(g.boundary.distance(p_) > 0.05)
        return lost
    cands = []
    for ax in (0, 1):
        def ln(c, ax=ax): return LineString([(c, y0 - 1), (c, y1 + 1)]) if ax == 0 else LineString([(x0 - 1, c), (x1 + 1, c)])
        cands.append(('한 줄', ax, ln, (x0, x1) if ax == 0 else (y0, y1)))
    for an in cpt[:2]:
        ot = max(far or ends, key=lambda e: math.dist(e, an))
        for ax in (0, 1):
            s1 = 1 if (ot[1 - ax] - an[1 - ax]) >= 0 else -1; s2 = 1 if (ot[ax] - an[ax]) >= 0 else -1
            def ln(c, an=an, ax=ax, s1=s1, s2=s2):
                if ax == 0: return LineString([(an[0], an[1] - s1 * 0.6), (an[0], c), (an[0] + s2 * BIG, c)])   # 세로로 가다 가로로
                return LineString([(an[0] - s1 * 0.6, an[1]), (c, an[1]), (c, an[1] + s2 * BIG)])               # 가로로 가다 세로로
            rng = (min(an[1], ot[1]), max(an[1], ot[1])) if ax == 0 else (min(an[0], ot[0]), max(an[0], ot[0]))
            cands.append(('ㄱ자', ax, ln, rng))
            # ㄹ자: 앵커에서 한 축으로 d만큼 → 다른 축으로 c까지 → 다시 첫 축으로 끝까지(가게 앞면 그대로, 두 묶음 모두 네모지게)
            for dd in (1.0, 1.5, 2.0, 2.5, 3.0, 4.0):
                def ln2(c, an=an, ax=ax, s1=s1, s2=s2, dd=dd):
                    if ax == 0: return LineString([(an[0], an[1] - s1 * 0.6), (an[0], an[1] + s1 * dd), (c, an[1] + s1 * dd), (c, an[1] + s1 * BIG)])
                    return LineString([(an[0] - s1 * 0.6, an[1]), (an[0] + s1 * dd, an[1]), (an[0] + s1 * dd, c), (an[0] + s1 * BIG, c)])
                rng2 = (min(an[0], ot[0]) - 1, max(an[0], ot[0]) + 1) if ax == 0 else (min(an[1], ot[1]) - 1, max(an[1], ot[1]) + 1)
                cands.append(('ㄹ자', ax, ln2, rng2))
    best = None
    for kind, ax, ln, rng in cands:
        lo, hi = rng
        def err(c):
            r_ = divide(ln(c)); return None if r_ is None else r_[0].area - tgt
        vals = [(c, err(c)) for c in [lo + (hi - lo) * k / 24 for k in range(1, 24)]]; vals = [v for v in vals if v[1] is not None]
        roots = []
        for (c1, e1), (c2, e2) in zip(vals, vals[1:]):
            if e1 == 0 or (e1 < 0) != (e2 < 0):
                l_, h_ = c1, c2
                for _ in range(40):
                    m = (l_ + h_) / 2; em = err(m)
                    if em is None: break
                    if (em < 0) == (e1 < 0): l_ = m
                    else: h_ = m
                roots.append(round((l_ + h_) / 2 / 0.05) * 0.05)
        cs = list(roots)
        for c in roots:   # 가까운(1.2 m 안) 뼈대 옆선 줄 — 뼈대 옆에 1 m 안 되는 띠가 남지 않게
            cs += [round(v, 3) for t in SK for v in (t['g'].bounds[(1 - ax) if kind == 'ㄱ자' else ax], t['g'].bounds[(3 - ax) if kind == 'ㄱ자' else 2 + ax]) if abs(v - c) <= 1.2 and t['g'].distance(U) < 0.05]
        for c in cs:
            r_ = divide(ln(c))
            if not r_: continue
            na, nb = r_
            off_ = abs(na.area - tgt)
            if off_ > max(0.5, 0.01 * tgt): continue   # 넓이가 안 맞으면 안 씀(가짜 뿌리·뼈대 줄 맞춤으로 넓이가 바뀌는 것) — 묶음 넓이는 그대로
            if na.is_empty or nb.is_empty or len(parts(na)) != 1 or len(parts(nb)) != 1:
                if os.environ.get('SQDBG'): print('   cut', A_, B_, kind, ax, round(c, 2), '여러 조각')
                continue
            disp = GA.symmetric_difference(na).area
            if disp > 1.2 * GA.area:
                if os.environ.get('SQDBG'): print('   cut', A_, B_, kind, ax, round(c, 2), '많이 옮김', round(disp, 1))
                continue
            mem = members(na, nb)
            if os.environ.get('SQDBG'): print('   cut', A_, B_, kind, ax, round(c, 2), 'mem' if mem else 'mem없음', round(disp, 1), mem and {k: (lose(k, mem[k])) for k in mem})
            if mem is None: continue
            tails = sum(q.area for g_ in [na, nb] + list(mem.values()) for q in parts(g_.difference(g_.buffer(-0.5, join_style=2).buffer(0.5, join_style=2).buffer(0.001))) if q.area > 0.05)
            infeas = 0
            if len(MA) + len(MB) > 2:   # 묶음끼리 나눈 뒤 묶음 안(가게·주방·창고)을 곧게 나눌 수 있어야 함(미리 해 봄)
                for M_ in (MA, MB):
                    if len(M_) > 1 and not _sq_regroup(P, _sq_root(P, M_[0]), area0, side or {}, dry=True, geo=mem): infeas += 1
            loose = sum(_sq_loose(mem[k]) for k in mem if is_shop(ZD[k]))
            sc = (sum(lose(k, mem[k]) for k in mem) + infeas, round(tails, 1) > 0, round(loose / 5), {'한 줄': 0, 'ㄱ자': 1}.get(kind, 2), round(off_, 1), round(disp, 1))
            if os.environ.get('SQDBG'): print('   sc', A_, B_, kind, ax, round(c, 2), sc)
            if best is None or sc < best[0]: best = (sc, kind, ax, c, na, nb, mem)
    if best is None or best[0][0] > 0: return False
    sc, kind, ax, c, na, nb, mem = best; a0 = {k: ZD[k]['g'].area for k in mem}
    for k, g in mem.items(): ZD[k]['g'] = g
    grp = len(MA) + len(MB) > 2
    P['log'].append(f"사선 경계 90°: {_sq_nm(P, A_)}({A_})↔{_sq_nm(P, B_)}({B_}) 칸막이" + ('(가게 묶음끼리)' if grp else '') + " → "
                    + (f"{'세로' if ax == 0 else '가로'} 곧은 벽 한 줄({'x' if ax == 0 else 'y'} {c:.2f})" if kind == '한 줄' else f"복도 쪽 끝 그대로 {kind} 곧은 벽(꺾인 곳 {c:.2f})")
                    + ", 넓이 " + ', '.join(f"{k} {a0[k]:.1f}→{mem[k].area:.1f}" for k in mem) + f" ㎡, 옮긴 자리 {sc[5]:.1f} ㎡(광수 12/18 21:36)")
    return set(mem)
class _SqFound(Exception): pass
def _sq_regroup(P, root, area0, side, active=None, dry=False, geo=None, members=None):
    """가게 묶음 안(가게 ↔ 딸린 주방·주방 창고·창고) 사선: 묶음 자리를 그대로 두고 딸린 방을 곧은 벽 한 줄씩으로 다시 떼어 냄.
    딸린 방 넓이 = 처음 넓이, 떼는 차례(모든 차례를 해 봄)·쪽은 옛 자리와 가장 많이 겹치게, 바깥(복도·다른 방)으로 난 문이 닿던 면은 계속 닿게."""
    import itertools
    ZD = {z['id']: (dict(z, g=geo[z['id']]) if geo and z['id'] in geo else z) for z in P['zones']}; M = list(members) if members else _sq_group(P, root)
    if active: M = [k for k in M if k in active or k == root]   # 사선에 걸린 딸린 방만(이미 곧은 창고 상자 등은 그대로)
    att = [k for k in M if k != root]
    if not att or len(att) > 4: return False
    if len(M) > 4 and not dry: return False
    G = clean(unary_union([ZD[k]['g'] for k in M]).buffer(0.002, join_style=2).buffer(-0.002, join_style=2), 0.05)
    if len(parts(G)) != 1: return False
    G = parts(G)[0]
    def need(k):   # 바깥으로 난 문의 이웃(복도·다른 방) — 새 모양도 그 이웃에 문 폭만큼 닿아야 함
        out = []
        for key in ('door', 'back'):
            d = ZD[k].get(key); t = side.get((k, key))
            if d and t is not None and t not in M: out.append((t, d['w']))
        return out
    def touches(g, t, w):
        T = _sq_get(P, t)
        if T is None: return True
        e = g.boundary.intersection(T.buffer(0.03))
        return any(q.length >= w + 0.2 for l in getattr(e, 'geoms', [e]) if l.geom_type == 'LineString' for q in straight_pieces(l))
    def thin(g, r=0.4):   # 폭 0.8 m(가게는 1.8 m) 안 되는 가지·목(문 내려고 붙은 실 같은 띠 등)·한 점·한 줄로만 붙은 두 덩어리가 있으면 안 됨
        return len(parts(g.buffer(-r, join_style=2))) != 1 or any(q.area > 0.15 for q in parts(g.difference(g.buffer(-r, join_style=2).buffer(r, join_style=2).buffer(0.001))))
    rr = lambda k: 0.4   # (가게 1.8 m 목은 시험해 봤으나 7층 남서쪽 넓이가 크게 바뀌어 안 씀)
    def cuts(R, k):   # R에서 k를 한 줄로 떼는 후보들
        old = ZD[k]['g']; tgt = area0.get(k, old.area); out = []
        for ax in (0, 1):
            for sg in (1, -1):
                x0, y0, x1, y1 = R.bounds
                def hp(c):
                    if ax == 0: return box(c, y0 - 1, x1 + 1, y1 + 1) if sg > 0 else box(x0 - 1, y0 - 1, c, y1 + 1)
                    return box(x0 - 1, c, x1 + 1, y1 + 1) if sg > 0 else box(x0 - 1, y0 - 1, x1 + 1, c)
                lo, hi = (x0, x1) if ax == 0 else (y0, y1)
                for _ in range(50):
                    m = (lo + hi) / 2; ar = R.intersection(hp(m)).area
                    if (ar > tgt) == (sg > 0): lo = m
                    else: hi = m
                c0 = round((lo + hi) / 2 / 0.05) * 0.05
                for c in [c0] + [round(v, 3) for t in SK for v in (t['g'].bounds[ax], t['g'].bounds[2 + ax]) if 0.01 < abs(v - c0) <= 1.2 and t['g'].distance(R) < 0.05]:   # 뼈대 옆선에 맞춘 줄도
                    g = clean(R.intersection(hp(c)), 0.05); rest = clean(R.difference(hp(c)), 0.05)
                    if g.is_empty or rest.is_empty or len(parts(g)) != 1 or len(parts(rest)) != 1: continue
                    if thin(g, rr(k)): continue
                    if not all(touches(g, t, w) for t, w in need(k)): continue
                    if abs(g.area - tgt) > 0.25 * tgt: continue
                    tl = sum(q.area for g_ in (g, rest) for q in parts(g_.difference(g_.buffer(-0.5, join_style=2).buffer(0.5, join_style=2).buffer(0.001))) if q.area > 0.05 and q.distance(SKU) < 0.05)
                    out.append((g.intersection(old).area - (50 if tl > 0.3 else 0) - 10 * abs(g.area - tgt), ax, c, g, rest))   # 뼈대 옆 1 m 안 되는 띠·넓이 바뀜은 크게 깎음
        if QUAD[0]:   # ㄱ자로 떼기(네모 한 귀퉁이): 한 줄로 안 될 때만
            x0, y0, x1, y1 = R.bounds
            for sx in (1, -1):
                for sy in (1, -1):
                    for k_ in range(1, 40):
                        cy = y0 + (y1 - y0) * k_ / 40
                        def q(cx): return box(min(cx, cx + sx * 300), min(cy, cy + sy * 300), max(cx, cx + sx * 300), max(cy, cy + sy * 300))
                        lo, hi = x0, x1
                        if (R.intersection(q(lo)).area - tgt) * (R.intersection(q(hi)).area - tgt) > 0: continue
                        for _ in range(30):
                            m = (lo + hi) / 2
                            if (R.intersection(q(m)).area > tgt) == (sx > 0): lo = m
                            else: hi = m
                        cx = round((lo + hi) / 2 / 0.05) * 0.05; cyr = round(cy / 0.05) * 0.05
                        qq = box(min(cx, cx + sx * 300), min(cyr, cyr + sy * 300), max(cx, cx + sx * 300), max(cyr, cyr + sy * 300))
                        g = clean(R.intersection(qq), 0.05); rest = clean(R.difference(qq), 0.05)
                        if g.is_empty or rest.is_empty or len(parts(g)) != 1 or len(parts(rest)) != 1 or abs(g.area - tgt) > 0.05 * tgt or thin(g, rr(k)): continue
                        if not all(touches(g, t, w) for t, w in need(k)): continue
                        tl = sum(q.area for g_ in (g, rest) for q in parts(g_.difference(g_.buffer(-0.5, join_style=2).buffer(0.5, join_style=2).buffer(0.001))) if q.area > 0.05 and q.distance(SKU) < 0.05)
                        out.append((g.intersection(old).area - 0.5 - (50 if tl > 0.3 else 0) - 10 * abs(g.area - tgt), 2, (cx, cyr), g, rest))
        return out
    QUAD = [False]
    best_all = [None]
    def walk(order, i, R, out, lines, tot):
        if i == len(order) - 1:
            last = order[-1]
            if thin(R, rr(last)) or not all(touches(R, t, w) for t, w in need(last)): return
            tot += R.intersection(ZD[last]['g']).area
            if dry: raise _SqFound()   # 미리 해 보기: 하나라도 되면 끝
            o_ = dict(out, **{last: R}); tot -= 3 * sum(_sq_loose(o_[k]) for k in o_ if is_shop(ZD[k]))   # 가게는 네모진 모양 먼저
            if best_all[0] is None or tot > best_all[0][0]: best_all[0] = (tot, o_, dict(lines, **{last: None}))
            return
        k = order[i]
        for ov, ax, c, g, rest in cuts(R, k): walk(order, i + 1, rest, dict(out, **{k: g}), dict(lines, **{k: (ax, c)}), tot + ov)
    if dry:
        try:
            for QUAD[0] in (False, True):
                for order in itertools.permutations(M): walk(order, 0, G, {}, {}, 0.0)
        except _SqFound: return True
        return False
    for QUAD[0] in ((True,) if len(M) <= 2 else (False, True)):   # 둘이면 ㄱ자 귀퉁이도 처음부터(뼈대 옆 띠 없이 넓이 그대로)
        for order in itertools.permutations(M):   # 앞에서부터 한 줄씩 떼고, 맨 끝 방이 남는 자리 — 모든 차례·쪽을 다 해 봄
            walk(order, 0, G, {}, {}, 0.0)
        if best_all[0] is not None: break
    best_all = best_all[0]
    if best_all is None:
        if os.environ.get('SQDBG'): print('   rg 실패', root)
        return False
    if dry: return True
    _, out, lines = best_all; a0 = {k: ZD[k]['g'].area for k in M}
    for k, g in out.items(): ZD[k]['g'] = max(parts(g), key=lambda q: q.area)
    P['log'].append(f"사선 경계 90°: {ZD[root]['n']}({root}) 묶음 안 딸린 방을 곧은 벽 한 줄씩으로 다시 뗌(넓이 그대로) — " + ', '.join(f"{k} {ZD[k]['n']} {a0[k]:.1f}→{ZD[k]['g'].area:.1f} ㎡" + ((f"(ㄱ자 귀퉁이 {lines[k][1][0]:.2f}, {lines[k][1][1]:.2f})" if lines[k][0] == 2 else f"({'x' if lines[k][0] == 0 else 'y'} {lines[k][1]:.2f})") if lines[k] else '') for k in M) + "(광수 12/18 21:36)")
    return set(M)
def _sq_seg(P, r, area0):
    """사선 토막 하나 → ㄱ자/ㄹ자. 토막 양 끝은 그대로, 사이 조각을 맞은편과 주고받음."""
    (x1, y1, x2, y2) = r['p']; A_, B_ = r['a'], r['b']
    if A_.startswith('뼈대') or B_.startswith('뼈대'): return False
    xm, ym = (x1 + x2) / 2, (y1 + y2) / 2
    cands = [('ㄱ', [(x1, y1), (x2, y1), (x2, y2)]), ('ㄱ', [(x1, y1), (x1, y2), (x2, y2)]),
             ('ㄹ', [(x1, y1), (xm, y1), (xm, y2), (x2, y2)]), ('ㄹ', [(x1, y1), (x1, ym), (x2, ym), (x2, y2)])]
    shopk = {k: (next((is_shop(z) for z in P['zones'] if z['id'] == k), False)) for k in (A_, B_)}
    opts = []
    for i, (kind, path) in enumerate(cands):
        mv = _sq_faces(P, A_, B_, path)
        if not mv: continue
        d = {A_: 0.0, B_: 0.0}
        for s_, t_, pc in mv: d[s_] -= pc.area; d[t_] += pc.area
        fr = [abs(d[k]) / area0[k] if k != '복도' and area0.get(k) else 0 for k in (A_, B_)]
        lim = max(fr[j] / (SQ_SHOP if shopk[k] else SQ_ROOM) for j, k in enumerate((A_, B_)))
        legs = abs(x2 - x1), abs(y2 - y1)
        zpref = 0 if kind == 'ㄱ' else (0 if (i == 2) == (legs[1] >= legs[0]) else 1)
        corner_y = path[1][1] if kind == 'ㄱ' else 0
        opts.append(((0 if lim <= 1.0 + 1e-9 else 1), (0 if kind == 'ㄱ' else 1), zpref, round(lim, 3), -round(corner_y, 3), i, kind, mv))
    if not opts: return False
    o = min(opts, key=lambda t: t[:6]); kind, mv = o[6], o[7]
    if o[0] == 1 and kind == 'ㄱ': return False   # 넓이 한도 넘는 ㄱ자는 안 함
    _sq_apply(P, mv)
    P['log'].append(f"사선 경계 90°: {_sq_nm(P, A_)}({A_})↔{_sq_nm(P, B_)}({B_}) {r['L']} m {r['off']}° ({x1:.1f},{y1:.1f})→({x2:.1f},{y2:.1f}) → {kind}자 곧은 벽" + ('(가운데 한 번 비켜 넓이 그대로)' if kind == 'ㄹ' else '') + '(광수 12/18 21:36)')
    return True
def square46(P, avoid=None):
    """점검 46 사선 0까지 되풀이. 바뀐 칸 id 집합을 돌려줌(벽선.py save가 쓰는 new에 더함)."""
    Z = P['zones']; area0 = {z['id']: z['g'].area for z in Z}; side = _sq_door_side(P); ch = set(); tried = set(); cut_tried = set(); rg_tried = set()
    cov0 = unary_union([z['g'] for z in Z] + [P['cor']])
    for it in range(80):
        bad, _ = room_diags(P)
        bad = [r for r in bad if (r['a'], r['b'], r['p']) not in tried and (avoid is None or not LineString([r['p'][:2], r['p'][2:]]).intersects(avoid))]   # avoid = 벽선.py가 뒤에 고치는 자리(앞 차례에서는 건드리지 않음)
        if not bad: break
        cnt = {}
        for r in bad:
            for k in (r['a'], r['b']): cnt.setdefault(k, []).append(r)
        bx = [z for z in Z if z['id'] in cnt and len(cnt[z['id']]) >= 2 and z['g'].area < 12 and z['k'] not in ('wall', 'void')
              and z['g'].area > 0.85 * z['g'].minimum_rotated_rectangle.area]
        if bx:
            z = bx[0]; rows = cnt[z['id']]
            if _sq_box(P, z, rows): ch |= {z['id']} | {(r['b'] if r['a'] == z['id'] else r['a']) for r in rows}; continue
            for r in rows: tried.add((r['a'], r['b'], r['p']))
            continue
        xg = lambda r: '복도' not in (r['a'], r['b']) and not (r['a'] + r['b']).count('뼈대') and _sq_root(P, r['a']) != _sq_root(P, r['b'])
        r = max(bad, key=lambda r: (xg(r), r['L']))   # 가게 묶음끼리 먼저, 긴 것 먼저
        same = '복도' not in (r['a'], r['b']) and not (r['a'] + r['b']).count('뼈대') and _sq_root(P, r['a']) == _sq_root(P, r['b'])
        if same and _sq_root(P, r['a']) not in rg_tried:   # 묶음 안은 딸린 방을 옛 자리 쪽으로 다시 떼어 냄
            rt = _sq_root(P, r['a']); rg_tried.add(rt)
            act = {k for q in bad for k in (q['a'], q['b']) if '복도' not in (q['a'], q['b']) and not (q['a'] + q['b']).count('뼈대') and _sq_root(P, q['a']) == rt == _sq_root(P, q['b'])}
            got = _sq_regroup(P, rt, area0, side, act)
            if got: ch |= got; continue
        if (r['a'], r['b']) not in cut_tried:
            cut_tried.add((r['a'], r['b']))
            got = _sq_cut(P, r['a'], r['b'], area0, side)
            if got: ch |= got; continue

        if '복도' not in (r['a'], r['b']) and not (r['a'] + r['b']).count('뼈대') and _sq_root(P, r['a']) == _sq_root(P, r['b']):
            rt = _sq_root(P, r['a'])
            if rt not in rg_tried:
                rg_tried.add(rt); got = _sq_regroup(P, rt, area0, side)
                if got: ch |= got; continue
        if _sq_seg(P, r, area0): ch |= {r['a'], r['b']}
        else: tried.add((r['a'], r['b'], r['p']))
    Z[:] = [z for z in Z if not z['g'].is_empty and z['g'].area > 1e-4]
    lost = cov0.difference(unary_union([z['g'] for z in Z] + [P['cor']]).buffer(0.0005, join_style=2)).buffer(-0.0002, join_style=2)   # 자르다 떨어진 부스러기 → 가장 길게 맞닿은 칸에
    for q in parts(lost):
        if q.geom_type != 'Polygon' or q.area < 1e-4: continue
        nb = [(q.boundary.intersection(z['g'].buffer(0.01)).length, z['id']) for z in Z if z['k'] not in ('wall', 'void')] + [(q.boundary.intersection(P['cor'].buffer(0.01)).length, '복도')]
        L_, k = max(nb)
        if L_ < 0.05: continue
        _sq_put(P, k, unary_union([_sq_get(P, k), q.buffer(0.001, join_style=2)]).intersection(P['plate']))
        if k != '복도': ch.add(k)
    if ch:   # 곧게 한 뒤 바깥벽 쪽 1 m 안 되는 홈이 생기면 방을 곧게 넓힘(점검 41과 같은 함수)
        n0 = {z['id'] for z in Z}; ks = room_kinks(P, True); ch |= {z['id'] for _, z, _ in ks if z['id'] in n0}
    ch |= _sq_fix_doors(P, side, ch)
    P.setdefault('sq46', [])
    for z in Z:
        if z['id'] in ch and z['id'] in area0 and abs(z['g'].area - area0[z['id']]) > 0.05:
            P['sq46'].append(dict(id=z['id'], n=z['n'], shop=is_shop(z), a0=round(area0[z['id']], 1), a1=round(z['g'].area, 1), pct=round(100 * (z['g'].area - area0[z['id']]) / area0[z['id']], 1)))
    return ch - {'복도'}
def gate46(f, path=None):
    """마지막 문지기(이어짐.py 끝에서 부름): 저장된 plan_<층>.json을 다시 읽어 점검 46(방 사이 사선)을 셈 — 뒤 차례 파일(벽선·수유실·미술관 등)이 사선을 다시 만들면 멈추게(광수 12/18 21:36)."""
    global SK
    build(f); J_ = json.load(open(path or os.path.join(H, f, f'plan_{f}.json'), encoding='utf-8'))['plan']
    mp_ = lambda pp: unary_union([Polygon(q[0], q[1:]) for q in pp]).buffer(0)
    Z_ = [dict(k=z['kind'], n=z['name'], id=z['id'], g=mp_(z['poly'])) for z in J_['zones']]
    sk0 = SK; SK = [dict(k=t['kind'], id=t['id'], n=t['name'], g=mp_(t['poly'])) for t in J_['skeleton']] if J_.get('skeleton') else SK   # 11·12층(미술관 json)은 뼈대 줄이 없음 → 1층 뼈대
    try:
        P_ = dict(zones=Z_, cor=mp_(J_['corridor']), plate=unary_union([z['g'] for z in Z_] + [mp_(J_['corridor'])] + [t['g'] for t in SK]).buffer(0.05, join_style=2).buffer(-0.05, join_style=2))
        return room_diags(P_)[0]
    finally: SK = sk0
def check(P):
    Z = P['zones']; cor = P['cor']; res = {}
    bad1 = [z['id'] + ' ' + z['n'] for z in Z if z['via'] == '없음']
    for d in SKDOORS:
        if d['t'] not in ('fire', 'wc'): continue
        fr = ev_front(d, 1.0)
        hit = [z['id'] for z in Z if z['g'].intersection(fr).area > 0.05]
        if hit and not any(t in w['n'] for w in Z if w['id'] in hit for t in STAFFCOR): bad1.append(f"{'계단' if d['t']=='fire' else '화장실'} 문 ({d['x']:.1f},{d['y']:.1f})이 {','.join(hit)} 안으로")
    res[1] = (len(bad1) == 0, '모든 방 자기 문' if not bad1 else '문 못 냄: ' + ', '.join(bad1))
    # 2 죽은 틈: 복도 조각 중 폭 1.2 m 못 되는 곳(0.6 m 깎아 사라지는 것)·떨어진 조각
    op = cor.buffer(-0.6).buffer(0.6)
    sl = [p for p in parts(cor.difference(op.buffer(0.05))) if p.area > 0.4]
    escw = [p for p in sl if p.buffer(0.15).intersects(ESCU) and p.buffer(0.15).intersects(COURT)]   # 에스컬 옆 통로(중정 난간 쪽) — 광수 12/18 09:06 '통로에 합쳐라'
    sl = [p for p in sl if p not in escw]
    comp = [p for p in parts(cor) if p.area > 0.4]
    big = max(comp, key=lambda p: p.area) if comp else None
    iso = [p for p in comp if p is not big and p.area > 0.4]
    res[2] = (len(sl) == 0 and len(iso) == 0, (f'에스컬 옆 통로(에스컬↔중정 난간, 폭 약 1 m, 광수 12/18 09:06 지시로 통로에 합침) {len(escw)}곳 · ' if escw else '') + f'폭 1.2 m 안 되는 복도 틈 {len(sl)}곳' + ''.join(f' ({p.centroid.x:.1f},{p.centroid.y:.1f} {p.area:.1f}㎡)' for p in sl[:6]) + f' · 떨어진 복도 조각 {len(iso)}곳' + ''.join(f' ({p.centroid.x:.1f},{p.centroid.y:.1f})' for p in iso[:4]))
    # 3 막다른 끝: 복도 가지 끝(폭 1.8 m 안 되는 가지 끝)에 문 없는 곳 — 근사: 0.9 m 깎아 남는 복도에서 떨어진 꼬리
    res[3] = (None, '평면 근사로만 봄 → 2번 틈 목록과 같음')
    # 4 영화관·중정과 겹침 (2~4층)
    ov = unary_union([z['g'] for z in Z]).intersection(COURT).area
    cd = [z['id'] for z in Z if z['door'] and COURT.exterior.distance(Point(z['door']['x'], z['door']['y'])) < 0.3]
    res[4] = (ov < 0.05 and not cd, f'영화관 둘레와 겹친 넓이 {ov:.2f} ㎡ · 영화관 쪽으로 난 백화점 문 {len(cd)}개' + (' ' + ','.join(cd) if cd else ''))
    # 9: 매장 주 입구가 손님 복도를 봄
    st = [z for z in Z if is_shop(z)]
    b9 = [z['id'] + (f"({z['why9']})" if z.get('why9') else '') for z in st if z['via'] != '손님 복도' or not faces_court(z)]
    mv = [z['id'] for z in st if z.get('moved9')]
    res[9] = (not b9, (f'손님 매장 {len(st)}곳 모두 주 입구·간판이 가운데 복도(중정 쪽)를 봄' if not b9 else '주 입구가 가운데 복도(중정 쪽)를 안 보는 매장: ' + ','.join(b9)) + (f' · 12-가-2로 입구 옮긴 매장 {len(mv)}곳: ' + ','.join(mv) if mv else ''))
    # 8: 하역 길
    res[8] = ('질문', 'X(광수 질문). 화물 EV 문 앞은 1층과 같이 남자 화장실 문 앞과 겹치는 작은 홀(손님 복도)이고, 거기서 각 매장까지 손님 복도를 지남(옛 2층·1층도 같음). 2.2 m 안에 방은 없음. 매장 뒤 직원 복도를 새로 내려면 매장을 깎아야 함 → 결과.md 질문')
    res[5] = (True, '같은 층 안 단 없음(층 바닥 한 높이), 층 사이는 손님 EV 2+2+2+1+1대·에스컬')
    # 6 에스컬 앞 3 m·EV 문 앞 2.2 m
    ev_bad = []
    for d in SKDOORS:
        if d['t'] != 'ev': continue
        nx, ny = -math.sin(d['a']), -math.cos(d['a'])
        for s in (1, -1):
            q = Point(d['x'] + s * nx * 1.2, d['y'] + s * ny * 1.2)
            if not SKU.contains(q):
                fr = box(min(d['x'], d['x'] + s * nx * 2.2) - (d['w'] / 2 if abs(ny) > .5 else 0), min(d['y'], d['y'] + s * ny * 2.2) - (d['w'] / 2 if abs(nx) > .5 else 0),
                         max(d['x'], d['x'] + s * nx * 2.2) + (d['w'] / 2 if abs(ny) > .5 else 0), max(d['y'], d['y'] + s * ny * 2.2) + (d['w'] / 2 if abs(nx) > .5 else 0))
                hit = [z['id'] for z in Z if z['k'] not in ('void', 'shaft') and z['g'].intersection(fr).area > 0.05 and not (is_cargo(d) and any(t in z['n'] for t in STAFFCOR))]
                if hit: ev_bad.append(f"EV 문 ({d['x']:.1f},{d['y']:.1f}) 앞 → {','.join(hit)}")
                break
    esc_bad = [z['id'] for z in Z if z['g'].intersection(P['keep']).area > 0.05]
    res[6] = (not ev_bad and not esc_bad, ('에스컬 앞 3 m 비움 0 침범' if not esc_bad else '에스컬 앞 침범: ' + ','.join(esc_bad)) + (' · EV 문 앞 2.2 m 비움' if not ev_bad else ' · ' + '; '.join(ev_bad)))
    # 7 폭: 주 복도 3.0 m (매장 앞 고리 복도), 사람 길 1.8 m
    opn = cor.buffer(-0.9).buffer(0.9)
    thin = cor.difference(opn.buffer(0.02))
    # 넓은 길 옆에 1.8 m 넘게 열린 움푹한 자리(EV 앞 오목 등)는 길 폭이 아님 → 뺌
    t18 = [p for p in parts(thin) if p.area > 0.5 and p.boundary.intersection(opn.buffer(0.06)).length < 1.8]
    e18 = [p for p in t18 if p.buffer(0.15).intersects(ESCU) and p.buffer(0.15).intersects(COURT)]; t18 = [p for p in t18 if p not in e18]
    ring = COURT.buffer(3.0, join_style=2).difference(COURT).intersection(P['plate'])
    if YCUT is not None: ring = ring.intersection(box(-10, YCUT, 90, 90))
    rb = [z['id'] for z in Z if z['k'] not in ('void', 'shaft', 'core', 'wall') and z['g'].intersection(ring).area > 0.05]   # core = 뼈대 사람 방 넓힌 곳(복도에서 안 들어감)
    res[7] = (len(t18) == 0 and not rb, (f'에스컬 옆 통로 {len(e18)}곳은 따로(2번) · ' if e18 else '') + f'폭 1.8 m 안 되는 길 {len(t18)}곳' + ''.join(f' ({p.centroid.x:.1f},{p.centroid.y:.1f})' for p in t18[:8]) + (' · 중정 둘레 3 m 주 복도 침범 0' if not rb else ' · 중정 둘레 3 m 주 복도 침범: ' + ','.join(rb)))
    for i in range(10, 29): res[i] = (None, '평면 밖(3D·집기·간판 단계) — 지시서에 규칙으로 넣음')
    res[25] = (None, '화장실 칸·소변기·세면대 = 3D 단계. 평면: 남·여 화장실 A·B 2쌍 = 1층과 같은 자리 + 장애인·가족 화장실 2곳(' + ('1층과 같은 자리' if any('장애' in s_['n'] for s_ in SK) else '1층 자리가 바닥 밖이라 북쪽 화장실 쪽 방 모서리에 새로') + ')')
    res[29] = (True, '뼈대 = 1층 좌표 그대로 복사 → 오차 0 m (아래 뼈대 비교표)')
    for i in range(30, 38): res[i] = (None, '평면 밖(3D 단계)')
    KZ = [z for z in Z if z['k'] == 'kitchen']
    if KZ:
        nb = [z['id'] for z in KZ if not (z['fix']['sink'].area > 0.3 and z.get('back'))]
        res[16] = (not nb, f'주방 {len(KZ)}곳 모두 개수대·수전·배기 후드·덕트·뒷문' if not nb else '빠진 곳: ' + ','.join(nb))
        def dims_(g):
            r = g.minimum_rotated_rectangle; c = list(r.exterior.coords); return sorted([math.dist(c[0], c[1]), math.dist(c[1], c[2])])
        same = [(a['id'], b['id']) for i_, a in enumerate(KZ) for b in KZ[i_ + 1:] if abs(a['g'].area - b['g'].area) < 1.0 and len(a['g'].exterior.coords) == len(b['g'].exterior.coords) and all(abs(x - y) < 0.3 for x, y in zip(dims_(a['g']), dims_(b['g'])))]
        res[17] = (not same, f'주방 {len(KZ)}곳 크기·모양이 모두 다름(같은 이름 모양도 넓이·꼭짓점 수·바깥 치수가 다름)' if not same else '같은 주방: ' + ','.join(f'{a}={b}' for a, b in same))
    if P.get('log9'): res[9] = (res[9][0], res[9][1] + ' · ' + ' / '.join(P['log9']))
    res[36] = (None, '기둥 자료 없음(layout198에 기둥 없음) → 3D 단계')
    st_ = [x for x in sk_stagger(Z) if any(t['k'] == 'shaft' and t['id'] == x[0] and t['n'] == x[1] for t in SK) and x[4] >= 0.1]
    kk_ = shaft_kink(Z) + [(t['id'], t['n'], '옆선 꺾임') for t in SK if t['k'] == 'shaft' and box(*t['g'].bounds).intersection(P['plate']).difference(t['g']).area > 0.02]   # 샤프트 = 곧은 네모(11자, 바깥벽 곡선 쪽만 예외)
    res[40] = (not st_ and not kk_, '뼈대 옆 ㄱ자 꺾임·짧은 wall 띠 0 · 샤프트 옆선 곧음(꺾임 0)' if not (st_ or kk_) else 'ㄱ자 꺾임: ' + ', '.join([f"{tn}({tid}) 옆 벽 {wid}" for tid, tn, wid in kk_] + [f"{z['id']}({tn} {sd} {d} m)" for tid, tn, z, sd, d, _ in st_])[:300])
    rk_ = room_kinks(P)
    res[41] = (not rk_, '방 경계 짧은 꺾임(1 m 미만) 0' if not rk_ else '짧은 꺾임: ' + ', '.join(f"{z['id']} {k_} {q.area:.2f}㎡" for k_, z, q in rk_[:10]))
    bc_, cc_ = room_curves(P)
    res[43] = (not bc_, (f'방 사이 경계 곡선(호) 0' if not bc_ else '곡선 경계: ' + ', '.join(f"{a}↔{b} ({L.centroid.x:.1f},{L.centroid.y:.1f}) {L.length:.1f} m {t:+.0f}°" for a, _, b, _, L, t in bc_[:8]))
               + (f' · 중정 둘레 따라 도는 매장 앞벽(설계 곡벽, 셈에서 뺌) {len(cc_)}곳: ' + ', '.join(sorted({a if b == '복도' else b for a, _, b, _, _, _ in cc_})) if cc_ else ''))
    # 39: 모든 방·샤프트에 문 하나 이상(EV 승강로·에스컬·EV 홀(트인 곳)·화물 EV 승강로 상부·wall 빼고)
    nd = [z['id'] + ' ' + z['n'] for z in Z if z['k'] not in ('wall',) and not z.get('door') and not (z.get('via') or '').startswith(('주인 매장 안', '같은', '벽')) and z['via'] in (None, '없음')]
    nd += [f"뼈대 {s_['id']} {s_['n']}" for s_ in SK if s_['k'] in ('shaft', 'stair', 'vest', 'wc') and '승강로' not in s_['n'] and not any(s_['g'].buffer(0.2).contains(Point(d['x'], d['y'])) for d in SKDOORS)]
    res[39] = (not nd, f"방 {sum(1 for z in Z if z['k'] != 'wall')}곳·뼈대 샤프트·계단·부속실·화장실 모두 문 있음(샤프트 점검문 {sum(1 for d in SKDOORS if d['t'] == 'shaft')}개)" if not nd else '문 없음: ' + ', '.join(nd))
    jb = [z for z in Z if is_jaturi(z) or z['k'] in ('void', 'shaft', 'core')]   # 뼈대(1층 줄) DS·PS 샤프트는 zones가 아니라 skeleton이라 안 셈 · core = 계단·부속실 뒤 쐐기(광수 12/18 13:13 자투리와 같음)
    wl = [z for z in Z if z['k'] == 'wall']; cw = [z['id'] for z in Z if '바깥벽 쪽(넓힘)' in z['n']]
    pe = P['plate'].exterior if P['plate'].geom_type == 'Polygon' else unary_union([q.exterior for q in parts(P['plate'])])
    back = SKU.buffer(0.6, join_style=2).intersection(pe.buffer(1.5)).difference(SKU)   # 뼈대 줄 뒤(뼈대와 둥근 바깥벽 사이)
    jb += [z for z in Z if z['k'] not in ('wall', 'wc') and z not in jb and z['g'].intersection(back).area > 0.02 and (z['g'].buffer(-0.3).is_empty or '넓힘' in z['n'] or z['k'] == 'core')]
    wcu = unary_union([s_['g'] for s_ in SK if s_['k'] == 'wc'] or [Polygon()])
    nwu = unary_union([s_['g'] for s_ in SK if s_['k'] != 'wc'] or [Polygon()])
    jb += [z for z in wl if z['g'].boundary.intersection(wcu.buffer(0.03)).length > max(0.3, z['g'].boundary.intersection(nwu.buffer(0.03)).length)]   # 화장실 뒤(주로 화장실에 닿은 벽)는 벽이 아니라 화장실이어야(광수 14:10)
    for h_ in [s_ for s_ in SK if s_['k'] == 'hall' and 'EV 홀' in s_['n']]:   # EV 홀 뒤 wall·자투리 0(광수 16:18): 홀 x 폭 위쪽에 다른 칸이 없어야
        hb = h_['g'].bounds; above = box(hb[0] + 0.05, hb[1], hb[2] - 0.05, 90).intersection(P['plate']).difference(h_['g'])
        jb += [z for z in Z if z not in jb and z['g'].intersection(above).area > 0.02]
    res[38] = (not jb, ('사람이 못 들어가는 자투리 칸 0(막음·샤프트·덮개판·뼈대 쐐기)' if not jb else '사람이 못 들어가는 칸 ' + ', '.join(f"{z['id']} {z['n']} {z['g'].area:.1f}㎡" for z in jb))
               + ' · 뼈대 줄 뒤 wall 아닌 칸 ' + str(sum(1 for z in jb if z['k'] != 'wall')) + (f' · 바깥벽 두께(메움, 꽉 찬 벽) {len(wl)}곳 {sum(z["g"].area for z in wl):.1f}㎡' if wl else ''))
    # 42: 매장마다 창고 ≥1(자기 창고 또는 후방 창고 칸), 칸마다 문, 뒷방 통로 0.9 m 이상 (광수 12/18 17:04) — 2~10층
    if P['f'][:-1].isdigit() and 2 <= int(P['f'][:-1]) <= 10:
        no = [z['id'] + ' ' + z['n'] for z in shop_list(Z) if not has_store_of(Z, z)]
        nd_ = [z['id'] + ' ' + z['n'] for z in Z if z['k'] == 'store' and z['n'].startswith('매장 창고(') and not z.get('door')]
        bw = [(z['id'], back_aisle(Z, z)) for z in Z if z['k'] == 'staff' and z['n'].startswith('직원 뒷방')]
        nb = [f'{i} {w} m' for i, w in bw if w < 0.9]
        sc = P.get('sc', [])
        res[42] = (not no and not nd_ and not nb, f"매장 {len(shop_list(Z))}곳 모두 창고 있음 · 뒷방 매장 창고 칸 {len(sc)}개 문 있음 · 뒷방 통로 " + ', '.join(f'{i} {w} m' for i, w in bw)
                   if not (no or nd_ or nb) else '창고 없음: ' + ', '.join(no) + (' · 문 없음: ' + ', '.join(nd_) if nd_ else '') + (' · 뒷방 통로 좁음: ' + ', '.join(nb) if nb else ''))
    # 44: 바닥판 구멍(뚫린 곳) = 복도·방·뼈대가 메우지 않음 (광수 12/18 19:15 '가운데 뚫려 있으면 그렇게 표시해야지')
    #   구멍 = 바닥판(a19 바닥판 + 다리 합친 판)의 안쪽 고리(interior) + 중정(COURT). json에 적힌 모양(구멍 고리 포함)을 다시 읽어 셈.
    hl = unary_union([Polygon(h) for p_ in parts(P['plate']) if p_.geom_type == 'Polygon' for h in p_.interiors if Polygon(h).area > 30] or [Polygon()])
    holes = unary_union([hl, COURT.intersection(P['plate'].convex_hull)]).buffer(0)
    def rd(g):   # to_json 꼴로 적었다가 다시 읽기(구멍 고리 포함)
        from shapely import set_precision
        g = set_precision(g.buffer(0), 0.001).buffer(0)
        return unary_union([Polygon(p_.exterior.coords, [h.coords for h in p_.interiors]) for p_ in parts(g) if p_.geom_type == 'Polygon'] or [Polygon()])
    cps_ = [s_ for s_ in SK if '환기' in s_['n']]   # 영화관 환기 샤프트 C-PS(1~4층) = 영화관 자기 샤프트, 설계 자리(광수 12/18 13:25) → 셈에서 뺌
    fill_ = unary_union([rd(cor)] + [rd(z['g']) for z in Z] + [s_['g'] for s_ in SK if s_ not in cps_]).intersection(holes).area
    open_ = holes.area - fill_ - sum(s_['g'].intersection(holes).area for s_ in cps_)
    res[44] = (fill_ < 0.5, (f"바닥판 구멍(안쪽 고리) {hl.area:.0f} ㎡ · 중정 포함 뚫린 곳 {holes.area:.0f} ㎡ → 빈 넓이 {open_:.0f} ㎡, 복도·방·뼈대가 메운 넓이 {fill_:.1f} ㎡" + (' (영화관 환기 샤프트 C-PS = 영화관 설계 자리, 셈에서 뺌)' if cps_ else '')
                             if not holes.is_empty else '바닥판 구멍·중정 없음(바닥판 한 덩어리)'))
    # 45: 음식점(fnb)마다 주방 ≥1 — 이름 '주방(<가게>)'(나눈 칸 '·서쪽 칸'도 자기 주방 또는 본 가게 주방), 광수가 정한 예외는 KITCHEN_Q('질문') (광수 12/18 19:31, 10층 반려동물 카페)
    fn = [z for z in Z if z['k'] == 'fnb']
    has_k = lambda z: any(w['k'] == 'kitchen' and w['n'] in (f"주방({z['n']})", f"주방({z['n'].split('·서쪽 칸')[0]})") for w in Z)
    nok = [z for z in fn if not has_k(z) and (P['f'], z['n']) not in KITCHEN_Q]; q_ = [z for z in fn if not has_k(z) and (P['f'], z['n']) in KITCHEN_Q]
    res[45] = (False if nok else '질문' if q_ else True,
               (f"음식점 {len(fn)}곳 중 주방 있음 {sum(1 for z in fn if has_k(z))}곳" if fn else '음식점(fnb) 없음')
               + (' · 주방 없음: ' + ', '.join(f"{z['id']} {z['n']} {z['g'].area:.1f}㎡" for z in nok) if nok else '')
               + (' · 질문: ' + ' / '.join(f"{z['id']} {KITCHEN_Q[(P['f'], z['n'])]}" for z in q_) if q_ else ''))
    # 46: 방 사이 경계 사선 0 (바깥 곡선벽·중정 곡벽·방사 칸막이 빼고) — 광수 OK 층(OK46)은 보고만('질문')
    bad46, skip46 = room_diags(P)
    tx46 = ('; '.join(f"{r['a']} {r['na']}↔{r['b']} {r['nb']} {r['L']} m {r['off']}° ({r['p'][0]},{r['p'][1]})→({r['p'][2]},{r['p'][3]})" for r in bad46))
    res[46] = ((('질문' if P['f'] in OK46 else False) if bad46 else True),
               (f"사선 {len(bad46)}곳: " + tx46 + (' — 광수 OK 판이라 고치지 않고 보고만(광수 12/18 20:39)' if P['f'] in OK46 else '') if bad46 else '방↔방·방↔복도·방↔뼈대 경계 사선 0')
               + (f" · 뺀 것 {len(skip46)}곳(" + ', '.join(sorted(set(r['why'] for r in skip46))) + ')' if skip46 else ''))
    return res

# ───── 그림
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Arc, FancyArrow
plt.rcParams['font.family'] = ['NanumGothic', 'Noto Sans CJK KR']
COL = dict(void='#bdbdbd', lux='#f2a7c3', jew='#f7c6d9', shop='#f6c89f', cos='#f2a7c3', service='#b9e4b0', staff='#c7c7e8', store='#d9d2b6',
           culture='#cfe3f7', fnb='#f9d98b', food='#f9d98b', lounge='#a8dccf', kids='#ffe08a', hall='#ffd75e', passage='#f6e3ea', core='#9e9e9e', wall='#3a3a3a', shaft='#bbb', wc='#7fc9cf', kitchen='#e2b26b')
CK = dict(stair='#4a4a4a', vest='#8a8a8a', ev='#2f2f2f', wc='#7fc9cf', esc='#c94f4f', shaft='#9a9a9a', hall='#ffd75e')
def pg(ax, g, **kw):
    for p in parts(g):
        if p.geom_type != 'Polygon': continue
        from shapely.geometry.polygon import orient
        from matplotlib.path import Path as MPath
        from matplotlib.patches import PathPatch
        p = orient(p, 1.0); vs, cs = [], []
        for r in [p.exterior] + list(p.interiors):
            c = list(r.coords); vs += c; cs += [MPath.MOVETO] + [MPath.LINETO] * (len(c) - 2) + [MPath.CLOSEPOLY]
        ax.add_patch(PathPatch(MPath(vs, cs), **kw))
def draw_skel(ax, lab=True):
    for s in SK:
        pg(ax, s['g'], fc=CK.get(s['k'], '#999'), ec='k', lw=.5, zorder=3)
        if lab:
            c = s['g'].representative_point(); t = s['n'].replace('고객 ', '').replace('설비·배관 샤프트', '샤프트').replace('장애인·가족 겸용 화장실', '장애인WC')
            t = t.replace('비상 승강장', '비상\n승강장').replace(' 화장실', '\n화장실').replace('에스컬레이터', '에스컬').replace('서쪽 EV 홀', 'EV\n홀').replace('동쪽 EV 홀', 'EV\n홀')
            ax.text(c.x, c.y, t[:12], fontsize=5.8, ha='center', va='center', color='w' if s['k'] in ('stair', 'ev', 'esc', 'vest') else '#222', zorder=6, clip_on=True)
        if s['k'] == 'esc':
            x0, y0, x1, y1 = s['g'].bounds
            for xx, up in ((x0 + 1, 1), (x1 - 1, -1)):
                ax.add_patch(FancyArrow(xx, (y0 + 2) if up > 0 else (y1 - 2), 0, up * (y1 - y0 - 4), width=.15, head_width=.9, head_length=1.2, color='w', zorder=7))
    for d in SKDOORS:
        ax.plot([d['x']], [d['y']], marker='s', ms=2.2, color='#0a7', zorder=8)
def door_arc(ax, d, col='#c00'):
    L_ = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L_, d['dy'] / L_
    w = max(0.8, d['w']); x0, y0 = d['x'] - ux * w / 2, d['y'] - uy * w / 2
    ax.plot([d['x'] - ux * w / 2, d['x'] + ux * w / 2], [d['y'] - uy * w / 2, d['y'] + uy * w / 2], color='white', lw=2.2, zorder=9)
    if d.get('slide'):   # 미닫이: 벽을 따라 문짝 선
        ax.plot([x0 + ux * w, x0 + ux * 2 * w], [y0 + uy * w, y0 + uy * 2 * w], color=col, lw=1.0, zorder=10); return
    a0 = math.degrees(math.atan2(uy, ux))
    ax.add_patch(Arc((x0, y0), 2 * w, 2 * w, theta1=a0 - 90, theta2=a0, color=col, lw=.6, zorder=10))
    ax.add_patch(Arc((x0, y0), 2 * w, 2 * w, theta1=a0, theta2=a0 + 90, color=col, lw=.3, ls=':', zorder=10))
def dims(ax, P):
    x0, y0, x1, y1 = P['plate'].bounds
    ax.annotate('', (x0, y0 - 3), (x1, y0 - 3), arrowprops=dict(arrowstyle='<->', lw=.6))
    ax.text((x0 + x1) / 2, y0 - 4.6, f'{x1 - x0:.1f} m', ha='center', fontsize=7)
    ax.annotate('', (x1 + 2.5, y0), (x1 + 2.5, y1), arrowprops=dict(arrowstyle='<->', lw=.6))
    ax.text(x1 + 3.3, (y0 + y1) / 2, f'{y1 - y0:.1f} m', rotation=90, va='center', fontsize=7)
    for z in P['zones']:
        if z['k'] in ('store', 'staff', 'void'): continue
        bx = z['g'].bounds
        if bx[2] - bx[0] > 5: ax.text((bx[0] + bx[2]) / 2, bx[1] + .5, f'{bx[2] - bx[0]:.1f}', fontsize=5, ha='center', color='#555', zorder=7)
def plan_fig(P, path, title, dpi=130):
    fig, ax = plt.subplots(figsize=(10, 12))
    pg(ax, P['plate'], fc='#fff6d8', ec='k', lw=1.2, zorder=1)
    pg(ax, P['cor'], fc='#ffe9a8', ec='none', zorder=1.5)
    if COURT is COURT0: pg(ax, COURT.intersection(P['plate'].buffer(3)), fc='#e8e8e8', ec='#666', lw=.8, hatch='//', zorder=2)
    if not COURT.is_empty: c = COURT.representative_point(); cp_ = COURT.intersection(P['plate'].convex_hull).representative_point() if not COURT.intersection(P['plate'].convex_hull).is_empty else Point(40, 34); ax.text(cp_.x, cp_.y, COURT_LABEL, ha='center', fontsize=9, color='#666', zorder=3)
    pg(ax, P['keep'], fc='none', ec='#c94f4f', lw=.6, ls='--', zorder=4)
    for z in P['zones']:
        pg(ax, z['g'], fc=COL.get(z['k'], '#ddd'), ec='#333', lw=.6, zorder=3)
        a = z['g'].area; ins = z['g'].buffer(-1.2)
        p = (max(parts(ins), key=lambda q: q.area) if not ins.is_empty else z['g']).representative_point()
        if a >= 15:
            fs = 7 if a > 60 else 5.5
            nm = z['n'].split('(')[0] if len(z['n']) > 9 else z['n']
            if len(nm) > 6 and a < 120: nm = nm.replace(' ', '\n', 1)
            ax.text(p.x, p.y, f"{z['id'][-2:]}\n{nm}\n{a:.0f}㎡", ha='center', va='center', fontsize=fs, zorder=6)
        elif a >= 1.5 and z['k'] != 'void':   # 작은 방은 번호만(이름은 표)
            ax.text(p.x, p.y, z['id'][-2:], ha='center', va='center', fontsize=7.5, fontweight='bold', zorder=6, bbox=dict(boxstyle='round,pad=0.1', fc='white', ec='none', alpha=.75))
        if z['door']: door_arc(ax, z['door'], '#c00' if z['via'] == '손님 복도' else '#55a')
        sg = sign_of(z)
        if sg: ax.plot([sg['x0'], sg['x1']], [sg['y0'], sg['y1']], color='#1d2b6b', lw=2.4, solid_capstyle='butt', zorder=9.5)
        if z['k'] == 'kitchen':
            F = z['fix']
            pg(ax, F['hood'], fc='none', ec='#222', lw=.6, hatch='////', zorder=7)
            pg(ax, F['sink'], fc='#7fb6e8', ec='#222', lw=.5, zorder=7)
            ax.plot([F['tap'].x], [F['tap'].y], 'o', ms=2, color='#0a3d8f', zorder=8)
            ax.plot([F['duct'].x], [F['duct'].y], 'o', ms=4, mfc='none', mec='#222', mew=.7, zorder=8)
            if z.get('back'): door_arc(ax, z['back'], '#0a0')
        if any(t in z['n'] for t in STAFFCOR):   # 직원 뒷길은 손님 복도와 벽으로 나눔(문 하나)
            pg(ax, z['g'], fc='none', ec='#333', lw=1.4, zorder=4)
    draw_skel(ax)
    dims(ax, P)
    # 북서 구석 확대(작은 직원 방) — 중정 자리 위에 그림
    if P['plate'].intersection(COURT).area > 500:
        ia = ax.inset_axes([24, 22, 32, 32], transform=ax.transData)
        pg(ia, P['plate'], fc='#fff6d8', ec='k', lw=1); pg(ia, P['cor'], fc='#ffe9a8', ec='none', zorder=1.5)
        for z in P['zones']:
            pg(ia, z['g'], fc=COL.get(z['k'], '#ddd'), ec='#333', lw=.6, zorder=3)
            c_ = z['g'].representative_point()
            if 3.5 < c_.x < 15.5 and 61 < c_.y < 75 and z['k'] != 'void':
                ia.text(c_.x, c_.y, f"{z['id'][-2:]} {z['n'].split('(')[0][:7]}", fontsize=6, ha='center', va='center', zorder=6, bbox=dict(boxstyle='round,pad=0.1', fc='white', ec='none', alpha=.8))
            if z['door']: door_arc(ia, z['door'], '#c00' if z['via'] == '손님 복도' else '#55a')
        draw_skel(ia)
        ia.set_xlim(3.5, 15.5); ia.set_ylim(61.5, 73.5); ia.set_aspect('equal'); ia.set_xticks([]); ia.set_yticks([])
        ia.set_title('북서 구석 확대 (동쪽은 좌우 같음)', fontsize=8)
    yb = min(P['plate'].bounds[1], SKU.bounds[1]) - 9
    ax.set_xlim(-4, 86); ax.set_ylim(yb - 3, 84); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title(title, fontsize=11)
    ax.text(-3, yb + 0.5, '노랑 = 손님 복도 · 빨간 호 = 손님 문 · 파란 호 = 직원 문 · 초록 점 = 1층과 같은 EV·계단·화장실 문\n빨간 점선 = 에스컬 앞 3 m 비움 · 흰 화살표 = 에스컬 오르내림 · 위 = 북쪽 · 큰 숫자 = 공간 번호(점검표의 번호표) · 매장 아래 작은 회색 숫자 = 매장 폭 m\n남색 굵은 선 = 간판(주 입구 위)' + ('\n주방(갈색): 빗금 = 배기 후드 · 빈 동그라미 = 배기 덕트 · 하늘색 네모 = 개수대 · 파란 점 = 수전 · 초록 호 = 주방 뒷문' if any(z['k'] == 'kitchen' for z in P['zones']) else ''), fontsize=7.5, va='top', linespacing=1.5)
    fig.savefig(path, dpi=dpi, bbox_inches='tight'); plt.close(fig)
def before_after(P, path):
    O = P['old']
    fig, axs = plt.subplots(1, 2, figsize=(16, 9.5))
    for ax, which in zip(axs, ('old', 'new')):
        pg(ax, P['plate'], fc='#fff6d8', ec='k', lw=1, zorder=1)
        if COURT is COURT0: pg(ax, COURT.intersection(P['plate'].buffer(3)), fc='#e8e8e8', ec='#666', lw=.6, hatch='//', zorder=2)
        if which == 'old':
            for z in O['zones']:
                pg(ax, poly(z[2]), fc=COL.get(z[0], '#ddd'), ec='#333', lw=.5, zorder=3)
                g_ = poly(z[2]); p = g_.representative_point()
                if g_.area >= 25 and z[0] != 'void': ax.text(p.x, p.y, z[1][:7], fontsize=7, ha='center', zorder=6)
            for k, cid, nm, r in O['cores']:
                pg(ax, Polygon(r), fc=CK.get(k, '#999'), ec='k', lw=.4, zorder=4)
            ax.set_title(f"{P['f']} 전 (옛 위층 뼈대)", fontsize=11)
        else:
            pg(ax, P['cor'], fc='#ffe9a8', ec='none', zorder=1.5)
            for z in P['zones']:
                pg(ax, z['g'], fc=COL.get(z['k'], '#ddd'), ec='#333', lw=.5, zorder=3)
                p = z['g'].representative_point()
                if z['g'].area >= 25 and z['k'] != 'void': ax.text(p.x, p.y, z['n'][:7], fontsize=7, ha='center', zorder=6)
            draw_skel(ax, lab=False)
            ax.set_title(f"{P['f']} 후 (1층 줄에 맞춤)", fontsize=11)
        # 바뀐 뼈대 표시
        for k, cid, nm, r in O['cores']:
            g = Polygon(r)
            if not any(s['g'].hausdorff_distance(g) <= 0.1 for s in SK):
                pg(ax, g, fc='none', ec='#e00', lw=1.1, ls='--', zorder=8)
        ax.set_xlim(-4, 84); ax.set_ylim(min(P['plate'].bounds[1], SKU.bounds[1]) - 3, 82); ax.set_aspect('equal'); ax.axis('off')
    fig.text(0.5, 0.02, '빨간 점선 = 옛 위층 뼈대 중 1층과 안 맞던 것(옮기거나 없앰)', ha='center', fontsize=9)
    fig.savefig(path, dpi=110, bbox_inches='tight'); plt.close(fig)

def skeleton_fig(path):
    fig, ax = plt.subplots(figsize=(10, 12))
    pg(ax, PLATE1, fc='#fff6d8', ec='k', lw=1.2, zorder=1)
    pg(ax, COURT, fc='#e8e8e8', ec='#666', lw=.8, hatch='//', zorder=2)
    ax.text(40, 34, '영화관(1~4층)·중정\n백화점 매장 안 들어감', ha='center', fontsize=9, color='#555', zorder=3)
    esc = [s for s in SK if s['k'] == 'esc']
    for s in esc:
        x0, y0, x1, y1 = s['g'].bounds
        pg(ax, box(x0, y0 - 3, x1, y0).union(box(x0, y1, x1, y1 + 3)), fc='none', ec='#c94f4f', lw=.7, ls='--', zorder=4)
    draw_skel(ax)
    for s in SK:
        if s['k'] == 'hall': continue
        x0, y0, x1, y1 = s['g'].bounds
    ax.annotate('', (PLATE1.bounds[0], PLATE1.bounds[1] - 3), (PLATE1.bounds[2], PLATE1.bounds[1] - 3), arrowprops=dict(arrowstyle='<->', lw=.6))
    ax.text(40, PLATE1.bounds[1] - 4.6, f'{PLATE1.bounds[2] - PLATE1.bounds[0]:.1f} m', ha='center', fontsize=7)
    for x in (12, 15, 19, 20, 60, 61, 65, 68):
        ax.plot([x, x], [24, 50], color='#06c', lw=.4, ls=':', zorder=5); ax.text(x, 50.5, f'x{x}', fontsize=4.5, ha='center', color='#06c', rotation=90)
    ax.set_xlim(-4, 86); ax.set_ylim(-22, 84); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title('2~14층 공통 뼈대 = 1층 19.10 좌표 그대로 (계단·부속실·비상 EV·손님 EV·화물 EV·샤프트·서/동 에스컬·화장실·EV 홀)', fontsize=9.5)
    ax.text(-3, -16, '파란 점선 = 1층 매장·복도 줄 (서: 매장 x 12 · 복도 12~15 · 에스컬 15~19 · 중정 20) · 빨간 점선 = 에스컬 앞 3 m 비움 · 사선 에스컬 ESC-S 없음 · 위층에만 있던 직원 EV W3·E3, 북쪽 고객 EV 3·4는 없앰', fontsize=6.3)
    fig.savefig(path, dpi=130, bbox_inches='tight'); plt.close(fig)

def zx(z):   # 12-가에서 더한 것: 간판·나눈 매장·주방
    o = {}
    sg = sign_of(z)
    if sg: o['sign'] = sg
    if z.get('split_of'): o['split_of'] = z['split_of']
    if z.get('moved9'): o['entrance_moved'] = z['moved9']
    if z['k'] == 'kitchen':
        F = z['fix']; R_ = lambda g: [[round(x, 2), round(y, 2)] for x, y in g.exterior.coords] if not g.is_empty else []
        o.update(shape=z['shape'], back_door=z['back'], back_via=z['back_via'],
                 fixtures=dict(개수대=R_(F['sink']), 수전=[round(F['tap'].x, 2), round(F['tap'].y, 2)], 배기_후드=R_(F['hood']), 배기_덕트=[round(F['duct'].x, 2), round(F['duct'].y, 2)]))
    return o
def to_json(P):
    def rings(g):
        # 다각형마다 [바깥 고리, 구멍 고리…]
        R_ = lambda c: [[round(x, 3), round(y, 3)] for x, y in c.coords]
        from shapely import set_precision
        g = set_precision(g.buffer(0), 0.001).buffer(0)
        return [[R_(p.exterior)] + [R_(h) for h in p.interiors] for p in parts(g) if p.geom_type == 'Polygon' and p.area > 1e-4]
    return dict(floor=P['f'], name=P['name'], plate_src=P['plate_src'],
                zones=[dict(id=z['id'], kind=z['k'], name=z['n'], area=round(z['g'].area, 1), poly=rings(z['g']), door=z['door'], via=z['via'], **zx(z)) for z in P['zones']],
                skeleton=[dict(kind=s['k'], id=s['id'], name=s['n'], poly=rings(s['g']), **({'core_poly': rings(s['core'])} if s.get('core') is not None else {})) for s in SK],   # core_poly = 넓히기 전 1층 줄 모양(이어짐 비교용)
                skeleton_doors=[dict(x=round(d['x'], 3), y=round(d['y'], 3), a=d['a'], w=d['w'], type=d['t']) for d in SKDOORS],   # 뼈대 문(EV·계단·부속실·화장실·샤프트 점검문) — 1층 자리 그대로
                corridor=rings(P['cor']), log=P['log'], skeleton_compare=P['cmp'])

ITEMS = {}
for ln in open(os.path.join(R, 'docs/doan/일감_2F14F_재조립.md'), encoding='utf-8'):
    m = re.match(r'^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|', ln)
    if m: ITEMS[int(m.group(1))] = (m.group(2), m.group(3))
ITEMS.setdefault(38, ('사람이 못 들어가는 자투리 칸 0 · 뼈대 줄 뒤 wall 아닌 칸 0', "막음·새 샤프트·덮개판·뼈대 뒤 쐐기 칸 0, 계단·부속실·비상 승강장·EV 뒤 둥근 벽까지 틈은 wall, 화장실 뒤는 화장실(곡선까지)·배관 샤프트는 수평으로 바깥벽까지·EV 홀은 뒤 끝까지(뒤 wall·자투리 0)(광수 13:25·14:10·16:18) — 벽면까지 다 방·복도로, 방에 못 붙는 뼈대 뒤 틈은 바깥벽 두께(꽉 찬 벽, kind wall)로(광수 12/18 08:51·09:06·13:13, RULES 8장). 1층 줄 DS·PS 샤프트는 그대로"))
ITEMS.setdefault(39, ('모든 방·샤프트 문 ≥1', '방마다·뼈대 샤프트·계단·부속실·화장실마다 문 하나 이상(EV 승강로·에스컬·트인 EV 홀·승강로 상부·wall 빼고) — 배관 샤프트 점검문 0.9 m(광수 12/18 14:09)'))
ITEMS.setdefault(40, ('뼈대 옆 ㄱ자 꺾임·짧은 wall 띠 0 · 샤프트 옆선 곧음(꺾임 0)', '샤프트는 곧은 네모(11자), 샤프트·승강로 상부(사람 안 쓰는 칸) 옆 바깥벽 띠는 샤프트에 합쳐 옆 방 선과 한 직선 — 방은 안 자름, 계단·부속실·화장실·운행 EV는 크기 그대로(광수 12/18 16:34·16:41)'))
ITEMS.setdefault(42, ('매장마다 창고 ≥1(자기 창고 또는 후방 창고 칸), 칸마다 문, 뒷방 통로 0.9 m 이상', '2~10층: 자기 창고·매장 창고(이름)(식당은 주방)가 없는 매장은 같은 쪽 직원 뒷방(화물 EV 옆)을 칸막이로 나눈 매장 창고 칸(3~6 ㎡, 칸마다 직원 문 0.9 m), 뒷방 가운데 통로 0.9 m 이상(광수 12/18 17:04)'))
ITEMS.setdefault(43, ('방 사이 경계 곡선 0', "바깥 곡선벽에 닿는 변 말고 방↔방·방↔복도·방↔뼈대 경계에 둥근 호 없음 — 곧은 선(들)로(광수 12/18 '방 경계는 곧은 선', 7층 서남 주방·주방 창고 호를 보고 2~17층 전체 점검). 중정 둘레를 따라 도는 매장 앞벽(벽선.py 둥근 앞벽·중정 고리 복도, 설계 곡벽)은 셈에서 빼고 근거에 적음"))
ITEMS.setdefault(44, ('바닥판 구멍(뚫린 곳) = 복도·방이 메우지 않음', "a19 바닥판+다리 합친 판의 안쪽 고리(interior)와 중정 = 뚫린 곳, 그 넓이와 plan 가운데 빈 넓이가 같음(복도·방·뼈대가 메운 넓이 0.5 ㎡ 미만) — json 구멍 고리까지 다시 읽어 셈(광수 12/18 19:15 '가운데 뚫려 있으면 그렇게 표시해야지', 9층)"))
ITEMS.setdefault(45, ('음식점(fnb)마다 주방 ≥1(또는 광수가 정한 예외)', "kind fnb 가게마다 '주방(<가게>)' 칸 하나 이상 — 개수대·수전·배기 후드·덕트, 홀 쪽 배식구(주방 문), 뒷문(손님 복도·직원 쪽). 광수가 주방 없이 두기로 한 곳만 예외(질문) — 광수 12/18 19:31 '2'(10층 반려동물 카페에 작은 주방), 재조립.py SMALL_K·KITCHEN_Q"))
ITEMS.setdefault(46, ('방 사이 경계 사선 0(바깥 곡선벽·중정 곡벽에 닿는 변 빼고)', "방↔방·방↔복도·방↔뼈대 경계는 가로·세로 곧은 선 — 1 m↑ 토막이 2°↑ 기울면 X. 빼는 것: 바깥벽 위 변, 중정 곡벽(방↔복도, 중정 둘레 2.5~6 m), 방↔방 칸막이도 곧게. 모든 층 square46으로 ㄱ자·ㄹ자 곧은 벽(매장 넓이 ±3 %), 남으면 멈춤(광수 12/18 20:39 14층 → 21:36 모든 층 90도)"))
ITEMS.setdefault(41, ('방 경계 짧은 꺾임(1 m 미만) 0', '바깥 곡선벽에 닿는 변 말고 방 경계는 곧은 선 — 뼈대 옆 1 m 미만 꼬리는 뼈대 옆선에 맞춰 자르고, 바깥벽 쪽 1 m 미만 홈은 방을 곧게 넓힘(광수 12/18 16:55)'))
def mark(v): return {True: 'O', False: 'X', None: '–', '질문': 'X(질문)'}[v]
def write_md(P, C, D):
    f = P['f']; L = []
    nX = sum(1 for v in C.values() if v[0] is False)
    L.append(f"# {f} 새 평면 점검표 — {P['name']}\n")
    L.append(f"- 바닥판: {P['plate_src']} · 방 {len(P['zones'])}곳 · 자동 점검 X {nX}개")
    L.append("- O = 맞음 · X = 틀림 · 질문 = 광수 결정 · – = 평면에서 못 봄(3D·집기 단계에서 다시 봄)\n")
    L.append("| 번호 | 점검 | 기준 | 결과 | 근거 |\n|---|---|---|---|---|")
    for i in range(1, 47):
        t, b = ITEMS.get(i, ('', '')); v = C.get(i, (None, ''))
        L.append(f"| {i} | {t} | {b} | {mark(v[0])} | {v[1]} |")
    L.append("\n## 공간 번호표\n\n| 번호 | 이름 | 넓이 ㎡ | 문이 난 곳 |\n|---|---|---|---|")
    for z in P['zones']: L.append(f"| {z['id']} | {z['n']} | {z['g'].area:.1f} | {z['via']} |")
    L.append("\n## 뼈대: 옛 위층 → 1층 줄\n\n| 뼈대 | 옛 위층과 견줘 | 옛 자리와 어긋난 거리 m |\n|---|---|---|")
    for c in P['cmp']: L.append(f"| {c['n']} | {c['st']} | {'' if c['d'] is None else c['d']} |")
    L.append("\n## 바뀐 것(옛 방을 깎거나 넓힌 곳)\n")
    L += [f"- {l}" for l in P['log']]
    ex = os.path.join(D, '다른눈.md')
    if os.path.exists(ex): L += ['', open(ex, encoding='utf-8').read()]
    open(os.path.join(D, f'{f}_점검표.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
def reuse_md(fs):
    L_ = []
    OUT = ["# 2~14층 재사용 목록 — 옛 위층에서 그대로 옮기는 것 / 1층 줄 때문에 바뀌는 것\n",
         "1층(19.10) 뼈대를 위층에 그대로 세우고, 옛 층의 매장·방은 자리 그대로 옮김. 뼈대와 겹친 만큼만 깎고, 뼈대가 빠져 생긴 빈자리는 옆 매장에 붙이거나 복도로 둠.\n",
         "| 층 | 층 이름 | 옛 방 | 옮긴 방 | 깎인 방 | 넓힌 방 | 빈자리 처리 | 옛 뼈대 없앰 |", "|---|---|---|---|---|---|---|---|"]
    for f in fs:
        if not os.path.exists(os.path.join(L, f'floor-{f}.json')):
            L_.append(f); OUT.append(f"| {f} | (layout198 파일 없음 — 11층 파일이 11·12층 영화관 높이를 함께 가짐) | | | | | | |"); continue
        P = build(f)
        nold = len(P['old']['zones']); cut = sum(1 for l in P['log'] if '뺌' in l); wid = sum(1 for l in P['log'] if '→ 12' in l or '→ 68' in l)
        emp = sum(1 for l in P['log'] if l.startswith('빈자리') or l.startswith('복도 틈'))
        gone = [c['n'] for c in P['cmp'] if c['st'].startswith('없앰')]
        OUT.append(f"| {f} | {P['name'][:24]} | {nold} | {sum(1 for z in P['zones'] if z.get('old') is not None)} | {cut} | {wid} | {emp} | {len(gone)} |")
    OUT.append("\n## 1층 줄에 없어 위층에서 없애는 뼈대(모든 층 공통 이유)\n")
    OUT += ["- **고객 EV 3·4(북 A·B)**: 1층에 없음. 1층 북쪽은 고객 EV 2대 + EV 홀. 위층만 서는 EV는 1층에서 탈 수 없어 손님 동선이 끊김 → 없앰. 그 자리는 옆 매장에 붙임.",
          "- **직원 EV W3·E3**: 1층에 승강로가 없음. 직원·물건은 1층부터 이어지는 화물 EV W2·E2로 → 없앰. 자리는 직원 EV 홀·뒷길에 붙임.",
          "- **ESC-S(남쪽 대각 에스컬)**: 1층에 없고 영화관 둘레와 겹침 → 없앰(광수 기준: 대각 ESC-S 없음).",
          "- **S 고객 EV 2 · W 장애인 화장실 · 작은 PS/DS 샤프트**: 1층 줄에 없음 → 1층의 S·SE 코어, DS·PS 샤프트, C-PS 환기 샤프트로 바꿈.",
          "- **하역 EV 승강로 상부(OH-1W·1E)**: 2층에만 있던 구멍. 1층 화물 EV 줄과 안 맞음 → 막고 매장에 붙임.",
          "- **옮긴 뼈대**: 북 A·B 계단·비상 EV·화장실·고객 EV 1·2, 화물 EV W2·E2, 에스컬 서·동(x 10.5 → 15), S 코어 — 모두 1층 좌표 그대로(오차 0 m)."]
    open(os.path.join(H, '재사용목록.md'), 'w', encoding='utf-8').write('\n'.join(OUT) + '\n')

if __name__ == '__main__':
    args = sys.argv[1:]
    if '--list' in args:
        reuse_md([f'{i}F' for i in range(2, 15)]); print('재사용목록.md'); sys.exit()
    if '--skeleton' in args:
        skeleton_fig(os.path.join(H, '공통뼈대.png')); print('공통뼈대.png'); sys.exit()
    for f in args:
        P = build(f); upper_rooms(P); straight_split(P); doors(P); kitchens(P); fix16_kitchens(P); round_corners(P); jaturi(P); shaft_fill(P); room_kinks(P, True); join_west(P); shop_stores(P); straight_arcs(P)
        if f not in WALLFIX: square46(P)   # 2~10층은 벽선.py가 벽선을 고친 뒤 끝에서 부름(여기서 하면 벽선.py가 덮음)
        C = check(P)
        if f == '17F': P['name'] = 'VIP 라운지·전망 바'   # 광수 OK판(12/18 16:18) — 식당은 16층
        if f == '4F': P['log'].append('영화관 환기 샤프트 C-PS(광수 12/18 13:25): 1~4층만 섬. 4층 영화관 천장 안에서 가로 덕트로 북동 배관 샤프트 DS·PS-E에 합쳐 옥상으로 뺌 → 5층부터 C-PS 없음(그 자리 = 통로·중정)')
        elif f[:-1].isdigit() and int(f[:-1]) >= 5: P['log'].append('영화관 환기 샤프트 C-PS 없음(4층에서 가로 덕트로 DS·PS-E에 합침, 광수 12/18 13:25) — 그 자리 = 통로·중정')
        D = os.path.join(H, f); os.makedirs(D, exist_ok=True)
        plan_fig(P, os.path.join(D, f'{f}_평면_공간번호.png'), f"{f} 새 평면 · 공간 번호 — {P['name']} (1층 19.10 뼈대에 옛 {f} 매장 옮김)", dpi=(240 if f in ('15F', '16F', '17F') else 130))
        before_after(P, os.path.join(D, f'{f}_전후.png'))
        json.dump(dict(plan=to_json(P), check={str(k): v for k, v in C.items()}), open(os.path.join(D, f'plan_{f}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        write_md(P, C, D)
        print(f, 'zones', len(P['zones']), 'X', sum(1 for v in C.values() if v[0] is False))
        if f not in WALLFIX and C[46][0] is not True: raise SystemExit(f'멈춤: {f} 점검 46 사선 경계 남음 — {C[46][1][:400]}')   # 광수 12/18 21:36
