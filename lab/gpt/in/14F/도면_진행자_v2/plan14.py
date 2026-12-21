# 14층 직원층 진행자 안 가·나 — 바탕 = a25 floor-14F.json(지금 게임, 직원 EV W3·E3 들어간 판)
# v2(12/21 오후): 유리 원칙(광수 12/21 13:06~13:09) — 유리 가능 지도 파랑 = 유리, 빨강·주황(경사 지붕에 막힘) = 막힌 벽
#   복도 남쪽 끝 유리 12 m×2 → 막힌 벽 / 북쪽 겉 = 유리 띠(방 = 진짜 유리, 화장실·코어·주방 앞 = 겉 유리 + 안 막힌 벽) /
#   중정 쪽 바깥 껍데기 줄 파랑 구간 = 유리 + 창 보는 벤치(15층 v3과 같게). 안쪽 벽은 그대로 유리 아님
import json, math, sys
from shapely.geometry import Polygon, LineString, box, Point
from shapely.ops import unary_union
SRC = '/home/claude/factory-sim/lab/gpt/a25/src/layout20/floor-14F.json'
d = json.load(open(SRC))
def P(p):
    if isinstance(p[0][0], (int, float)): return Polygon(p).buffer(0)
    return unary_union([P(q) for q in p])
PLATE = P(d['plate'])
ZN = {}
for i, z in enumerate(d['zones']):
    if z[0] == 'wall': continue
    ZN[d['zoneIDs'][i]] = dict(kind=z[0], name=z[1], g=P(z[2]))
CORES = {}
for c in d['cores']:
    k = f"{c[1]} {c[2]}"
    g = P(c[3]); CORES[k] = dict(kind=c[0], id=c[1], name=c[2], g=CORES[k]['g'].union(g) if k in CORES else g)
WALLS = unary_union([P(z[2]) for z in d['zones'] if z[0] == 'wall'])
MAPF = '/home/claude/factory-sim/lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json'
MAP = json.load(open(MAPF))['층']['14']
def view(x, y):
    best = min(MAP, key=lambda m: (m[0] - x) ** 2 + (m[1] - y) ** 2)
    dd = ((best[0] - x) ** 2 + (best[1] - y) ** 2) ** 0.5
    if dd > 0.45: raise SystemExit(f'지도 점과 너무 멂 {x:.2f},{y:.2f} {dd:.2f}')
    return best[2], best[3]
VIEW_ROOMS = {'14F-07', '14F-09', '14F-05', '14F-SW', '14F-SE'}   # 사람이 보는 방(진짜 유리). 주방 14F-15 = 서비스(겉 유리 + 안 막힌 벽)
def space_at(x, y):
    pt = Point(x, y)
    for k, v in ZN.items():
        if v['g'].buffer(0.001).contains(pt): return k, v['name'], 'room'
    for k, v in CORES.items():
        if v['g'].buffer(0.001).contains(pt): return k, v['name'], v['kind']
    if WALLS.buffer(0.001).contains(pt): return None
    if PLATE.contains(pt): return 'corr', '직원 복도', 'corr'
    return None
def ext_v3():
    ring = list(PLATE.exterior.coords)
    if not PLATE.exterior.is_ccw: ring = ring[::-1]
    pcs = []
    for (x0, y0), (x1, y1) in zip(ring[:-1], ring[1:]):
        L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
        if L < 1e-6: continue
        n = max(1, int(L / 0.1) + 1); nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        for i in range(n):
            a = (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); b = (x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n)
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); sp = None
            for dd in (0.3, 0.6, 0.9, 1.2):
                sp = space_at(m[0] + nx * dd, m[1] + ny * dd)
                if sp: break
            pcs.append([a, b, sp, m])
    for i, pc in enumerate(pcs):
        if pc[2] is None and i > 0: pc[2] = pcs[i - 1][2]
    segs = []
    for a, b, sp, m in pcs:
        cat, side = view(*m)
        k_, nm, kd = sp if sp else ('?', '벽 메움', 'wall')
        why = {'막힘': '경사 지붕·지붕 테두리 띠에 막힘', '사생활': '아래층 사생활'}.get(cat, '')
        if k_ == 'corr' and side == '안쪽':
            typ, lab = ('glass_court', '중정 쪽 유리(파랑 — 중정 너머 보임)') if cat == '가능' else ('wall_court', f'중정 쪽 막힌 벽({why})')
        elif cat != '가능': typ, lab = 'wall_ext', f'막힌 벽 — {why}({nm})'
        elif k_ in VIEW_ROOMS or kd in ('hall', 'corr'): typ, lab = 'glass_ext', f'{nm} 바깥 유리'
        else: typ, lab = 'skin_ext', f'겉 유리 띠 + 안 막힌 벽({nm})'
        ra, rb = [round(a[0], 3), round(a[1], 3)], [round(b[0], 3), round(b[1], 3)]
        if segs and segs[-1]['typ'] == typ and segs[-1]['name'] == lab and segs[-1]['pts'][-1] == ra: segs[-1]['pts'].append(rb)
        else: segs.append(dict(typ=typ, name=lab, id=k_, pts=[ra, rb]))
    if len(segs) > 1 and segs[0]['typ'] == segs[-1]['typ'] and segs[0]['name'] == segs[-1]['name']:
        segs[0]['pts'] = segs[-1]['pts'][:-1] + segs[0]['pts']; segs.pop()
    E = []
    for sg in segs:
        ls = LineString(sg['pts']).simplify(0.01)
        e = dict(typ=sg['typ'], id=sg['id'], name=sg['name'], len=round(ls.length, 2), lines=[[[round(x, 3), round(y, 3)] for x, y in ls.coords]])
        e['sill'] = 0.10 if sg['typ'] in ('glass_ext', 'glass_court') else None
        if sg['typ'] == 'skin_ext': e['note'] = '겉 = 유리 띠(16·17층과 같은 3D 띠), 안 0.3 m 뒤 = 막힌 벽(불투명 뒷판)'
        E.append(e)
    return E
