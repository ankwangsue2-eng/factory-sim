# 14층 v1 정식 도면 — 직원 시설 층(식당·휴게·탈의). 광수 결정(12/22 02:51~02:52): 진행자 안 가 + 샤워실 뺌
#   안 가 = 서쪽 여성 구역 / 동쪽 남성 구역, 식당 8인 긴 탁자 9 + 창가 16 = 86석 + 휠체어 2,
#   휴게 2(서) = 여성 수면 3 + 수유 부스 / 휴게 2(동) = 남성 수면 4, 휴게 1(서) = 커피 / (동) = 안마, 사물함 104칸
#   샤워 2칸씩 뺌 → 그 자리에 세면대 2석 + 여분 사물함 8칸(여·남 같음, 장애인 화장실 배관 벽 옆)
# 바탕 = 지금 게임 판 a26 floor-14F.json(읽기만, a25와 같은 파일 — 직원 EV W3·E3·직원 EV 홀 들어간 판)
#   a26에서 바뀐 14층 = 유리 띠(building.js GLASS_F에 13 추가, 남쪽 멈춤 y 49.049/49.538) · 계단 W2·E2 꼭대기 14(stair1910.js) → 검사.py가 대조
# 유리 = 유리 가능 지도(lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json) 파랑 = 유리, 빨강·주황 = 막힌 벽(15층 v3·v4와 같은 원칙,
#   lab/gpt/in/15F/3D변경메모_유리.md). 안쪽 벽은 유리 아님. 사람 0명(가구만)
# 바탕 자료: lab/gpt/in/14F/도면_진행자_v2/plan14.py(안 가 가구·문), /home/claude/review/회의/14F직원층/진행자_결과.md
# 좌표 = 평면(m) x, y (위 = 북). 게임 X = 260 + x, Z = 18 − y
# 흐름: 14F_v1_안.py → 14F_v1_안.json → 14F_v1_검사.py → 14F_v1_검사결과.json → 14F_v1_그림.py
import json, os, math
import numpy as np
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union, linemerge

REPO = '/home/claude/factory-sim/'
OUT = REPO + 'lab/gpt/in/14F/도면/'
SRC = REPO + 'lab/gpt/a26/src/layout20/floor-14F.json'
A = json.load(open(SRC))
MAPF = REPO + 'lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json'
MAP = json.load(open(MAPF))['층']['14']
_MP = np.array([[m[0], m[1]] for m in MAP])
def view(x, y):
    i = int(((_MP - (x, y)) ** 2).sum(1).argmin()); d = float(((_MP[i] - (x, y)) ** 2).sum() ** 0.5)
    if d > 0.45: raise SystemExit(f'지도 점과 너무 멂 {x:.2f},{y:.2f} {d:.2f}')
    return MAP[i][2], MAP[i][3]
def poly(p):
    if isinstance(p[0][0], (int, float)): return Polygon(p).buffer(0)
    return unary_union([poly(q) for q in p])
def rnd(g): return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]

Z = {}
for i, z in enumerate(A['zones']):
    zid = A['zoneIDs'][i]; g = poly(z[2])
    Z[zid] = Z[zid].union(g) if zid in Z else g
WALLFILL = unary_union([poly(z[2]) for z in A['zones'] if z[0] == 'wall'])
PLATE = poly(A['plate'])

# ---------------- 칸(방) — 모든 칸에 용도 ----------------
ROOMS = {}
def room(n, g, kind, use, src, zid=None):
    ROOMS[n] = dict(g=g, kind=kind, use=use, src=src, zid=zid)
room('직원 식당', Z['14F-07'], 'dining', '직원 식당 — 8인 긴 탁자 9(3×3) + 창가 1인 카운터 16 = 86석 + 휠체어 2, 동쪽 벽 ㄷ자 자율 배식 → 남동 퇴식창, 출구 2(D5·E1)', '안 가', '14F-07')
room('주방', Z['14F-15'], 'kitchen', '주방(전기 전용) — 후드 6.0 m 아래 취반기·국솥·틸팅 팬·인덕션, 배식 보온대·세척 줄·냉장·냉동, 자동소화·K급 소화기', '안 가', '14F-15')
room('휴게실 2(서) 여성 수면·수유', Z['14F-09'], 'rest', '여성 수면 리클라이너 3 + 수유 부스 1(커튼) + 담요장, 곡면 바깥 유리(암막 블라인드)', '안 가', '14F-09')
room('휴게실 2(동) 남성 수면', Z['14F-05'], 'rest', '남성 수면 리클라이너 4 + 담요장, 곡면 바깥 유리(암막 블라인드)', '안 가', '14F-05')
room('휴게실 1(서) 커피', Z['14F-11'], 'lounge', '커피·짧은 쉼 — 붙박이 벤치 4명·작은 탁자 2·탕비(정수기·전자레인지·냉장고)', '안 가', '14F-11')
room('휴게실 1(동) 안마', Z['14F-04'], 'lounge', '안마·발 쉼 — 안마의자 2·2인 소파 + 발 받침·정수기', '안 가', '14F-04')
room('여직원 탈의실', Z['14F-13'], 'locker_w', '여직원 탈의실 — 사물함 64칸 + 여분 8칸, 긴 의자 3, 화장대 6석, 세면대 2석(옛 샤워 자리), 탈의 부스 2, 가림벽', '안 가 + 샤워 뺌', '14F-13')
room('남직원 탈의실', Z['14F-02'], 'locker_m', '남직원 탈의실 — 사물함 40칸 + 여분 8칸, 긴 의자 2, 세면 거울 4석, 세면대 2석(옛 샤워 자리), 탈의 부스 1, 가림벽', '안 가 + 샤워 뺌', '14F-02')
room('장애인·가족 화장실 1(서)', Z['14F-10'], 'wc', '장애인·가족 화장실(미닫이)', '그대로', '14F-10')
room('장애인·가족 화장실 2(동)', Z['14F-03'], 'wc', '장애인·가족 화장실(미닫이)', '그대로', '14F-03')
room('직원 EV 홀(서)', Z['14F-SW'], 'evhall', '직원 EV W3 타는 곳 — 카드 문, 끝 바깥 유리, 벤치 2·분리수거함 2·화분(15층 v4와 같음)', 'a25·a26 칸', '14F-SW')
room('직원 EV 홀(동)', Z['14F-SE'], 'evhall', '직원 EV E3 타는 곳 — 카드 문, 끝 바깥 유리, 벤치 2·분리수거함 2·화분(15층 v4와 같음)', 'a25·a26 칸', '14F-SE')
SK = {}
SIDE = {'A': '서', 'B': '동', 'W2': '서', 'E2': '동', 'W3': '서', 'E3': '동', 'DS·PS-W': '서', 'DS·PS-E': '동'}
for kind, cid, name, pp in A['cores']:
    s = SIDE.get(cid, '')
    if kind == 'stair': key = f'계단 {cid}'
    elif kind == 'vest': key = f'{name} {cid}'
    elif kind == 'hall': key = name
    elif kind == 'shaft': key = f'설비·배관 샤프트({s})'
    elif cid in ('W2', 'E2'): key = f'화물 EV {cid}'
    elif cid in ('W3', 'E3'): key = f'직원 EV {cid}'
    else: key = f'{name}({s})'
    g = poly(pp)
    if key in SK: SK[key]['g'] = SK[key]['g'].union(g)
    else: SK[key] = dict(g=g, kind=kind, id=cid)
