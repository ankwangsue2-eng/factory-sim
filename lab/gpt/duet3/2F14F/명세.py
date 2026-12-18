# 15번 — 2~17층 도면 필수 명세 만들기 (Duet3, 12/18). 평면 json은 읽기만(안 고침).
# 실행: python3 lab/gpt/duet3/2F14F/명세.py [층 …]   → <층>/명세_<층>.md · 도면_<층>.png · 대조_<층>_화장실.jpg
# 검사: python3 tools/도면검사.py lab/gpt/duet3/2F14F/<층>
# 좌표: 평면 m (x 동+, y 북+). 게임 X = 260 + x, Z = 18 − y. 화장실 json 블록은 광수 승인 좌표(게임 X, −Z) 그대로.
# 기준 = 회의 lab/gpt/duet3/2F14F/명세회의/회의록.md 안 A (전문가 5명 따로 부름).
import json, math, os, sys, re
sys.argv_keep = sys.argv[1:]
sys.argv = ['x']
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
import 재조립 as R
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle
from PIL import Image
plt.rcParams['font.family'] = ['NanumGothic', 'Noto Sans CJK KR']; plt.rcParams['axes.unicode_minus'] = False

FLS = [f'{i}F' for i in range(2, 18)]
LAY = os.path.join(R.R, 'lab/gpt/a19/src/layout198')
HT = {}
for f in ['1F'] + FLS:
    p = os.path.join(LAY, f'floor-{f}.json')
    if os.path.exists(p): o = json.load(open(p, encoding='utf-8')); HT[f] = (o['h'], o['rise'])
    elif f != '12F': o = R.J(f); HT[f] = (o['h'], o['rise'])
HT['12F'] = (HT['11F'][0] + HT['11F'][1], 4.2)
LINK = json.load(open(os.path.join(H, '전체_이어짐.json'), encoding='utf-8'))
WCSRC = 'lab/gpt/in/R13/화장실/276_1-10F_화장실.jpg'
WCOK = 'docs/dept/승인/평면_2026-12-14_16F화장실남녀폭.md'
MEET = 'lab/gpt/duet3/2F14F/명세회의'


def g(x, y): return 260 + x, 18 - y
def gs(x, y): X, Z = g(x, y); return f'({X:.2f}, {Z:.2f})'
def gb(geom):
    a, b, c, d = geom.bounds
    return f'X {260 + a:.2f}~{260 + c:.2f}, Z {18 - d:.2f}~{18 - b:.2f}'
def rings(p):
    def dep(x): return 1 + dep(x[0]) if isinstance(x, list) else 0
    if dep(p) == 4: return unary_union([R.poly(q) for q in p]).buffer(0)
    if dep(p) == 3: return R.poly(p)
    return Polygon(p).buffer(0)


def load(fl):
    J = json.load(open(os.path.join(H, fl, f'plan_{fl}.json'), encoding='utf-8'))
    P = J['plan']
    sk = [dict(k=s['kind'], id=s['id'], n=s['name'], g=rings(s['poly'])) for s in P.get('skeleton', [])]
    src = '평면 json'
    if not sk:
        R.build('11F')
        sk = [dict(k=s['k'], id=s['id'], n=s['n'], g=s['g']) for s in R.SK]
        src = '재조립 build(11F) — 11·12층 json엔 뼈대 목록이 없어 11층 뼈대를 씀'
    Z = [dict(id=z['id'], kind=z['kind'], name=z['name'], area=z['area'], g=rings(z['poly']), door=z.get('door')) for z in P['zones']]
    cor = unary_union([rings(c) for c in P['corridor']]).buffer(0) if P.get('corridor') else Polygon()
    plate = unary_union([z['g'] for z in Z] + [cor] + [s['g'] for s in sk]).buffer(0.05).buffer(-0.05)
    skd = [dict(x=q['x'], y=q['y'], a=q['a'], w=q['w'], t=q['type']) for q in P.get('skeleton_doors', [])]
    walls = unary_union([z['g'] for z in Z if z['kind'] == 'wall']).buffer(0)
    ex = dict(openings=[dict(n=o['name'], g=rings(o['poly']), edge=o.get('edge', '')) for o in P.get('openings') or []],
              istairs=[dict(s, g=rings(s['poly'])) for s in P.get('inner_stairs') or []],
              counter=(dict(n=P['counter']['name'], g=rings(P['counter']['poly'])) if P.get('counter') else None),
              fcomp=P.get('fire_compartments'), fshut=P.get('fire_shutter'), evac_max=P.get('evac_max_m'), evac_rule=P.get('evac_rule'))
    return dict(fl=fl, name=P.get('name') or NAME.get(fl, ''), sk=sk, zones=Z, cor=cor, plate=plate, src=src, skd=skd, walls=walls, **ex)


NAME = {'11F': '미술관 1 (전시실·매표·아트 카페·아트숍)', '12F': '미술관 2 (작은 전시실·수장고·빛 라운지·회랑)'}
KIND = dict(lux='명품 매장', jew='주얼리 매장', shop='매장', store='창고', staff='직원 공간', service='손님 편의',
            void='덮개판', shaft='설비 샤프트', fnb='식당·카페', kitchen='주방', outdoor='야외 데크', wc='화장실',
            gal='전시실', wall='바깥벽 두께(꽉 찬 벽, 공간 아님)', passage='매장 안 통로', ticket='매표·안내', cafe='카페', lounge='라운지', look='회랑', culture='강좌·문화', media='미디어아트관(2개 층 통째)')

# ───── 재질·조명 (회의 안 A: 전문가 3 색표 + 공용 6재질로 반올림)
MAT6 = {'무': ('무광', 0.9, 0.0), '반': ('반광', 0.5, 0.0), '유': ('유광', 0.2, 0.0), '금': ('반광 금속', 0.35, 0.9)}
T3 = {  # 층: (K, lx, [(면, 색, 마감, 질감)])
 '2F': (3000, 500, [('바닥', '#ECE8E1', '유', '흰 대리석'), ('벽', '#E2DACB', '반', '크림 석재'), ('천장', '#EFE9DE', '무', '도장 + 간접 줄빛'), ('가구(진열장)', '#6E5A45', '금', '브론즈 진열장')]),
 '3F': (3000, 600, [('바닥', '#E6DFD6', '반', '연한 테라조'), ('벽', '#EEE7E2', '무', '로즈화이트 도장'), ('천장', '#F1EEE9', '무', '도장'), ('가구(진열대)', '#B07D74', '반', '로즈 래커')]),
 '4F': (3500, 700, [('바닥', '#CFCAC1', '반', '연마 콘크리트'), ('벽', '#EEEBE5', '무', '도장'), ('천장', '#3A3835', '무', '노출 천장(검게)'), ('가구(행거·평대)', '#B5714F', '무', '합판 + 주홍')]),
 '5F': (3500, 650, [('바닥', '#9C8A74', '반', '오크 헤링본'), ('벽', '#D8D2C7', '무', '그리지 도장'), ('천장', '#E9E5DD', '무', '도장'), ('가구(진열대)', '#5F7A5C', '반', '올리브 가죽')]),
 '6F': (3500, 600, [('바닥', '#D9CBB3', '무', '고무 바닥(안전)'), ('벽', '#F2EBDD', '무', '크림 도장'), ('천장', '#F4F1EA', '무', '구름판'), ('가구(둥근 진열대)', '#C29A45', '무', '둥근 자작')]),
 '7F': (2700, 300, [('바닥', '#8A6E55', '무', '테라코타 타일'), ('벽', '#B49A7A', '무', '나무 루버'), ('천장', '#F0ECE4', '무', '도장 + 하늘 유리'), ('가구(식탁·의자)', '#4F807C', '무', '청록 천 + 오크')]),
 '8F': (3000, 500, [('바닥', '#C9B496', '반', '오크 마루'), ('벽', '#EEEBE5', '무', '석회 질감'), ('천장', '#F2F0EA', '무', '도장'), ('가구(진열대)', '#9C7E5C', '무', '오크 원목')]),
 '9F': (4000, 800, [('바닥', '#D6D4CF', '반', '연회색 타일'), ('벽', '#E7E7E3', '무', '도장'), ('천장', '#F4F4F1', '무', '도장 + 선형등'), ('가구(진열대)', '#B9BBBD', '금', '알루미늄 진열대')]),
 '10F': (3000, 500, [('바닥', '#B49A7A', '무', '오크(반려 구역 고무 #8F8A7E)'), ('벽', '#4F6A5A', '무', '짙은 초록(서가 뒤)'), ('천장', '#EDE8DF', '무', '도장'), ('가구(서가)', '#A88B6A', '무', '오크 서가')]),
 '11F': (3500, 200, [('바닥', '#9A9590', '반', '회색 콘크리트'), ('벽', '#F4F3EF', '무', '화이트 큐브'), ('천장', '#F4F3EF', '무', '도장 + 검은 트랙 #2B2D30'), ('가구(벤치)', '#6A3440', '반', '와인 가죽 벤치')]),
 '12F': (3500, 200, [('바닥', '#9A9590', '반', '회색 콘크리트(11·12 같음)'), ('벽', '#6A3440', '무', '와인(작은 전시실만, 나머지 #F4F3EF)'), ('천장', '#F4F3EF', '무', '도장 + 트랙'), ('가구(좌대)', '#2B2D30', '반', '차콜 좌대')]),
 '13F': (4000, 500, [('바닥', '#B49A7A', '반', '나무 마루'), ('벽', '#EDE8DF', '무', '흡음 천'), ('천장', '#F2F1EE', '무', '흡음 텍스(홀 #2E3B55)'), ('가구(책상·의자)', '#E2DACB', '무', '자작 책상')]),
 '14F': (4000, 400, [('바닥', '#A8A49C', '반', '에폭시'), ('벽', '#E7E7E3', '무', '도장'), ('천장', '#F0F0EC', '무', '텍스'), ('가구(식탁)', '#C9B496', '반', 'HPL 식탁')]),
 '15F': (4000, 500, [('바닥', '#6F6E6A', '무', '카펫 타일'), ('벽', '#ECEBE7', '무', '도장'), ('천장', '#F2F2EF', '무', '텍스'), ('가구(책상)', '#DCD8D0', '반', '책상(다리 #2B2D30)')]),
 '16F': (2700, 150, [('바닥', '#46423E', '반', '짙은 돌'), ('벽', '#5B4636', '반', '월넛 판'), ('천장', '#2B2A2C', '무', '어둡게'), ('가구(의자·식탁)', '#24304A', '무', '남색 벨벳(테 #A88B5E)')]),
 '17F': (2700, 100, [('바닥', '#2F2C33', '무', '카펫(바 앞 #46423E)'), ('벽', '#5B4636', '반', '월넛 + 브론즈 줄'), ('천장', '#1F2230', '무', '밤하늘'), ('가구(소파)', '#3A2E2A', '반', '가죽 소파')]),
}
KCOL = {2700: '#FFD6AA', 3000: '#FFE0BE', 3500: '#FFEAD2', 4000: '#FFF1E0'}