EXT = ext_v3()
COURT_LINE = unary_union([LineString(e['lines'][0]) for e in EXT if e['typ'] in ('glass_court', 'wall_court')])
def court_top(xa, xb):
    g = COURT_LINE.intersection(box(xa, 55.0, xb, 64.0))
    return max(y for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for _, y in ln.coords)
def court_x(side, y0, y1):
    g = COURT_LINE.intersection(box(15 if side == '서' else 55, y0, 25 if side == '서' else 65, y1))
    xs = [x for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for x, _ in ln.coords]
    return max(xs) if side == '서' else min(xs)
# 식당 북쪽 곡면 y(x)
DIN = ZN['14F-07']['g']
def wally(x, g=DIN):
    l = LineString([(x, 60), (x, 80)]).intersection(g)
    return l.bounds[3]

def objs_common():
    O = []
    def add(room, label, kind, x0, y0, x1, y1, col, seat=0, **kw):
        O.append(dict(room=room, label=label, kind=kind, box=[round(x0, 3), round(y0, 3), round(x1, 3), round(y1, 3)], col=col, seat=seat, **kw))
    # ---------- 주방(두 안 같음, 전기 전용) ----------
    K = '14F-15'
    add(K, '배기 후드 6.0×1.15 (자동소화장치 노즐)', 'hood', 43.75, 76.35, 49.75, 77.5, '#B9BBBD', hood=True)
    for i, (a, b, t) in enumerate([(43.8, 44.4, '전기 취반기 3단'), (44.45, 45.05, '전기 취반기 3단'), (45.15, 46.15, '회전 국솥 150 L'), (46.2, 47.2, '회전 국솥 150 L'),
                                   (47.3, 48.5, '틸팅 팬 80 L'), (48.6, 49.6, '인덕션 레인지 2구')]):
        add(K, t, 'cook', a, 76.5, b, 77.35, '#8E9396')
    add(K, '콤비 오븐 10단(응축형)', 'cook', 49.85, 75.75, 50.65, 76.6, '#8E9396')
    add(K, '배식 보온대(식당 배식대와 등 맞댐)', 'steel', 43.75, 68.6, 44.5, 75.4, '#B9BBBD')
    add(K, '조리원 손 씻는 곳', 'steel', 43.75, 75.5, 44.25, 75.95, '#B9BBBD')
    add(K, '퇴식 받는 선반', 'steel', 43.75, 65.7, 44.55, 67.3, '#B9BBBD')
    add(K, '롤러 컨베이어·잔반통', 'steel', 44.6, 65.65, 47.9, 66.35, '#B9BBBD')
    add(K, '애벌 세척 싱크', 'steel', 47.95, 65.65, 49.3, 66.35, '#B9BBBD')
    add(K, '개수대(지금 자리 그대로)', 'sink', 49.35, 66.05, 50.55, 66.65, '#9FB3C0')
    add(K, '식기세척기(도어형)', 'steel', 49.95, 66.75, 50.65, 67.45, '#B9BBBD')
    add(K, '깨끗한 그릇대', 'steel', 50.05, 67.5, 50.65, 68.3, '#B9BBBD')
    add(K, '식기 소독고', 'steel', 50.05, 69.95, 50.65, 71.05, '#B9BBBD')
    add(K, '식기 소독고', 'steel', 50.05, 71.1, 50.65, 72.2, '#B9BBBD')
    add(K, '냉장고 45박스', 'cold', 49.85, 72.35, 50.65, 73.45, '#C9D6DC')
    add(K, '냉장고 45박스', 'cold', 49.85, 73.5, 50.65, 74.6, '#C9D6DC')
    add(K, '냉동고 45박스', 'cold', 49.85, 74.65, 50.65, 75.7, '#AFC4CF')
    add(K, '전처리 싱크 2조', 'sink', 46.0, 69.6, 47.5, 70.2, '#9FB3C0')
    add(K, '작업대 섬(180×75 ×2 등 맞댐)', 'steel', 46.0, 70.25, 47.5, 73.4, '#B9BBBD')
    for (x, y, t) in [(50.55, 72.27, 'K'), (43.85, 68.5, 'K'), (46.0, 65.75, 'A'), (50.55, 69.8, 'A')]:
        add(K, 'K급 소화기' if t == 'K' else 'ABC 소화기', 'ext', x - 0.12, y - 0.12, x + 0.12, y + 0.12, '#F2C200' if t == 'K' else '#C8102E', tag=t, nocheck=True)
    # ---------- 식당 배식(두 안 같음, ㄷ자 한 줄) ----------
    F = '14F-07'
    add(F, '자율 배식대 6.8 m(밥·국·반찬4·김치·샐러드)', 'serve', 42.95, 68.6, 43.7, 75.4, '#D8C7A8')
    add(F, '식판·수저·물컵 대', 'steel', 41.9, 76.05, 43.65, 76.65, '#B9BBBD')
    add(F, '줄 막대(높이 0.9)', 'rail', 41.8, 68.0, 41.86, 75.7, '#5B7894', nocheck=True)
    add(F, '정수기 2', 'steel', 33.2, 65.65, 34.8, 66.2, '#B9BBBD')
    add(F, '손 씻는 곳 2', 'steel', 37.2, 65.65, 38.6, 66.15, '#B9BBBD')
    add(F, '오늘 메뉴 화면(배식대 위 벽)', 'sign', 43.55, 71.4, 43.7, 72.6, '#33475B', nocheck=True)
    # ---------- 고객 EV 홀(서·동) = 15층 v1과 같은 꾸밈 ----------
    for hall, xa, face in (('서쪽 EV 홀', 28.75, 'W'), ('동쪽 EV 홀', 50.75, 'E')):
        xb = xa + 0.5
        if face == 'W':
            items = [('분리수거함 3칸', 'equip', 65.75, 66.65), ('화분', 'plant', 66.78, 67.22), ('벤치 3인(애쉬 + 방석)', 'bench', 67.3, 69.1),
                     ('벤치 3인(애쉬 + 방석)', 'bench', 71.7, 73.5), ('벤치 3인(애쉬 + 방석)', 'bench', 73.6, 75.4), ('분리수거함 3칸', 'equip', 75.55, 76.45)]
        else:   # 주방 뒷문(68.6~69.6) 앞 비움 → 벤치 셋을 북쪽으로 붙임
            items = [('분리수거함 3칸', 'equip', 65.75, 66.65), ('화분', 'plant', 66.78, 67.22), ('벤치 3인(애쉬 + 방석)', 'bench', 69.85, 71.65),
                     ('벤치 3인(애쉬 + 방석)', 'bench', 71.7, 73.5), ('벤치 3인(애쉬 + 방석)', 'bench', 73.6, 75.4), ('분리수거함 3칸', 'equip', 75.55, 76.45)]
        for lab, kd, y0, y1 in items:
            x0, x1 = (xa, xb) if kd != 'equip' else (xa + 0.05, xb)
            if kd == 'plant': x0, x1 = xa + 0.06, xa + 0.5
            add(hall, lab, kd, x0, y0, x1, y1, {'equip': '#7E8B6A', 'plant': '#7E9270', 'bench': '#DCD3C3'}[kd], seat=3 if kd == 'bench' else 0,
                cushion='#6E7A86' if kd == 'bench' else None)
    add('서쪽 EV 홀', '안내판 "14F 직원 식당·휴게·탈의"', 'sign', 29.15, 69.6, 29.3, 71.2, '#5B7894', nocheck=True)
    # ---------- 직원 EV 홀(서·동) — 작아서 벤치 1·분리수거함 1·화분 1 ----------
    for (hall, sx) in (('14F-SW', 1), ('14F-SE', -1)):
        X = (lambda a, b: (a, b)) if sx == 1 else (lambda a, b: (80 - b, 80 - a))
        add(hall, '벤치 3인(애쉬 + 방석)', 'bench', *X(4.4, 6.2)[:1], 62.05, X(4.4, 6.2)[1], 62.55, '#DCD3C3', seat=3, cushion='#6E7A86') if False else None
        a, b = X(4.4, 6.2); add(hall, '벤치 3인(애쉬 + 방석)', 'bench', a, 62.05, b, 62.55, '#DCD3C3', seat=3, cushion='#6E7A86')
        a, b = X(6.35, 7.25); add(hall, '분리수거함 3칸', 'equip', a, 62.1, b, 62.55, '#7E8B6A')
        a, b = X(4.15, 4.6); add(hall, '화분', 'plant', a, 59.7, b, 60.15, '#7E9270')
    # ---------- 휴게실 1(서) — 커피·짧은 쉼(두 안 같음) ----------
    R = '14F-11'
    add(R, '붙박이 벤치(4명)', 'sofa', 9.1, 60.35, 12.9, 60.9, '#8FA58C', seat=4)
    for cx in (10.0, 11.9):
        add(R, '작은 탁자 Ø50', 'table_r', cx - 0.25, 61.05, cx + 0.25, 61.55, '#D8C7A8')
    add(R, '탕비(정수기·전자레인지·냉장고)', 'steel', 13.4, 60.35, 14.45, 61.75, '#B9BBBD')
    # ---------- 휴게실 1(동) — 안마·발 쉼(두 안 같음) ----------
    R = '14F-04'
    add(R, '안마의자', 'massage', 65.65, 60.4, 66.4, 61.7, '#3F4448', seat=1)
    add(R, '안마의자', 'massage', 66.65, 60.4, 67.4, 61.7, '#3F4448', seat=1)
    add(R, '2인 소파 + 발 받침', 'sofa', 67.75, 60.35, 69.15, 61.15, '#8FA58C', seat=2)
    add(R, '정수기', 'steel', 70.4, 60.35, 70.95, 60.85, '#B9BBBD')
    return O, add