for v in SK.values(): v['g'] = v['g'].buffer(0.002).buffer(-0.002)
CORE_USE = {'계단 A': '피난 계단 A(1~17층·옥상)', '계단 B': '피난 계단 B(1~17층·옥상)',
            '계단 W2': '피난 계단 W2 — 14층이 꼭대기(올라가는 계단 0, 아래로만), 위 구멍 둘레 난간 1.2 m', '계단 E2': '피난 계단 E2 — 14층이 꼭대기(올라가는 계단 0, 아래로만), 위 구멍 둘레 난간 1.2 m',
            '서쪽 EV 홀': '고객 EV 홀(서) — 15층과 같은 꾸밈(벤치 3·분리수거함 2·화분) + 끝 유리, 직원 층 안내판', '동쪽 EV 홀': '고객 EV 홀(동) — 15층과 같은 꾸밈 + 끝 유리, 주방 뒷문 앞 비움',
            '직원 EV W3': '직원 EV W3(1~15층)', '직원 EV E3': '직원 EV E3(1~15층)', '화물 EV W2': '화물 EV(16층까지)', '화물 EV E2': '화물 EV(16층까지)'}
for k, v in SK.items():
    v['use'] = CORE_USE.get(k, {'vest': '부속실(방화문)', 'ev': '승강기', 'wc': '화장실', 'shaft': '설비·배관 샤프트(동쪽 = 주방 덕트 전용 칸)' if '동' in k else '설비·배관 샤프트'}.get(v['kind'], k))
    if v['kind'] == 'stair': v['top'] = 14 if v['id'] in ('W2', 'E2') else 17
HALLS = {k: v['g'] for k, v in SK.items() if v['kind'] == 'hall'}
_taken = unary_union(list(Z.values()) + [poly(c[3]) for c in A['cores']])
CORR = PLATE.difference(_taken).buffer(-0.005).buffer(0.005)
if CORR.geom_type != 'Polygon': CORR = max(CORR.geoms, key=lambda g: g.area)
room('직원 복도', CORR, 'corridor', 'U자 직원 복도(중정 둘레) — 손님 안 옴, 중정 쪽 유리 + 창 보는 벤치, 남쪽 팔 a24 라운지 그대로', 'a26 판에서 계산')

# ---------------- 바깥벽 나누기(유리 / 겉 유리 띠 + 안 막힌 벽 / 막힌 벽 / 중정) ----------------
VIEW_ROOMS = {'직원 식당', '휴게실 2(서) 여성 수면·수유', '휴게실 2(동) 남성 수면', '직원 EV 홀(서)', '직원 EV 홀(동)', '직원 복도'}
def where(pt):
    for n, r in ROOMS.items():
        if r['g'].buffer(0.001).contains(pt): return n
    for n, s in SK.items():
        if s['g'].buffer(0.001).contains(pt): return n
    if WALLFILL.buffer(0.001).contains(pt): return None
    return None
ring = list(PLATE.exterior.coords)
if not PLATE.exterior.is_ccw: ring = ring[::-1]
pieces = []
for (x0, y0), (x1, y1) in zip(ring[:-1], ring[1:]):
    L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    if L < 1e-6: continue
    n = max(1, int(L / 0.1) + 1); nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    for i in range(n):
        a = (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); b = (x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n)
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); sp = None
        for dd in (0.3, 0.6, 0.9, 1.2):
            sp = where(Point(m[0] + nx * dd, m[1] + ny * dd))
            if sp: break
        pieces.append([a, b, sp])
for i, pc in enumerate(pieces):
    if pc[2] is None and i > 0: pc[2] = pieces[i - 1][2]
def cls(a, b, sp):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    cat, side = view(mx, my)
    why = {'막힘': '경사 지붕·지붕 테두리 띠에 막힘', '사생활': '아래층 사생활'}.get(cat, '')
    if sp == '직원 복도' and side == '안쪽':
        return ('glass_court', '중정 쪽 유리(파랑 — 중정 너머 보임)') if cat == '가능' else ('wall_court', f'중정 쪽 막힌 벽({why})')
    if cat != '가능': return 'wall_ext', f'막힌 벽 — {why}({sp or "벽 메움"})'
    if sp in HALLS: return 'glass_ext', f'{sp} 끝 유리'
    if sp in VIEW_ROOMS: return 'glass_ext', f'{sp} 바깥 유리'
    return 'skin_ext', f'겉 유리 띠 + 안 막힌 벽({sp or "벽 메움"})'
segs = []
for a, b, sp in pieces:
    k, lb = cls(a, b, sp)
    ra, rb = [round(a[0], 3), round(a[1], 3)], [round(b[0], 3), round(b[1], 3)]
    if segs and segs[-1]['kind'] == k and segs[-1]['label'] == lb and segs[-1]['pts'][-1] == ra: segs[-1]['pts'].append(rb)
    else: segs.append(dict(kind=k, label=lb, pts=[ra, rb]))
if len(segs) > 1 and segs[0]['kind'] == segs[-1]['kind'] and segs[0]['label'] == segs[-1]['label']:
    segs[0]['pts'] = segs[-1]['pts'][:-1] + segs[0]['pts']; segs.pop()
EXT = []
for s in segs:
    ls = LineString(s['pts']).simplify(0.01)
    pts = [[round(x, 3), round(y, 3)] for x, y in ls.coords]
    w = dict(kind=s['kind'], a=pts[0], b=pts[-1], pts=pts, len=round(ls.length, 2), label=s['label'])
    if s['kind'] in ('glass_ext', 'glass_court'): w['sill'] = 0.10; w['sill_note'] = '턱 0.10 m'
    if s['kind'] == 'skin_ext': w['note'] = '겉(바깥 면) = 유리 띠(16·17층과 같은 3D 띠), 안쪽 0.3 m 뒤 = 막힌 벽(불투명 뒷판 #3E4247) — 화장실·코어·주방은 안 보임'
    EXT.append(w)
EXT_LINE = unary_union([LineString(w['pts']) for w in EXT])

# ---------------- 문 ----------------
DOORS = []
def door(x, y, o, w, frm, to, swing=None, slide=False, label='', exit=False, double=False, new=None, kind='door'):
    DOORS.append(dict(dkind=kind, x=x, y=y, o=o, w=w, frm=frm, to=to, swing=swing, slide=slide, double=double, exit=exit, label=label, new=new))