# ───── 에스컬·EV
def esc_len(h): return 11.67 + (h - 4.2) * (14.79 - 11.67) / 1.8
EVSPEC = {  # (이름 열쇠) → 인승, kg, 문 폭, 카
 '비상용 EV': ('21인승', '1,600 kg 들것형(추정 등급)', 1.1, '1.40 × 2.40'),
 '고객 EV 1|A': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'), '고객 EV 2|A': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'),
 '고객 EV 1|B': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'), '고객 EV 2|B': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'),
 '고객 EV 1|S': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'), '고객 EV 1|SE': ('24인승', '1,800 kg', 1.1, '2.00 × 1.80'),
 '고객 EV': ('18인승', '1,350 kg', 1.0, '1.80 × 1.65'), '고객 EV 1': ('18인승', '1,350 kg', 1.0, '1.80 × 1.65'), '고객 EV 2': ('18인승', '1,350 kg', 1.0, '1.80 × 1.65'),
 '화물 EV': ('21인승(사람 기준)', '1,600 kg 화물(추정 등급)', 1.6, '2.20 × 2.30'),
}
def evspec(sid, n): return EVSPEC.get(f'{n}|{sid}') or EVSPEC.get(n)
def evstops(sid, n):
    key = f'{sid} {n}'
    for e in LINK['EV']:
        if e['EV'] == key:
            us = [f for f in [f'{i}F' for i in range(1, 18)] if e['우리'].get(f)]
            bs = [b for b in e['a19'] if b.startswith('B')]
            return bs + us
    return []

# ───── 화장실 (광수 승인 좌표 = lab/gpt/in/R13/화장실/좌표_B1_17F.md 1~10F 표, 모든 층 같은 방)
WC_SHIFT = 0.6   # 12/18 09:08 광수 '여자 화장실 튀어나온 곳 반듯하게' → 앞 0.6 m가 없어지고 뒤(바깥벽 쪽)가 넓어짐: 여자 칸 묶음을 통째로 0.6 m 뒤로


def _shift_women(r):
    if r['성별'] != '여': return r
    def sh(v):
        if isinstance(v, list) and len(v) >= 2 and all(isinstance(t, (int, float)) for t in v[:2]):
            return [v[0], round(v[1] + WC_SHIFT, 3)] + v[2:]
        return [sh(t) for t in v] if isinstance(v, list) else v
    q = dict(r)
    a = r['영역']; q['영역'] = [a[0], a[1], round(a[2] + WC_SHIFT, 3), round(a[3] + WC_SHIFT, 3)]
    for k in ('입구', '가림벽', '벽', '세면대', '대변기'):
        if k in q: q[k] = sh(q[k])
    q['옮김'] = '광수 12/14 승인 틀 그대로, 칸 묶음만 0.6 m 뒤로(12/18 광수 결정: 통로 쪽 반듯하게 + 곡선까지 채움)'
    return q


def wc_json(fl):
    return [_shift_women(r) for r in _wc_json(fl)]


def _wc_json(fl):
    return [
     {"곳": f"{fl} A", "성별": "남", "영역": [269.0, 272.4, 47.6, 54.6], "입구": [270.4, 47.6], "가림벽": [[269.1, 48.6], [271.4, 48.6]], "벽": [[[269.1, 48.6], [271.4, 48.6]]], "청소칸": [270.8, 272.4, 53.9, 54.6], "세면대": [[269.483, 48.94], [270.25, 48.94], [271.017, 48.94]], "소변기": [[269.25, 50.35, "동"], [269.25, 51.25, "동"], [269.25, 52.15, "동"], [269.25, 53.05, "동"], [269.25, 53.95, "동"]], "대변기": [[271.6, 50.4, "서"], [271.6, 51.4, "서"], [271.6, 52.4, "서"], [271.6, 53.4, "서"]], "소변기_예외": "방 폭 3.4라 가벽 섬 못 넣음 — 벽 줄 마주 봄(광수 272, 22:16·22:17)"},
     {"곳": f"{fl} A", "성별": "여", "영역": [272.4, 275.2, 47.0, 55.3], "입구": [273.5, 47.0], "가림벽": [[272.5, 48.0], [274.2, 48.0]], "벽": [[[272.5, 48.0], [274.2, 48.0]]], "세면대": [[272.925, 48.34], [273.775, 48.34]], "대변기": [[274.4, 49.8, "서"], [274.4, 50.8, "서"], [274.4, 51.8, "서"], [274.4, 52.8, "서"], [274.4, 53.8, "서"], [274.4, 54.8, "서"]]},
     {"곳": f"{fl} B", "성별": "남", "영역": [327.6, 331.0, 47.6, 54.6], "입구": [329.6, 47.6], "가림벽": [[328.6, 48.6], [330.9, 48.6]], "벽": [[[328.6, 48.6], [330.9, 48.6]]], "청소칸": [327.6, 329.2, 53.9, 54.6], "세면대": [[328.983, 48.94], [329.75, 48.94], [330.517, 48.94]], "소변기": [[330.75, 50.35, "서"], [330.75, 51.25, "서"], [330.75, 52.15, "서"], [330.75, 53.05, "서"], [330.75, 53.95, "서"]], "대변기": [[328.4, 50.4, "동"], [328.4, 51.4, "동"], [328.4, 52.4, "동"], [328.4, 53.4, "동"]], "소변기_예외": "방 폭 3.4라 가벽 섬 못 넣음 — 벽 줄 마주 봄(광수 272, 22:16·22:17)"},
     {"곳": f"{fl} B", "성별": "여", "영역": [324.8, 327.6, 47.0, 55.3], "입구": [326.5, 47.0], "가림벽": [[325.8, 48.0], [327.5, 48.0]], "벽": [[[325.8, 48.0], [327.5, 48.0]]], "세면대": [[326.225, 48.34], [327.075, 48.34]], "대변기": [[325.6, 49.8, "동"], [325.6, 50.8, "동"], [325.6, 51.8, "동"], [325.6, 52.8, "동"], [325.6, 53.8, "동"], [325.6, 54.8, "동"]]}]


# ───── 소방 셈 (회의 안 A = 전문가 1 규칙)
def sample(poly, step=2.0):
    a, b, c, d = poly.bounds
    pts = []
    y = b + step / 2
    while y < d:
        x = a + step / 2
        while x < c:
            if poly.contains(Point(x, y)): pts.append((x, y))
            x += step
        y += step
    return pts


def cover(pts, seeds, cands, r):
    chosen = list(seeds)
    left = [p for p in pts if all(math.dist(p, s) > r for s in chosen)]
    while left:
        best = max(cands, key=lambda c: sum(1 for p in left if math.dist(p, c) <= r))
        n = sum(1 for p in left if math.dist(p, best) <= r)
        if n == 0: break
        chosen.append(best)
        left = [p for p in left if math.dist(p, best) > r]
    return chosen, len(left)


