# 13층 v1 정식 도면 — 문화층(문화홀 150석 · 강좌실 1~4 · 요리 교실 · 문화센터 안내·대기 · 짧은 휴게 2)
# 바탕 = 지금 게임 판 a26 floor-13F.json(읽기만). 방 쓰임·큰 벽은 그대로, 가구·문·소방·화장실·EV 홀을 채움. 사람 0명
# 방식 = 14층 v3(lab/gpt/in/14F/도면/14F_v3_안.py)와 같음 — 코어 화장실(wc13)·장애인 화장실 틀·소방 그물은 그 코드를 옮겨 씀
# 좌표 = 평면(m) x, y (위 = 북). 게임 X = 260 + x, Z = 18 − y. 서쪽 좌표로 적고 동쪽은 x → 80 − x 거울
# 흐름: 안.py → 안.json(+ 재질표.md) → 검사.py → 검사결과.json → 그림.py → 글씨검사.py → 검사.py(글씨까지)
#   python3 13F_v1_안.py          = 정식 v1
#   python3 13F_v1_안.py 고를것1  = 문화홀 무대 옆 막 → 벽(대기실·창고)   · 고를것2 = 중정 쪽 돌벽 → 유리  (둘 다 광수가 고르기 전 비교용)
import json, os, sys, math, subprocess
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union, linemerge

REPO = '/home/claude/factory-sim/'
OUT = REPO + 'lab/gpt/in/13F/도면/'
SRC = REPO + 'lab/gpt/a26/src/layout20/floor-13F.json'
VAR = sys.argv[1] if len(sys.argv) > 1 else ''
if VAR not in ('', '고를것1', '고를것2'): raise SystemExit('모르는 안 ' + VAR)
A = json.load(open(SRC))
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
def room(n, zid, kind, use, g=None):
    ROOMS[n] = dict(g=Z[zid] if zid else g, kind=kind, use=use, src='a26 칸 그대로' if zid else 'a26 판에서 계산', zid=zid)
HALL = '문화홀'
room(HALL, '13F-10', 'hall', '문화홀 — 평바닥 객석 150석 + 휠체어 4, 북쪽 무대 10×2.65 m(높이 0.6), LED 화면 + 옆 보조 화면 2, 무대 옆 준비 자리 2(막 뒤), 조정석, 출구 3')
room('강좌실 1', '13F-13', 'class', '강좌실 1 — 어학·글쓰기 작은 모임(6석 + 휠체어 1 + 강사 1)')
room('강좌실 2', '13F-18', 'class', '강좌실 2 — 책상 강의(16석 + 휠체어 1 + 강사 1), 앞문·뒷문')
room('강좌실 3', '13F-03', 'class', '강좌실 3 — 그림·공예 모둠 탁자 4(16석 + 휠체어 1 + 강사 1), 씻는 곳, 앞문·뒷문')
room('강좌실 4', '13F-04', 'class', '강좌실 4 — 독서·어학 작은 모임(6석 + 휠체어 1 + 강사 1)')
room('요리 교실', '13F-15', 'cookroom', '요리 교실 — 4조 8명 + 휠체어 자리 1, 전기 인덕션 조리대 섬(낮은 칸), 후드·자동소화·K급 소화기, 가스 0')
room('문화센터 안내·대기', '13F-07', 'info', '문화센터 안내·대기 — 접수대(낮은 칸)·직원 2·대기 5석 + 휠체어 1·신청 기계')
room('짧은 휴게(서)', '13F-12', 'rest', '직원 짧은 휴게 — 탁자 6석 + 벽 벤치 2석·정수기·탕비(a24 같은 틀)')
room('짧은 휴게(동)', '13F-08', 'rest', '직원 짧은 휴게 — 탁자 6석 + 벽 벤치 2석·정수기·탕비(a24 같은 틀)')
room('장애인·가족 화장실 1(서)', '13F-16', 'wc', '장애인·가족 화장실(미닫이)')
room('장애인·가족 화장실 2(동)', '13F-06', 'wc', '장애인·가족 화장실(미닫이)')
room('직원 EV 홀(서)', '13F-SW', 'evhall', '직원 EV W3 타는 곳 — 카드 문, 벤치 2·분리수거함 2·화분')
room('직원 EV 홀(동)', '13F-SE', 'evhall', '직원 EV E3 타는 곳 — 카드 문, 벤치 2·분리수거함 2·화분')
SK = {}
SIDE = {'A': '서', 'B': '동', 'W2': '서', 'E2': '동', 'W3': '서', 'E3': '동', 'DS·PS-W': '서', 'DS·PS-E': '동'}
for kind, cid, name, pp in A['cores']:
    s = SIDE.get(cid, '')
    if kind == 'stair': key = f'계단 {cid}'
    elif kind == 'vest': key = f'{name} {cid}'
    elif kind == 'hall': key = name
    elif kind == 'shaft': key = f'설비·배관 샤프트({s})'
    elif cid in ('W2', 'E2'): key = f'화물 EV {cid}' if '화물' in name else f'고객 EV {cid} 꼭대기'
    elif cid in ('W3', 'E3'): key = f'직원 EV {cid}'
    else: key = f'{name}({s})'
    g = poly(pp)
    if key in SK: SK[key]['g'] = SK[key]['g'].union(g)
    else: SK[key] = dict(g=g, kind=kind, id=cid)
for v in SK.values(): v['g'] = v['g'].buffer(0.002).buffer(-0.002)
CORE_USE = {'계단 A': '피난 계단 A(1~17층)', '계단 B': '피난 계단 B(1~17층)', '계단 W2': '피난 계단 W2(1~14층)', '계단 E2': '피난 계단 E2(1~14층)',
            '서쪽 EV 홀': '고객 EV 홀(서) — 벤치 3·분리수거함 2·화분·안내판, 문화홀 옆문 S1', '동쪽 EV 홀': '고객 EV 홀(동) — 벤치 3·분리수거함 2·화분·안내판, 문화홀 옆문 S2',
            '직원 EV W3': '직원 EV W3(지하 1~15층)', '직원 EV E3': '직원 EV E3(지하 1~15층)', '화물 EV W2': '화물 EV', '화물 EV E2': '화물 EV',
            '고객 EV W2 꼭대기': '고객 EV W2 승강로 꼭대기 — 12층이 마지막 서는 층, 13층은 문 없는 막힌 상자', '고객 EV E2 꼭대기': '고객 EV E2 승강로 꼭대기 — 12층이 마지막 서는 층, 13층은 문 없는 막힌 상자'}
for k, v in SK.items():
    v['use'] = CORE_USE.get(k, {'vest': '부속실(방화문)', 'ev': '승강기', 'wc': '화장실', 'shaft': '설비·배관 샤프트'}.get(v['kind'], k))
    if v['kind'] == 'stair': v['top'] = 14 if v['id'] in ('W2', 'E2') else 17
_taken = unary_union(list(Z.values()) + [poly(c[3]) for c in A['cores']])
CORR = PLATE.difference(_taken).buffer(-0.005).buffer(0.005)
if CORR.geom_type != 'Polygon': CORR = max(CORR.geoms, key=lambda g: g.area)
C_ = '손님 복도'
room(C_, None, 'corridor', '손님 복도(U자, 중정 둘레) — 공연 보러 오가는 큰 길, 벽 벤치, 남쪽 팔 = a24 남색 살롱 라운지 그대로', CORR)

# ---------------- 바깥벽: a26 13층 = 막힌 돌벽(14층부터 유리) ----------------
EXT = []
ring = list(PLATE.exterior.coords)
IN = Polygon([(4.5, 41), (75.5, 41), (75.5, 60), (60.5, 62.5), (19.5, 62.5), (4.5, 60)])
segs = []
for a, b in zip(ring[:-1], ring[1:]):
    m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    court = IN.contains(Point(m)) and m[1] > 42.2
    k = 'wall_court' if court else 'wall_ext'
    lb = '중정 쪽 막힌 벽(a26 건물 겉 = 돌벽)' if court else '바깥 막힌 벽(a26 건물 겉 = 돌벽)'
    if segs and segs[-1]['kind'] == k: segs[-1]['pts'].append(b)
    else: segs.append(dict(kind=k, label=lb, pts=[a, b]))
if VAR == '고를것2':      # 중정 쪽 y 43.5 위(지도 파랑)만 유리
    out = []
    for s in segs:
        if s['kind'] != 'wall_court': out.append(s); continue
        ln = LineString(s['pts']); up = ln.intersection(box(0, 45.0, 80, 80)); lo = ln.difference(box(0, 45.0, 80, 80))
        out.append(dict(kind='glass_court', label='중정 쪽 유리(고를 것 2)', pts=list(up.coords)))
        for q in lo.geoms: out.append(dict(kind='wall_court', label=s['label'], pts=list(q.coords)))
    segs = out