door(40.0, 65.6, 'h', 1.8, '직원 복도', '직원 식당', None, slide=True, exit=True, label='식당 D5 자동 양미닫이 1.8 (화재 때 열림 고정)')
door(30.4, 65.6, 'h', 1.2, '직원 복도', '직원 식당', None, slide=True, exit=True, label='식당 둘째 출구 E1 자동 미닫이 1.2 (새로, 화재 때 열림 고정)', new=1)
door(43.7, 67.9, 'v', 0.9, '직원 식당', '주방', 'E', label='주방 문 D10 0.9 (옮김, 자동 닫힘, 주방 쪽으로 열림)', new=2)
door(43.7, 66.6, 'v', 1.4, '직원 식당', '주방', None, label='퇴식창 1.4 (벽 구멍 높이 0.85~1.8, 문 아님)', new=2, kind='hatch')
door(50.7, 69.1, 'v', 1.0, '주방', '동쪽 EV 홀', 'E', exit=True, label='주방 뒷문 방화문 1.0 (옮김 — EV 문 정면 피함, 평소 닫힘)', new=3)
door(15.6, 60.3, 'h', 1.6, '직원 복도', '여직원 탈의실', 'S', double=True, label='여 탈의실 D9 1.6 (양여닫이)')
door(63.4, 52.49, 'v', 1.8, '직원 복도', '남직원 탈의실', 'E', double=True, label='남 탈의실 D1 1.8 (양여닫이)')
door(10.25, 62.6, 'h', 1.8, '직원 복도', '휴게실 1(서) 커피', 'S', double=True, label='휴게실 1(서) 문 1.8 (양여닫이)')
door(69.75, 62.6, 'h', 1.8, '직원 복도', '휴게실 1(동) 안마', 'S', double=True, label='휴게실 1(동) 문 1.8 (양여닫이)')
door(8.47, 65.6, 'h', 0.9, '직원 복도', '휴게실 2(서) 여성 수면·수유', 'N', label='휴게실 2(서) 문 0.9 (잠금 없음)')
door(71.55, 65.6, 'h', 0.9, '직원 복도', '휴게실 2(동) 남성 수면', 'N', label='휴게실 2(동) 문 0.9 (잠금 없음)')
door(8.5, 62.6, 'h', 0.9, '직원 복도', '직원 EV 홀(서)', 'S', label='직원 EV 홀(서) 카드 문 0.9 (a26 그대로)')
door(71.5, 62.6, 'h', 0.9, '직원 복도', '직원 EV 홀(동)', 'S', label='직원 EV 홀(동) 카드 문 0.9 (a26 그대로)')
door(16.6, 56.26, 'v', 1.0, '직원 복도', '장애인·가족 화장실 1(서)', None, slide=True, label='장애인 화장실 1 미닫이 1.0')
door(63.4, 56.02, 'v', 1.0, '직원 복도', '장애인·가족 화장실 2(동)', None, slide=True, label='장애인 화장실 2 미닫이 1.0')
TY = {'wc': '화장실 문', 'ev': 'EV 문', 'fire': '방화문', 'shaft': '샤프트 점검문'}
for X_, Zg, a_, w_, t_, rm_ in A['doors']:
    if rm_ != 'core': continue
    x_, y_ = round(X_ - 260, 3), round(18 - Zg, 3)
    o = 'h' if abs(math.sin(a_)) < 0.5 else 'v'
    lb = f'{TY[t_]} {w_} (그대로)'
    if t_ == 'ev' and abs(y_ - 59.6) < 0.01: lb = f'직원 EV 문 {w_} (a26 그대로)'
    if t_ == 'fire':
        if (x_, y_) in ((6.0, 49.0), (74.0, 49.0)): lb = f'방화문 {w_} — 계단 {"W2" if x_ < 40 else "E2"}(14층 꼭대기, 아래로만)'
        elif (x_, y_) in ((8.0, 48.275), (72.0, 48.275)): lb = f'방화문 {w_} — 계단 {"W2" if x_ < 40 else "E2"} 부속실 입구'
        elif abs(y_ - 67.8) < 0.01: lb = f'방화문 {w_} — 계단 {"A" if x_ < 40 else "B"}'
        else: lb = f'방화문 {w_} — 계단 {"A" if x_ < 40 else "B"} 쪽 부속실·비상 승강장'
    door(x_, y_, o, w_, '코어', '코어', None, slide=t_ in ('ev', 'shaft'), label=lb, exit=t_ == 'fire')
STAIR_DOORS = [(21.2, 67.8), (58.8, 67.8), (6.0, 49.0), (74.0, 49.0)]   # 계단 A·B·W2·E2 문(부속실 → 계단). W2·E2는 아래로 내려가는 피난 계단

# ---------------- 가구 ----------------
OBJ = []
H = dict(cook=0.9, steel=0.9, sink=0.9, cold=1.9, ext=0.6, serve=0.9, rail=0.9, sign=1.6, equip=0.9, plant=1.2, bench=0.45, sofa=0.8, table_r=0.72,
         massage=1.2, recliner=1.0, booth=2.0, locker=1.8, benchL=0.45, vanity=0.75, stool=0.75, screen=1.8, table=0.74, chair=0.85, wheel=0.0, counter=1.05, hood=0.6)
def add(rm, label, kind, x0, y0, x1, y1, col, seat=0, new=None, **kw):
    o = dict(room=rm, label=label, kind=kind, box=[round(x0, 3), round(y0, 3), round(x1, 3), round(y1, 3)], h=H.get(kind, 0.9), col=col, seat=seat, new=new)
    o.update(kw); OBJ.append(o); return o
# ---------- 주방(전기 전용) ----------
K = '주방'
add(K, '배기 후드 6.0×1.15 (자동소화장치 노즐, 천장 아래 2.0~2.6 m)', 'hood', 43.75, 76.35, 49.75, 77.5, '#B9BBBD', ceil=True, z0=2.0)
for a, b, t in [(43.8, 44.4, '전기 취반기 3단'), (44.45, 45.05, '전기 취반기 3단'), (45.15, 46.15, '회전 국솥 150 L'), (46.2, 47.2, '회전 국솥 150 L'),
                (47.3, 48.5, '틸팅 팬 80 L'), (48.6, 49.6, '인덕션 레인지 2구')]:
    add(K, t, 'cook', a, 76.5, b, 77.35, '#8E9396')