def locker_run(O, room, x0, x1, y0, y1, faces, label):
    # 2단 사물함 줄(열 폭 0.3) — faces=1 벽 줄, 2 = 섬(등 맞댐)
    L = (y1 - y0) if (x1 - x0) < (y1 - y0) else (x1 - x0)
    cols = round(L / 0.3)
    O.append(dict(room=room, label=f'{label} {cols * faces}열 × 2단 = {cols * faces * 2}칸', kind='locker', box=[x0, y0, x1, y1], col='#D8D5CF', seat=0,
                  lockers=cols * faces * 2))

def build(plan):
    O, add = objs_common()
    F = '14F-07'
    # ---------- 식당 자리 ----------
    rows = (68.7, 71.4, 74.1)
    wheel = []
    if plan == '가':
        tabs = [(29.9, 32.3), (33.3, 35.7), (36.7, 39.1)]; offs = (-0.9, -0.3, 0.3, 0.9); tlab = '8인 탁자 240×80'
    else:
        tabs = [(29.8, 31.0), (31.9, 33.1), (34.0, 35.2), (36.1, 37.3), (38.2, 39.4)]; offs = (-0.3, 0.3); tlab = '4인 식탁 120×80'
    for r, cy in enumerate(rows):
        for t, (a, b) in enumerate(tabs):
            add(F, tlab, 'table', a, cy - 0.4, b, cy + 0.4, '#D8C7A8')
            cx = (a + b) / 2
            for s in (-1, 1):
                for k, o in enumerate(offs):
                    x = cx + o; y = cy + s * 0.625
                    if t == 0 and k == 0 and s == -1 and r in (0, 1):   # 휠체어 자리 2(서쪽 끝, 의자 뺌)
                        wheel.append((x, y)); continue
                    col = '#5B7894' if (k + r) % 2 == 0 else '#CDB89A'
                    add(F, '의자', 'chair', x - 0.22, y - 0.22, x + 0.22, y + 0.22, col, seat=1)
    for (x, y) in wheel:
        add(F, '휠체어 자리', 'wheel', x - 0.35, y - 0.3, x + 0.35, y + 0.3, '#FFFFFF', seat=1, nocheck=True)
    # 창가 1인 카운터(곡면 따라 꺾은 6토막) + 높은 의자 16
    xs = [30.0 + i * (39.9 - 30.0) / 6 for i in range(7)]
    for a, b in zip(xs[:-1], xs[1:]):
        ya = min(wally(a), wally(b)) - 0.08
        add(F, '창가 1인 카운터(깊이 45, 높이 105)', 'counter', a, ya - 0.45, b, ya, '#D8C7A8', nocheck=False)
    for i in range(16):
        x = 30.3 + i * 0.6; y = wally(x) - 0.08 - 0.45 - 0.32
        add(F, '창가 높은 의자', 'stool', x - 0.19, y - 0.19, x + 0.19, y + 0.19, '#4A4F55', seat=1)
    for cx, cy in ((31.1, 70.05), (34.5, 70.05), (37.9, 70.05), (31.1, 72.75), (34.5, 72.75), (37.9, 72.75)) if plan == '가' else ():
        pass
    # ---------- 휴게실 2(서) ----------
    R = '14F-09'
    if plan == '가':
        add(R, '수유 부스 160×160(커튼·1인 소파·작은 냉장고)', 'booth', 5.0, 65.65, 6.6, 67.25, '#F1E4E8')
        for (a, b) in ((6.1, 6.9), (7.1, 7.9), (8.1, 8.9)):
            add(R, '전동 리클라이너(펼침 170)', 'recliner', a, 67.45, b, 69.15, '#6B7F86', seat=1)
        add(R, '담요장', 'steel', 8.4, 69.4, 9.0, 69.8, '#CFC6B6')
    else:
        add(R, '수유 부스 160×160(커튼·1인 소파)', 'booth', 5.0, 65.65, 6.6, 67.25, '#F1E4E8')
        add(R, '누움 침대 90×200(건강관리)', 'bed', 8.05, 67.3, 8.95, 69.3, '#E6E0D6', seat=1)
        add(R, '혈압계·상비약 탁자', 'table', 6.3, 67.5, 7.3, 68.1, '#D8C7A8')
        add(R, '세면대·작은 냉장고', 'sink', 8.45, 69.5, 9.0, 70.3, '#9FB3C0')
        add(R, '1인 소파', 'sofa', 6.5, 68.5, 7.3, 69.3, '#8FA58C', seat=1)
    # ---------- 휴게실 2(동) ----------
    R = '14F-05'
    for (a, b) in ((73.1, 73.9), (72.1, 72.9), (71.1, 71.9)):
        add(R, '전동 리클라이너(펼침 170)', 'recliner', a, 67.45, b, 69.15, '#6B7F86', seat=1)
    add(R, '전동 리클라이너(펼침 170)', 'recliner', 73.3, 65.75, 75.0, 66.55, '#6B7F86', seat=1)
    add(R, '담요장', 'steel', 71.0, 69.4, 71.6, 69.8, '#CFC6B6')
    # ---------- 탈의실 여 ----------
    W = '14F-13'
    locker_run(O, W, 8.05, 8.55, 50.7, 55.5, 1, '사물함 벽 줄')
    locker_run(O, W, 11.0, 12.0, 51.0, 53.4, 2, '사물함 섬(등 맞댐)')
    add(W, '긴 의자 160×40', 'benchL', 9.6, 51.2, 10.0, 52.8, '#CDBB9C', seat=3)
    add(W, '긴 의자 160×40', 'benchL', 9.6, 53.1, 10.0, 54.7, '#CDBB9C', seat=3)
    add(W, '긴 의자 160×40', 'benchL', 13.0, 51.2, 13.4, 52.8, '#CDBB9C', seat=3)
    add(W, '화장대 6석(거울·드라이어)', 'vanity', 16.1, 50.8, 16.6, 54.8, '#CDBB9C')
    for i in range(6):
        y = 51.13 + i * 0.67; add(W, '화장대 의자', 'stool', 15.6, y - 0.18, 15.96, y + 0.18, '#4A4F55', seat=1)
    add(W, '가림벽 높이 1.8(전신 거울)', 'screen', 14.4, 58.55, 16.6, 58.65, '#EEEAE2', nocheck=True)
    add(W, '유니폼 반납함', 'equip', 8.1, 57.0, 8.9, 57.6, '#5B7894')
    if plan == '가':
        add(W, '샤워 2칸(+앞 옷 벗는 칸)', 'shower', 12.2, 55.25, 14.0, 57.35, '#E3E5E3')
        add(W, '탈의 부스 2(커튼)', 'booth', 9.2, 57.1, 11.2, 58.1, '#F1E4E8')
    else:
        add(W, '탈의 부스 2(커튼)', 'booth', 12.0, 56.35, 14.0, 57.35, '#F1E4E8')
        add(W, '파우더 탁자 + 의자 2', 'vanity', 12.2, 55.25, 14.0, 55.85, '#CDBB9C', seat=2)
        add(W, '짐 선반(겉옷·가방 잠깐)', 'steel', 9.2, 57.2, 11.2, 57.7, '#CFC6B6')
    # ---------- 탈의실 남 ----------
    M = '14F-02'
    locker_run(O, M, 71.45, 71.95, 50.7, 53.7, 1, '사물함 벽 줄')
    locker_run(O, M, 68.0, 69.0, 51.0, 52.5, 2, '사물함 섬(등 맞댐)')
    add(M, '긴 의자 160×40', 'benchL', 70.0, 51.0, 70.4, 52.6, '#CDBB9C', seat=3)
    add(M, '긴 의자 160×40', 'benchL', 66.6, 51.0, 67.0, 52.6, '#CDBB9C', seat=3)
    add(M, '가림벽 높이 1.8', 'screen', 64.55, 51.3, 64.65, 53.9, '#EEEAE2', nocheck=True)
    add(M, '세면 거울 4석', 'vanity', 66.4, 59.8, 69.2, 60.3, '#CDBB9C')
    add(M, '유니폼 반납함', 'equip', 71.1, 57.0, 71.9, 57.6, '#5B7894')
    if plan == '가':
        add(M, '샤워 2칸(+앞 옷 벗는 칸)', 'shower', 66.0, 55.0, 67.85, 57.1, '#E3E5E3')
        add(M, '탈의 부스 1(커튼)', 'booth', 69.4, 57.6, 70.4, 58.6, '#E3EAF1')
    else:
        add(M, '탈의 부스 1(커튼)', 'booth', 66.0, 56.1, 67.0, 57.1, '#E3EAF1')
        add(M, '짐 선반(겉옷·가방 잠깐)', 'steel', 69.2, 57.6, 71.0, 58.1, '#CFC6B6')
    # ---------- v2: 중정 쪽 유리 앞 창 보는 벤치(15층 v3과 같은 방식, 두 안 같음) ----------
    C_ = '직원 복도'
    for x0 in (30.6, 32.6, 45.6, 47.6):
        y0 = round(court_top(x0, x0 + 1.8) + 0.05, 3)
        add(C_, '창 보는 벤치 3인(애쉬 + 방석) — 중정 유리 앞', 'bench', x0, y0, x0 + 1.8, y0 + 0.5, '#DCD3C3', seat=3, cushion='#6E7A86', new=17)
    for x0 in (29.95, 49.61):
        y0 = round(court_top(x0, x0 + 0.44) + 0.05, 3)
        add(C_, '화분', 'plant', x0, y0, x0 + 0.44, y0 + 0.44, '#7E9270', new=17)
    for side in ('서', '동'):
        xc = court_x(side, 51.0, 53.5)
        xa, xb = (xc - 0.55, xc - 0.05) if side == '서' else (xc + 0.05, xc + 0.55)
        add(C_, '창 보는 벤치 2인(애쉬 + 방석) — 중정 유리 앞(다리)', 'bench', xa, 51.5, xb, 52.7, '#DCD3C3', seat=2, cushion='#6E7A86', new=17)
    return O