def fire(d):
    fl, plate = d['fl'], d['plate']
    sk_on = [s for s in d['sk']]
    def has(kind_set, p): return any(s['k'] in kind_set and s['g'].distance(Point(p)) < 0.3 for s in sk_on)
    if d['skd']:   # 16번: 새 평면 json의 뼈대 문(점검문 포함)
        doors = [dd for dd in d['skd'] if dd['t'] != 'shaft']
        shaft_d = [dd for dd in d['skd'] if dd['t'] == 'shaft']
    else:
        doors = [dd for dd in R.SKDOORS0 if has({'fire': ('stair', 'vest'), 'ev': ('ev', 'vest', 'hall'), 'wc': ('wc',)}[dd['t']], (dd['x'], dd['y']))]
        shaft_d = []
    fd = [dd for dd in doors if dd['t'] == 'fire']
    # 계단 문 옆 소화전함(겸용함: 소화전 + 발신기 + 소화기) — 경첩 쪽 = 문 가운데에서 벽 따라 w/2 + w + 0.3 + 함 반폭 0.375
    hyd = []
    for dd in fd:
        off = dd['w'] / 2 + dd['w'] + 0.3 + 0.375
        p = (dd['x'] + math.cos(dd['a']) * off, dd['y'] + math.sin(dd['a']) * off)
        if not any(math.dist(p, q[0]) < 3 for q in hyd): hyd.append((p, dd, off))
    pts = sample(plate.difference(d['walls']) if not d['walls'].is_empty else plate)   # 꽉 찬 벽은 지킬 곳 아님
    room_open = unary_union([z['g'] for z in d['zones'] if z['kind'] not in ('shaft', 'void', 'wall')] + [d['cor']]).buffer(0)
    cands = [p for p in sample(d['cor'].buffer(-0.4), 3.0)] or sample(room_open, 3.0)
    h_all, h_left = cover(pts, [q[0] for q in hyd], cands, 25.0)
    e_all, e_left = cover(pts, [q[0] for q in hyd], cands, 15.0)   # 보행 20 m → 직선 15 m(돌아가는 길 몫)
    e_room = 0
    if e_left:   # 복도에서 15 m 안 닿는 깊은 매장 안쪽 → 매장 안 벽에 더 둠
        n0 = len(e_all)
        e_all, e_left = cover(pts, e_all, sample(room_open, 3.0), 15.0)
        e_room = len(e_all) - n0
    rise = HT[fl][1]
    ceil_h = rise - 1.0
    det_a = 75 if ceil_h >= 4 else 150
    rooms = [z for z in d['zones'] if z['kind'] not in ('shaft', 'void', 'wall')]
    spr_area = sum(z['g'].area for z in rooms if z['kind'] != 'outdoor') + d['cor'].area
    spr = math.ceil(spr_area / 10.24)
    smoke = sum(max(1, math.ceil(z['g'].area / det_a)) for z in rooms if z['kind'] not in ('kitchen', 'outdoor')) + math.ceil(d['cor'].area / det_a)
    heat = sum(max(1, math.ceil(z['g'].area / 70)) for z in rooms if z['kind'] == 'kitchen')
    big_closed = [z for z in rooms if z['kind'] in ('store', 'staff', 'kitchen') and z['g'].area > 33]
    k_ext = sum(math.ceil(z['g'].area / 25) for z in rooms if z['kind'] == 'kitchen')
    cor_len = d['cor'].area / 3.0
    exit_lights = len(fd) + 0
    path_lights = math.ceil(cor_len / 20)
    em = math.ceil(plate.area / 64)
    portable = 3 * max(1, math.ceil(cor_len / 50))
    limit = 3000 if int(fl[:-1]) <= 10 else 1500
    comp = max(1, math.ceil(plate.area / limit))
    # 2방향: 방 문 → 서로 다른 계단 문 2곳(직선 거리)
    stairs = {}
    for dd in fd:
        st = min((s for s in sk_on if s['k'] == 'stair'), key=lambda s: s['g'].distance(Point(dd['x'], dd['y'])), default=None)
        if st is not None and st['g'].distance(Point(dd['x'], dd['y'])) < 6:
            stairs.setdefault(st['id'], []).append((dd['x'], dd['y']))
    worst, worst_room = 0.0, ''
    for z in rooms:
        if not z['door'] or z['kind'] == 'outdoor': continue
        p = (z['door']['x'], z['door']['y'])
        ds = sorted(min(math.dist(p, q) for q in v) for v in stairs.values())
        if len(ds) >= 2 and ds[1] > worst: worst, worst_room = ds[1], z['id'] + ' ' + z['name']
    return dict(doors=doors, shaft_d=shaft_d, fd=fd, hyd=hyd, h_all=h_all, h_left=h_left, e_all=e_all, e_left=e_left, e_room=e_room, spr=spr, spr_area=spr_area,
                smoke=smoke, heat=heat, det_a=det_a, big_closed=big_closed, k_ext=k_ext, exit_lights=exit_lights,
                path_lights=path_lights, em=em, portable=portable, comp=comp, limit=limit, stairs=stairs, worst=worst,
                worst_room=worst_room, cor_len=cor_len, ceil_h=ceil_h)


# ───── 가구
SEAT = {'벽쪽2인석': 2, '2인탁자': 2, '4인탁자': 4, '6인탁자': 6, '신는의자': 2, '상담석': 2, '좌석': 1, '소파': 3, '의자': 1, '벤치': 3}
def furniture(d):
    fl = d['fl']
    p = os.path.join(H, fl, f'집기_{fl}.json')
    rows, seats = [], 0
    if os.path.exists(p):
        j = json.load(open(p, encoding='utf-8'))
        for k, v in sorted(j['합계']['집기종류'].items(), key=lambda x: -x[1]):
            rows.append((k, v, f'집기_{fl}.json(14번 매장 집기)'))
            for s, n in SEAT.items():
                if s in k: seats += n * v; break
        goods = sum(j['합계']['상품'].values())
        return rows, seats, goods, f'집기_{fl}.json 합계: 매장 {j["합계"]["매장"]} · 집기 {j["합계"]["집기"]} · 상품 {goods}'
    # 11~17층 = 넓이로 셈
    Z = d['zones']
    def area(pred): return sum(z['g'].area for z in Z if pred(z))
    if fl in ('11F', '12F'):
        wf = os.path.join(H, fl, f'작품표_{fl}.json')
        nart = len(json.load(open(wf, encoding='utf-8'))['작품']) if os.path.exists(wf) else 0
        gal = area(lambda z: z['kind'] in ('gal', 'look', 'media'))
        bench = max(2, round(gal / 40))
        rows = [('작품(액자·좌대)', nart or round(gal / 8), f'작품표_{fl}.json' if nart else '전시 벽 8 ㎡당 1'),
                ('벤치(3인)', bench, '전시실 40 ㎡당 1'), ('안내 데스크', 1 if fl == '11F' else 0, '매표·안내 방'),
                ('카페 2인 탁자', round(area(lambda z: z['kind'] == 'cafe') / 3.0), '카페 3 ㎡당 1'),
                ('라운지 소파(3인)', round(area(lambda z: z['kind'] == 'lounge') / 8), '라운지 8 ㎡당 1')]
        seats = bench * 3 + rows[3][1] * 2 + rows[4][1] * 3
        return rows, seats, nart, '11·12층은 집기 자료 없음 → 작품표 + 넓이로 셈'
    if fl == '13F':
        rows = [('문화홀 객석(접이 의자)', 150, '방 이름 "약 150석"'), ('강좌실 책상(2인)', round(area(lambda z: '강좌실' in z['name']) / 3.2), '강좌실 3.2 ㎡당 1'),
                ('요리 교실 조리대(4인)', round(area(lambda z: '요리' in z['name']) / 7), '7 ㎡당 1'), ('안내 데스크', 1, '안내·대기'),
                ('대기 의자(벽에 등)', round(area(lambda z: '대기' in z['name']) / 2.5), '2.5 ㎡당 1')]
        seats = 150 + rows[1][1] * 2 + rows[2][1] * 4 + rows[4][1]
        return rows, seats, 0, '13층은 집기 자료 없음 → 넓이로 셈'
    if fl == '14F':
        din = area(lambda z: z['name'] == '직원 식당')
        rows = [('식당 4인 탁자', round(din / 1.5 / 4), '식당 1.5 ㎡당 1석'), ('배식대', 2, '주방 앞 2줄'),
                ('탈의실 사물함', round(area(lambda z: '탈의' in z['name']) / 0.6), '0.6 ㎡당 1'), ('휴게실 소파(3인)', round(area(lambda z: '휴게' in z['name']) / 8), '8 ㎡당 1')]
        seats = rows[0][1] * 4 + rows[3][1] * 3
        return rows, seats, 0, '14층은 집기 자료 없음 → 넓이로 셈'
    if fl == '15F':
        off = area(lambda z: z['kind'] == 'staff' and '점장' not in z['name'])
        big = area(lambda z: '점장' in z['name'])
        rows = [('사무 책상(1인)', round(off / 6), '사무 6 ㎡당 1'), ('회의 탁자(8인)', round(big / 40), '회의실 40 ㎡당 1'), ('점장 책상', 1, '점장실'), ('복합기·서랍장', round(off / 30), '30 ㎡당 1')]
        seats = rows[0][1] + rows[1][1] * 8 + 1
        return rows, seats, 0, '15층은 집기 자료 없음 → 넓이로 셈'
    fnb = area(lambda z: z['kind'] in ('fnb', 'service'))
    per = 1.6 if fl == '16F' else 2.2
    s = round(fnb / per)
    rows = [('식탁·소파 자리', s, f'홀 {per} ㎡당 1석'), ('바 의자', 12 if fl == '17F' else 10, '바 앞 0.6 m 간격'), ('주문·계산대', 3 if fl == '16F' else 1, '식당마다 1')]
    return rows, s + rows[1][1], 0, f'{fl}은 집기 자료 없음 → 넓이로 셈'