add(K, '콤비 오븐 10단(응축형)', 'cook', 49.85, 75.75, 50.65, 76.6, '#8E9396')
add(K, '배식 보온대(식당 배식대와 등 맞댐)', 'steel', 43.75, 68.6, 44.5, 75.4, '#B9BBBD')
add(K, '조리원 손 씻는 곳', 'sink', 43.75, 75.5, 44.25, 75.95, '#9FB3C0')
add(K, '퇴식 받는 선반', 'steel', 43.75, 65.7, 44.55, 67.3, '#B9BBBD')
add(K, '롤러 컨베이어·잔반통', 'steel', 44.6, 65.65, 47.9, 66.35, '#B9BBBD')
add(K, '애벌 세척 싱크', 'sink', 47.95, 65.65, 49.3, 66.35, '#9FB3C0')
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
# 소화기: 벽(또는 섬 끝) 걸이 — v1에서 냉장고·컨베이어 뒤 자리를 피해 옮김
for x, y, t, where_ in [(43.83, 76.15, 'K', '서쪽 벽, 조리 줄 끝'), (46.75, 73.52, 'K', '작업대 섬 북쪽 끝 걸이'), (43.83, 68.48, 'A', '서쪽 벽, D10 옆'), (50.57, 69.8, 'A', '동쪽 벽, 뒷문 옆')]:
    add(K, ('K급 소화기' if t == 'K' else 'ABC 소화기') + f'({where_})', 'ext', x - 0.12, y - 0.12, x + 0.12, y + 0.12, '#F2C200' if t == 'K' else '#C8102E', tag=t, wall=True)
# ---------- 식당 ----------
F = '직원 식당'
add(F, '자율 배식대 6.8 m(밥·국·반찬4·김치·샐러드)', 'serve', 42.95, 68.6, 43.7, 75.4, '#D8C7A8')
add(F, '식판·수저·물컵 대', 'steel', 41.9, 76.05, 43.65, 76.65, '#B9BBBD')
add(F, '줄 막대(높이 0.9, 끝 트임)', 'rail', 41.8, 68.0, 41.86, 75.7, '#5B7894')
add(F, '정수기 2', 'steel', 33.2, 65.65, 34.8, 66.2, '#B9BBBD')
add(F, '손 씻는 곳 2', 'sink', 37.2, 65.65, 38.6, 66.15, '#9FB3C0')
add(F, '오늘 메뉴 화면(배식대 위 벽)', 'sign', 43.55, 71.4, 43.7, 72.6, '#33475B', wall=True)
rows = (68.7, 71.4, 74.1); tabs = [(29.9, 32.3), (33.3, 35.7), (36.7, 39.1)]; offs = (-0.9, -0.3, 0.3, 0.9)
wheel = []
for r, cy in enumerate(rows):
    for t, (a, b) in enumerate(tabs):
        add(F, '8인 긴 탁자 240×80(애쉬)', 'table', a, cy - 0.4, b, cy + 0.4, '#D8C7A8')
        cx = (a + b) / 2
        for s in (-1, 1):
            for k, o in enumerate(offs):
                x = cx + o; y = cy + s * 0.625
                if t == 0 and k == 0 and s == -1 and r in (0, 1): wheel.append((x, y)); continue
                add(F, '의자', 'chair', x - 0.22, y - 0.22, x + 0.22, y + 0.22, '#5B7894' if (k + r) % 2 == 0 else '#CDB89A', seat=1)
for x, y in wheel:
    add(F, '휠체어 자리(의자 뺌)', 'wheel', x - 0.35, y - 0.3, x + 0.35, y + 0.3, '#FFFFFF', seat=1, mark=True)
DIN = ROOMS['직원 식당']['g']
def wally(x): return LineString([(x, 60), (x, 80)]).intersection(DIN).bounds[3]
xs = [30.0 + i * (39.9 - 30.0) / 6 for i in range(7)]
for a, b in zip(xs[:-1], xs[1:]):
    ya = min(wally(a), wally(b)) - 0.08
    add(F, '창가 1인 카운터(깊이 45, 높이 105)', 'counter', a, ya - 0.45, b, ya, '#D8C7A8')
_ctr = [o for o in OBJ if o['kind'] == 'counter']
for i in range(16):
    x = 30.3 + i * 0.6
    y = min(o['box'][1] for o in _ctr if o['box'][0] < x + 0.19 and o['box'][2] > x - 0.19) - 0.03 - 0.19   # 카운터 아래 끝에서 3 cm 띄움
    add(F, '창가 높은 의자', 'stool', x - 0.19, y - 0.19, x + 0.19, y + 0.19, '#4A4F55', seat=1)
# ---------- 고객 EV 홀(서·동) = 15층과 같은 꾸밈 ----------
for hall, xa, face in (('서쪽 EV 홀', 28.75, 'W'), ('동쪽 EV 홀', 50.75, 'E')):
    xb = xa + 0.5
    if face == 'W':
        items = [('분리수거함 3칸', 'equip', 65.75, 66.65), ('화분', 'plant', 66.78, 67.22), ('벤치 3인(애쉬 + 방석)', 'bench', 67.3, 69.1),
                 ('벤치 3인(애쉬 + 방석)', 'bench', 71.7, 73.5), ('벤치 3인(애쉬 + 방석)', 'bench', 73.6, 75.4), ('분리수거함 3칸', 'equip', 75.55, 76.45)]
    else:   # 주방 뒷문(68.6~69.6) 앞 비움 → 벤치 셋을 북쪽으로 붙임
        items = [('분리수거함 3칸', 'equip', 65.75, 66.65), ('화분', 'plant', 66.78, 67.22), ('벤치 3인(애쉬 + 방석)', 'bench', 69.85, 71.65),
                 ('벤치 3인(애쉬 + 방석)', 'bench', 71.7, 73.5), ('벤치 3인(애쉬 + 방석)', 'bench', 73.6, 75.4), ('분리수거함 3칸', 'equip', 75.55, 76.45)]
    for lab, kd, y0, y1 in items:
        x0, x1 = (xa, xb)
        if kd == 'equip': x0, x1 = (xa + 0.05, xb) if face == 'W' else (xa, xb - 0.05)
        if kd == 'plant': x0, x1 = (xa + 0.06, xa + 0.5) if face == 'W' else (xa, xa + 0.44)
        add(hall, lab, kd, x0, y0, x1, y1, {'equip': '#7E8B6A', 'plant': '#7E9270', 'bench': '#DCD3C3'}[kd], seat=3 if kd == 'bench' else 0,
            cushion='#6E7A86' if kd == 'bench' else None, face=face)
add('서쪽 EV 홀', '안내판 "14F 직원 식당·휴게·탈의"', 'sign', 29.15, 69.6, 29.3, 71.2, '#5B7894', wall=True)
# ---------- 직원 EV 홀(서·동) — 15층 v4와 같은 꾸밈(벤치 2·분리수거함 2·화분 1) ----------
def addx(rm, label, kind, x0, y0, x1, y1, col, mirror=False, **kw):
    if mirror: x0, x1 = 80 - x1, 80 - x0
    return add(rm, label, kind, x0, y0, x1, y1, col, **kw)