# ---------- 문 ----------
def doors(plan):
    D = []
    def dr(x, y, o, w, label, kind='door', new=None, slide=False, room=None):
        a = (x - w / 2, y) if o == 'h' else (x, y - w / 2); b = (x + w / 2, y) if o == 'h' else (x, y + w / 2)
        D.append(dict(kind=kind, x=x, y=y, o=o, w=w, a=a, b=b, label=label, new=new, slide=slide, room=room))
    dr(40.0, 65.6, 'h', 1.8, '식당 D5 자동 양미닫이 1.8', new=None, slide=True, room='14F-07')
    dr(30.4, 65.6, 'h', 1.2, '식당 둘째 출구 E1 자동 미닫이 1.2(새로)', new=1, slide=True, room='14F-07')
    dr(43.7, 67.9, 'v', 0.9, '주방 문 D10(옮김, 자동 닫힘)', new=2, room='14F-15')
    dr(43.7, 66.6, 'v', 1.4, '퇴식창(벽 구멍 높이 0.85~1.8)', kind='hatch', new=2, room='14F-15')
    dr(50.7, 69.1, 'v', 1.0, '주방 뒷문 방화문 1.0(옮김)', new=3, room='14F-15')
    dr(15.6, 60.3, 'h', 1.6, '여 탈의실 D9', room='14F-13')
    dr(63.4, 52.49, 'v', 1.8, '남 탈의실 D1', room='14F-02')
    dr(10.25, 62.6, 'h', 1.8, '휴게 1(서)', room='14F-11')
    dr(69.75, 62.6, 'h', 1.8, '휴게 1(동)', room='14F-04')
    dr(8.47, 65.6, 'h', 0.9, '휴게 2(서)', room='14F-09')
    dr(71.55, 65.6, 'h', 0.9, '휴게 2(동)', room='14F-05')
    dr(8.5, 62.6, 'h', 0.9, '직원 EV 홀(서) 카드 문', room='14F-SW')
    dr(71.5, 62.6, 'h', 0.9, '직원 EV 홀(동) 카드 문', room='14F-SE')
    dr(16.6, 56.26, 'v', 1.0, '장애인 화장실 1 미닫이', slide=True)
    dr(63.4, 56.02, 'v', 1.0, '장애인 화장실 2 미닫이', slide=True)
    for dd in d['doors']:
        if dd[5] == 'core':
            x, y = dd[0] - 260, 18 - dd[1]
            o = 'h' if abs(math.sin(dd[2])) < 0.5 else 'v'
            dr(x, y, o, dd[3], f'코어 {dd[4]}', kind='core')
    # 직원 EV 문
    dr(7.05, 59.6, 'h', 1.1, '직원 EV W3 문', kind='core'); dr(72.95, 59.6, 'h', 1.1, '직원 EV E3 문', kind='core')
    return D