for s in segs:
    ls = LineString(s['pts']).simplify(0.01); pts = [[round(x, 3), round(y, 3)] for x, y in ls.coords]
    EXT.append(dict(kind=s['kind'], a=pts[0], b=pts[-1], pts=pts, len=round(ls.length, 2), label=s['label']))
EXT_LINE = unary_union([LineString(w['pts']) for w in EXT])

# ---------------- 문 ----------------
DOORS = []
def door(x, y, o, w, frm, to, swing=None, slide=False, label='', exit=False, double=False, new=None, kind='door', pocket=None):
    DOORS.append(dict(dkind=kind, x=round(x, 3), y=y, o=o, w=w, frm=frm, to=to, swing=swing, slide=slide, double=double, exit=exit, label=label, new=new, pocket=pocket))
def mx(mir, x): return 80 - x if mir else x
door(40.0, 65.6, 'h', 1.8, C_, HALL, 'S', double=True, exit=True, label='문화홀 정문 M 1.8 (방음 양여닫이, 나가는 쪽으로 열림)', new=1)
for mir, h, t in ((False, '서쪽 EV 홀', 'S1'), (True, '동쪽 EV 홀', 'S2')):
    door(mx(mir, 29.3), 73.7, 'v', 1.5, h, HALL, 'E' if mir else 'W', double=True, exit=True, label=f'문화홀 옆문 {t} 1.5 (방음 양여닫이, EV 홀로 열림)', new=2)
for mir, big, small, top in ((False, '강좌실 2', '요리 교실', '강좌실 1'), (True, '강좌실 3', '강좌실 4', '문화센터 안내·대기')):
    xw = 65.49 if mir else 14.5
    door(xw, 50.0, 'v', 1.2, C_, big, slide=True, label=f'{big} 앞문 1.2 (외미닫이)', pocket='N', new=3)
    door(xw, 53.8, 'v', 1.2, C_, big, slide=True, label=f'{big} 뒷문 1.2 (외미닫이)', pocket='S', new=3)
    door(65.5 if mir else 14.5, 58.6, 'v', 1.1, C_, small, slide=True, label=f'{small} 문 1.1 (외미닫이)', pocket='N', new=4)
    if not mir: door(14.5, 61.7, 'v', 1.2, C_, top, slide=True, label=f'{top} 문 1.2 (외미닫이)', pocket='N', new=4)
    else: door(65.5, 61.7, 'v', 1.8, C_, top, label='안내·대기 트인 입구 1.8 (문짝 없음, a26 그대로)')
    s = '2(동)' if mir else '1(서)'
    door(65.482 if mir else 14.5, 55.8, 'v', 1.0, C_, f'장애인·가족 화장실 {s}', slide=True, label=f'장애인 화장실 {s[0]} 미닫이 1.0 (그대로)', pocket='N')
    door(mx(mir, 8.5), 65.6, 'h', 0.9, C_, '짧은 휴게(동)' if mir else '짧은 휴게(서)', 'N', label='짧은 휴게 카드 문 0.9 (그대로)')
    door(mx(mir, 8.5), 62.9, 'h', 0.9, C_, '직원 EV 홀(동)' if mir else '직원 EV 홀(서)', 'S', label='직원 EV 홀 카드 문 0.9 (그대로)')
TY = {'wc': '화장실 문', 'ev': 'EV 문', 'fire': '방화문', 'shaft': '샤프트 점검문'}
for X_, Zg, a_, w_, t_, rm_ in A['doors']:
    if rm_ != 'core': continue
    x_, y_ = round(X_ - 260, 3), round(18 - Zg, 3)
    o = 'h' if abs(math.sin(a_)) < 0.5 else 'v'
    lb = f'{TY[t_]} {w_} (그대로)'
    if t_ == 'ev':
        if abs(y_ - 59.6) < 0.01: lb = f'직원 EV 문 {w_} (a26 그대로)'
        elif abs(abs(x_ - 40) - 13.7) < 0.05: lb = f'고객 EV 문 {w_} (a26 그대로)'
        elif abs(y_ - 64.1) < 0.01: lb = f'화물 EV 문 {w_} (a26 그대로)'
    if t_ == 'fire': lb = f'방화문 {w_} — ' + ('W2' if y_ < 60 and x_ < 40 else 'E2' if y_ < 60 else 'A' if x_ < 40 else 'B') + (' 계단' if abs(y_ - 67.8) < 0.01 or abs(y_ - 49) < 0.01 else ' 부속실')
    door(x_, y_, o, w_, '코어', '코어', None, slide=t_ in ('ev', 'shaft'), label=lb, exit=t_ == 'fire', pocket='both' if t_ in ('ev', 'shaft') else None)
PIPE_WALL = [('남자 화장실(서)', 9.0, 12.4, 72.65, 10.37), ('여자 화장실(서)', 12.4, 15.2, 74.07, 13.0), ('남자 화장실(동)', 67.6, 71.0, 72.65, 69.63), ('여자 화장실(동)', 64.8, 67.6, 74.07, 67.0)]
PIPE = {}
for rm_, xa_, xb_, yw_, xd_ in PIPE_WALL:
    g_ = SK[rm_]['g'].intersection(box(60 if xa_ > 40 else 0, yw_, 80 if xa_ > 40 else 20, 80))
    PIPE[rm_] = g_ if g_.geom_type == 'Polygon' else max(g_.geoms, key=lambda q: q.area)
    door(xd_, yw_, 'h', 0.7, rm_, '배관 점검칸 — ' + rm_, 'S', label='배관 점검문 0.7 (화장실 쪽으로 열림, 잠금)', new=9)
STAIR_DOORS = [(21.2, 67.8), (58.8, 67.8), (6.0, 49.0), (74.0, 49.0)]

# ---------------- 가구 ----------------
OBJ = []
H = dict(ext=0.6, sign=1.6, equip=0.9, plant=1.2, bench=0.45, stool=0.45, table=0.74, chair=0.85, wheel=0.0, stage=0.6, steps=0.6, lift=0.6, curtain=3.0, desk=0.74, counter=1.05, cook=0.9, steel=0.9, sink=0.9, cold=1.8, hood=0.5, shelf=1.8, seat=0.85)
def add(rm, label, kind, x0, y0, x1, y1, col, seat=0, new=None, mir=False, **kw):
    if mir:
        x0, x1 = 80 - x1, 80 - x0
        if kw.get('face') in ('E', 'W'): kw['face'] = 'W' if kw['face'] == 'E' else 'E'
    o = dict(room=rm, label=label, kind=kind, box=[round(x0, 3), round(y0, 3), round(x1, 3), round(y1, 3)], h=H.get(kind, 0.9), col=col, seat=seat, new=new)
    o.update(kw); OBJ.append(o); return o
NAVY, WAL, ASH, TEAL = '#2E3B55', '#5A4030', '#D8C7A8', '#3E7C86'

# ---------- 문화홀 ----------
F = HALL
STAGE = (35.0, 74.8, 45.0, 77.45)
add(F, '무대 10.0×2.65 m (높이 0.6, 월넛)', 'stage', *STAGE, '#8A6A4C', new=3)
add(F, 'LED 화면 2.93×1.65 m (아래 끝 1.80 m · 위 끝 3.45 m)', 'sign', 38.535, 77.5, 41.465, 77.65, '#1B2230', wall=True, face='S', led=[1.80, 3.45])
for m_ in (False, True): add(F, '보조 화면 86형 (아래 끝 2.0 m, 옆 자리용)', 'sign', 32.6, 74.62, 34.5, 74.72, '#1B2230', wall=True, face='S', led=[2.00, 3.07], sub=True, mir=m_)
add(F, '강연대', 'desk', 36.1, 75.2, 36.8, 75.7, WAL, on='무대', face='S')
add(F, '업라이트 피아노', 'steel', 43.2, 76.6, 44.7, 77.25, '#1F1F20', on='무대', face='S')
add(F, '무대 계단 4단(0.15 × 4, 폭 1.2, 손잡이)', 'steps', 34.1, 75.5, 35.0, 76.7, '#A58763')
add(F, '무대 휠체어 승강대 1.1×1.4', 'lift', 45.0, 74.85, 46.1, 76.25, '#7FA6C9')
add(F, '무대 계단 4단(0.15 × 4, 폭 1.0)', 'steps', 45.0, 76.3, 45.9, 77.3, '#A58763')
if VAR != '고를것1':
    add(F, '무대 옆 막(천장 레일, 여닫음)', 'curtain', 29.36, 74.76, 33.04, 74.84, NAVY)
    add(F, '무대 옆 막(천장 레일, 여닫음)', 'curtain', 32.96, 74.86, 33.04, 76.35, NAVY)
    add(F, '무대 옆 막(천장 레일, 여닫음)', 'curtain', 46.96, 74.76, 50.64, 74.84, NAVY)
    add(F, '무대 옆 막(천장 레일, 여닫음)', 'curtain', 46.96, 74.86, 47.04, 76.35, NAVY)