for mir, rm in ((False, '직원 EV 홀(서)'), (True, '직원 EV 홀(동)')):
    addx(rm, '벤치 3인(애쉬 + 방석)', 'bench', 4.4, 62.05, 6.2, 62.55, '#DCD3C3', mir, seat=3, cushion='#6E7A86')
    addx(rm, '벤치 3인(애쉬 + 방석) — 끝 유리 앞', 'bench', 4.1, 60.2, 4.6, 61.95, '#DCD3C3', mir, seat=3, cushion='#6E7A86')
    addx(rm, '분리수거함 3칸', 'equip', 6.35, 62.1, 7.25, 62.55, '#7E8B6A', mir)
    addx(rm, '분리수거함 3칸', 'equip', 8.05, 59.65, 8.95, 60.1, '#7E8B6A', mir)
    addx(rm, '화분', 'plant', 4.12, 59.65, 4.56, 60.09, '#7E9270', mir)
# ---------- W2·E2 계단 꼭대기 표지 ----------
for mir in (False, True):
    addx(f'계단 {"E2" if mir else "W2"}', '표지 "이 계단은 14층까지 — 15~17층·옥상은 A·B 계단"', 'sign', 4.2, 49.02, 5.2, 49.06, '#2E7D32', mir, wall=True)
# ---------- 휴게실 1(서) 커피 · (동) 안마 ----------
R = '휴게실 1(서) 커피'
add(R, '붙박이 벤치(4명, 세이지 방석)', 'sofa', 9.1, 60.35, 12.9, 60.9, '#8FA58C', seat=4)
for cx in (10.0, 11.9): add(R, '작은 탁자 Ø50', 'table_r', cx - 0.25, 61.05, cx + 0.25, 61.55, '#D8C7A8')
add(R, '탕비(정수기·전자레인지·냉장고)', 'steel', 13.4, 60.35, 14.45, 61.75, '#B9BBBD')
R = '휴게실 1(동) 안마'
add(R, '안마의자(전용 회로)', 'massage', 65.65, 60.4, 66.4, 61.7, '#3F4448', seat=1)
add(R, '안마의자(전용 회로)', 'massage', 66.65, 60.4, 67.4, 61.7, '#3F4448', seat=1)
add(R, '2인 소파 + 발 받침', 'sofa', 67.75, 60.35, 69.15, 61.15, '#8FA58C', seat=2)
add(R, '정수기', 'steel', 70.4, 60.35, 70.95, 60.85, '#B9BBBD')
# ---------- 휴게실 2(서) 여성 수면·수유 · (동) 남성 수면 ----------
R = '휴게실 2(서) 여성 수면·수유'
add(R, '수유 부스 160×160(커튼·1인 소파·작은 냉장고)', 'booth', 5.0, 65.65, 6.6, 67.25, '#F1E4E8')
for a, b in ((6.1, 6.9), (7.1, 7.9), (8.1, 8.9)): add(R, '전동 리클라이너(펼침 170)', 'recliner', a, 67.45, b, 69.15, '#6B7F86', seat=1)
add(R, '담요장', 'steel', 8.4, 69.4, 9.0, 69.8, '#CFC6B6')
R = '휴게실 2(동) 남성 수면'
for a, b in ((73.1, 73.9), (72.1, 72.9), (71.1, 71.9)): add(R, '전동 리클라이너(펼침 170)', 'recliner', a, 67.45, b, 69.15, '#6B7F86', seat=1)
add(R, '전동 리클라이너(펼침 170)', 'recliner', 73.3, 65.75, 75.0, 66.55, '#6B7F86', seat=1)
add(R, '담요장', 'steel', 71.0, 69.4, 71.6, 69.8, '#CFC6B6')
# ---------- 탈의실 ----------
def locker_run(rm, x0, y0, x1, y1, faces, label, new=None):
    L = max(x1 - x0, y1 - y0); cols = round(L / 0.3)
    return add(rm, f'{label} {cols * faces}열 × 2단 = {cols * faces * 2}칸', 'locker', x0, y0, x1, y1, '#D8D5CF', lockers=cols * faces * 2, faces=faces, new=new)
W = '여직원 탈의실'
locker_run(W, 8.05, 50.7, 8.55, 55.5, 1, '사물함 벽 줄')
locker_run(W, 11.0, 51.0, 12.0, 53.4, 2, '사물함 섬(등 맞댐)')
for x0, y0 in ((9.6, 51.2), (9.6, 53.1), (13.0, 51.2)): add(W, '긴 의자 160×40', 'benchL', x0, y0, x0 + 0.4, y0 + 1.6, '#CDBB9C', seat=3)
add(W, '화장대 6석(거울·드라이어)', 'vanity', 16.1, 50.8, 16.6, 54.8, '#CDBB9C')
for i in range(6):
    y = 51.13 + i * 0.67; add(W, '화장대 의자', 'stool', 15.6, y - 0.18, 15.96, y + 0.18, '#4A4F55', seat=1)
add(W, '가림벽 높이 1.8(전신 거울)', 'screen', 14.4, 58.55, 16.6, 58.65, '#EEEAE2')
add(W, '유니폼 반납함', 'equip', 8.1, 57.0, 8.9, 57.6, '#5B7894')
add(W, '탈의 부스 2(커튼)', 'booth', 9.2, 57.1, 11.2, 58.1, '#F1E4E8')
# 샤워 2칸 뺀 자리(광수 12/22) — 장애인 화장실 배관 벽(x 14.07) 옆: 세면대 2석 + 여분 사물함
add(W, '세면대 2석(거울, 옛 샤워 자리)', 'sink', 13.5, 55.3, 14.05, 56.6, '#9FB3C0', new=4)
locker_run(W, 13.55, 56.7, 14.05, 57.9, 1, '여분 사물함(일용직·협력사, 옛 샤워 자리)', new=4)
M = '남직원 탈의실'
locker_run(M, 71.45, 50.7, 71.95, 53.7, 1, '사물함 벽 줄')
locker_run(M, 68.0, 51.0, 69.0, 52.5, 2, '사물함 섬(등 맞댐)')
add(M, '긴 의자 160×40', 'benchL', 70.0, 51.0, 70.4, 52.6, '#CDBB9C', seat=3)
add(M, '긴 의자 160×40', 'benchL', 66.6, 51.0, 67.0, 52.6, '#CDBB9C', seat=3)
add(M, '가림벽 높이 1.8', 'screen', 64.55, 51.3, 64.65, 53.9, '#EEEAE2')
add(M, '세면 거울 4석', 'vanity', 66.4, 59.8, 69.2, 60.3, '#CDBB9C')
add(M, '유니폼 반납함', 'equip', 71.1, 57.0, 71.9, 57.6, '#5B7894')
add(M, '탈의 부스 1(커튼)', 'booth', 69.4, 57.6, 70.4, 58.6, '#E3EAF1')
add(M, '세면대 2석(거울, 옛 샤워 자리)', 'sink', 65.97, 55.0, 66.52, 56.3, '#9FB3C0', new=5)
locker_run(M, 65.97, 56.4, 66.47, 57.6, 1, '여분 사물함(일용직·협력사, 옛 샤워 자리)', new=5)
# ---------- 중정 쪽 유리 앞 창 보는 벤치(15층 v3과 같은 방식) ----------
COURT = [w for w in EXT if w['kind'] in ('glass_court', 'wall_court')]
CLINE = unary_union([LineString(w['pts']) for w in COURT])
def court_top(xa, xb):
    g = CLINE.intersection(box(xa, 55.0, xb, 64.0))
    return max(y for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for _, y in ln.coords)