# ---------- 바깥벽: 유리 / 돌판 ----------
GLASS_ROOMS = {'14F-07': '직원 식당', '14F-09': '휴게실 2(서)', '14F-05': '휴게실 2(동)', '14F-SW': '직원 EV 홀(서)', '14F-SE': '직원 EV 홀(동)'}
def ext_edges():
    ring = PLATE.exterior
    E = []
    def seg_of(g):
        inter = g.boundary.intersection(ring.buffer(0.08))
        return inter
    things = [(k, v['name'], v['g'], 'room') for k, v in ZN.items()] + [(k, v['name'], v['g'], v['kind']) for k, v in CORES.items()]
    for k, nm, g, kd in things:
        inter = seg_of(g)
        if inter.is_empty: continue
        lines = [inter] if inter.geom_type == 'LineString' else [q for q in getattr(inter, 'geoms', []) if q.geom_type == 'LineString']
        L = sum(q.length for q in lines)
        if L < 0.3: continue
        if k in GLASS_ROOMS or kd == 'hall': typ = 'glass'
        else: typ = 'stone'
        if k == '14F-15': typ = 'stone'
        E.append(dict(id=k, name=nm, typ=typ, len=round(L, 2), lines=[list(q.coords) for q in lines]))
    # 복도 남쪽 끝(서·동, y 47.55) — 13층 지붕 위, 턱 0.45
    for (a, b, nm) in ((8.0, 20.0, '복도 남쪽 끝(서)'), (60.0, 72.0, '복도 남쪽 끝(동)')):
        E.append(dict(id='corr', name=nm, typ='glass', len=12.0, lines=[[(a, 47.55), (b, 47.55)]], sill=0.45))
    return E