add(F, '출연자 거울 탁자 1.8 m', 'desk', 30.0, 76.9, 31.8, 77.35, ASH, face='S')
for x in (30.45, 31.35): add(F, '출연자 의자', 'chair', x - 0.22, 76.42, x + 0.22, 76.86, NAVY, seat=0, back=True)
add(F, '옷걸이 줄 1.1 m', 'shelf', 29.4, 75.55, 29.9, 76.65, '#8E8A84', face='E')
add(F, '접는 탁자 카트', 'equip', 47.2, 76.75, 48.6, 77.35, '#8E8A84', face='S')
add(F, '여분 의자 카트 30개', 'equip', 48.75, 76.75, 50.45, 77.3, '#8E8A84', face='S')
add(F, '마이크·조명 장비 함', 'shelf', 50.1, 75.5, 50.6, 76.6, '#6E6A64', face='W')
PIT, ROWY, NROW = 0.56, 73.13, 7
SEATN = 0
# 줄마다 옆으로 어긋난 값(m) — 앞사람 머리에 화면이 덜 가리게 계산으로 찾은 값(서·동 거울)
SH_C = (-0.14, 0, -0.07, -0.07, 0.14, -0.14, 0.14); SH_S = (0, -0.14, -0.14, -0.07, 0.14, -0.14, 0.14)
for r in range(NROW):
    cy = ROWY - 0.95 * r
    for bl, x0, n in (('서', 32.34, 7), ('가운데', 37.76, 8), ('동', 43.74, 7)):
        sh = {'서': SH_S[r], '가운데': SH_C[r], '동': -SH_S[r]}[bl]
        for k in range(n):
            if r == 0 and ((bl == '서' and k < 2) or (bl == '동' and k > 4)): continue      # 첫 줄 바깥 2자리씩 = 화면이 너무 비스듬해 뺌
            cx = x0 + PIT * (k + 0.5) + sh; SEATN += 1
            add(F, '객석 의자(이어 붙임, 쌓을 수 있음)', 'seat', cx - 0.26, cy - 0.27, cx + 0.26, cy + 0.27, NAVY, seat=1, row=r, face='N')
for r in (2, 5):
    cy = ROWY - 0.95 * r
    for m_ in (False, True): add(F, '휠체어 자리 0.90×1.30 (옆 = 같이 온 사람 의자)', 'wheel', 31.2, cy + 0.27 - 1.3, 32.1, cy + 0.27, '#FFFFFF', seat=1, mark=True, mir=m_, row=r, face='N')
add(F, '조정석 탁자(소리·빛·화면)', 'desk', 48.3, 66.3, 50.3, 66.95, '#3A3D42', face='S')
for x in (48.85, 49.75): add(F, '조정석 의자', 'chair', x - 0.22, 65.8, x + 0.22, 66.24, '#4A4F55', seat=0, back=True)
add(F, '프로그램·표 확인 탁자', 'desk', 30.2, 65.66, 32.0, 66.2, ASH, face='N')
for y in (69.3, 71.2):
    for x in (29.31, 50.53): add(F, '벽 스피커·흡음 판', 'sign', x, y - 0.4, x + 0.16, y + 0.4, WAL, wall=True)

# ---------- 강좌실 2(서) — 책상 강의 ----------
R = '강좌실 2'
add(R, '칠판 겸 화면 3.6 m', 'sign', 10.2, 48.5, 13.8, 48.58, '#EDEFF0', wall=True, face='N')
add(R, '강사 탁자', 'desk', 10.1, 49.3, 11.5, 49.9, WAL, face='S')
add(R, '강사 의자', 'chair', 10.58, 48.8, 11.02, 49.24, '#4A4F55')
for c, (x, rs) in enumerate(((8.15, 4), (10.25, 3), (12.35, 1))):
    for r in range(rs):
        y = 50.9 + 1.3 * r
        add(R, '2인 책상 120×50', 'table', x, y, x + 1.2, y + 0.5, ASH)
        for q in (0.3, 0.9): add(R, '의자', 'chair', x + q - 0.22, y + 0.55, x + q + 0.22, y + 0.99, TEAL, seat=1)
add(R, '휠체어 책상(다리 없음, 높이 조절)', 'table', 12.35, 52.35, 13.45, 52.85, ASH)
add(R, '휠체어 자리 0.90×1.30', 'wheel', 12.45, 52.45, 13.35, 53.75, '#FFFFFF', seat=1, mark=True)
add(R, '교구장·가방 선반', 'shelf', 9.6, 56.5, 11.9, 57.0, '#B7A58A', face='S')
# ---------- 강좌실 3(동) — 그림·공예 ----------
R = '강좌실 3'
add(R, '칠판 겸 화면 3.6 m', 'sign', 10.2, 48.5, 13.8, 48.58, '#EDEFF0', wall=True, face='N', mir=True)
add(R, '강사 시범 탁자', 'desk', 10.1, 49.3, 11.5, 49.9, WAL, face='S', mir=True)
add(R, '강사 의자', 'chair', 10.58, 48.8, 11.02, 49.24, '#4A4F55', mir=True)
for x in (9.0, 12.1):
    for y in (50.7, 53.0):
        add(R, '모둠 탁자 90×160', 'table', x, y, x + 0.9, y + 1.6, ASH, mir=True)
        for q in (0.4, 1.2):
            for cx in (x - 0.27, x + 1.17): add(R, '의자', 'chair', cx - 0.22, y + q - 0.22, cx + 0.22, y + q + 0.22, '#C98A4B', seat=1, mir=True)
add(R, '휠체어 자리 0.90×1.30', 'wheel', 9.0, 54.15, 9.9, 55.45, '#FFFFFF', seat=1, mark=True, mir=True)
add(R, '씻는 곳 2(붓·손)', 'sink', 8.05, 56.45, 9.65, 57.0, '#9FB3C0', face='S', mir=True)
add(R, '작품 말리는 선반·교구장', 'shelf', 9.75, 56.5, 11.9, 57.0, '#B7A58A', face='S', mir=True)
# ---------- 강좌실 1(서)·4(동) — 작은 모임 ----------
R = '강좌실 1'
add(R, '벽 화면 75형', 'sign', 9.0, 61.1, 9.08, 62.75, '#1B2230', wall=True, face='E')
add(R, '모임 탁자 200×90', 'table', 10.6, 61.5, 12.6, 62.4, ASH)
for x in (10.85, 11.38, 11.91):
    for y in (61.01, 62.45): add(R, '의자', 'chair', x - 0.22, y, x + 0.22, y + 0.44, TEAL, seat=1)
add(R, '강사 의자', 'chair', 10.11, 61.73, 10.55, 62.17, '#4A4F55')
add(R, '휠체어 자리 0.90×1.30', 'wheel', 12.15, 61.5, 13.45, 62.4, '#FFFFFF', seat=1, mark=True)
add(R, '교구장', 'shelf', 12.6, 63.4, 14.4, 63.8, '#B7A58A', face='S')
R = '강좌실 4'
add(R, '벽 화면 75형', 'sign', 8.0, 57.8, 8.08, 59.45, '#1B2230', wall=True, face='E', mir=True)
add(R, '모임 탁자 220×90', 'table', 9.8, 58.2, 12.0, 59.1, ASH, mir=True)
for x in (10.1, 10.65, 11.2):
    for y in (57.71, 59.15): add(R, '의자', 'chair', x - 0.22, y, x + 0.22, y + 0.44, '#C98A4B', seat=1, mir=True)
add(R, '강사 의자', 'chair', 9.31, 58.43, 9.75, 58.87, '#4A4F55', mir=True)
add(R, '휠체어 자리 0.90×1.30', 'wheel', 11.55, 58.2, 12.85, 59.1, '#FFFFFF', seat=1, mark=True, mir=True)
add(R, '책장', 'shelf', 12.7, 57.0, 14.4, 57.35, '#B7A58A', face='N', mir=True)
# ---------- 요리 교실 ----------
R = '요리 교실'
add(R, '조리대 섬 300×90(동쪽 끝 0.8 m = 낮은 칸 0.75 m)', 'steel', 9.4, 58.5, 12.4, 59.4, '#CFC8BC', island=True)
for x in (9.75, 10.75):
    for y in (58.54, 58.98): add(R, '인덕션 2구', 'cook', x, y, x + 0.6, y + 0.38, '#2B2D30', on='조리대')