def court_x(side, y0, y1):
    g = CLINE.intersection(box(15 if side == '서' else 55, y0, 25 if side == '서' else 65, y1))
    xs_ = [x for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for x, _ in ln.coords]
    return max(xs_) if side == '서' else min(xs_)
C_ = '직원 복도'
for x0 in (30.6, 32.6, 45.6, 47.6):
    y0 = round(court_top(x0, x0 + 1.8) + 0.05, 3)
    add(C_, '창 보는 벤치 3인(애쉬 + 방석) — 중정 유리 앞', 'bench', x0, y0, x0 + 1.8, y0 + 0.5, '#DCD3C3', seat=3, cushion='#6E7A86', face='S', new=6)
for x0 in (29.95, 49.61):
    y0 = round(court_top(x0, x0 + 0.44) + 0.05, 3)
    add(C_, '화분 — 중정 유리 앞', 'plant', x0, y0, x0 + 0.44, y0 + 0.44, '#7E9270', new=6)
for side in ('서', '동'):
    xc = court_x(side, 51.0, 53.5)
    xa, xb = (xc - 0.55, xc - 0.05) if side == '서' else (xc + 0.05, xc + 0.55)
    add(C_, '창 보는 벤치 2인(애쉬 + 방석) — 중정 유리 앞(다리)', 'bench', xa, 51.5, xb, 52.7, '#DCD3C3', seat=2, cushion='#6E7A86', face='E' if side == '서' else 'W', new=6)
for o in OBJ:
    if o['room'] not in ROOMS and o['room'] not in SK: raise SystemExit('방 이름 없음: ' + o['room'])

# ---------------- 통로·비움(검사.py가 가구·벽 침범을 셈) ----------------
AISLE = []
def aisle(name, b, minw, room_=None, **kw): AISLE.append(dict(name=name, box=[round(v, 3) for v in b], minw=minw, room=room_, **kw))
CH_Y = lambda r, s: rows[r] + s * (0.625 + 0.22)    # 의자 바깥 끝
aisle('식당 남쪽 가로 큰 통로(정수기·손 씻는 곳 앞 ↔ 첫 줄 의자)', (29.4, 66.25, 41.7, 67.75), 1.5, '직원 식당', skip=['휠체어'])
aisle('식당 동쪽 세로 큰 통로(탁자 ↔ 줄 막대)', (39.15, 66.25, 41.75, 76.0), 2.1, '직원 식당')
aisle('배식 줄 칸(줄 막대 ↔ 배식대, 25명)', (41.9, 68.0, 42.9, 76.0), 0.9, '직원 식당')
aisle('탁자 줄 사이 1(의자 뒤 지나는 길)', (29.4, CH_Y(0, 1) + 0.005, 39.1, CH_Y(1, -1) - 0.005), 1.0, '직원 식당', skip=['휠체어'])
aisle('탁자 줄 사이 2(의자 뒤 지나는 길)', (29.4, CH_Y(1, 1) + 0.005, 39.1, CH_Y(2, -1) - 0.005), 1.0, '직원 식당')
_st = min(o['box'][1] for o in OBJ if o['kind'] == 'stool' and o['room'] == F)
aisle('셋째 줄 ↔ 창가 높은 의자 통로', (29.9, CH_Y(2, 1) + 0.005, 39.1, _st - 0.005), 1.2, '직원 식당')
aisle('주방: 배식 보온대 ↔ 작업대 섬(카트 길)', (44.5, 68.6, 46.0, 75.4), 1.5, '주방')
aisle('주방: 작업대 섬 ↔ 냉장·소독고', (47.5, 69.6, 49.85, 75.7), 1.2, '주방')
aisle('주방: 조리 줄 앞', (44.55, 73.7, 49.8, 76.35), 1.2, '주방')
aisle('주방: 세척 줄 앞', (44.6, 66.7, 49.3, 67.5), 0.8, '주방')
aisle('여 탈의실: 벽 사물함 ↔ 긴 의자', (8.55, 50.7, 9.6, 55.5), 1.0, '여직원 탈의실')
aisle('여 탈의실: 섬 사물함(서) ↔ 긴 의자', (10.0, 51.0, 11.0, 54.7), 1.0, '여직원 탈의실')
aisle('여 탈의실: 섬 사물함(동) ↔ 긴 의자', (12.0, 51.0, 13.0, 53.4), 1.0, '여직원 탈의실')
aisle('여 탈의실: 세면대·여분 사물함 앞', (12.4, 55.3, 13.5, 57.9), 1.0, '여직원 탈의실')
aisle('여 탈의실: 휠체어 도는 곳 Ø1.5', (9.2, 55.55, 10.7, 57.05), 1.5, '여직원 탈의실')
aisle('남 탈의실: 벽 사물함 ↔ 긴 의자', (70.4, 50.7, 71.45, 53.7), 1.0, '남직원 탈의실')
aisle('남 탈의실: 섬 사물함(서) ↔ 긴 의자', (67.0, 51.0, 68.0, 52.6), 1.0, '남직원 탈의실')
aisle('남 탈의실: 섬 사물함(동) ↔ 긴 의자', (69.0, 51.0, 70.0, 52.6), 1.0, '남직원 탈의실')
aisle('남 탈의실: 세면대·여분 사물함 앞', (66.52, 55.0, 67.6, 57.6), 1.0, '남직원 탈의실')
aisle('남 탈의실: 휠체어 도는 곳 Ø1.5', (67.5, 53.0, 69.0, 54.5), 1.5, '남직원 탈의실')
aisle('EV 문 앞 대기·피난 길(서, 2.2 m 비움)', (26.3, 65.65, 28.5, 76.6), 1.5, '서쪽 EV 홀')
aisle('EV 문 앞 대기·피난 길(동, 2.2 m 비움)', (51.5, 65.65, 53.7, 76.6), 1.5, '동쪽 EV 홀')
aisle('주방 뒷문 앞 비움(동쪽 EV 홀)', (50.7, 68.6, 51.7, 69.6), 0.9, '동쪽 EV 홀')
aisle('직원 EV 문 앞 2.2 m 비움(서)', (6.35, 59.6, 7.75, 61.8), 1.4, '직원 EV 홀(서)')
aisle('직원 EV 문 앞 2.2 m 비움(동)', (72.25, 59.6, 73.65, 61.8), 1.4, '직원 EV 홀(동)')
aisle('직원 EV 홀 카드 문 → EV 길(서)', (7.8, 60.15, 9.0, 62.6), 0.9, '직원 EV 홀(서)')
aisle('직원 EV 홀 카드 문 → EV 길(동)', (71.0, 60.15, 72.2, 62.6), 0.9, '직원 EV 홀(동)')
aisle('휴게 2(서): 문 → 리클라이너 앞', (6.7, 65.65, 8.95, 67.4), 0.9, '휴게실 2(서) 여성 수면·수유')
aisle('휴게 2(동): 문 → 리클라이너 앞', (71.05, 66.6, 73.25, 67.4), 0.8, '휴게실 2(동) 남성 수면')
aisle('복도 서쪽 팔(a24 라운지 앞 → W2 부속실)', (8.05, 47.6, 20.0, 49.45), 1.8, '직원 복도')
aisle('복도 동쪽 팔(a24 라운지 앞 → E2 부속실)', (60.0, 47.6, 71.95, 49.45), 1.8, '직원 복도')
_cb = [o for o in OBJ if '중정 유리 앞' in o['label'] and o['box'][1] > 58]
CB_Y1 = max(o['box'][3] for o in _cb)
aisle('중정 창 벤치 앞 통로 1.8 m(북쪽 복도)', (29.9, CB_Y1 + 0.02, 50.1, CB_Y1 + 1.82), 1.8, '직원 복도')
aisle('복도 북쪽(코어 앞, 북쪽 벽 앞 비움)', (14.5, 63.75, 65.5, 65.55), 1.2, '직원 복도')