def check(O, D, E):
    res = {}
    bad = []
    rooms = {**{k: v['g'] for k, v in ZN.items()}, '서쪽 EV 홀': CORES['A 서쪽 EV 홀']['g'], '동쪽 EV 홀': CORES['B 동쪽 EV 홀']['g']}
    for o in O:
        g = box(*o['box'])
        if o['room'] in rooms and not rooms[o['room']].buffer(0.02).contains(g): bad.append(('방 밖', o['room'], o['label'], o['box']))
    res['방밖'] = bad
    ov = []
    sol = [o for o in O if not o.get('nocheck') and o['kind'] not in ('hood',)]
    for i in range(len(sol)):
        for j in range(i + 1, len(sol)):
            a, b = box(*sol[i]['box']), box(*sol[j]['box'])
            if a.intersection(b).area > 0.005:
                # 후드 아래 조리기구는 겹침 아님(높이 다름)
                ov.append((sol[i]['label'], sol[j]['label'], round(a.intersection(b).area, 3)))
    res['겹침'] = ov
    # 문 앞 비움(방 안쪽 0.9 m, EV 문 2.2 m)
    fr = []
    for dd in D:
        if dd['kind'] == 'hatch': continue
        dep = 2.2 if ('EV' in dd['label'] and dd['kind'] == 'core' and ('ev' in dd['label'] or 'EV' in dd['label'])) else 0.9
        w = dd['w']
        for s in (-1, 1):
            if dd['o'] == 'h': z = box(dd['x'] - w / 2, min(dd['y'], dd['y'] + s * dep), dd['x'] + w / 2, max(dd['y'], dd['y'] + s * dep))
            else: z = box(min(dd['x'], dd['x'] + s * dep), dd['y'] - w / 2, max(dd['x'], dd['x'] + s * dep), dd['y'] + w / 2)
            for o in O:
                if o.get('nocheck') or o['kind'] in ('hood', 'ext'): continue
                if box(*o['box']).intersection(z).area > 0.01:
                    fr.append((dd['label'], o['label'], o['room']))
    res['문앞'] = sorted(set(fr))
    # 고객 EV 문 앞 2.2 m
    ev = []
    for hall, xev, sgn in (('서쪽 EV 홀', 26.3, 1), ('동쪽 EV 홀', 53.7, -1)):
        for yc in (67.375, 70.925):
            z = box(min(xev, xev + sgn * 2.2), yc - 0.625, max(xev, xev + sgn * 2.2), yc + 0.625)
            for o in O:
                if o['room'] == hall and box(*o['box']).intersects(z): ev.append((hall, o['label']))
    for hall, xc in (('14F-SW', 7.05), ('14F-SE', 72.95)):
        z = box(xc - 0.55, 59.6, xc + 0.55, 61.8)
        for o in O:
            if o['room'] == hall and box(*o['box']).intersects(z): ev.append((hall, o['label']))
    res['EV문앞'] = ev
    # v2 유리 원칙: 지도와 대조(0.25 m마다), 남쪽(y 47.55) 유리 0, 중정 벤치 = 유리 앞 + 앞 통로 1.8 m
    gp = []; SEE = {'glass_ext', 'skin_ext', 'glass_court'}; nt = 0
    for e in E:
        ln = LineString(e['lines'][0]); n = max(1, int(ln.length / 0.25))
        for i in range(n):
            q = ln.interpolate((i + 0.5) / n, normalized=True); cat, side = view(q.x, q.y); nt += 1
            if (cat == '가능') != (e['typ'] in SEE): gp.append(('지도와 다름', e['typ'], e['name'][:20], round(q.x, 2), round(q.y, 2), cat))
            if side == '안쪽' and e['typ'] not in ('glass_court', 'wall_court'): gp.append(('중정 쪽인데 종류 다름', e['typ'], round(q.x, 2), round(q.y, 2)))
        if e['typ'] in SEE and all(abs(p[1] - 47.55) < 0.05 for p in e['lines'][0]): gp.append(('남쪽 유리 남음', e['name']))
        if e['typ'] == 'glass_ext' and any(k in e['name'] for k in ('화장실', '계단', '부속실', '샤프트', '화물', '비상', '주방', '직원 EV(', '직원 EV ', '메움')) and '홀' not in e['name']:
            gp.append(('진짜 유리 뒤에 화장실·코어·주방', e['name']))
    CG = unary_union([LineString(e['lines'][0]) for e in E if e['typ'] == 'glass_court'])
    walk = PLATE.difference(unary_union([z['g'] for z in ZN.values()] + [c['g'] for c in CORES.values()] + [WALLS]))
    for o in O:
        if '중정 유리 앞' not in o['label']: continue
        g = box(*o['box'])
        if g.distance(CG) > 0.2: gp.append(('중정 벤치가 유리 앞 아님', o['label'], o['box']))
        if not walk.buffer(0.02).contains(g): gp.append(('중정 벤치가 복도 밖', o['box']))
        x0, y0, x1, y1 = o['box']
        fz = box(x0, y1, x1, y1 + 1.8) if '다리' not in o['label'] else (box(x0 - 1.8, y0, x0, y1) if x0 < 40 else box(x1, y0, x1 + 1.8, y1))
        if '다리' in o['label']: fz = box(x1, y0, x1 + 1.8, y1) if x0 > 40 else box(x0 - 1.8, y0, x0, y1)
        if '다리' in o['label'] and x0 > 40: fz = box(x1, y0, x1 + 1.8, y1)
        if '다리' in o['label'] and x0 < 40: fz = box(x0 - 1.8, y0, x0, y1)
        if not walk.buffer(0.01).contains(fz): gp.append(('벤치 앞 통로 1.8 m 모자람', o['label'][:14], o['box']))
        for p in O:
            if p is not o and not p.get('nocheck') and box(*p['box']).intersection(fz).area > 1e-3: gp.append(('벤치 앞 통로에 가구', p['label']))
    res['유리원칙'] = gp
    res['_지도대조점'] = nt
    return res