# ───── 13층 문화홀 무대 가림검사
def hall13(d):
    z = next(z for z in d['zones'] if '문화홀' in z['name'])
    a, b, c, e = z['g'].bounds
    # 문 = 북쪽(y 65.6). 무대 = 남쪽 끝. 객석은 북쪽 문 쪽.
    stage = (a + 2, c - 2, b + 0.5, b + 3.5)   # 평면 x0,x1,y0,y1
    X0, X1 = 260 + stage[0], 260 + stage[1]
    # json 좌표 = 게임 X, −Z(= 평면 y − 18), z = 층 바닥 위
    Y = lambda y: y - 18
    sc_y = Y(b + 0.6)
    scr = {'모서리': [[260 + (a + c) / 2 - 3.0, sc_y, 1.4], [260 + (a + c) / 2 + 3.0, sc_y, 1.4], [260 + (a + c) / 2 + 3.0, sc_y, 4.8], [260 + (a + c) / 2 - 3.0, sc_y, 4.8]],
           '가운데': [260 + (a + c) / 2, sc_y, 3.1]}
    rows = []
    y0 = b + 5.0
    for i in range(6):   # 계단식 객석 6단(단 0.9 m · 높이 0.3씩)
        rows.append({'이름': f'{i + 1}단', 'x': [260 + a + 1.5, 260 + c - 1.5], 'y': [Y(y0 + i * 0.9), Y(y0 + (i + 1) * 0.9)], '윗면': 0.3 * i})
    blk = {'이름': '13F 문화홀 무대 스크린', '화면': scr, '눈높이': 0.9, '관람석': rows,
           '점': [{'이름': '휠체어(맨 앞 옆)', 'x': 260 + a + 1.0, 'y': Y(y0 - 0.8), 'z': 0.3}],
           '물건': [{'이름': '무대', 'x': [X0, X1], 'y': [Y(stage[2]), Y(stage[3])], 'z': [0.0, 0.6]}]}
    return z, blk, stage, y0


# ───── 그림
COL = dict(lux='#E9D9B8', jew='#E9D0B8', shop='#E2E6EE', store='#D8D8D8', staff='#CFD8CF', service='#D9E7F2', void='#BBBBBB',
           shaft='#9A9A9A', fnb='#F1DCC8', kitchen='#E8C9B5', outdoor='#CFE5C8', wc='#CBE0EA', gal='#F2F0EA', ticket='#E4DCEF',
           cafe='#F1DCC8', lounge='#E6D7E8', look='#EEEADF', culture='#E9E2C9', wall='#55534F', passage='#EEF0F4', media='#D9D4EC')
SKC = dict(stair='#7FA3C9', ev='#8C8C8C', vest='#B7C7D8', wc='#A9CFE0', shaft='#9A9A9A', esc='#C9B07F', hall='#E6E6E6')