# ---------------- 안쪽 벽(선) ----------------
INNER = []
def wall(a, b, label): INNER.append(dict(kind='wall', a=[round(a[0], 3), round(a[1], 3)], b=[round(b[0], 3), round(b[1], 3)], label=label))
OPEN = [LineString([(26.3, 65.6), (29.3, 65.6)]), LineString([(50.7, 65.6), (53.7, 65.6)])]     # EV 홀 ↔ 복도 트임(a26 그대로)
base = [r['g'] for n, r in ROOMS.items() if n != '직원 복도'] + [s['g'] for s in SK.values()]
lines = unary_union([g.boundary for g in base])
lines = lines.difference(EXT_LINE.buffer(0.03)).difference(unary_union(OPEN).buffer(0.03))
lines = linemerge(lines) if lines.geom_type == 'MultiLineString' else lines
for ln in (lines.geoms if hasattr(lines, 'geoms') else [lines]):
    ln = ln.simplify(0.01)
    if ln.length < 0.05: continue
    c = list(ln.coords)
    for a, b in zip(c[:-1], c[1:]):
        if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 > 0.02: wall(a, b, '칸 경계 벽(그대로, 유리 아님)')
def dline(d):
    return LineString([(d['x'] - d['w'] / 2, d['y']), (d['x'] + d['w'] / 2, d['y'])]) if d['o'] == 'h' else LineString([(d['x'], d['y'] - d['w'] / 2), (d['x'], d['y'] + d['w'] / 2)])
DCUT = unary_union([dline(d).buffer(0.02, cap_style=2) for d in DOORS if d['dkind'] == 'door'])   # 퇴식창은 벽을 자르지 않음(허리 높이 구멍)
_W = []
for w in INNER:
    g = LineString([w['a'], w['b']]).difference(DCUT)
    for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
        if ln.is_empty or ln.length < 0.03: continue
        c = list(ln.coords); _W.append(dict(kind='wall', a=[round(c[0][0], 3), round(c[0][1], 3)], b=[round(c[-1][0], 3), round(c[-1][1], 3)], label=w['label']))
INNER = _W

# ---------------- 바뀐 곳(지금 게임 a26 14층 대비) ----------------
CH = []
def chg(pos, t): CH.append(dict(n=len(CH) + 1, pos=list(pos), t=t))
chg((30.4, 64.7), '식당 둘째 출구 E1(1.2 m 자동 미닫이, 새로) + D5 → 자동 양미닫이')
chg((44.6, 67.9), '주방 문 D10 옮김(배식대와 겹침) + 퇴식창(주방 벽 구멍)')
chg((50.0, 69.1), '주방 뒷문 → EV 문 정면 피해 y 68.6~69.6(방화문)')
chg((12.6, 56.4), '여 탈의실 샤워 2칸 뺌 → 세면대 2석 + 여분 사물함 8칸(광수 12/22)')
chg((67.4, 56.0), '남 탈의실 샤워 2칸 뺌 → 세면대 2석 + 여분 사물함 8칸(광수 12/22)')
chg((40.0, 57.6), '중정 쪽 복도 벽 파랑 구간 = 유리 + 창 보는 벤치 3인×4·2인×2·화분 2')
chg((36.0, 78.9), '식당 북쪽 곡면 = 진짜 유리 / 주방 북쪽 = 겉 유리 띠 + 안 막힌 벽')
chg((2.9, 53.0), '계단 W2 = 14층이 꼭대기(올라가는 계단 0, 난간 1.2 m, 표지)')
chg((77.1, 53.0), '계단 E2 = 14층이 꼭대기(올라가는 계단 0, 난간 1.2 m, 표지)')
chg((14.0, 46.6), '복도 남쪽 끝 12 m = 막힌 벽(경사 지붕에 막힘, 유리 아님)')
chg((66.0, 46.6), '복도 남쪽 끝 12 m = 막힌 벽(경사 지붕에 막힘)')
chg((2.9, 61.1), '직원 EV 홀(서) — 끝 바깥 유리 + 벤치 2·분리수거함 2·화분 1(15층 v4와 같음)')
chg((77.1, 61.1), '직원 EV 홀(동) — 끝 바깥 유리 + 벤치 2·분리수거함 2·화분 1')
chg((27.8, 78.6), '고객 EV 홀(서) — 벤치 3·분리수거함 2·화분 + 끝 유리 + 안내판')
chg((52.2, 78.6), '고객 EV 홀(동) — 벤치 3(북쪽으로 붙임)·분리수거함 2·화분 + 끝 유리')
chg((3.4, 69.0), '휴게실 2(서) = 여성 수면 3 + 수유 부스, 곡면 유리 + 암막')
chg((76.6, 69.0), '휴게실 2(동) = 남성 수면 4, 곡면 유리 + 암막')
chg((17.0, 77.2), '북쪽 겉 전부 유리 띠(16·17층과 같음) — 화장실·코어·주방 앞은 안 막힌 벽')

# ---------------- 가구 개수표 ----------------
CAT = [('의자', ('chair',)), ('높은 의자·화장대 의자', ('stool',)), ('탁자', ('table', 'table_r', 'counter')), ('벤치·소파', ('bench', 'benchL', 'sofa')),
       ('리클라이너·안마의자', ('recliner', 'massage')), ('사물함 줄', ('locker',)), ('주방 설비', ('cook', 'hood')), ('스테인리스·세면', ('steel', 'sink', 'serve', 'cold')),
       ('부스·가림벽', ('booth', 'screen', 'rail')), ('분리수거함·반납함', ('equip',)), ('화분', ('plant',)), ('화장대', ('vanity',)), ('소화기', ('ext',)), ('표지·화면', ('sign',)), ('휠체어 자리', ('wheel',))]