def summary(O):
    s = {}
    for o in O:
        r = o['room']; s.setdefault(r, dict(seat=0, lockers=0))
        s[r]['seat'] += o.get('seat', 0) if o['kind'] not in ('bench', 'benchL', 'stool') or r == '14F-07' else 0
        s[r]['lockers'] += o.get('lockers', 0)
    return s

if __name__ == '__main__':
    out = {}
    E = EXT
    for plan in ('가', '나'):
        O = build(plan); D = doors(plan)
        C = check(O, D, E)
        npt = C.pop('_지도대조점')
        din = [o for o in O if o['room'] == '14F-07']
        seats = dict(의자=sum(1 for o in din if o['kind'] == 'chair'), 창가=sum(1 for o in din if o['kind'] == 'stool'), 휠체어=sum(1 for o in din if o['kind'] == 'wheel'))
        lock = {r: sum(o.get('lockers', 0) for o in O if o['room'] == r) for r in ('14F-13', '14F-02')}
        rec = {r: sum(1 for o in O if o['room'] == r and o['kind'] == 'recliner') for r in ('14F-09', '14F-05')}
        out[plan] = dict(objs=O, doors=D, check=C, seats=seats, lockers=lock, recliners=rec, 지도대조점=npt)
        print(plan, seats, lock, rec, {k: len(v) for k, v in C.items()})
        for k, v in C.items():
            for x in v[:30]: print('   ', k, x)
    out['ext'] = E
    out['유리원칙'] = '광수 12/21 13:06~13:09 — 보이는 곳만 유리: 지도 파랑 = 유리(glass_ext·glass_court) / 화장실·코어·주방 앞 = 겉 유리 띠 + 안 막힌 벽(skin_ext) / 빨강·주황 = 막힌 벽(wall_ext·wall_court). 지도 = ' + MAPF
    out['판'] = 'v2'
    for e in E: print(e['typ'], e['id'], e['name'], e['len'], e['lines'][0][0], e['lines'][0][-1])
    print({t: round(sum(e['len'] for e in E if e['typ'] == t), 1) for t in ('glass_ext', 'skin_ext', 'wall_ext', 'glass_court', 'wall_court')})
    json.dump(out, open('안_가나.json', 'w'), ensure_ascii=False, indent=1)