def draw(d, F, out):
    fig, ax = plt.subplots(figsize=(14, 12), dpi=110)
    def addg(geom, fc, ec='#444', lw=0.6, z=1):
        gs_ = [geom] if geom.geom_type == 'Polygon' else list(getattr(geom, 'geoms', []))
        for p in gs_:
            if p.geom_type != 'Polygon' or p.is_empty: continue
            ax.add_patch(MP(list(p.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z))
            for h in p.interiors: ax.add_patch(MP(list(h.coords), closed=True, fc='white', ec=ec, lw=lw, zorder=z))
    addg(d['cor'], '#FAFAF7', '#999', 0.4, 0)
    for s in d['sk']: addg(s['g'], SKC.get(s['k'], '#ccc'), '#333', 0.6, 2)
    for z in d['zones']:
        addg(z['g'], COL.get(z['kind'], '#eee'), '#333', 0.7, 1)
        if z['kind'] not in ('shaft', 'void', 'wall') and z['g'].area > 8:
            c = z['g'].representative_point()
            ax.text(c.x, c.y, z['id'].split('-')[1] + '\n' + z['name'][:9], ha='center', va='center', fontsize=6, zorder=5)
    for o in d['openings']:
        for q in ([o['g']] if o['g'].geom_type == 'Polygon' else list(o['g'].geoms)):
            ax.add_patch(MP(list(q.exterior.coords), closed=True, fc='#DDEBF7', ec='#1F5FA8', lw=1.2, ls='--', hatch='//', zorder=3))
            c = q.representative_point(); ax.text(c.x, c.y, '아래층이 보이는\n뚫린 곳(난간 1.2 m)', ha='center', va='center', fontsize=6, color='#1F5FA8', zorder=5)
    for st in d['istairs']:
        addg(st['g'], '#C9A27F', '#5A3B1E', 0.9, 4)
        c = st['g'].representative_point(); ax.text(c.x, c.y, f"안 계단\n{st['width_m']:g} m", ha='center', va='center', fontsize=5.5, zorder=5)
    if d['counter']: addg(d['counter']['g'], '#3A3A3A', '#000', 0.6, 4)
    for p, dd, off in F['hyd']: ax.add_patch(Rectangle((p[0] - 0.4, p[1] - 0.4), 0.8, 0.8, fc='#C8102E', ec='k', lw=0.5, zorder=6))
    for p in F['h_all'][len(F['hyd']):]: ax.add_patch(Rectangle((p[0] - 0.4, p[1] - 0.4), 0.8, 0.8, fc='#FF6A6A', ec='k', lw=0.5, zorder=6))
    for p in F['e_all'][len(F['hyd']):]: ax.add_patch(Circle(p, 0.35, fc='#C8102E', ec='k', lw=0.4, zorder=6))
    for dd in F['fd']: ax.add_patch(Rectangle((dd['x'] - 0.35, dd['y'] - 0.2), 0.7, 0.4, fc='#00A651', ec='k', lw=0.4, zorder=7))
    for dd in F['shaft_d']: ax.add_patch(Rectangle((dd['x'] - 0.45, dd['y'] - 0.15), 0.9, 0.3, fc='#F2C14E', ec='k', lw=0.4, zorder=7))
    a, b, c, e = d['plate'].bounds
    ax.set_xlim(a - 2, c + 2); ax.set_ylim(b - 2, e + 2); ax.set_aspect('equal')
    xt = list(range(int(a) // 10 * 10, int(c) + 10, 10)); yt = list(range(int(b) // 10 * 10, int(e) + 10, 10))
    ax.set_xticks(xt); ax.set_xticklabels([f'{260 + x}' for x in xt], fontsize=7)
    ax.set_yticks(yt); ax.set_yticklabels([f'{18 - y}' for y in yt], fontsize=7)
    ax.set_xlabel('게임 X'); ax.set_ylabel('게임 Z (위 = 북)')
    ax.set_title(f"{d['fl']} {d['name']} — 명세 도면 (빨강 네모 = 소화전함·발신기·소화기 겸용함, 분홍 네모 = 더한 소화전, 빨강 점 = 소화기, 초록 = 피난구 유도등, 노랑 = 샤프트 점검문, 짙은 회색 = 꽉 찬 바깥벽)", fontsize=9)
    ax.grid(alpha=0.15)
    fig.tight_layout(); fig.savefig(out); plt.close(fig)


def draw_wc(fl, out):
    rooms = wc_json(fl)
    fig, axs = plt.subplots(1, 2, figsize=(9, 7), dpi=110)
    for ax, side in zip(axs, ('A', 'B')):
        for r in rooms:
            if not r['곳'].endswith(side): continue
            x0, x1, y0, y1 = r['영역']
            ax.add_patch(Rectangle((x0, -y1), x1 - x0, y1 - y0, fc='#E8F1F5' if r['성별'] == '여' else '#EEF2E8', ec='k', lw=1))
            ax.text((x0 + x1) / 2, -y1 - 0.25, r['성별'], ha='center', fontsize=10)
            for (p, q) in [r['가림벽']]: ax.plot([p[0], q[0]], [-p[1], -q[1]], color='#5B4636', lw=3)
            for s in r.get('세면대', []): ax.add_patch(Rectangle((s[0] - 0.38, -s[1] - 0.26), 0.76, 0.52, fc='#CFC8BC', ec='k', lw=0.5))
            for u in r.get('소변기', []): ax.add_patch(Rectangle((u[0] - 0.2, -u[1] - 0.3), 0.4, 0.6, fc='white', ec='k', lw=0.6))
            for t in r.get('대변기', []): ax.add_patch(Rectangle((t[0] - 0.8, -t[1] - 0.5), 1.6, 1.0, fc='#F7F7F2', ec='k', lw=0.6))
            if r.get('청소칸'):
                c0, c1, c2, c3 = r['청소칸']; ax.add_patch(Rectangle((c0, -c3), c1 - c0, c3 - c2, fc='#BBB', ec='k', lw=0.5))
            ax.plot(r['입구'][0], -r['입구'][1], 'v', color='#00A651', ms=8)
        ax.set_aspect('equal'); ax.autoscale(); ax.margins(0.08)
        ax.set_title(f'{fl} 화장실 {side} (게임 X · Z)', fontsize=10); ax.tick_params(labelsize=7)
    fig.suptitle('명세 좌표로 그림 — 세면대(돌) · 소변기(흰 네모) · 대변기 칸 · 청소칸(회색) · 입구(초록)\n여자 쪽 = 12/18 광수 결정(통로 쪽 반듯하게 + 곡선까지 채움)대로 같은 틀을 0.6 m 뒤로', fontsize=9)
    fig.tight_layout(); tmp = out + '.tmp.png'; fig.savefig(tmp); plt.close(fig)
    L = Image.open(os.path.join(R.R, WCSRC)).convert('RGB'); Rt = Image.open(tmp).convert('RGB')
    h = 900
    L = L.resize((int(L.width * h / L.height), h)); Rt = Rt.resize((int(Rt.width * h / Rt.height), h))
    im = Image.new('RGB', (L.width + Rt.width + 20, h), 'white'); im.paste(L, (0, 0)); im.paste(Rt, (L.width + 20, 0))
    im.save(out, quality=85); os.remove(tmp)


# ───── 명세 글
def spec(fl):
    d = load(fl)
    F = fire(d)
    h, rise = HT[fl]
    below = f'{int(fl[:-1]) - 1}F'
    esc = [s for s in d['sk'] if s['k'] == 'esc']
    evs = [s for s in d['sk'] if s['k'] == 'ev']
    stairs = sorted(set(s['id'] for s in d['sk'] if s['k'] == 'stair'))
    K, lx, mats = T3[fl]
    screen = fl in ('5F', '9F', '13F')
    rows_f, seats, goods, fsrc = furniture(d)
    L = []
    w = L.append
    w(f"# 명세 — {fl} {d['name']}")
    w(f"> 기준: docs/규칙/도면_필수.md · 검사 `python3 tools/도면검사.py lab/gpt/duet3/2F14F/{fl}` · 만든 것: lab/gpt/duet3/2F14F/명세.py (15번, Duet3 12/18) · 평면 = plan_{fl}.json 그대로(안 바꿈)")
    w(f"> 도면 그림: 도면_{fl}.png · 화장실 대조: 대조_{fl}_화장실.jpg")
    w(f"> 광수 OK: 화장실 남녀 벽·배치만 — {WCOK} (광수 확정 22:17) · 화장실 배치 그림 {WCSRC} (광수 그림 OK 12/14 23:32). **그 밖(재질·소방·가구·EV 등급)은 광수 OK 없음** — 회의 안 A로 정한 것.")
    w('')
    w('## 0. 좌표·높이·끼우는 곳 (옆 층·옆 건물 연결)')
    w(f"- 좌표: 평면 m (x 동+, y 북+) → 게임 X = 260 + x, Z = 18 − y. 이 문서 좌표는 게임 X·Z.")
    w(f"- 바닥 높이 {h:g} m · 층 높이 {rise:g} m · 천장(마감) {F['ceil_h']:g} m (위 1.0 m = 설비 공간) · 아래층 {below} 바닥 {HT[below][0]:g} m → 높이 차 {h - HT[below][0]:g} m")
    w(f"- 끼우는 곳(위아래 층 이어짐): 계단 {'·'.join(stairs)} · EV {len(evs)}대 · 화장실 A·B · 샤프트 — 1층 줄과 어긋남 0 (전체_이어짐.json, 12-다 검사).")
    if fl in LINK['다리']:
        w(f"- 옆 건물·중정 다리: {fl}에 다리 {len(LINK['다리'][fl])}개(이어짐 100%) — 다리 바닥 높이 = 이 층 바닥 {h:g} m(높이 차 0).")
    else:
        w(f"- 옆 건물 연결 다리: 이 층엔 없음(다리는 8~12F).")
    w(f"- 뼈대 자료: {d['src']}.")
    w('')
    w('## 1. 전문가 회의 (전문가마다 따로 부른 직원 5명 · 반박 1바퀴 · 안 2개)')
    w(f"- 회의 기록 파일: {MEET}/회의록.md (`python3 tools/meeting.py 2F17F명세 …`로 지시문을 만들고, 전문가마다 따로 직원을 불러 각자 안을 냄 → 진행자 직원이 모아 반박 1바퀴 → 안 A·안 B)")
    w(f"- 참석(각자 따로): 소방·피난 {MEET}/전문가_1_결과.md · 화장실·설비 전문가_2_결과.md · 인테리어·재질·조명 전문가_3_결과.md · 수직이동·동선 전문가_4_결과.md · 폰 3D 속도 전문가_5_결과.md")
    w("- 고른 안 = **안 A(명세 정확 우선)**: 법 근거 숫자로 소방 개수를 세고, 폰은 그리기 20번·삼각형 10만(상한 12만) 안에서 합치기로 맞춤. 안 B(천장 설비를 그림판 점으로)는 폰이 느릴 때 쓰는 뒷길로 남김.")
    w('')
    w('## 2. 방 목록')
    w('| 번호 | 이름 | 영역(게임 X, Z) | 넓이 ㎡ | 바닥 높이 | 쓰임 |')
    w('|---|---|---|---|---|---|')
    for z in d['zones']:
        w(f"| {z['id']} | {z['name']} | {gb(z['g'])} | {z['g'].area:.1f} | {h:g} | {KIND.get(z['kind'], z['kind'])} |")
    w(f"| 복도 | 손님 길(중정 둘레 포함) | {gb(d['cor'])} | {d['cor'].area:.1f} | {h:g} | 사람 길 |")
    for s in d['sk']:
        if s['k'] in ('shaft', 'hall'): continue
        w(f"| 뼈대 {s['id']} | {s['n']} | {gb(s['g'])} | {s['g'].area:.1f} | {h:g} | 뼈대({s['k']}) |")
    w(f"- 층 바닥판 넓이 {d['plate'].area:.0f} ㎡.")
    nw = [z for z in d['zones'] if z['kind'] == 'wall']
    if nw:
        w(f"- 바깥벽 두께(메움) {len(nw)}조각 합 {sum(z['g'].area for z in nw):.1f} ㎡ = 꽉 찬 벽(공간 아님) — 소화기·감지기·스프링클러·가구를 놓지 않고, 소방 셈 넓이에서도 뺌(16번).")
    if any(dd['t'] == 'shaft' for dd in d['skd']):
        cps = [s for s in d['sk'] if 'C-PS' in s['n'] or 'C-PS' in s['id']]
        w(f"- 새 평면(12/18 확정, main d007f0e 뒤): 화장실은 곡선 바깥벽까지 채움·사이 벽 곧게 · 배관 샤프트는 점검문이 수평으로 붙음 · EV 홀은 뒤 바깥벽 끝까지 · C-PS {'이 층에 있음(1~4층만)' if cps else '이 층엔 없음(5층부터 없음)'}.")
    w('')
    w('## 3. 문 목록')
    w('| 번호 | 자리 (X, Z) | 폭 | 종류 | 사이 |')
    w('|---|---|---|---|---|')
    k = 0
    for z in d['zones']:
        if not z['door']: continue
        k += 1
        dd = z['door']
        w(f"| D{k} | {gs(dd['x'], dd['y'])} | {dd['w']:g} | {'미닫이' if dd.get('slide') else '여닫이(방 안쪽으로)'} | {z['name']} ↔ 복도 |")
    TN = {'fire': '방화문(계단·부속실, 닫힘 유지)', 'ev': 'EV 문(평면 문 구멍)', 'wc': '화장실 입구(문 없이 가림벽)'}
    for dd in F['doors']:
        k += 1
        w(f"| D{k} | {gs(dd['x'], dd['y'])} | {dd['w']:g} | {TN[dd['t']]} | 뼈대 ↔ 복도 |")
    for dd in F['shaft_d']:
        k += 1
        w(f"| D{k} | {gs(dd['x'], dd['y'])} | {dd['w']:g} | 배관 샤프트 점검문(갑종 방화 점검문, 평소 잠금, 벽과 수평 · 손님 손잡이 없음 · 문 앞 0.9 m 비움) | 샤프트 ↔ 복도 |")
    w('')
    w('### 3-1. 관 문')
    w('- 이 층에는 영화관 상영관이 없음 → 해당 없음.' + (' 문화홀은 입구 1곳(북쪽) + 무대 옆 비상문은 평면에 없어 계단 A·B 쪽 복도로 나감.' if fl == '13F' else ''))
    w('')
    w('### 3-2. 사람 길')
    w(f"- 걸어 지나가는 곳(매장 사이·뒤 길) 1.8 m 이상 · 주 동선(중정 둘레·EV 홀·{'에스컬 ' if esc else ''}잇는 길) 3.0 m 이상 · 막다른 길 0 (전문가 4가 plan_{fl}.json으로 잼).")
    w(f"- EV 문 앞 기다리는 칸 2.2 m(의자·매대 0){' · 에스컬 끝 비움 3.0 m' if esc else ''} · 소화전함 앞 1.0 m 비움.")
    w("- 손님 줄서기(계산대·카페·식당 입구): 폭 0.9 m 한 줄(약 8명 × 0.6 = 4.8 m) + 결제 앞 1.2 m, 방 안에만(복도 위 금지), 줄 바깥 길 3.5 m(최소 1.8).")
    if fl == '17F':
        w("- 17층 복도 250 ㎡ 중 211 ㎡가 3.0 m가 안 됨 → 라운지 층이라 1.8 m 기준을 씀(평면 그대로, 13장에 적음).")
    w('')
    w('## 4. 에스컬레이터·엘리베이터' if esc else '## 4. 엘리베이터 (이 층엔 자동계단 없음)')
    w('| 것 | 자리 | 규격 |')
    w('|---|---|---|')
    if esc:
        hd = h - HT[below][0]
        for s in esc:
            w(f"| 에스컬레이터 {s['id']} | {gb(s['g'])} | 교차형(X자, 광수 승인 docs/dept/승인/평면_2026-12-11_에스컬레이터.md) · 높이 차 {hd:g} m ({below}→{fl}) · 경사 30° · 디딤 폭 1.0 m(한 대 바깥 폭 1.6) · 기계 길이 {esc_len(hd):.2f} m · 속도 0.5 m/s · 옆 사람 통로 1.8 m 이상(끝 비움 3.0) · 자동운전 + 입구 표시등(초록 화살표 / 빨강 X) |")
    for s in evs:
        sp = evspec(s['id'], s['n'])
        st = evstops(s['id'], s['n'])
        doorw = [dd['w'] for dd in F['doors'] if dd['t'] == 'ev' and s['g'].distance(Point(dd['x'], dd['y'])) < 0.5]
        w(f"| EV {s['id']} {s['n']} | {gb(s['g'])} | {sp[0]} {sp[1]} · 카 {sp[3]} m · 문 폭 {sp[2]:g} m(평면 문 구멍 {doorw[0] if doorw else '—'}) · 멈춤: {' · '.join(st)} |")
    if not esc:
        w(f"- {fl}에는 위아래로 움직이는 계단 기계가 없음 — 오르내리는 길은 EV·계단뿐.")
    w("- EV 인승은 승강로 크기로 정한 명세 등급(전문가 4). 3D 코드(a19 lift18.js)는 손님 18·15·17인승, 화물 24인승으로 다름 — 코드는 안 고침, 13장에 적음.")
    w('')
    w('## 5. 화장실 (광수 확정 틀 — 크기는 그 층 그대로, 배치 규칙만 따름)')
    dis = [s for s in d['sk'] if s['k'] == 'wc' and '장애인' in s['n']] + [z for z in d['zones'] if '장애인' in z['name']]
    w('| 곳 | 영역 | 여 칸 | 남 대변 | 남 소변 | 장애인 | 세면대 여/남 | 어린이 소변기/세면대 |')
    w('|---|---|---|---|---|---|---|---|')
    w('| A(서) | 남 X 269.0~272.4, Z −47.6~−54.6 · 여 X 272.4~275.2, Z −47.6~−55.9 | 6 | 4 | 5 | 아래 장애인실 | 2 / 3 | 1 / 1 |')
    w('| B(동) | 남 X 327.6~331.0, Z −47.6~−54.6 · 여 X 324.8~327.6, Z −47.6~−55.9 | 6 | 4 | 5 | 아래 장애인실 | 2 / 3 | 1 / 1 |')
    for x in dis:
        gg = x['g']; nm = x.get('n') or x.get('name')
        w(f"| {nm} | {gb(gg)} ({gg.area:.1f} ㎡) | — | — | — | 1실(변기 1 · 세면대 1 · 기저귀대 1) | 1 | — |")
    w('- 12/18 광수 결정 "통로 쪽 반듯하게 + 곡선까지 채움": 여자 화장실 앞 0.6 m(Z −47.0~−47.6)가 없어지고 문이 남자와 같은 줄(Z −47.6), 뒤는 곡선 바깥벽까지 채움(여 A 넓이 26.5 ㎡). 광수 12/14 승인 틀(여 칸 6·세면대 2·가림벽)을 **모양·간격 그대로 0.6 m 뒤로** 옮김(맨 뒤 칸 끝 Z −55.9) — 새 평면 16개 층 모두 방 안에 들어감(삐져나옴 0.0 m). 남자 쪽은 그대로.')
    extra = [z for z in d['zones'] if z['kind'] == 'wc' and '남·여' in z['name']]
    for z in extra:
        w(f"| {z['name']} | {gb(z['g'])} ({z['g'].area:.1f} ㎡) | 통째 1곳 | — | — | — | — | — |")
    w('- 세면대: 입구 쪽 한 줄 — 입구 가림벽(두께 0.16, 높이 2.1) 뒷면에 붙인 돌 상판(깊이 0.52, 높이 0.80, #CFC8BC). 남 3개(앞 1개 어린이 높이 0.65), 여 2개.')
    w('- 남: 서쪽(B는 동쪽) 벽에 소변기 5(맨 앞 1개 어린이 소변기) — 소변기 칸막이 깊이 0.45 · 틈 0.3 · 위 1.7 · 간격 0.9. 방 폭 3.4라 가운데 섬(등 맞댄 소변기 두 줄) 못 넣음 → 벽 줄 마주 봄(광수 272, 22:16·22:17 허락).')
    w('- 남: 맞은 벽 대변기 칸 4(칸 1.0 × 1.6, 문 0.7 안여닫이 + 빈칸 표시등 #2FBF5A / 쓰는 중 #D93A3A), 줄 끝 청소칸(0.7)에 붙여 빈 곳 없이. 화장실 통로(소변기 앞 ↔ 칸 앞) 1.33 m.')
    w('- 여: 동쪽(B는 서쪽) 벽 칸 6, 벽 끝부터 빈 곳 없이(문 0.7 안여닫이 + 빈칸 표시등), 화장실 칸 앞 통로 1.2 m.')
    w('- 장애인·가족 화장실: 변기(옆벽에서 0.45, 높이 0.40~0.45) · 고정 손잡이 L(옆벽, 높이 0.65) · 접는 손잡이(반대쪽 0.75) · 세면대(위 0.85, 아래 비움 0.65) · 휠체어 도는 원 지름 1.5 · 비상벨 2(높이 0.75 · 바닥 0.2) · 기저귀대(접이) — 미닫이 문(전문가 2).')
    if extra:
        w(f"- {fl} 서·동 추가 '화장실(남·여)' 방(4.4 × 4.35): 광수 그림 없음 → 광수 OK 전까지 칸막이 없이 서쪽 = 남, 동쪽 = 여로 통째(회의 추천, 13장 질문). 기구 좌표는 광수 그림 뒤에 넣음(json 블록엔 안 넣음).")
    if fl == '6F':
        w('- 6F(아동층): 남·여 칸 1개씩 어린이 보조 변좌 + 발판(전문가 2).')
    w('- 바닥 = 밝은 돌 M2 #CFC8BC 반광(디자인 기준서 12/11), 벽 = #EDE8DF 무광 타일.')
    w('')
    w('```json 화장실')
    w(json.dumps(wc_json(fl), ensure_ascii=False))
    w('```')
    w('(좌표 = 게임 X, −Z. lab/gpt/in/R13/화장실/좌표_B1_17F.md "1~10F" 표 그대로 — 이 층 방도 같은 자리(12-다 이어짐 검사 어긋남 0).)')
    w('')
    w('### 5-1. 광수 그림 대조')
    w('| 곳 | 광수 그림 | 대조 그림 | 광수 OK |')
    w('|---|---|---|---|')
    w(f"| 화장실 A·B | {WCSRC} | 대조_{fl}_화장실.jpg | 배치 그림 12/14 23:32 OK · 이 층 대조 그림은 아직 안 보여 줌 |")
    w('')
    w('## 6. 재질표 (색·마감·3D 값 — 공용 6재질: 무광 r 0.9 · 반광 r 0.5 · 유광 r 0.2 · 반광 금속 r 0.35 m 0.9 · 유리 r 0.05 · 발광)')
    w('| 곳 | 색 | 마감 | 질감 | roughness | metalness | 폰 |')
    w('|---|---|---|---|---|---|---|')
    for face, col, fin, tex in mats:
        m = MAT6[fin]
        w(f"| {face} | {col} | {m[0]} | {tex} | {m[1]} | {m[2]} | 그림 없이 꼭짓점 색(무늬는 색 얼룩), 공용 재질 {m[0]} 하나로 합침 |")
    w('| 화장실 바닥 | #CFC8BC | 반광 | 밝은 돌(M2) | 0.5 | 0.0 | 공용 반광, 뼈대와 합침 |')
    w('| 화장실 칸막이 | #EDE8DF | 무광 | HPL 판 | 0.9 | 0.0 | 칸막이 한 덩어리로 합침 |')
    w('| 소화전함·발신기 | #C8102E | 유광 | 철판 도장 | 0.2 | 0.0 | 벽 부착물끼리 합쳐 그리기 1번 |')
    w('| 유도등 | #00A651 | 발광 | 아크릴 빛판 | 1.0 | 0.0 | 빛 재질(조명 계산 없음) |')
    w('| EV 문·홀 벽 | #B9BBBD | 헤어라인 | 스테인리스 | 0.35 | 0.9 | 공용 금속 |')
    if esc:
        w('| 에스컬 유리 난간 | #DDE8EA | 유광 | 투명 유리 | 0.05 | 0.0 | 공용 유리(투명 0.25) |')
    if fl == '7F':
        w('| 아치 데크 바닥 | #9C8A74 | 무광 | 야외 나무 데크 | 0.9 | 0.0 | 공용 무광 |')
    if screen:
        w('| 스크린 | #111317 | 유광 | 검은 판(꺼졌을 때) | 0.2 | 0.0 | 켤 때 영상 그림판 1장 |')
    w('')
    w('## 7. 조명')
    w(f"- 바탕 빛 {K}K ({KCOL[K]}) · 밝기 {lx} lx · 폰에서는 진짜 빛 대신 반구빛 1개(색 {KCOL[K]}) + 해 1개, 밝기는 노출값으로.")
    if fl in ('11F', '12F'):
        w('- 전시: 유화 150~200 lx · 종이·천 작품 50 lx, 트랙 스포트 3500K(자외선 없는 LED).')
    if fl in ('7F', '16F'):
        w(f"- 식탁 위 펜던트 2700K · 식탁 면 {500 if fl == '7F' else 300} lx.")
    if fl == '13F':
        w('- 문화홀: 3000K · 300 lx, 상영 때 객석 통로 발밑등 1 lx 남김.')
    w('- 비상조명: 바닥 1 lx 이상, 11층 위는 60분(아래 20분) — 따로 회로.')
    w('')
    w('## 8. 스크린·영상' if screen else '## 8. 영상·전광판')
    if fl == '5F':
        w('- 화면 목록: 나이키(5F-02) 매장 안 러닝 영상 화면 1.6 × 0.9 m 1곳(집기_5F.json 화면 1, 벽 걸이, 아래 끝 바닥 위 1.5 m).')
        w('- 트는 것: 5F_러닝_영상.mp4(달리는 사람 풍경, 글씨·로고 없음 — 제미나이로 그림 → Flow로 영상, 아직 안 만듦), 끌 때는 5F_러닝_정지.png 한 장.')
        w('- 그림은 제미나이로, 짧은 글씨만 코드로.')
    elif fl == '9F':
        w('- 화면 목록: TV 진열 벽 화면 4.0 × 2.25 m 2곳(가전 매장 안쪽 벽) · 매장 진열 TV 화면 1.4 × 0.8 m 진열대마다.')
        w('- 트는 것: 9F_TV벽_영상.mp4(자연 풍경, 글씨 없음 — 제미나이로 그림 → Flow로 영상, 아직 안 만듦), 진열 TV는 9F_TV_정지.png 한 장.')
        w('- 그림(로고·포스터)은 제미나이로, 짧은 글씨만 코드로.')
    elif fl == '13F':
        z, blk, stage, y0 = hall13(d)
        cx = 260 + (z['g'].bounds[0] + z['g'].bounds[2]) / 2
        w(f"- 화면 목록: 문화홀 무대 스크린 6.0 × 3.4 m (가운데 X {cx:.2f}, 남쪽 끝 무대 위, 아래 끝 바닥 위 1.4 m) — 강연 자료·작은 공연 영상.")
        w('- 트는 것: 13F_문화홀_대기.png(대기 화면 그림, 제미나이로) · 13F_문화홀_소개.mp4(Flow, 아직 안 만듦). 글씨는 코드로만.')
        w(f"- 무대: 남쪽 끝 X {260 + stage[0]:.2f}~{260 + stage[1]:.2f}, 깊이 3.0, 높이 0.6. 객석 6단(단 0.9 m, 0.3 m씩 높아짐), 맨 앞 줄은 무대에서 1.5 m.")
        w('')
        w('```json 가림검사')
        w(json.dumps(blk, ensure_ascii=False))
        w('```')
        w('(좌표 = 게임 X, −Z, z = 13층 바닥 위. 객석 눈높이 → 스크린 네 모서리·가운데 선이 무대 상자에 안 걸리는지 검사기 영6이 봄.)')
    else:
        w('- 이 층엔 영상 거는 판이 없음 → 해당 없음. 간판 글씨만 코드로, 그림은 제미나이로.')
    w('')
    w('## 9. 가구·좌석 (수량)')
    w('| 물건 | 수량 | 근거 |')
    w('|---|---|---|')
    for nm, n, src in rows_f:
        w(f'| {nm} | {n} | {src} |')
    w(f"- 좌석 수(앉을 자리 최대): {seats}석. ({fsrc})")
    w('- 의자 놓는 법: 가운데 의자는 등 맞댄 한 쌍, 그 밖은 벽에 등. 사람 길 위 의자 0(EV 문 앞 2.2 m' + (' · 에스컬 앞 3 m' if esc else '') + ').')
    w('- 공용 함수 다시 쓰기(재사용): 화장실 기구 = 모든 층 같은 틀 그대로 씀 · 매장 집기 = 매장집기.py(14번) 결과 · 소방 부착물 = 모든 층 같은 겸용함 모양.')
    w('')
    w('## 10. 소방·피난 (셈 = 회의 안 A · 전문가 1 규칙, 이 층 평면으로 직접 셈)')
    w('| 설비 | 수 | 셈 |')
    w('|---|---|---|')
    w(f"| 옥내소화전(겸용함: 소화전 + 발신기·비상벨 + 소화기) | {len(F['h_all'])} | 계단 방화문 옆 {len(F['hyd'])}곳 먼저 + 수평 25 m 원으로 빈 곳 채움 {len(F['h_all']) - len(F['hyd'])}곳 (못 덮은 점 {F['h_left']}) |")
    w(f"| 소화기 | {len(F['e_all']) + len(F['big_closed']) + F['k_ext']} | 보행 20 m(직선 15 m로 줄여 셈) 덮기 {len(F['e_all'])}(겸용함 안 {len(F['hyd'])} 포함{', 복도에서 안 닿아 매장 안 벽 ' + str(F['e_room']) if F['e_room'] else ''}) + 33 ㎡ 넘는 막힌 방 {len(F['big_closed'])} + 주방 K급 {F['k_ext']} |")
    w(f"| 스프링클러 헤드 | {F['spr']} | 3.2 m 격자(10.24 ㎡당 1) × 천장 덮는 넓이 {F['spr_area']:.0f} ㎡, 주방 후드는 자동소화 따로 |")
    w(f"| 연기 감지기 | {F['smoke']} | 천장 {F['ceil_h']:g} m → {F['det_a']} ㎡당 1, 방마다 최소 1 |")
    w(f"| 열 감지기(주방) | {F['heat']} | 정온식 70 ㎡당 1 |")
    w(f"| 비상벨·발신기 | {len(F['h_all'])} | 겸용함 안(수평 25 m) |")
    w(f"| 피난구 유도등 | {F['exit_lights']} | 계단·부속실 방화문 위 1.5 m↑, 초록 #00A651 |")
    w(f"| 통로 유도등 | {F['path_lights']} | 복도 길이 약 {F['cor_len']:.0f} m ÷ 20 m, 꺾인 곳 더함, 바닥 위 1 m↓ |")
    w(f"| 비상조명 | {F['em']} | 천장 8 m 격자(64 ㎡당 1) — 바닥 1 lx |")
    w(f"| 휴대용 비상조명 | {F['portable']} | 대규모점포 기준 보행 50 m마다 3개 |")
    if d['fcomp']:
        cs = d['fcomp'].get('구획', [])
        w(f"| 방화구획 | {len(cs)} (11·12층 위아래 한 구획씩) | " + ' · '.join(f"{c['name']} {c['area_m2']:,.0f} ㎡ ≤ {c['기준_m2']:,} ㎡ {'O' if c.get('ok') else 'X'}" for c in cs) + " — 평면 json fire_compartments 그대로 |")
    else:
        w(f"| 방화구획 | {F['comp']} | 바닥판 {d['plate'].area:.0f} ㎡ ÷ {F['limit']:,} ㎡({'10층 아래 1,000 × 3(스프링클러)' if F['limit'] == 3000 else '11층 위 불연 마감 500 × 3'}) |")
    if d['fcomp']:
        n_esc = 2 * len(esc) if fl == '11F' else 0
        w(f"| 방화셔터 | {n_esc + (1 if d['fshut'] else 0)} | 서·동 구획 사이 다리 가운데 1곳(쪽문 0.9){f' + 10↔11층 에스컬 구멍 둘레 {n_esc}' if n_esc else ' · 11↔12층 에스컬·뚫린 곳은 한 구획 안이라 셔터 없음'} |")
    elif esc:
        w(f"| 방화셔터 | {2 * len(esc)} | 에스컬 구멍(4 × 15) 둘레 2단 강하(연기 1.8 m까지 → 열에 완전), 셔터 선 아래 0.6 m 띠 진열 금지 · 구획선 셔터 옆 쪽문 0.9 |")
    else:
        w('| 방화셔터 | 0 | 이 층은 층 사이 큰 구멍 없음, 구획선은 방화문 |')
    w(f"| 방화문 | {len(F['fd'])} | 계단·부속실 문(닫힘 유지, 자동 닫힘) |")
    w(f"| 제연 | 부속실 {len([s for s in d['sk'] if s['k'] == 'vest'])} | 부속실 급기 가압(차압 40 Pa, 문 여는 힘 110 N 이하) + 거실 배연창: 바닥의 1/100 이상, 천장 0.9 m 안(바깥벽 위 띠) |")
    w('')
    w(f"- 2방향 피난: 계단 {'·'.join(sorted(F['stairs']))} ({len(F['stairs'])}곳). 방 문에서 서로 다른 계단 2곳까지 직선 거리 가장 먼 곳 = {F['worst']:.1f} m ({F['worst_room']}). 막다른 길 0. (직선 거리로 잼 — 길 따라 걷는 거리는 더 김.)")
    w('- 벽 부착물(소화전함·발신기·비상벨·설비함)은 문 열린 폭 + 0.3 m 밖: 여닫이 문은 경첩 쪽 = 문 구멍 끝 + 문 폭 + 0.3, 반대쪽 = 문 구멍 끝 + 0.3, 미닫이 = 문짝 밀리는 길이 + 0.3. 겸용함(0.75 × 1.3 × 0.18, 바닥 0.3 띄움) 앞 1.0 m 바닥 비움.')
    w('| 겸용함 | 자리 (X, Z) | 옆 방화문 (X, Z) · 폭 | 문 가운데에서 떨어진 거리 |')
    w('|---|---|---|---|')
    for i, (p, dd, off) in enumerate(F['hyd'], 1):
        w(f"| H{i} | {gs(*p)} | {gs(dd['x'], dd['y'])} · {dd['w']:g} | {off:.3f} m (= {dd['w'] / 2:g} + {dd['w']:g} + 0.3 + 0.375) |")
    for i, p in enumerate(F['h_all'][len(F['hyd']):], len(F['hyd']) + 1):
        w(f"| H{i} | {gs(*p)} | (복도 벽, 문 없음) | — |")
    w('')
    if d['openings'] or d['istairs'] or d['counter'] or d['fcomp']:
        w('### 10-1. 2개 층 미술관: 뚫린 곳·안 계단·매표 (평면 json 그대로 옮김, 안 바꿈)')
        if d['openings']:
            w('| 뚫린 곳 | 영역(게임 X, Z) | 넓이 ㎡ | 가장자리 |')
            w('|---|---|---|---|')
            for o in d['openings']:
                w(f"| {o['n']} | {gb(o['g'])} | {o['g'].area:.1f} | {o['edge']} · 유리 난간 #DDE8EA 높이 1.2 m, 아래 0.1 m 걸레받이(물건 안 떨어지게) |")
            w('- 뚫린 곳 = 이 층 바닥 없음 → 스프링클러·감지기·가구 셈에서 뺌(아래층 천장 높이 = 2개 층, 그 방 헤드·감지기는 아래층에서 셈). 난간 쪽 1.0 m 비움(사람 길).')
        if d['istairs']:
            w('| 안 계단 | 모양 | 폭 | 영역(게임 X, Z) | 단 | 손잡이·난간 | 쓰임 |')
            w('|---|---|---|---|---|---|---|')
            for st in d['istairs']:
                w(f"| {st['id']} {st['name']} | {st.get('shape', '')} | {st['width_m']:g} m | {gb(st['g'])} | {st.get('rise', '')} · 디딤 {st.get('tread', '')} | {st.get('rail', '')} | {st.get('what', '')} |")
            w('- 안 계단은 관람 길이지 피난 계단이 아님 — 피난은 바깥 계단(계단실) 그대로. 재질: 디딤판 #9A9590 회색 콘크리트(반광), 미끄럼 막이 줄 #2B2D30, 난간 유리 #DDE8EA + 손잡이 #6E6A64 반광 금속.')
        if d['counter']:
            w(f"- 매표 카운터: {d['counter']['n']} · {gb(d['counter']['g'])} · {d['counter']['g'].area:.1f} ㎡ · 높이 1.05 m(휠체어 쪽 0.75 m 한 칸) · 상판 #F4F3EF 무광, 앞판 #2B2D30 무광. 앞 줄 서기 띠 1줄(폭 0.9 m)은 복도와 따로.")
        if d['evac_max'] is not None:
            w(f"- 피난 거리(평면 json): 가장 먼 방 → 가까운 바깥 계단 {d['evac_max']:g} m · 기준: {d['evac_rule']}")
        if d['fcomp']:
            w(f"- 방화 구획 설명(평면 json): {d['fcomp'].get('note', '')}")
        w('')
    w('## 11. 폰 속도 (계산)')
    tri_base = 25000
    nfur = sum(n for _, n, _ in rows_f)
    rest = tri_base + nfur * 110 + F['spr'] * 12 + (F['smoke'] + F['heat'] + F['em'] + F['path_lights'] + len(F['e_all'])) * 16 + 50 * 80 + 60 * 60
    gr = 25.0   # 상품을 3D로 그리는 반경(m). 25 m 안 = 상품 약 40%. 넘치면 반경을 줄임(넓이 비례).
    while gr > 10 and rest + int(goods * 0.4 * (gr / 25) ** 2 * 8) > 110000: gr -= 1
    frac = 0.4 * (gr / 25) ** 2
    tri = rest + int(goods * frac * 8)
    w(f"- 층 하나 그리기 ≤ 20번: 뼈대 8 · 화장실 0(뼈대와 합침) · 집기 3 · 상품 4(인스턴스) · 소방 2(천장 1 + 벽 1) · 사람 1 · 글씨 1 · 움직임 1.")
    w(f"- 삼각형 약 {tri / 10000:.1f}만 (계산: 뼈대 2.5만 + 가구 {nfur} × 110 + 상품 {goods} × {frac * 100:.0f}%({gr:g} m 안) × 8 + 스프링클러 {F['spr']} × 12 + 감지기·등·소화기 × 16 + 화장실 기구 0.4만 + 사람 0.4만) — 목표 10만, 상한 12만.")
    if gr < 25:
        w(f"- 상품이 많아 25 m로는 12만을 넘음 → 이 층은 상품 3D 반경을 {gr:g} m로 줄임(그 밖은 선반 앞면 그림 한 장, 카메라 2 m 움직일 때만 다시 셈).")
    if tri > 120000:
        w('- 반경을 10 m까지 줄여도 12만을 넘음 → 안 B(천장 설비를 그림판 점으로)를 이 층에 씀.')
    w('- 같은 물건 여러 개 = 인스턴스(색은 setColorAt), 다 다른 모양 = 재질별 합치기, 반사 그림(PMREM) 1장 공유' + (' · 유광 반사는 2F 바닥만' if fl == '2F' else '') + '.')
    w('')
    w('## 12. 검사표')
    w('| # | 검사 | 결과 |')
    w('|---|---|---|')
    w(f"| 1 | 평면 json 안 바꿈 | O (읽기만) |")
    w(f"| 2 | 화장실 좌표 = 광수 승인 좌표(여자 쪽은 12/18 광수 결정대로 통째 0.6 m 뒤로) | O |")
    w(f"| 3 | 소화전 25 m 덮기 | {'O' if F['h_left'] == 0 else 'X 못 덮은 점 ' + str(F['h_left'])} |")
    w(f"| 4 | 소화기 직선 15 m 덮기 | {'O' if F['e_left'] == 0 else 'X 못 덮은 점 ' + str(F['e_left'])} |")
    w(f"| 5 | 2방향 피난(계단 2곳 이상) | {'O' if len(F['stairs']) >= 2 else 'X'} ({len(F['stairs'])}곳) |")
    w(f"| 6 | 폰 삼각형 12만 이하 | {'O' if tri <= 120000 else 'X'} ({tri / 10000:.1f}만, 계산) |")
    w(f"| 7 | 전문가마다 따로 부른 직원 회의 | O ({MEET}/회의록.md) |")
    w(f"| 8 | 도면검사.py | 도면검사_결과.md |")
    w('')
    w('## 13. 가안·미확인 (광수 확인 몫)')
    w('- 광수 OK 없음: 재질·조명·소방 개수·가구 수·EV 등급 — 회의 안 A로 정함. 화장실 배치만 광수 OK.')
    w('- EV 등급: 명세(승강로 크기) vs a19 lift18.js 숫자가 다름 — 어느 쪽으로 둘지 광수 확인. 비상용·화물 1,600 kg은 추정 등급.')
    if int(fl[:-1]) >= 11:
        w('- 평면 바꿔야 할 수도 있음(안 바꿈): 11층 위로 가는 계단 W1·E1·W2·E2에 부속실이 없음 — 특별피난계단 대상인지 법 원문 확인 필요(전문가 1).')
    if extra:
        w(f"- {fl} 추가 화장실(남·여) 칸막이: 광수 그림 없음 → 칸막이·문 나눔 해도 되는지 광수 확인(전문가 2 안: 남 대1·소2·세면1 / 여 칸3·세면1).")
    if fl in ('13F', '14F', '15F', '16F'):
        w('- 13~16층 화물 EV 앞·옆 걷는 길 폭이 딱 1.80 m(경계값) — 대차 1.2 × 0.8 이하만(전문가 4).')
    if fl in ('11F', '12F', '13F', '14F', '15F'):
        w('- 11~15층 1.8 m 길이 세 덩어리로 끊겨 보임 — EV 홀·계단으로 이어지는지 다시 볼 것(전문가 4).')
    w('- 법 원문 못 봄: ' + ('에스컬 기준 숫자, ' if esc else '') + '장애인 화장실 숫자, 여 칸 ≥ 남 대+소(이 틀은 여 12 < 남 18 — 광수 승인 틀이라 안 바꿈).')
    w('- 소화기 보행 20 m는 직선 15 m로 줄여 셈, 2방향 피난 거리도 직선 — 길 따라 잰 값 아님.')
    w(f"- 실사 그림 없음(14장) — 부장이 제미나이로 만들어 이 폴더에 넣을 예정(16번). Duet은 아래 지시문만 유지.")
    w('')
    w('## 14. 실사 그림')
    w(f"- 아직 없음: 부장이 제미나이로 `{fl}_실사_<번호>.jpg`를 만들어 넣을 예정(16번). 아래 글을 제미나이 채팅에 그대로 넣으면 됨(16:9, 사람 얼굴·실제 브랜드 없음).")
    pal = ', '.join(f'{f} {c} {t}' for f, c, _, t in mats)
    w(f"  1. 위에서 본 1장(도면 방향, 북쪽 위): \"백화점 {fl} {d['name']} 층을 바로 위에서 내려다본 실사 그림, 북쪽이 위, 가운데 둥근 중정, 서·동 코어(계단·EV·화장실), 재질: {pal}, 조명 {K}K, 16:9\"")
    big = sorted([z for z in d['zones'] if z['kind'] not in ('shaft', 'void', 'store', 'staff', 'wc', 'wall', 'passage')], key=lambda z: -z['g'].area)[:2]
    for i, z in enumerate(big, 2):
        w(f"  {i}. 주요 공간: \"백화점 {fl} '{z['name']}' 안을 사람 눈높이에서 본 실사 그림, {KIND.get(z['kind'], '')}, 넓이 {z['g'].area:.0f} ㎡, 재질: {pal}, 조명 {K}K · {lx} lx, 16:9\"")
    out = os.path.join(H, fl)
    open(os.path.join(out, f'명세_{fl}.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    draw(d, F, os.path.join(out, f'도면_{fl}.png'))
    draw_wc(fl, os.path.join(out, f'대조_{fl}_화장실.jpg'))
    return dict(fl=fl, hyd=len(F['h_all']), spr=F['spr'], tri=tri, worst=F['worst'], h_left=F['h_left'], e_left=F['e_left'])


if __name__ == '__main__':
    for fl in (sys.argv_keep or FLS):
        r = spec(fl)
        print(r)