add(R, '후드 3.3×1.3 (자동소화 노즐, 바닥 위 2.0 m)', 'hood', 9.2, 58.3, 12.5, 59.6, '#B9BBBD', ceil=True)
add(R, '개수대 2 + 재료 준비대', 'sink', 9.0, 57.0, 11.0, 57.6, '#9FB3C0', face='N')
add(R, '식기세척기', 'steel', 11.05, 57.0, 11.65, 57.6, '#B9BBBD', face='N')
add(R, '전기 오븐', 'steel', 11.7, 57.0, 12.3, 57.6, '#8E9396', face='N', oven=True)
add(R, '냉장고', 'cold', 12.35, 57.0, 13.05, 57.6, '#C9D6DC', face='N')
add(R, '강사 시범대·칼 보관함(잠금)', 'steel', 8.0, 57.95, 8.55, 59.55, '#CFC8BC', face='E')
add(R, '휠체어 자리 0.90×1.30(낮은 칸, 무릎 0.45)', 'wheel', 11.95, 58.5, 13.25, 59.4, '#FFFFFF', seat=1, mark=True)
add(R, '앞치마·접는 의자 8 걸이', 'sign', 9.6, 60.2, 12.6, 60.3, '#B7A58A', wall=True, face='S')
for x, t in ((13.0, 'K'), (13.3, 'A')): add(R, ('K급 소화기' if t == 'K' else 'ABC 소화기') + '(북쪽 벽)', 'ext', x, 60.06, x + 0.24, 60.3, '#F2C200' if t == 'K' else '#C8102E', tag=t, wall=True, face='S', fire='소화기')
# ---------- 안내·대기(동) ----------
R = '문화센터 안내·대기'
add(R, '접수대 1.9 m(남쪽 0.9 m = 낮은 칸 0.75 m)', 'counter', 10.6, 60.95, 11.25, 62.85, WAL, face='E', mir=True)
for y in (61.4, 62.35): add(R, '직원 의자', 'chair', 10.1, y - 0.22, 10.54, y + 0.22, '#4A4F55', mir=True, staff=1)
add(R, '서류·교재 장', 'shelf', 9.05, 60.45, 9.45, 62.8, '#B7A58A', face='E', mir=True)
add(R, '대기 벤치 3인', 'bench', 11.85, 60.35, 13.55, 60.85, '#DCD3C3', seat=3, cushion=TEAL, face='N', mir=True)
add(R, '휠체어 자리 0.90×1.30', 'wheel', 11.4, 62.48, 12.3, 63.78, '#FFFFFF', seat=1, mark=True, mir=True)
add(R, '대기 벤치 2인', 'bench', 12.45, 63.28, 13.65, 63.78, '#DCD3C3', seat=2, cushion=TEAL, face='S', mir=True)
add(R, '강좌 신청 기계', 'equip', 13.85, 63.35, 14.3, 63.78, '#3A3D42', face='S', mir=True)
add(R, '강좌 안내지 꽂이', 'sign', 11.9, 60.3, 13.5, 60.36, '#B7A58A', wall=True, mir=True)
# ---------- 짧은 휴게(서·동) = a26 자리 그대로 + 탕비·분리수거함 ----------
for m_, R in ((False, '짧은 휴게(서)'), (True, '짧은 휴게(동)')):
    add(R, '탁자 170×80', 'table', 5.45, 66.55, 7.15, 67.35, ASH, mir=m_)
    for x in (5.72, 6.3, 6.88):
        for y in (66.3, 67.6): add(R, '의자', 'chair', x - 0.22, y - 0.22, x + 0.22, y + 0.22, '#5B7894', seat=1, mir=m_)
    add(R, '벽 벤치 2인', 'bench', 8.45, 68.5, 8.95, 69.62, '#DCD3C3', seat=2, cushion='#6E7A86', face='W', mir=m_)
    add(R, '탕비(냉장고·전자레인지)', 'steel', 8.4, 69.8, 8.95, 71.0, '#B9BBBD', face='W', mir=m_)
    add(R, '정수기', 'steel', 8.56, 71.27, 8.95, 71.64, '#C9D6DC', face='W', mir=m_)
    add(R, '분리수거함 3칸', 'equip', 8.5, 67.4, 8.95, 68.3, '#7E8B6A', face='W', mir=m_)
# ---------- 고객 EV 홀(서·동 거울) ----------
for m_, R in ((False, '서쪽 EV 홀'), (True, '동쪽 EV 홀')):
    for lab, kd, x0, y0, y1 in (('분리수거함 3칸', 'equip', 28.8, 65.75, 66.65), ('화분', 'plant', 28.81, 66.78, 67.22), ('벤치 3인(애쉬 + 방석)', 'bench', 28.75, 67.3, 69.1),
                                ('벤치 3인(애쉬 + 방석)', 'bench', 28.75, 69.85, 71.65), ('분리수거함 3칸', 'equip', 28.8, 71.72, 72.62), ('벤치 3인(애쉬 + 방석)', 'bench', 28.75, 74.85, 76.65)):
        add(R, lab, kd, x0, y0, 29.25, y1, {'equip': '#7E8B6A', 'plant': '#7E9270', 'bench': '#DCD3C3'}[kd], seat=3 if kd == 'bench' else 0, cushion='#6E7A86' if kd == 'bench' else None, face='W', mir=m_)
    add(R, '안내판 "13F 문화홀 · 강좌실 · 요리 교실 · 안내"', 'sign', 29.18, 69.2, 29.3, 69.75, '#2E3B55', wall=True, mir=m_)
# ---------- 직원 EV 홀 = 14층 v3와 같은 꾸밈 ----------
for m_, R in ((False, '직원 EV 홀(서)'), (True, '직원 EV 홀(동)')):
    add(R, '벤치 3인 1.7(애쉬 + 방석)', 'bench', 4.6, 62.05, 6.3, 62.55, '#DCD3C3', seat=3, cushion='#6E7A86', face='S', mir=m_)
    add(R, '벤치 3인(애쉬 + 방석)', 'bench', 4.1, 59.65, 4.6, 61.45, '#DCD3C3', seat=3, cushion='#6E7A86', face='E', mir=m_)
    add(R, '분리수거함 3칸', 'equip', 6.35, 62.1, 7.25, 62.55, '#7E8B6A', face='S', mir=m_)
    add(R, '분리수거함 3칸', 'equip', 8.05, 59.65, 8.95, 60.1, '#7E8B6A', face='N', mir=m_)
    add(R, '화분', 'plant', 4.12, 62.08, 4.56, 62.52, '#7E9270', mir=m_)
# ---------- 복도 ----------
CLINE = unary_union([LineString(w['pts']) for w in EXT if 'court' in w['kind']])
def court_top(xa, xb):
    g = CLINE.intersection(box(xa, 55.0, xb, 64.0))
    return max(y for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for _, y in ln.coords)
for x0 in (28.6, 30.6, 32.6, 45.6, 47.6, 49.6):
    y0 = round(court_top(x0, x0 + 1.8) + 0.05, 3)
    add(C_, '벤치 3인(애쉬 + 방석) — ' + ('중정 유리 앞, 창 봄' if VAR == '고를것2' else '중정 쪽 벽에 등'), 'bench', x0, y0, x0 + 1.8, y0 + 0.5, '#DCD3C3', seat=3, cushion='#6E7A86', face='S' if VAR == '고를것2' else 'N')
for x0 in (34.55, 45.01):
    y0 = round(court_top(x0, x0 + 0.44) + 0.05, 3); add(C_, '화분', 'plant', x0, y0, x0 + 0.44, y0 + 0.44, '#7E9270')
for m_ in (False, True):
    add(C_, '오늘 공연·강좌 화면(벽)', 'sign', 32.0, 65.5, 33.4, 65.6, '#1B2230', wall=True, mir=m_)
    s = 'E2' if m_ else 'W2'
    add(C_, f'표지 "{s} 계단 — 아래로 피난, 위는 14층까지"', 'sign', 8.0, 48.5, 8.06, 48.95, '#2E7D32', wall=True, mir=m_)
    add(C_, f'표지 "고객 EV는 가운데 EV 홀(A·B) — {s} 승강기는 12층까지"', 'sign', 10.5, 43.4, 10.56, 44.3, '#2E3B55', wall=True, mir=m_)