CNT = {}
for o in OBJ:
    c = next(n for n, ks in CAT if o['kind'] in ks)
    r = CNT.setdefault(o['room'], {}); r[c] = r.get(c, 0) + 1
TOTAL = {n: sum(r.get(n, 0) for r in CNT.values()) for n, _ in CAT}

# ---------------- 저장 ----------------
GLASS = dict(종류='고정 복층 Low-E(15층과 같음): 바깥 8 강화 + 공기층 + 안쪽 8+8 접합 강화, 열리지 않음',
             색='#CEDCE4→#92A8B6 (16·17층 띠와 같은 연한 청회), 3D glassA 불투명도 0.102 한 겹',
             높이='턱 0.10 m 위 ~ 3.20 m(천장) / 천장 위 1.0 m = 막힌 띠',
             원칙='보이는 곳만 유리(광수 12/21 13:08): 지도 파랑 = 유리, 빨강·주황(경사 지붕·지붕 테두리 띠) = 막힌 벽. 북쪽 겉 = 유리 띠(a26 GLASS_F 13), 화장실·코어·주방 앞 = 겉 유리 띠 + 안 막힌 벽',
             남쪽='복도 남쪽 끝 12 m × 2 + 부속실 남쪽 = 막힌 벽(a26 남쪽 멈춤: 바깥 y 49.049(서)·49.538(동), 중정 y 48.939(서)·49.042(동))',
             안쪽벽='방↔복도·방↔방 벽은 유리 아님',
             식당='식당만 조금 따뜻하게 3000~3500K, 애쉬 #D8C7A8, 배식대 뒷벽 테라코타 #C9765A / 수면 2200K 회청 #3E4A56 + 암막 #4A4F55 / 탈의실 4000K 사물함 #D8D5CF')
walls = EXT + INNER
for d in DOORS:
    if d['o'] == 'h': a, b = [d['x'] - d['w'] / 2, d['y']], [d['x'] + d['w'] / 2, d['y']]
    else: a, b = [d['x'], d['y'] - d['w'] / 2], [d['x'], d['y'] + d['w'] / 2]
    w = dict(kind='door' if d['dkind'] == 'door' else 'hatch', a=[round(v, 3) for v in a], b=[round(v, 3) for v in b]); w.update(d); walls.append(w)
seats = {}
for o in OBJ: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
din = [o for o in OBJ if o['room'] == '직원 식당']
SEAT = dict(의자=sum(o['kind'] == 'chair' for o in din), 창가=sum(o['kind'] == 'stool' for o in din), 휠체어=sum(o['kind'] == 'wheel' for o in din))
LOCK = {r: dict(기본=sum(o.get('lockers', 0) for o in OBJ if o['room'] == r and not o.get('new')), 여분=sum(o.get('lockers', 0) for o in OBJ if o['room'] == r and o.get('new')))
        for r in ('여직원 탈의실', '남직원 탈의실')}
D = dict(설명='14층 v1 정식 도면 — 직원 시설 층. 진행자 안 가(서 = 여성 / 동 = 남성, 식당 86석) + 샤워실 뺌(광수 12/22). 바탕 = a26 floor-14F.json. 좌표 = 평면(m) x, y(위 = 북), 게임 X = 260 + x, Z = 18 − y. 사람 0명(가구만).',
         안='가 v1(샤워 뺌)', 유리지도='lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json', 바탕='lab/gpt/a26/src/layout20/floor-14F.json',
         근거=['lab/gpt/in/14F/00_최종결정.md', 'lab/gpt/in/14F/도면_진행자_v2/plan14.py(안 가)', '/home/claude/review/회의/14F직원층/진행자_결과.md', 'lab/gpt/in/15F/3D변경메모_유리.md', 'lab/gpt/in/15F/도면/15F_v4_안.py(방식)'],
         판=rnd(PLATE),
         칸={n: dict(kind=r['kind'], 쓰임=r['use'], 출처=r['src'], zone=r['zid'], 면적=round(r['g'].area, 1),
                    poly=(rnd(r['g']) if r['g'].geom_type == 'Polygon' else [rnd(p) for p in r['g'].geoms])) for n, r in ROOMS.items()},
         코어={n: dict(kind=s['kind'], id=s['id'], 쓰임=s['use'], **({'꼭대기층': s['top']} if 'top' in s else {}),
                     poly=rnd(s['g']) if s['g'].geom_type == 'Polygon' else [rnd(p) for p in s['g'].geoms]) for n, s in SK.items()},
         objs=OBJ, walls=walls, aisles=AISLE, 계단문=STAIR_DOORS, 바깥유리=GLASS, 자리=seats, 식당좌석=SEAT, 사물함=LOCK, 사람=0,
         가구개수표=dict(방별=CNT, 합계=TOTAL), 바뀐곳=CH,
         계단_W2E2='14층이 꼭대기: 올라가는 계단 판 0, 위 구멍 둘레 난간 1.2 m, 표지 "이 계단은 14층까지 — 15~17층·옥상은 A·B 계단", 꼭대기 바깥벽 과압 배출구. 3D = a26 stair1910.js W2·E2 top 14',
         운영=['사람 0명 — 좌석 수는 가구 수(직원 AI는 나중, 진행자 결과 5장 물결 표)', '식당 D5·E1 = 자동, 화재 때 열림 고정', '주방 = 전기 전용, 덕트 = 천장 속 → 동쪽 샤프트 DS·PS-E 전용 내화 칸 → 옥상',
              '수면실·수유 부스 = 잠금 없음, 시각경보기, 불나면 불 켜짐·블라인드 올림', 'EV 홀 ↔ 복도 트임(문 없음), 직원 EV 홀 ↔ 복도 = 카드 문(a26 그대로)',
              '복도 남쪽 팔 a24 라운지(lounge24)는 a26 그대로 둠 — 도면 objs 밖, 검사는 장애물로 셈'],
         못넣은것=['직원 EV 홀은 고객 EV 홀보다 벤치 1개 적음(EV 문 앞 2.2 m·카드 문 길 비움, 15층 v4와 같음)'])
json.dump(D, open(OUT + '14F_v1_안.json', 'w'), ensure_ascii=False, indent=0)
k = {}
for w in walls: k[w['kind']] = k.get(w['kind'], 0) + 1
print('칸', len(ROOMS), '코어', len(SK), '가구', len(OBJ), '벽', k, '식당', SEAT, '사물함', LOCK)
print({kk: round(sum(w['len'] for w in EXT if w['kind'] == kk), 1) for kk in ('glass_ext', 'skin_ext', 'wall_ext', 'glass_court', 'wall_court')})