# ---------------- 화장실 6실 기구 (14층 v3 코드 그대로, 장애인 화장실만 13층 자리로 옮김) ----------------
def wc_acc(rm, mir, dx, dy):
    def bx(x0, y0, x1, y1): return (80 - x1 - dx, y0 + dy, 80 - x0 - dx, y1 + dy) if mir else (x0 + dx, y0 + dy, x1 + dx, y1 + dy)
    add(rm, '변기(벽에서 가운데 0.45, 등 = 서쪽 벽)' if not mir else '변기(벽에서 가운데 0.45, 등 = 동쪽 벽)', 'toilet', *bx(14.07, 55.285, 14.77, 55.735), '#F4F2EE', face='W' if mir else 'E', wcfix='변기')
    add(rm, '안전손잡이(벽, 남쪽)', 'grab', *bx(14.17, 55.06, 15.07, 55.1), '#A88B5E', wall=True, wcfix='안전손잡이')
    add(rm, '안전손잡이(접이)', 'grab', *bx(14.27, 55.92, 14.97, 55.96), '#A88B5E', wall=True, wcfix='안전손잡이')
    add(rm, '세면대(아래 무릎 빈칸, 북쪽 벽)', 'sink', *bx(14.22, 56.91, 14.82, 57.46), '#F4F2EE', face='S', knee=True, wcfix='세면대')
    c = (80 - 15.55 - dx, 56.45 + dy) if mir else (15.55 + dx, 56.45 + dy)
    add(rm, '휠체어 회전 Ø1.5(비움)', 'turn', c[0] - 0.75, c[1] - 0.75, c[0] + 0.75, c[1] + 0.75, '#FFFFFF', mark=True, circle=0.75, wcfix='휠체어 회전')
    add(rm, '비상 호출 버튼(변기 옆 + 바닥 0.3 m)', 'sign', *bx(14.07, 55.8, 14.1, 55.95), '#D32F2F', wall=True, wcfix='비상 호출')
wc_acc('장애인·가족 화장실 1(서)', False, -2.13, -0.46)
wc_acc('장애인·가족 화장실 2(동)', True, -2.13, -0.46)
# (나) 코어 남·여 화장실 4실 — a26 cinema/wc13.js 'standard'(14층 = a20 고친 판: 문 y 65.6, 가림벽 67.132, 세면 67.449, 여 칸 +0.72) 그대로 읽어 씀
_js = REPO + 'lab/gpt/a26/cinema/wc13.js'
_src = open(_js, encoding='utf-8').read()
_code = _src[_src.index('const wc13Rooms'):_src.index('function wc13(')] + ';process.stdout.write(JSON.stringify(alignPrivacy1910(wc13Rooms.standard,"2F")))'
WCR = json.loads(subprocess.run(['node', '-e', _code], capture_output=True, text=True, check=True).stdout)
for r in WCR:      # wc13() 'revised' 줄 그대로(14층 a26 = a20)
    r['bounds'][1] = 65.6; r['bounds'][3] = 74.7 if r['sex'] == 'F' else 73.85; r['entrance'][1] = 65.6
    for a in (r['privacy'], r['counter']):
        d = (67.132 - r['privacy'][1]) if a is r['privacy'] else (67.292 - a[1]); a[1] += d; a[3] += d
    for p_ in r['basins']: p_[1] = 67.449
    if r['sex'] == 'F':
        for p_ in r['stalls']: p_[1] += 0.72; p_[3] += 0.72
    if r.get('clean'): r['clean'][1] = r['stalls'][-1][3]; r['clean'][3] = r['clean'][1] + 0.7
WC_CORE = {}
for r in WCR:
    side = '서' if r['num'] == 'A' else '동'; rm = f"{'남자' if r['sex'] == 'M' else '여자'} 화장실({side})"
    if rm not in SK: raise SystemExit('wc13 방 없음 ' + rm)
    WC_CORE[rm] = r
    for i_, (x0, y0, x1, y1, ex) in enumerate(r['stalls']):
        add(rm, f'대변기 칸 {i_ + 1} (칸막이 1.6×0.9, 문 = {"서" if ex == "W" else "동"}쪽)', 'stall', x0, y0, x1, y1, '#E8E3DA', face=ex, wcfix='대변기', src='wc13')
    for i_, (ux, uy, f_, child) in enumerate(r['urinals']):
        x0, x1 = (ux - 0.25, ux + 0.1) if f_ == 'E' else (ux - 0.1, ux + 0.25)
        add(rm, '소변기' + ('(어린이 높이)' if child else '') + f' {i_ + 1}', 'urinal', x0, uy - 0.2, x1, uy + 0.2, '#F4F2EE', face=f_, wcfix='소변기', src='wc13')
    add(rm, '입구 가림벽(높이 2.1)', 'screen', *r['privacy'], '#E8E3DA', wcfix='가림벽', src='wc13')
    add(rm, f"세면 돌 상판(가림벽 뒷면, 세면기 {len(r['basins'])})", 'sink', *r['counter'], '#E8E3DA', wcfix='세면대', basins=len(r['basins']), src='wc13')
    if r.get('clean'): add(rm, '청소 칸(청소 도구·배관 점검)', 'equip', *r['clean'], '#CFC8BC', wcfix='청소칸', src='wc13')
# ---------------- 전 층 소방 ----------------
for m_ in (False, True):
    d_ = '동쪽' if m_ else '서쪽'
    for x0, y0, x1, y1, face, w_ in ((11.55, 65.48, 12.45, 65.6, 'S', '복도 북벽, 남·여 화장실 문 사이'), (12.0, 48.38, 12.9, 48.5, 'S', '남쪽 팔, 강좌실 남벽'), (35.1, 65.48, 36.0, 65.6, 'S', '복도 북벽, 문화홀 벽')):
        add(C_, f'옥내소화전함 + 소화기 + 발신기(비상벨)·표시등 — 벽 매립({d_} {w_})', 'fire', x0, y0, x1, y1, '#C8102E', wall=True, face=face, fire='소화전', mir=m_)
    add(HALL, f'ABC 소화기(문화홀 {d_} 벽, 옆문 옆)', 'fire', 29.3, 72.2, 29.42, 72.44, '#C8102E', wall=True, face='E', fire='소화기', mir=m_)
    add(HALL, f'ABC 소화기(문화홀 남쪽 벽 {d_})', 'fire', 33.6, 65.6, 33.84, 65.72, '#C8102E', wall=True, face='N', fire='소화기', mir=m_)
    add(C_, f'ABC 소화기 — 라운지 옆(a24 그대로, {d_})', 'fire', 10.5, 45.0, 10.62, 45.4, '#C8102E', wall=True, face='E', fire='소화기', mir=m_)
def _sign_box(d):
    x, y = d['x'], d['y']
    if d['o'] == 'h':
        if d['to'] == HALL: return (x - 0.3, y, x + 0.3, y + 0.12)
        return (x - 0.3, y - 0.12, x + 0.3, y)
    if d['to'] == HALL: return (x, y - 0.3, x + 0.12, y + 0.3) if x < 40 else (x - 0.12, y - 0.3, x, y + 0.3)
    return (x, y - 0.3, x + 0.12, y + 0.3) if x < 40 else (x - 0.12, y - 0.3, x, y + 0.3)
def _room_at(b):
    q = Point((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
    return next((n for n, r in ROOMS.items() if r['g'].buffer(0.02).contains(q)), None) or next(n for n, s_ in SK.items() if s_['g'].buffer(0.02).contains(q))
for d in DOORS:
    if not d.get('exit'): continue
    b = _sign_box(d); add(_room_at(b), '피난구 유도등(문 위, 초록)', 'exitsign', *b, '#1E9E55', wall=True, door=d['label'], fire='유도등')
for x, y, dr in [(15.5, 65.55, 'E'), (24.7, 65.55, 'W'), (33.0, 65.55, 'W'), (14.6, 57.1, 'S'), (14.6, 52.2, 'S'), (10.2, 48.44, 'W')]:
    for m_ in (False, True):
        b = (x - 0.05, y - 0.15, x + 0.05, y + 0.15) if dr in 'NS' else (x - 0.15, y - 0.05, x + 0.15, y + 0.05)
        if x == 24.7: continue
        add(C_, '통로 유도등(벽 아래 매립, → 가까운 계단)', 'guide', *b, '#1E9E55', mark=True, wall=True, dir={'E': 'W', 'W': 'E'}.get(dr, dr) if m_ else dr, fire='유도등', mir=m_)
for x in (36.42, 37.6, 42.4, 43.58, 32.18, 47.82):
    for y in (68.0, 71.5): add(HALL, '객석 통로 유도등(바닥 매립)', 'guide', x - 0.04, y - 0.1, x + 0.04, y + 0.1, '#1E9E55', mark=True, wall=True, dir='N' if y > 70 else 'S', fire='유도등', seatlight=1)
def cover(g, r=2.3, step=3.0):
    x0, y0, x1, y1 = g.bounds; inner = g.buffer(-0.3)
    if inner.is_empty: inner = g.buffer(-0.05)
    pts = [Point(x0 + step / 2 + i * step, y0 + step / 2 + j * step) for i in range(int((x1 - x0) / step) + 1) for j in range(int((y1 - y0) / step) + 1)]
    pts = [p for p in pts if inner.contains(p)]
    smp = [Point(x0 + i * 0.25, y0 + j * 0.25) for i in range(int((x1 - x0) / 0.25) + 1) for j in range(int((y1 - y0) / 0.25) + 1)]
    smp = [p for p in smp if g.buffer(-0.05).contains(p)]
    for _ in range(200):
        far_ = [(min((q.distance(p) for q in pts), default=99), p) for p in smp]
        dmax, pmax = max(far_, key=lambda t: t[0])
        if dmax <= r: break
        cand = inner if inner.contains(pmax) else g.buffer(-0.05)
        best = min((p for p in smp if cand.contains(p) and p.distance(pmax) <= r * 0.8), key=lambda p: -min((q.distance(p) for q in pts), default=99) + 0.5 * p.distance(pmax), default=pmax)
        pts.append(best)
    return [[round(p.x, 2), round(p.y, 2)] for p in pts]
FIRE_AREAS = {n: r['g'] for n, r in ROOMS.items()}
FIRE_AREAS.update({n: s_['g'].difference(PIPE[n]) if n in PIPE else s_['g'] for n, s_ in SK.items() if s_['kind'] in ('wc', 'hall', 'vest')})   # v3 E3: 배관칸 안 S·D 없음(점검 때만 들어감)
S_LIST, D_LIST = [], []
for n, g in FIRE_AREAS.items():
    gg = max(g.geoms, key=lambda q: q.area) if g.geom_type != 'Polygon' else g
    for p_ in cover(gg): S_LIST.append(dict(room=n, p=p_))
    for p_ in cover(gg, r=6.0, step=9.0): D_LIST.append(dict(room=n, p=p_, 종류='정온식 열감지기(주방)' if n == '주방' else '연기감지기 2종'))
for q in D_LIST:
    if q['room'] == '요리 교실': q['종류'] = '정온식 열감지기'
FIRE = dict(S=S_LIST, D=D_LIST,
            기준=dict(S='습식 스프링클러 헤드 — 어디서든 2.3 m 안(14층 v3와 같은 틀)', D='연기감지기(요리 교실 = 정온식 열감지기) 방마다 1↑·6 m 안',
                     소화기='어디서든 걸어서 20 m 안 · 폭 0.8 m 길로 닿음 · 앞 1.0 m 비움', 소화전='옥내소화전함 6(호스 25 m) + 발신기·비상벨·표시등 한 함',
                     유도등='피난구 유도등 = 피난 문마다, 통로 유도등 = 복도, 객석 통로 유도등 = 문화홀 통로 바닥', 비상조명='방·복도·화장실·부속실 천장 비상조명(정전 때 60분)',
                     시각경보기='방마다 1', 방화문='계단 A·B·W2·E2 문·부속실 문(코어, a26 그대로)', 방화셔터='없음(에스컬레이터가 13층에 안 옴) — 동·서 방화구획 선은 확인 필요',
                     제연='부속실·비상 승강장 급기 가압(코어 그대로)', 피난='계단 4개소(A·B·W2·E2), 문화홀 출구 3(정문 M + 옆문 S1·S2), 강좌실 2·3 문 2개씩, 미닫이는 잠금 없음(안에서 늘 열림)'),
            비상조명=[dict(room=n, n=max(1, round(g.area / 30))) for n, g in FIRE_AREAS.items()],
            시각경보기=[dict(room=n) for n in list(ROOMS) + [n for n, s_ in SK.items() if s_['kind'] == 'wc']],
            주방자동소화='요리 교실 후드 아래 자동소화장치(전기 차단 연동)')
for o in OBJ:
    if o['room'] not in ROOMS and o['room'] not in SK: raise SystemExit('방 이름 없음: ' + o['room'])

# ---------------- 통로·비움 ----------------
AISLE = []
def aisle(name, b, minw, room_=None, mir=False, **kw):
    if mir: b = (80 - b[2], b[1], 80 - b[0], b[3])
    AISLE.append(dict(name=name, box=[round(v, 3) for v in b], minw=minw, room=room_, **kw))
aisle('문화홀 앞 가로 통로(무대 ↔ 첫 줄)', (29.4, 73.42, 50.6, 74.74), 1.2, HALL)
aisle('문화홀 뒤 가로 통로', (33.95, 65.75, 46.0, 67.1), 1.3, HALL)
aisle('문화홀 뒤 가로 통로(탁자·조정석 앞)', (29.4, 66.97, 48.0, 67.13), 0.1, HALL)
for m_ in (False, True):
    d_ = '동' if m_ else '서'
    aisle(f'문화홀 벽 쪽 세로 통로({d_}) — 휠체어 자리 옆', (29.45, 67.1, 31.18, 73.4), 1.5, HALL, m_)
    aisle(f'문화홀 안쪽 세로 통로({d_})', (36.41, 67.1, 37.61, 73.4), 1.2, HALL, m_)
    aisle(f'무대 계단·승강대 앞({d_})', (33.1, 74.86, 34.05, 77.3), 0.9, HALL, m_) if not m_ else aisle('무대 승강대 앞(동)', (46.1, 74.86, 46.95, 76.3), 0.85, HALL)
    aisle(f'고객 EV 문 앞 2.2 m({d_})', (26.3, 65.65, 28.5, 76.6), 2.2, d_ + '쪽 EV 홀', m_)
    aisle(f'문화홀 옆문 밖({d_})', (28.5, 72.7, 29.3, 74.75), 0.8, d_ + '쪽 EV 홀', m_)
    aisle(f'직원 EV 문 앞 2.2 m({d_})', (6.35, 59.6, 7.75, 61.8), 1.4, f'직원 EV 홀({d_})', m_)
    aisle(f'직원 EV 홀 카드 문 → EV({d_})', (8.02, 60.15, 8.96, 62.55), 0.9, f'직원 EV 홀({d_})', m_)
    aisle(f'짧은 휴게 문 → 벤치({d_})', (7.38, 65.65, 8.38, 70.9), 0.9, f'짧은 휴게({d_})', m_)
    aisle(f'복도 다리 큰 길({d_})', (14.7, 48.5, 19.9, 58.0), 3.0, C_, m_)
    aisle(f'남쪽 팔 큰 길 → 부속실({d_})', (8.1, 46.45, 19.9, 48.3), 1.8, C_, m_)
    aisle(f'코어 앞 복도({d_})', (14.8, 63.9, 33.0, 65.4), 1.5, C_, m_)
aisle('문화홀 정문 앞 줄·흩어지는 곳(벤치 0)', (35.2, 62.1, 44.8, 64.65), 2.5, C_)
aisle('강좌실 2 가로 앞 길(칠판 ↔ 첫 줄)', (11.6, 50.0, 14.4, 50.85), 0.8, '강좌실 2')
aisle('강좌실 2 문 쪽 세로 길', (13.56, 49.0, 14.45, 54.5), 0.89, '강좌실 2')
aisle('강좌실 2 책상 사이 1', (9.38, 50.0, 10.22, 56.4), 0.8, '강좌실 2')
aisle('강좌실 2 책상 사이 2', (11.48, 50.0, 12.32, 54.5), 0.8, '강좌실 2')
aisle('강좌실 3 문 쪽 세로 길', (13.52, 49.0, 14.45, 54.5), 0.9, '강좌실 3', True)
aisle('강좌실 3 탁자 사이', (10.42, 50.0, 11.58, 56.4), 1.1, '강좌실 3', True)
aisle('강좌실 3 씻는 곳 앞(휠체어 뒤)', (8.1, 55.47, 11.9, 56.43), 0.9, '강좌실 3', True)
aisle('강좌실 1 문 → 자리', (13.47, 60.4, 14.45, 63.35), 0.9, '강좌실 1')
aisle('강좌실 1 남쪽 의자 뒤', (9.2, 60.35, 14.0, 60.98), 0.6, '강좌실 1')
aisle('강좌실 1 북쪽 의자 뒤', (10.3, 62.92, 12.55, 63.75), 0.8, '강좌실 1')
aisle('강좌실 4 문 → 자리', (12.87, 57.4, 14.45, 60.2), 1.2, '강좌실 4', True)
aisle('강좌실 4 남쪽 의자 뒤', (8.1, 57.05, 12.6, 57.68), 0.6, '강좌실 4', True)
aisle('강좌실 4 북쪽 의자 뒤', (9.05, 59.62, 14.3, 60.25), 0.6, '강좌실 4', True)
aisle('요리 교실 섬 남쪽 길', (8.6, 57.62, 13.0, 58.48), 0.85, '요리 교실')
aisle('요리 교실 섬 북쪽 길', (9.05, 59.42, 13.0, 60.18), 0.75, '요리 교실')
aisle('요리 교실 시범대 앞', (8.57, 57.9, 9.38, 59.55), 0.8, '요리 교실')
aisle('요리 교실 문 → 자리', (13.27, 57.65, 14.45, 60.0), 1.1, '요리 교실')
aisle('안내·대기 입구 → 접수대', (11.27, 60.9, 14.45, 62.45), 1.5, '문화센터 안내·대기', True)
aisle('안내 직원 자리', (9.5, 60.4, 10.08, 62.82), 0.55, '문화센터 안내·대기', True)
aisle('안내 직원 드나드는 길', (10.3, 62.87, 11.38, 63.75), 0.85, '문화센터 안내·대기', True)
for rm, r in WC_CORE.items():
    st = r['stalls']; sx0, sx1 = st[0][0], st[0][2]; bx0, bx1 = r['bounds'][0], r['bounds'][2]
    if r['urinals']:
        ux = r['urinals'][0][0]; ua, ub = (ux + 0.1, sx0) if r['urinals'][0][2] == 'E' else (sx1, ux - 0.1)
        aisle(f'{rm}: 소변기 줄 ↔ 대변기 칸 통로 1.1↑', (ua + 0.005, st[0][1], ub - 0.005, st[-1][3]), 1.1, rm)
    else:
        ua, ub = (bx0, sx0) if st[0][4] == 'W' else (sx1, bx1)
        aisle(f'{rm}: 대변기 칸 앞 통로 1.1↑', (ua + 0.005, st[0][1], ub - 0.005, st[-1][3]), 1.1, rm)
    px0, px1 = r['privacy'][0], r['privacy'][2]
    ga, gb = (px1, bx1) if (bx1 - px1) > (px0 - bx0) else (bx0, px0)
    aisle(f'{rm}: 입구 → 가림벽 돌아 들어가는 길', (ga + 0.005, 65.65, gb - 0.005, min(s_[1] for s_ in st) - 0.05), 0.9, rm)
# ---------------- 안쪽 벽(선) ----------------
INNER = []
def wall(a, b, label): INNER.append(dict(kind='wall', a=[round(a[0], 3), round(a[1], 3)], b=[round(b[0], 3), round(b[1], 3)], label=label))
OPEN = [LineString([(26.3, 65.6), (29.3, 65.6)]), LineString([(50.7, 65.6), (53.7, 65.6)])]     # EV 홀 ↔ 복도 트임(a26 그대로)
base = [r['g'] for n, r in ROOMS.items() if n != C_] + [s['g'] for s in SK.values()]
lines = unary_union([g.boundary for g in base])
lines = lines.difference(EXT_LINE.buffer(0.03)).difference(unary_union(OPEN).buffer(0.03))
lines = linemerge(lines) if lines.geom_type == 'MultiLineString' else lines
for ln in (lines.geoms if hasattr(lines, 'geoms') else [lines]):
    ln = ln.simplify(0.01)
    if ln.length < 0.05: continue
    c = list(ln.coords)
    for a, b in zip(c[:-1], c[1:]):
        if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 > 0.02: wall(a, b, '칸 경계 벽(그대로, 유리 아님)')
for rm_, xa_, xb_, yw_, xd_ in PIPE_WALL: wall((xa_, yw_), (xb_, yw_), '배관 벽(화장실 북쪽 끝, 점검문 1)')
if VAR == '고를것1':
    wall((29.3, 74.8), (33.0, 74.8), '새 벽 — 대기실'); wall((33.0, 74.8), (33.0, 77.77), '새 벽 — 대기실')
    wall((50.7, 74.8), (47.0, 74.8), '새 벽 — 홀 창고'); wall((47.0, 74.8), (47.0, 77.77), '새 벽 — 홀 창고')
    door(33.0, 75.6, 'v', 0.9, HALL, '대기실(새 방)', 'W', label='대기실 문 0.9 (새로)', new=1)
    door(47.0, 75.7, 'v', 1.2, HALL, '홀 창고(새 방)', slide=True, label='홀 창고 미닫이 1.2 (새로)', pocket='N', new=2)
    door(29.3, 76.65, 'v', 0.9, '서쪽 EV 홀', '대기실(새 방)', 'W', label='출연자 문 0.9 (EV 홀에서 바로)', new=3)
    for o in OBJ:
        if o['room'] == '서쪽 EV 홀' and o['kind'] == 'bench' and o['box'][1] > 74: o['box'][3] = round(o['box'][1] + 1.2, 3); o['seat'] = 2; o['label'] = '벤치 2인(애쉬 + 방석)'
        if '옷걸이' in o['label']: o['box'] = [29.4, 75.0, 29.9, 76.1]
        if '거울 탁자' in o['label']: o['box'] = [30.75, 77.0, 32.55, 77.45]
        if o['label'] == '출연자 의자': o['box'] = [o['box'][0] + 0.75, 76.52, o['box'][2] + 0.75, 76.96]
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


# ---------------- 바뀐 곳(지금 게임 a26 13층 대비) ----------------
CH = []
def chg(pos, t): CH.append(dict(n=len(CH) + 1, pos=list(pos), t=t))
chg((40.0, 64.6), '문화홀 정문 = 방음문 달고 나가는 쪽으로 열림(지금은 문짝 없는 구멍)')
chg((28.0, 72.2), '문화홀 옆문 2개 새로(서·동 EV 홀로 바로) — 출구 1 → 3')
chg((37.4, 76.95), '무대 11×2.1 → 10×2.65 m, 계단 2·휠체어 승강대·LED 화면 + 옆 보조 화면 2')
chg((36.98, 70.3), '객석 150석 그대로, 줄 엇갈림·앞뒤 0.95 m·세로 통로 4 + 휠체어 0 → 4')
chg((32.45, 77.1), '무대 옆 출연자 준비 자리(막 뒤) — 거울·옷걸이')
chg((49.75, 75.25), '무대 옆 의자·장비 두는 자리(막 뒤)')
chg((49.3, 67.5), '소리·빛 조정석(객석 뒤 동쪽)')
chg((15.3, 53.0), '강좌실 2 = 문 2개(앞·뒤), 책상 8 + 휠체어 책상, 교구장')
chg((64.7, 53.0), '강좌실 3 = 그림·공예 모둠 탁자 4, 씻는 곳, 문 2개')
chg((15.3, 61.7), '강좌실 1 = 2석 → 6석 + 휠체어, 화면, 문')
chg((64.7, 58.6), '강좌실 4 = 4석 → 6석 + 휠체어, 화면, 문')
chg((15.3, 58.6), '요리 교실 = 탁자 1개뿐 → 4조 조리대·후드·개수대·소화')
chg((64.7, 61.7), '안내·대기 = 접수대가 없었음 → 접수대·직원 2·대기 5 + 휠체어')
chg((27.6, 78.2), '고객 EV 홀 서·동 = 벤치 9석씩·분리수거함·화분·안내판')
chg((3.1, 61.1), '직원 EV 홀 = 의자 1 → 벤치 6석·분리수거함·화분(14층과 같음)')
chg((13.8, 75.9), '코어 화장실 4실 북쪽 끝 = 배관 벽 + 점검문(14층과 같음)')
chg((15.3, 55.8), '장애인 화장실 2실 기구 자리(14·17층 틀)')
chg((11.4, 42.9), 'W2·E2 고객 EV = 12층까지. 13층은 문 없는 막힌 상자 + 안내 표지')
chg((46.8, 64.85), '전 층 소방 새로 — 소화전 6·소화기·스프링클러·감지기·유도등')
chg((31.5, 62.9), '복도 벤치 6개(18석)·화분, 정문 앞은 비움')

# ---------------- 가구 개수표 ----------------
CAT = [('객석 의자', ('seat',)), ('의자', ('chair', 'stool')), ('탁자·책상', ('table', 'desk', 'counter')), ('벤치', ('bench',)), ('휠체어 자리', ('wheel',)), ('무대·계단·승강대', ('stage', 'steps', 'lift')), ('막', ('curtain',)),
       ('조리·씻는 설비', ('cook', 'hood', 'steel', 'sink', 'cold')), ('장·선반', ('shelf',)), ('분리수거함·카트·기계', ('equip',)), ('화분', ('plant',)), ('가림벽', ('screen',)), ('소화기·소화전', ('ext', 'fire')), ('유도등', ('exitsign', 'guide')), ('표지·화면', ('sign',)),
       ('화장실 기구', ('toilet', 'grab', 'stall', 'urinal', 'turn'))]
CNT = {}
for o in OBJ:
    c = next(n for n, ks in CAT if o['kind'] in ks); r = CNT.setdefault(o['room'], {}); r[c] = r.get(c, 0) + 1
TOTAL = {n: sum(r.get(n, 0) for r in CNT.values()) for n, _ in CAT}

# ---------------- 재질표 ----------------
def M_(부위, 재료, hex_, 마감, 질감, ro, me, 폰): return dict(부위=부위, 재료=재료, hex=hex_, 마감=마감, 질감=질감, roughness=ro, metalness=me, 폰=폰)
_stone = M_('바닥', '그리지 돌 타일 600×600(M2)', '#CFC8BC', '무광', '얕은 돌무늬·줄눈 3 mm', 0.6, 0, '공용 타일 텍스처')
_wood = M_('바닥', '밝은 나무 마루', '#B49A7A', '반무광', '나뭇결(동서 방향)', 0.55, 0, '나뭇결 512 공용')
_wall = M_('벽', '아이보리 도장(M1)', '#EDE8DF', '무광', '민무늬', 0.85, 0, '색만')
_ceil = M_('천장', '흡음 텍스 600×600', '#F4F3EF', '무광', '잔구멍', 0.95, 0, '색 + 줄눈 1장')
_l4 = M_('조명', '평판등 4000K · 500 lx', '#FFF1DE', '-', '-', 0, 0, '빛 색만'); _l3 = M_('조명', '다운라이트 3000K · 밝기 조절', '#FFE6C7', '-', '-', 0, 0, '빛 색만')
def cls(col): return [_wood, _wall, M_('가구', '애쉬 책상 + 색 의자', f'#D8C7A8 / {col}', '반무광', '나뭇결', 0.55, 0, '의자 한 모양 인스턴스'), _ceil, _l4]
_wcM = [M_('바닥', '그리지 돌 타일(M2, 미끄럼 방지)', '#CFC8BC', '무광', '돌무늬', 0.6, 0, '화장실 공용'), M_('벽', '밝은 대리석 무늬 타일(M3)', '#E8E3DA', '반광', '돌무늬', 0.25, 0, '공용'), M_('기구', '위생도기 백색 + 샴페인 금속 손잡이', '#F4F2EE / #A88B5E', '유광', '-', 0.15, 0.9, '공용'), _ceil, _l4]
_pub = [_stone, _wall, M_('가구', '애쉬 벤치 + 회청 방석', '#DCD3C3 / #6E7A86', '무광', '나뭇결', 0.6, 0, '색만'), _ceil, _l3]
MAT = {HALL: [M_('바닥', '월넛 마루(객석은 짙은 카펫 타일 띠)', '#6B4E3A / #2B3142', '반무광', '나뭇결', 0.55, 0, '나뭇결 512'), M_('벽', '월넛 세로 살 흡음벽', '#5A4030', '무광', '세로 살 30 mm', 0.7, 0, '노멀 1장 반복'),
              M_('의자', '남색 천 의자(쌓는 것)', '#2E3B55', '무광', '천 짜임', 0.9, 0, '인스턴스 1개 × 150'), M_('막', '남색 무대 막(방염)', '#2E3B55', '무광', '세로 주름', 1.0, 0, '주름 판 1장'), M_('무대', '월넛 무대 + 놋쇠 단코', '#8A6A4C / #B08D57', '반무광', '나뭇결', 0.5, 0, '색 + 나뭇결'),
              M_('천장', '검정 노출 + 흡음 띠(높이 3.5 m)', '#26282C', '무광', '-', 0.95, 0, '색만'), M_('조명', '객석 3000K 조절 + 무대 앞 스폿 4', '#FFE6C7', '-', '-', 0, 0, '빛 지도만')],
       '강좌실 1': cls('#3E7C86'), '강좌실 2': cls('#3E7C86'), '강좌실 3': cls('#C98A4B'), '강좌실 4': cls('#C98A4B'),
       '요리 교실': [M_('바닥', '미끄럼 방지 타일', '#B9B3A8', '무광', '잔돌기', 0.8, 0, '타일 공용'), M_('벽', '흰 타일(물 쓰는 벽) + 아이보리', '#F2F0EB / #EDE8DF', '반광', '줄눈 2 mm', 0.35, 0, '타일 1장'), M_('설비', '돌 상판 섬 + 헤어라인 스테인리스', '#CFC8BC / #A6A6A2', '헤어라인', '가는 결', 0.4, 0.8, '금속 공용'), M_('천장', '위생 천장판', '#F4F1EA', '반광', '민무늬', 0.5, 0, '색만'), _l4],
       '문화센터 안내·대기': [_wood, M_('벽', '아이보리 + 접수대 뒤 월넛 판', '#EDE8DF / #5A4030', '무광', '나뭇결', 0.75, 0, '색만'), M_('가구', '월넛 접수대·청록 방석 벤치', '#5A4030 / #3E7C86', '반무광', '나뭇결', 0.55, 0, '색만'), _ceil, _l3],
       '짧은 휴게(서)': _pub, '짧은 휴게(동)': _pub, '장애인·가족 화장실 1(서)': _wcM, '장애인·가족 화장실 2(동)': _wcM, '직원 EV 홀(서)': _pub, '직원 EV 홀(동)': _pub, C_: _pub, '고객 EV 홀(서·동)': _pub, '코어 화장실(남·여 4실)': _wcM,
       '소방': [M_('소화전함·소화기', '적색 분체도장 함', '#C8102E', '반광', '-', 0.5, 0.2, '색만'), M_('유도등', '초록 발광 판', '#1E9E55', '발광', '-', 0, 0, '빛 색')]}
if not VAR:
    md = ['# 13층 v1 재질표 (안.py가 만듦 — 원본은 13F_v1_안.json "재질표")', '', '| 칸 | 부위 | 재료 | 색 hex | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 |', '|---|---|---|---|---|---|---:|---:|---|']
    for k_, v_ in MAT.items():
        for m_ in v_: md.append(f"| {k_} | {m_['부위']} | {m_['재료']} | {m_['hex']} | {m_['마감']} | {m_['질감']} | {m_['roughness']} | {m_['metalness']} | {m_['폰']} |")
    open(OUT + '13F_v1_재질표.md', 'w').write('\n'.join(md) + '\n')
# ---------------- 저장 ----------------
walls = EXT + INNER
for d in DOORS:
    if d['o'] == 'h': a, b = [d['x'] - d['w'] / 2, d['y']], [d['x'] + d['w'] / 2, d['y']]
    else: a, b = [d['x'], d['y'] - d['w'] / 2], [d['x'], d['y'] + d['w'] / 2]
    w = dict(kind='door', a=[round(v, 3) for v in a], b=[round(v, 3) for v in b]); w.update(d); walls.append(w)
seats = {}
for o in OBJ:
    if o['kind'] != 'wheel': seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
gg = lambda g: rnd(g) if g.geom_type == 'Polygon' else [rnd(p) for p in g.geoms]
D = dict(설명='13층 v1 정식 도면 — 문화층. 바탕 = a26 floor-13F.json(방 쓰임·큰 벽 그대로). 좌표 = 평면(m) x, y(위 = 북), 게임 X = 260 + x, Z = 18 − y. 사람 0명(가구만).', 안=VAR or 'v1', 바탕='lab/gpt/a26/src/layout20/floor-13F.json',
         근거=['lab/gpt/in/13F/00_최종결정.md', 'lab/gpt/in/14F/도면/14F_v3_안.py(방식)', 'lab/gpt/a26/src/lift18.js(서는 층)', 'lab/gpt/a26/cinema/wc13.js(화장실 기구)'], 판=rnd(PLATE),
         칸={n: dict(kind=r['kind'], 쓰임=r['use'], 출처=r['src'], zone=r['zid'], 면적=round(r['g'].area, 1), poly=gg(r['g'])) for n, r in ROOMS.items()},
         코어={n: dict(kind=s['kind'], id=s['id'], 쓰임=s['use'], **({'꼭대기층': s['top']} if 'top' in s else {}), poly=gg(s['g'])) for n, s in SK.items()},
         objs=OBJ, walls=walls, aisles=AISLE, 계단문=STAIR_DOORS, 자리=seats, 사람=0, 객석=dict(의자=SEATN, 휠체어=4, 줄=NROW, 앞뒤=0.95, 옆=PIT, 눈높이=1.15, 머리위=1.27, 천장=3.5),
         가구개수표=dict(방별=CNT, 합계=TOTAL), 바뀐곳=CH, 소방=FIRE, 재질표=MAT, 라운지24=[l for l in A['lounge24']],
         화장실_코어=dict(출처='a26 cinema/wc13.js standard + a20 고친 판', 방={k_: dict(bounds=v_['bounds'], 칸=len(v_['stalls']), 소변기=len(v_['urinals']), 세면기=len(v_['basins'])) for k_, v_ in WC_CORE.items()}),
         배관칸={n: dict(poly=rnd(g), 면적=round(g.area, 2), 쓰임='배관 점검(점검문 0.7, 평소 잠금)') for n, g in PIPE.items()})
fn = OUT + ('13F_v1_안.json' if not VAR else f'13F_v1_{VAR}.json')
json.dump(D, open(fn, 'w'), ensure_ascii=False, indent=0)
print('객석', SEATN, '가구', len(OBJ), '벽', len(walls), 'S', len(S_LIST), 'D', len(D_LIST), '자리', seats)
print({n: r['면적'] for n, r in D['칸'].items()}); print('저장', fn)
