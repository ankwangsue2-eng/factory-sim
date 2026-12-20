# 16층 정식 도면 v5g(광수 12/20 20:35: 카페·바 두 번째 출구 = 앞면 유리 비상문 + 소방 설비 자리) / v5f(광수 12/20 20:26: 화물 EV 16층 연장, 문 = 식당 창고 쪽) / v5e(도안팀 블라인드 검토 57점 #1~#16 고침, 부장 에이전트 12/20 20:1x) / v5d(광수 20:02: 카페 카운터 동쪽 1 m → 3.5 m, 입구 통로 1.16 m 예외) / v5b(광수 12/20 19:43~47: 카페 주문줄 칸 → 키오스크, 바 탁자 주문 단말, ㄱ자 모서리) — 서쪽 = 전망 카페(간단 도면 v8 확정), 동쪽 = 전망 바(간단 도면 v11 확정),
# 가운데 레스토랑 1·주방 1·EV 홀·직원 휴게 = v4 그대로. 좌표 단위 m, 층 자료 floor-16F.json 과 같은 좌표.
# 틀(바깥 유리·장애인 화장실·손님 문·복도 가구·EV 홀·직원 휴게)은 동·서 거울(x' = 80 - x), 안 가구는 카페·바가 다름.
import json, copy, math
from shapely.geometry import LineString as _LS, box as _box, Polygon as _PG, Point as _Pt
from shapely.ops import unary_union as _UU
SRC = '/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-16F.json'
OUT = '/home/claude/review/16F_완성/정식도면/16F_v5g_안.json'
MX = 80.0

objs = []; walls = []; aisles = []

def R(side, room, kind, box, label='', seat=0, face=None, win=False, plan='AB'):
    objs.append(dict(side=side, room=room, kind=kind, shape='rect', box=[round(v, 3) for v in box],
                     label=label, seat=seat, face=face, win=win, plan=plan))
def C(side, room, kind, cx, cy, r, label='', seat=0, face=None, win=False, plan='AB'):
    objs.append(dict(side=side, room=room, kind=kind, shape='circ', c=[round(cx, 3), round(cy, 3)], r=r,
                     label=label, seat=seat, face=face, win=win, plan=plan))
def P(side, room, kind, pts, label='', seat=0, face=None, win=False, plan='AB'):
    objs.append(dict(side=side, room=room, kind=kind, shape='poly', pts=[[round(x, 3), round(y, 3)] for x, y in pts],
                     label=label, seat=seat, face=face, win=win, plan=plan))
def W(side, kind, a, b, label='', sv=None, frame=False, slide=None):
    # v5e: slide = 미닫이 문짝이 들어가는 쪽('+' = a→b 방향 끝 너머, '-' = a 너머). 벽 속(포켓)으로 들어감 → 그쪽 벽이 문 폭 이상 있어야 함(가구검사)
    walls.append(dict(side=side, kind=kind, a=list(a), b=list(b), label=label, sv=sv, frame=frame, slide=slide))
def A(side, name, box, minw, plan='AB'):
    aisles.append(dict(side=side, name=name, box=[round(v, 3) for v in box], minw=minw, plan=plan))
def chair(side, room, cx, cy, face, plan='AB', win=False, w=0.45, staff=False):
    h = w / 2
    R(side, room, 'staffchair' if staff else 'chair', [cx - h, cy - h, cx + h, cy + h], '', 0 if staff else 1, face, win, plan)

_F = json.load(open(SRC)); _PL4 = _PG(_F['plate'][0]); _pl = _LS(_F['plate'][0] + [_F['plate'][0][0]])

# ---------- 공통 치수 ----------
Y_WALL = 61.6     # 바 주방·바 창고·장애인 화장실 아래(남쪽) 끝 줄 — 화장실 2.4 x 2.2 m (안 2.3 x 2.1 m)
Y_CF, Y_CB = 60.2, 60.7   # 바 카운터 앞·뒤 (깊이 0.5 m)
Y_K = 61.65               # 바 주방·창고 남쪽 벽 → 직원 서는 자리 0.95 m (부장 19:4x). 화장실은 61.6 그대로(안 깊이 2.1 m), 화장실 아래 직원 길 0.9 m
DOOR = (61.0, 62.6)       # 손님 문 1.6 m (복도 쪽 옆벽 x=56 / 24)
STOOL_R = 0.2             # 스툴 지름 40 cm
SEAT_BACK = 0.3           # v5e(검토 #10): 스툴에 앉은 사람 뒤 0.3 m는 통로와 따로
ST_GAP_BAR = 0.65         # v5e(검토 #10): 바 스툴 간격 0.65 m
LEDGE_D = 0.35            # v5e(검토 #16): 창가 선반 깊이 35 cm(수치표)

# 동쪽 손님 쪽 바깥 유리선(곡면 끝 → 남쪽 유리 → 남동 모서리). 동쪽 유리(x 75.99)에는 선반 없음(직원 문 앞).
_g = _pl.intersection(_box(56.0, 57.7, 75.9, 61.0))
_g = max(_g.geoms, key=lambda g: g.length) if hasattr(_g, 'geoms') else _g
_c = list(_g.coords)
if _c[0][0] > _c[-1][0]: _c = _c[::-1]
_c = [p for p in _c if p[0] < 75.9] + [(75.99, 57.75)]
GE = _LS(_c)
GW = _LS([(MX - x, y) for x, y in GE.coords])
def band(G, d0, d1, clip):
    o1 = G.offset_curve(d0, join_style=1); o2 = G.offset_curve(d1, join_style=1)
    b = _PG(list(o1.coords) + list(o2.coords)[::-1]).buffer(0).intersection(clip)
    return max(b.geoms, key=lambda g: g.area) if hasattr(b, 'geoms') else b
def side_sign(G, ref):  # 유리선의 안쪽(바닥 쪽) 오프셋 부호
    return 1 if _PL4.contains(G.offset_curve(0.5).interpolate(0.5, normalized=True)) else -1
sE = side_sign(GE, None); sW = side_sign(GW, None)
# v5e(검토 #10): 스툴은 선반·카운터 밑(무릎 턱 0.25 m)에 반쯤 밀어 넣어 두고, 앉으면 뒤로 0.3 m → 창가 스툴 뒤 0.3 m + 통로 1.2 m + 바 스툴 뒤 0.3 m
#   창가 스툴 가운데 = 유리에서 0.40 m(선반 앞 끝), 통로 = 유리에서 0.90~2.10 m, 바 스툴 가운데 = 카운터 앞선 안쪽 0.15 m
ST_OFF = 0.05 + LEDGE_D; BAND_D0 = ST_OFF + STOOL_R + SEAT_BACK
BAND_E = band(GE, sE * BAND_D0, sE * (BAND_D0 + 1.2), _box(56.0, 57.0, 73.5, 63.0))
# 서쪽 카페: 곧은 유리 쪽은 스툴 뒤 1.2 m, 곡선 유리 쪽은 스툴이 없으니 유리에 붙여 1.2 m (주문 줄과 안 겹치게)
_GWc = _LS([p for p in GW.coords if p[0] >= 20.2])
# v5e: 스툴 뒤 0.3 m 띄우고 1.2 m(58.88~60.08), 서쪽 끝 6.45 m까지는 낮은 전망석, 스툴 끝 ↔ 곡선 유리 잇는 칸
BAND_W = _box(6.45, 58.65, 20.3, 59.85).union(_box(19.6, 58.2, 20.9, 59.85)).union(band(_GWc, sW * 0.1, sW * 1.3, _box(20.25, 57.0, 24.0, 63.0))).buffer(0)
BAND_W = max(BAND_W.geoms, key=lambda g: g.area) if hasattr(BAND_W, 'geoms') else BAND_W

# ======================= 틀(동·서 같음) =======================
TW = '장애인·가족 화장실'
for sd, f in (('E', lambda x: x), ('W', lambda x: MX - x)):
    sx = 1 if sd == 'E' else -1
    W(sd, 'glass_ext', (f(59.79), 57.75), (f(75.99), 57.75), '바깥 유리(남)', frame=True)
    W(sd, 'glass_ext', (f(75.99), 57.75), (f(75.99), 62.6), '바깥 유리(끝)', frame=True)
    W(sd, 'glass_int', (f(56.0), 60.577), (f(56.0), DOOR[0]), '옆 유리', frame=True)
    W(sd, 'door', (f(56.0), DOOR[0]), (f(56.0), DOOR[1]), '손님 문 1.6 m(양여닫이 유리문)', (sx, 0), frame=True)
    # 장애인·가족 화장실 2.4 x 2.2 m — 문은 복도로 바로, 앞벽 = 복도 경계선(y 63.8)
    W(sd, 'wall', (f(65.5), Y_WALL), (f(67.9), Y_WALL), '화장실 아래 끝(줄임)', frame=True)
    W(sd, 'wall', (f(65.5), Y_WALL), (f(65.5), 63.8), '', frame=True)
    W(sd, 'wall', (f(67.9), Y_WALL), (f(67.9), 63.8), '', frame=True)
    # v5e(검토 #8): 문을 동쪽 끝으로 옮겨(66.7~67.7) 서쪽 벽 1.2 m 속으로 문짝이 다 들어가게(포켓 미닫이) → 1.0 m 다 열림
    W(sd, 'wall', (f(65.5), 63.8), (f(66.7), 63.8), '화장실 앞벽(문짝 들어가는 벽 1.2 m)', frame=True)
    W(sd, 'door', (f(66.7), 63.8), (f(67.7), 63.8), '화장실 문 1.0 m(자동 미닫이, 벽 속으로 다 열림)', None, frame=True, slide='-')
    W(sd, 'wall', (f(67.7), 63.8), (f(67.9), 63.8), '', frame=True)
    # 화장실 안 기구 (안 치수 2.3 x 2.1 m: 대변기 앞 1.4 x 1.4 m, 옆 0.75 m 비움)
    def fb(b): return b if sd == 'E' else [MX - b[2], b[1], MX - b[0], b[3]]
    R(sd, TW, 'wc', fb([67.225, 61.65, 67.675, 62.4]), '대변기(손잡이 양쪽)', win=True)
    R(sd, TW, 'wc', fb([65.55, 62.45, 66.1, 63.05]), '세면대(무릎 들어감)', win=True)
    R(sd, TW, 'wc', fb([65.55, 61.65, 65.95, 62.3]), '기저귀 교환대(접이식)', win=True)
    R(sd, TW, 'wc', fb([67.75, 62.6, 67.85, 63.0]), '비상벨·휴지', win=True)
    A(sd, '화장실 대변기 앞 1.4 x 1.4 m', fb([66.3, 62.4, 67.7, 63.75]), 1.35)
    A(sd, '화장실 대변기 옆 0.75 m', fb([66.45, 61.65, 67.2, 62.4]), 0.75)

# ======================= 동쪽 = 전망 바 (간단 도면 v11) =======================
E = 'E'; BAR = '전망 바'; BK = '바 주방'; BS = '바 창고'; BZ = '바 직원 자리'
W(E, 'glass_int', (56.0, DOOR[1]), (56.0, 63.8), '옆 유리')
# v5g(광수 12/20 20:35): 두 번째 출구 = 서빙 길 북쪽 끝 앞면 유리 비상문 1.0 m(자동 미닫이, 비상 때 열림 고정) → 복도
W(E, 'glass_int', (56.0, 63.8), (64.4, 63.8), '앞면 유리(복도 경계 한 줄)')
W(E, 'door', (64.4, 63.8), (65.4, 63.8), '비상문 1.0 m(유리 자동 미닫이, 비상 때 열림 고정) → 복도', None, slide='-')
W(E, 'glass_int', (65.4, 63.8), (65.5, 63.8), '')
A(E, '비상문 앞 1.2 m 비움', [64.4, 62.6, 65.4, 63.8], 1.0)
A(E, '피난 통로: 서빙 길 → 비상문', [64.3, 59.73, 65.5, 63.8], 1.2)
# 바 주방 (줄임) 67.9~72.0 x 61.6~63.8
W(E, 'wall', (67.9, Y_K), (68.0, Y_K))
W(E, 'door', (68.0, Y_K), (68.9, Y_K), '주방 문 0.9 m', (0, 1))
W(E, 'wall', (68.9, Y_K), (69.0, Y_K))
W(E, 'wall', (69.0, Y_K), (69.0, 62.0)); W(E, 'wall', (69.0, 62.0), (70.4, 62.0), '뒤 선반 오목'); W(E, 'wall', (70.4, 62.0), (70.4, Y_K))
W(E, 'wall', (70.4, Y_K), (70.5, Y_K))
W(E, 'pass', (70.5, Y_K), (71.9, Y_K), '음식 내주는 오픈 선반(아래 0.9 m 선반, 위 뚫음)')
W(E, 'wall', (71.9, Y_K), (72.0, Y_K))
W(E, 'wall', (72.0, Y_K), (72.0, 63.8), '주방|창고·화물 EV 벽')
W(E, 'wall', (67.9, 63.8), (70.5, 63.8))
W(E, 'door', (70.5, 63.8), (71.4, 63.8), '주방 뒷문 0.9 m(미닫이, 벽 속으로 — 피난 복도 안 막음) → 뒤 통로', None, slide='-')   # v5e 검토 #6
W(E, 'wall', (71.4, 63.8), (72.0, 63.8))
# 바 창고 (일자) 72.0~75.99 x 61.6~62.6
W(E, 'wall', (72.0, Y_K), (72.8, Y_K))
W(E, 'door', (72.8, Y_K), (73.7, Y_K), '창고 문 0.9 m(미닫이, 벽 속으로)', None, slide='+')   # v5e 검토 #1
W(E, 'wall', (73.7, Y_K), (75.99, Y_K))
W(E, 'wall', (72.0, 62.6), (75.99, 62.6), '화물 EV 승강로 벽')
# 카운터 같은 줄 끝 직원 문 (남쪽 = 정문 쪽을 봄)
W(E, 'wall', (74.85, 60.45), (74.95, 60.45))
W(E, 'door', (74.95, 60.45), (75.85, 60.45), '직원 문 0.9 m(안쪽 = 직원 자리로 열림)', (0, 1))   # v5e 검토 #10
W(E, 'wall', (75.85, 60.45), (75.99, 60.45))

# 안내대 — 입구 벽(x 56) 쪽으로 붙임, 직원은 뒤(북쪽)에서 들어오는 손님을 봄
# v5e(검토 #15): 서서 쓰는 포디움(의자 없음), 문짝 끝에서 떼려고 동쪽으로 0.5 m
R(E, BAR, 'counter', [56.65, 62.75, 57.75, 63.2], '안내 포디움(서서)')
R(E, BAR, 'zone', [56.65, 63.2, 57.75, 63.75], '직원 서서')
R(E, BAR, 'sign', [55.7, 62.7, 55.88, 63.6], '간판')
A(E, '손님 문 안쪽 비움', [56.0, DOOR[0], 57.5, DOOR[1]], 1.5)

# 창가 노란 선반 + 스툴(유리 따라 끝까지)
# v5e: 선반 깊이 35 cm(수치표 #16), 동쪽 끝(x 73.5~)은 낮은 전망석(검토 #14)
X_BARW = 73.5; X_LOW_E = 73.5
_a = list(GE.offset_curve(sE * 0.05, join_style=2).coords); _b = list(GE.offset_curve(sE * (0.05 + LEDGE_D), join_style=2).coords)
_lg = _PG(_a + _b[::-1]).buffer(0).intersection(_box(50, 50, X_LOW_E, 70))
P(E, BAR, 'ledge', list(_lg.exterior.coords)[:-1], '창가 선반(유리 따라 한 줄, 폭 35 cm)', win=True)
_s = GE.offset_curve(sE * ST_OFF, join_style=1)
_land = _box(56.0, DOOR[0] - 0.15, 57.6, DOOR[1])
d = 0.3; NST_E = 0; _pts = []
while d < _s.length - 0.25:
    pt = _s.interpolate(d)
    if pt.x + STOOL_R < X_BARW and pt.buffer(STOOL_R).distance(_land) > 0.05 and _Pt(round(pt.x, 3), round(pt.y, 3)).buffer(STOOL_R, 32).intersection(_PG([(round(x, 3), round(y, 3)) for x, y in BAND_E.exterior.coords])).area < 1e-7:
        _pts.append(pt)
    d += ST_GAP_BAR
for pt in _pts:
    q = GE.interpolate(GE.project(pt))
    C(E, BAR, 'stool', pt.x, pt.y, STOOL_R, '', 1, 'S', True); objs[-1]['tuck'] = 1; objs[-1]['ang'] = round(math.atan2(q.y - pt.y, q.x - pt.x), 4); NST_E += 1
aisles.append(dict(side=E, name='창가 스툴 뒤 손님 통로 1.2 m(유리 따라, 스툴 뒤 0.3 m 띄움)', poly=[[round(x, 3), round(y, 3)] for x, y in BAND_E.exterior.coords],
                   box=[round(v, 3) for v in BAND_E.bounds], minw=1.2, w=1.2, plan='AB'))
# 낮은 전망석(동쪽 끝, 휠체어) — 높이 74 cm, 무릎 들어감 65 cm, 의자 빼면 휠체어
R(E, BAR, 'table', [X_LOW_E, 57.8, 75.9, 58.4], '낮은 전망 탁자 74 cm(휠체어)', win=True)
for cx in (73.9, 74.7, 75.5): chair(E, BAR, cx, 58.675, 'S', win=True)
A(E, '낮은 전망석 휠체어 접근·돌림', [73.0, 58.95, 75.95, 60.2], 1.2)

# 긴 바 카운터 + ㄱ자 픽업대(화장실 벽까지), 직원 서는 자리 0.9 m
# v5b ㄱ자 모서리(RULES 5장): 상판은 이어지지만 모서리 아래는 빈칸(쓰레기통 자리), 픽업대 아래 칸은 모서리에서 0.3 m 떼어 시작
R(E, BAR, 'bin', [65.5, Y_CF, 65.95, Y_CB + 0.32], '모서리 빈칸(쓰레기통)', win=True)
R(E, BAR, 'counter', [65.5, Y_CB + 0.32, 65.95, Y_WALL], '픽업대(ㄱ자)', win=True)
R(E, BAR, 'counter', [65.95, Y_CF, 74.85, Y_CB], '긴 바 카운터 8.9 m(손님 쪽 상판 + 아래 개수대·제빙기·냉장 서랍)', win=True)
R(E, BZ, 'zone', [67.9, Y_CB, 75.99, Y_K], '직원 서는 자리 0.95 m', win=True)
R(E, BZ, 'zone', [65.95, Y_CB, 67.9, Y_WALL], '직원 길', win=True)
R(E, BZ, 'shelf', [69.0, Y_K, 70.4, 62.0], '뒤 선반(술병·잔)', win=True)
A(E, '바 직원 서는 자리 0.95 m', [67.9, Y_CB, 74.85, Y_K], 0.95)
A(E, '바 직원 길(화장실 아래 → 픽업대)', [65.95, Y_CB, 67.9, Y_WALL], 0.9)
A(E, '직원 문 앞', [74.95, 59.55, 75.85, 60.45], 0.9)
NBS = 0
x = 66.25
while x + STOOL_R <= 73.3:   # v5e: 간격 0.65 m, 동쪽 끝은 낮은 전망석 휠체어 자리
    C(E, BAR, 'stool', x, Y_CF + 0.15, STOOL_R, '', 1, 'N', True); objs[-1]['tuck'] = 1; NBS += 1; x += ST_GAP_BAR
A(E, '서빙 길 1.2 m(픽업대 앞)', [64.3, 59.73, 65.5, 63.8], 1.2)

# 둥근 탁자 8개(지름 70 cm, 의자 2개씩 동·서) — 3열 x 3줄에서 창가 통로에 걸리는 1개 뺌
TR = 0.35; COLS = [59.35, 61.85]; ROWS = [60.45, 61.95, 63.35]   # v5e(검토 #5): 2열 — 등 맞댄 의자 사이 0.9 m, 의자 뒤 0.45 m
NRT_E = 0
for yy in ROWS:
    for xx in COLS:
        blk = _box(xx - 0.8, yy - 0.35, xx + 0.8, yy + 0.35)
        if blk.intersection(BAND_E).area > 1e-6 or not _PL4.contains(blk): continue
        C(E, BAR, 'table', xx, yy, TR, '둥근 2인'); NRT_E += 1
        R(E, BAR, 'tablet', [xx - 0.08, yy - 0.06, xx + 0.08, yy + 0.06], '주문 단말(태블릿 받침)')
        chair(E, BAR, xx - 0.575, yy, 'E'); chair(E, BAR, xx + 0.575, yy, 'W')
A(E, '탁자 줄 사이(위)', [58.55, 62.3, 62.65, 63.0], 0.7)
A(E, '탁자 줄 사이(아래)', [60.85, 60.8, 62.65, 61.6], 0.8)

# 바 주방 설비 (9.0 m²)
for b, t in [([68.0, 63.15, 68.75, 63.75], '냉장고'), ([68.85, 63.2, 69.75, 63.75], '개수대'), ([69.8, 63.2, 70.4, 63.75], '식기세척기'),
             ([71.45, 63.3, 71.95, 63.75], '선반'), ([71.35, 62.0, 71.95, 63.1], '인덕션 2구·튀김기'), ([70.5, 61.7, 71.05, 62.2], '작업대'),
             ([68.0, 61.65, 68.9, 61.7], '')]:
    if t: R(E, BK, 'equip', b, t, win=True)
A(E, '바 주방 안 통로', [68.0, 62.2, 71.3, 63.15], 0.9)
A(E, '주방 문 안쪽', [68.0, 61.7, 68.9, 62.2], 0.5)
# 바 창고 (일자, 4.0 x 1.0 m)
R(E, BS, 'shelf', [72.1, 62.25, 75.9, 62.55], '얕은 벽 선반 30 cm(병·잔·종이류) — 제빙기는 카운터 아래, 케그는 식당 창고', win=True)   # v5e 검토 #1
A(E, '바 창고 안 통로', [72.05, 61.7, 75.95, 62.25], 0.55)

# ======================= 서쪽 = 전망 카페 (간단 도면 v8) =======================
Wd = 'W'; CF = '전망 카페'; CP = '카페 준비실'; CZ = '카페 직원 자리'
Y_P = 62.6   # 준비실 아래 벽
W(Wd, 'wall', (24.0, DOOR[1]), (24.0, 63.8), '준비실 옆벽')
# v5g(광수 12/20 20:35): 두 번째 출구 = 화장실 동쪽 앞면 유리 비상문 1.0 m(자동 미닫이, 비상 때 열림 고정) → 복도
W(Wd, 'glass_int', (14.5, 63.8), (14.6, 63.8), '')
W(Wd, 'door', (14.6, 63.8), (15.6, 63.8), '비상문 1.0 m(유리 자동 미닫이, 비상 때 열림 고정) → 복도', None, slide='+')
W(Wd, 'glass_int', (15.6, 63.8), (18.4, 63.8), '앞면 유리(복도 경계)')
A(Wd, '비상문 앞 1.2 m 비움', [14.6, 62.6, 15.6, 63.8], 1.0)
A(Wd, '피난 통로: 창가 통로 → 비상문', [14.55, 59.85, 15.75, 63.8], 1.2)
# 카페 준비실 18.4~24.0 x 62.6~63.8
W(Wd, 'wall', (18.4, Y_P), (18.4, 63.8))
W(Wd, 'wall', (18.4, 63.8), (22.9, 63.8))
W(Wd, 'door', (22.9, 63.8), (23.8, 63.8), '준비실 뒷문 0.9 m(미닫이, 벽 속으로) → 복도', None, slide='-')
W(Wd, 'wall', (23.8, 63.8), (24.0, 63.8))
W(Wd, 'wall', (18.4, Y_P), (19.0, Y_P))
W(Wd, 'door', (19.0, Y_P), (19.9, Y_P), '준비실 문 0.9 m(미닫이, 벽 속으로)', None, slide='+')   # v5e 검토 #2
W(Wd, 'wall', (19.9, Y_P), (24.0, Y_P))
# 직원 자리 18.4~20.9 x 61.7~62.6 (0.9 m), 주문·픽업 카운터 61.2~61.7
W(Wd, 'door', (18.4, 61.7), (18.4, Y_P), '직원 문 0.9 m', (1, 0))
W(Wd, 'wall', (21.9, 61.2), (21.9, Y_P), '카운터 끝 벽(v5d 동쪽 1 m)')
# v5b(광수 12/20 19:43~47): 왼쪽(서)부터 픽업 → 커피 기계·그라인더 → 계산 단말(작게)
# v5d(광수 12/20 20:02): 동쪽으로 1 m 늘려 3.5 m — 픽업 0.9 → 커피 기계·그라인더 2.1 → 계산 단말 0.5. 잔 반납 2단 선반 = 픽업 서쪽 끝
R(Wd, CF, 'counter', [18.4, 61.2, 19.3, 61.7], '픽업', win=True)
R(Wd, CF, 'shelf', [17.7, 61.2, 18.4, 61.6], '잔 반납 2단 선반 70×40', win=True)   # v5e 검토 #9: 픽업 바로 서쪽, 도면 물건
# v5g(광수 12/20 20:40 카페 주문 자리 = 가): 픽업 0.9 → 계산 단말 0.5 → 커피 기계·그라인더 1.6 → 작업 상판 0.5(입구 좁은 곳, 손님 안 섬)
R(Wd, CF, 'counter', [19.3, 61.2, 19.8, 61.7], '계산 단말', win=True)
R(Wd, CF, 'counter', [19.8, 61.2, 21.4, 61.7], '커피 기계·그라인더 1.6 m', win=True)
R(Wd, CF, 'counter', [21.4, 61.2, 21.9, 61.7], '작업 상판(손님 서지 않음)', win=True)
R(Wd, CZ, 'zone', [18.4, 61.7, 21.9, Y_P], '직원 서는 자리 0.9 m', win=True)
A(Wd, '카페 직원 서는 자리 0.9 m', [18.45, 61.7, 21.85, Y_P], 0.9)
# v5b: 입구 안쪽 '주문 줄' 칸 없앰 → 그 자리에 키오스크 2대(서서 쓰는 형 0.5 x 0.45 m, 준비실 벽에 붙여 남쪽 = 입구 쪽을 봄)
# v5d: 키오스크는 카운터 끝 벽과 손님 문 사이 남은 칸(0.6 m)에 1대만 들어감(2번째는 후보 그림)
R(Wd, CF, 'kiosk', [21.95, 62.15, 22.45, 62.6], '키오스크', face='S')
A(Wd, '키오스크 앞 서는 자리', [21.95, 61.65, 22.45, 62.15], 0.5)
A(Wd, '주문하는 자리(계산 단말 앞, 깊이 1.0 m)', [19.3, 60.2, 19.8, 61.2], 0.5)
A(Wd, '주문 줄(기다림 2명, 계산 단말에서 동쪽으로 카운터 따라)', [19.8, 60.35, 20.9, 61.2], 0.8)
A(Wd, '픽업 앞(비움)', [18.4, 60.3, 19.3, 61.2], 0.9)
A(Wd, '손님 문 안쪽 비움', [22.5, DOOR[0], 24.0, DOOR[1]], 1.5)
A(Wd, '직원 문 앞', [17.85, 61.7, 18.4, Y_P], 0.5)
for b, t in [([18.45, 63.3, 20.0, 63.75], '개수대·식기세척기'), ([20.05, 63.3, 21.3, 63.75], '냉장고·제빙기'),
             ([21.35, 63.3, 22.8, 63.75], '선반(원두·우유·컵)'), ([18.45, 62.65, 18.95, 62.95], '정수 필터·온수기(벽걸이)')]:
    R(Wd, CP, 'equip', b, t, win=True)
A(Wd, '준비실 안 통로', [19.0, 62.65, 23.95, 63.3], 0.65)
# 창가 선반 + 스툴(곧은 남쪽 유리만, 곡선은 손님 통로)
X_LOW_W = 6.45   # v5e(검토 #14): 서쪽 끝 2.4 m = 낮은 전망석(74 cm, 휠체어)
R(Wd, CF, 'ledge', [X_LOW_W, 57.8, 20.2, 57.8 + LEDGE_D], '창가 선반(유리 따라 한 줄, 폭 35 cm)', win=True)
NST_W = 0; x = X_LOW_W + 0.3
while x + STOOL_R <= 20.05:
    C(Wd, CF, 'stool', x, 57.8 + LEDGE_D, STOOL_R, '', 1, 'S', True); objs[-1]['tuck'] = 1; objs[-1]['ang'] = round(-math.pi / 2, 4); NST_W += 1; x += 0.6
R(Wd, CF, 'table', [4.05, 57.8, X_LOW_W, 58.4], '낮은 전망 탁자 74 cm(휠체어)', win=True)
for cx in (4.55, 5.25, 5.95): chair(Wd, CF, cx, 58.675, 'S', win=True)
A(Wd, '낮은 전망석 휠체어 접근·돌림 1.5 m', [6.45, 58.95, 7.95, 60.45], 1.5)
BAND_W = BAND_W.difference(_box(18.4, 61.2, 21.9, 62.6)).buffer(0)
BAND_W = max(BAND_W.geoms, key=lambda g: g.area) if hasattr(BAND_W, 'geoms') else BAND_W
_q = _Pt(21.9, 61.2); EXC_W = round(_q.distance(GW), 2)
aisles.append(dict(side=Wd, name=f'예외: 카페 입구 통로 카운터 끝 ↔ 곡선 유리 {EXC_W} m (광수 12/20 20:02)', box=[21.9 - 0.05, 59.8, 21.95, 61.2], minw=1.2, w=EXC_W, exc='광수 12/20 20:02', plan='AB'))
aisles.append(dict(side=Wd, name='창가 스툴 뒤 손님 통로 1.2 m(입구 → 서쪽 끝)', poly=[[round(x, 3), round(y, 3)] for x, y in BAND_W.exterior.coords],
                   box=[round(v, 3) for v in BAND_W.bounds], minw=1.2, w=1.2, plan='AB'))
# 구석 소파석 2 (화물 EV 승강로 아래)
for x0 in (4.3, 6.2):
    R(Wd, CF, 'sofa', [x0, 62.05, x0 + 1.4, 62.55], '소파 2인', 2, 'S', True)
    R(Wd, CF, 'table', [x0 + 0.1, 61.25, x0 + 1.3, 61.95], '구석 4인', win=True)
    chair(Wd, CF, x0 + 0.4, 60.95, 'N', win=True); chair(Wd, CF, x0 + 1.0, 60.95, 'N', win=True)
# 옛 주방 칸: 벽 소파 1줄 + 탁자 2
R(Wd, CF, 'sofa', [8.2, 63.2, 11.9, 63.75], '벽 소파(4인)', 4, 'S')
for x0 in (8.5, 10.4):
    R(Wd, CF, 'table', [x0, 62.45, x0 + 1.2, 63.1], '4인')
    chair(Wd, CF, x0 + 0.3, 62.2, 'N'); chair(Wd, CF, x0 + 0.9, 62.2, 'N')
# 새 둥근 탁자(빨간 테) 3 — 옛 주방 칸 앞 2, 화장실 앞 1
NRT_W = 0
TRC = 0.30   # v5e(검토 #16 수치표): 카페 둥근 2인 탁자 지름 60 cm(바는 70 cm 그대로)
for xx in (9.2, 12.6):   # v5e(검토 #5): 3 → 2, 등 맞댄 의자 사이 0.9 m 이상
    C(Wd, CF, 'table', xx, 60.95, TRC, '둥근 2인'); NRT_W += 1
    chair(Wd, CF, xx - TRC - 0.225, 60.95, 'E'); chair(Wd, CF, xx + TRC + 0.225, 60.95, 'W')
# 화장실과 카운터 사이 둥근 탁자 4
for yy in (63.15, 61.55):   # v5e(검토 #5): 줄마다 4 → 1(가운데), 의자 뒤 0.45 m 이상
    for xx in (16.5,):   # v5g: 비상문 피난 통로(x 14.55~15.75)를 비우려고 0.05 m 동쪽
        C(Wd, CF, 'table', xx, yy, TRC, '둥근 2인'); NRT_W += 1
        chair(Wd, CF, xx - TRC - 0.225, yy, 'E'); chair(Wd, CF, xx + TRC + 0.225, yy, 'W')
A(Wd, '탁자 줄 사이', [14.5, 61.9, 18.4, 62.8], 0.9)
A(Wd, '벽 소파 앞 의자 ↔ 둥근 탁자 사이', [8.0, 61.3, 12.1, 61.975], 0.65)

# ======================= 직원 휴게·EV 홀·복도 대기 (v4 그대로, 바 손님 문이 내려간 만큼 복도 벤치 1.6 m 서쪽으로) =======================
_n0o, _n0w, _n0a = len(objs), len(walls), len(aisles)
# ---------------- 식당 창고·직원 휴게(동) ----------------
S = '식당 창고·직원 휴게'
# v5e(검토 #13): 식재료 창고(남쪽) ↔ 직원 휴게·탈의(북쪽)를 칸막이+문으로 나눔(위생), 사물함 2단 32칸, 복도 문·창고 문 미닫이
# v5f(광수 12/20 20:26 물류 결정): 화물 EV(승강로 x72~75.99, y62.6~65.6)를 16층까지 연장 — 문 = 승강로 북쪽 면(y 65.6)에서 식재료 창고 쪽으로, 문 앞 1.5 m 비움
W(E, 'door', (71.05, 65.6), (71.95, 65.6), '휴게실 문 0.9 m(미닫이, 벽 속으로)', None, slide='+')
W(E, 'door', (74.2, 65.6), (75.3, 65.6), '화물 EV 문 1.1 m(16층까지 연장, 승강기 미닫이 문 → 식재료 창고)', None, slide='-')
W(E, 'wall', (72.1, 65.6), (72.1, 65.7), '창고 칸막이')
W(E, 'door', (72.1, 65.7), (72.1, 66.55), '식재료 창고 문 0.85 m(미닫이, 벽 속으로)', None, slide='+')
W(E, 'wall', (72.1, 66.55), (72.1, 67.55), '창고 칸막이(문짝 들어가는 벽)')
W(E, 'wall', (72.1, 67.55), (74.95, 67.55), '창고 칸막이')
R(E, S, 'equip', [72.2, 65.65, 73.0, 66.25], '냉장·냉동고')
R(E, S, 'shelf', [72.2, 67.2, 73.7, 67.55], '식재료 선반(깊이 35 cm)')
A(E, '식재료 창고 안 통로', [72.15, 66.25, 74.15, 67.2], 0.9)
A(E, '화물 EV 문 앞 1.5 m 비움(카트)', [74.2, 65.65, 75.3, 67.15], 1.1)
A(E, '휴게실 입구(창고 옆 복도)', [71.05, 65.6, 72.05, 67.55], 0.9)
R(E, S, 'locker', [71.05, 67.6, 71.45, 71.6], '사물함 2단 32칸(폭 25 cm × 16줄)')
R(E, S, 'equip', [71.05, 71.9, 71.45, 72.3], '정수기')
R(E, S, 'equip', [72.4, 67.65, 72.95, 68.05], '전자레인지장')
R(E, S, 'bench', [73.65, 67.65, 74.6, 68.05], '벤치 2', 2, 'N')
R(E, S, 'table', [72.45, 68.95, 73.65, 69.7], '휴게 탁자 3인')
chair(E, S, 72.75, 68.725, 'N', staff=True); chair(E, S, 73.35, 68.725, 'N', staff=True); chair(E, S, 72.75, 69.925, 'S', staff=True)
A(E, '사물함 앞 통로', [71.5, 67.6, 72.4, 71.6], 0.9)

# ---------------- EV 홀(동) — 엘리베이터 문 맞은편 벽(x 50.7, 주방 1·레스토랑 쪽)에 백화점식 대기 가구 ----------------
H = 'EV 홀'
R(E, H, 'bin', [50.75, 65.75, 51.2, 66.65], '분리수거함 3칸'); objs[-1]['new'] = 13
for y0 in (66.8, 69.0, 71.2, 73.4):     # 3인 벤치 4개, 사이 0.4 m 같은 간격
    R(E, H, 'bench', [50.75, y0, 51.25, y0 + 1.8], '벤치 3인', 3, 'E'); objs[-1]['new'] = 13
R(E, H, 'bin', [50.75, 75.35, 51.2, 76.25], '분리수거함 3칸'); objs[-1]['new'] = 13
HC = '복도 대기'   # EV 홀·계단 옆 넓은 복도, 창가 쪽
# v5e(검토 #12): 주방 1 뒷문(x 49.0~49.9) 정면 창가를 비우려고 벤치·분리수거함을 서쪽으로
R(E, HC, 'bin', [45.2, 61.9, 46.05, 62.35], '분리수거함', win=True); objs[-1]['new'] = 9
R(E, HC, 'bench', [46.2, 61.85, 48.0, 62.35], '벤치 3인(창 봄)', 3, 'S', True); objs[-1]['new'] = 9
R(E, HC, 'bench', [51.85, 61.35, 53.65, 61.85], '벤치 3인(창 봄)', 3, 'S', True); objs[-1]['new'] = 9
R(E, HC, 'bin', [53.8, 61.0, 54.25, 61.9], '분리수거함', win=True); objs[-1]['new'] = 9
A(E, '바 손님 문 앞 비움 1.5 m', [54.5, 61.0, 56.0, 62.6], 1.5)
A(E, '복도(넓은 곳) 통행', [44.0, 62.4, 56.0, 65.6], 1.8)
A(E, 'EV 홀 북쪽 통행', [51.3, 72.7, 53.7, 76.9], 1.2)
A(E, 'EV 문 앞 대기(비움)', [51.5, 65.65, 53.7, 72.7], 1.5)
for o in objs[_n0o:]: o['frame'] = True
for w in walls[_n0w:]: w['frame'] = True
FL = {'E': 'W', 'W': 'E', 'N': 'N', 'S': 'S'}
def mbox(b): return [round(MX - b[2], 3), b[1], round(MX - b[0], 3), b[3]]
for o in list(objs[_n0o:]):
    m = copy.deepcopy(o); m['side'] = 'W'
    if m['shape'] == 'rect': m['box'] = mbox(m['box'])
    elif m['shape'] == 'poly': m['pts'] = [[round(MX - x, 3), y] for x, y in m['pts']]
    else: m['c'] = [round(MX - m['c'][0], 3), m['c'][1]]
    if m['face']: m['face'] = FL[m['face']]
    objs.append(m)
for w in list(walls[_n0w:]):
    m = copy.deepcopy(w); m['side'] = 'W'
    m['a'] = [round(MX - w['a'][0], 3), w['a'][1]]; m['b'] = [round(MX - w['b'][0], 3), w['b'][1]]
    if m.get('sv'): m['sv'] = [-m['sv'][0], m['sv'][1]]
    walls.append(m)
for a in list(aisles[_n0a:]):
    m = copy.deepcopy(a); m['side'] = 'W'; m['box'] = mbox(a['box']); aisles.append(m)
for o in objs:
    if o['room'] == TW: o['frame'] = True

# v5e(검토 #1): 바 창고(깊이 0.95 m)에 안 들어가는 케그 냉장고 → 동쪽 식당 창고(바 주방 뒷문에서 복도 건너 바로)
R(E, S, 'equip', [73.05, 65.65, 74.15, 66.25], '케그 냉장고(바용)')
for o in objs[-1:]: o['frame'] = False
# ======================= 가운데 전망 레스토랑 1·주방 1 (v4 그대로) =======================
# ---------------- 가운데 전망 레스토랑 1 ----------------
Cn = 'C'; RS = '전망 레스토랑 1'
xs = [29.5 + 2.1 * i for i in range(7)]          # 탁자 1.2 m, 옆 간격 0.9 m
for x in xs:   # 창가 2인(둘 다 창 보고 나란히)
    R(Cn, RS, 'table', [x, 76.7, x + 1.2, 77.3], '창가 2인', win=True)
    chair(Cn, RS, x + 0.3, 76.44, 'N', win=True, w=0.52)
    chair(Cn, RS, x + 0.9, 76.44, 'N', win=True, w=0.52)
rows = [(73.16, 'A'), (70.12, 'B')]   # v5g(광수 12/20 20:38 레스토랑 = 가): 4인 2줄, 줄 사이(등받이 ↔ 등받이) 1.25 m
for y0, nm in rows:
    for i, x in enumerate(xs):     # v3: 계산대 빠진 C줄 5번째 칸도 4인 탁자로 채움(격자 맞춤)
        R(Cn, RS, 'table', [x, y0 + 0.5, x + 1.2, y0 + 1.25], '4인')
        if nm == 'C' and i == 5: objs[-1]['new'] = 6
        for dx in (0.3, 0.9):
            chair(Cn, RS, x + dx, y0 + 0.24, 'N', w=0.52)
            if nm == 'C' and i == 5: objs[-1]['new'] = 6
            chair(Cn, RS, x + dx, y0 + 1.51, 'S', w=0.52)
            if nm == 'C' and i == 5: objs[-1]['new'] = 6
# v5g: 남쪽 벽 2인 — 의자 뒤 0.45 m씩(등 맞댄 의자 0.9 m)이 되게 서쪽 3개 다시 둠(탁자 0.58 m), 입구 오른쪽 1개 그대로
for ux in (29.75, 32.27, 34.79):
    R(Cn, RS, 'table', [ux + 0.52, 65.7, ux + 1.1, 66.3], '2인')
    chair(Cn, RS, ux + 0.26, 66.0, 'E', w=0.52); chair(Cn, RS, ux + 1.36, 66.0, 'W', w=0.52)
R(Cn, RS, 'table', [42.2, 65.7, 42.8, 66.3], '2인')
chair(Cn, RS, 41.94, 66.0, 'E', w=0.52); chair(Cn, RS, 43.06, 66.0, 'W', w=0.52)
# v3: 안내·계산대(포디움) = 입구 문 바로 왼쪽, 손님(문) 쪽인 동쪽을 봄, 직원은 뒤(서쪽)에서 문 쪽을 봄
R(Cn, RS, 'counter', [37.75, 65.65, 38.3, 66.5], '안내·계산대'); objs[-1]['new'] = 4
R(Cn, RS, 'zone', [36.9, 65.65, 37.75, 66.5], '직원 서서'); objs[-1]['new'] = 4
# v5g: 계산대 직원 의자 뺌(서서 쓰는 포디움 — 바 안내대와 같게, 옆 2인 의자 뒤 여유)
R(Cn, RS, 'sign', [38.6, 65.25, 41.4, 65.5], '간판')
W(Cn, 'door', (39.1, 65.6), (40.9, 65.6), '입구 1.8 m(자동 양미닫이 — 계산 대기와 안 부딪침)', None, slide='both')   # v5e 검토 #11②
A(Cn, '계산대 앞 손님 대기 1.5 m', [38.3, 65.65, 39.8, 67.9], 1.5)
A(Cn, '문 앞', [39.1, 65.65, 40.9, 67.9], 1.2)
A(Cn, '창가 뒤 서빙 통로', [29.4, 74.93, 43.3, 76.18], 1.25)
A(Cn, '줄 사이 A-B 1.25 m', [29.4, 71.89, 43.3, 73.14], 1.25)
A(Cn, '줄 사이 B-2인 1.25 m', [29.4, 68.85, 43.3, 70.1], 1.25)
# v5g: 입구 쪽 빈 바닥 = 2인 탁자 5(의자 마주 봄 동·서, 의자 뒤 0.45 m씩 = 사이 0.9 m), 동쪽 끝 = 서비스 스테이션 자리(비움)
for i in range(5):
    ux = 29.75 + i * 2.54
    R(Cn, RS, 'table', [ux + 0.52, 68.25, ux + 1.12, 68.85], '2인')
    chair(Cn, RS, ux + 0.26, 68.55, 'E', w=0.52); chair(Cn, RS, ux + 1.38, 68.55, 'W', w=0.52)
A(Cn, '서비스 스테이션 자리(비움)', [41.9, 68.1, 43.3, 69.5], 1.2)
A(Cn, '주방 쪽 서빙 통로', [43.35, 65.65, 45.1, 77.2], 1.2)
A(Cn, '입구 통로(동쪽)', [40.75, 66.35, 43.3, 67.9], 1.2)
A(Cn, '입구 통로(서쪽)', [29.4, 66.55, 39.25, 67.9], 1.2)
# 주방 1 (오픈형)
K1 = '주방 1(오픈형)'
R(Cn, K1, 'pass', [45.16, 65.8, 45.55, 71.2], '내주는 선반')
R(Cn, K1, 'pass', [45.16, 72.25, 45.55, 76.9], '내주는 선반')
W(Cn, 'wall', (45.157, 65.6), (45.157, 65.8))
W(Cn, 'pass', (45.157, 65.8), (45.157, 71.2), '오픈 선반')
W(Cn, 'wall', (45.157, 71.2), (45.157, 71.28))
W(Cn, 'door', (45.157, 71.28), (45.157, 72.18), '직원 문 0.9 m', (1, 0))
W(Cn, 'wall', (45.157, 72.18), (45.157, 72.25))
W(Cn, 'pass', (45.157, 72.25), (45.157, 76.9), '오픈 선반')
W(Cn, 'wall', (45.157, 76.9), (45.157, 77.866))
R(Cn, K1, 'equip', [47.0, 67.6, 48.3, 73.4], '가운데 조리대(화구·개수대)')
for b, t in [([50.05, 65.75, 50.7, 66.55], '냉장'), ([50.05, 66.8, 50.7, 67.9], '식기세척'),
             ([50.05, 68.1, 50.7, 69.5], '개수대'), ([50.05, 69.7, 50.7, 70.5], '냉장'),
             ([50.15, 70.7, 50.7, 72.1], '선반'), ([50.05, 72.3, 50.7, 73.75], '오븐'),
             ([50.05, 74.0, 50.7, 75.6], '준비대')]:
    R(Cn, K1, 'equip', b, t)
A(Cn, '주방 통로(서)', [45.6, 65.7, 46.95, 77.2], 0.9)
A(Cn, '주방 통로(동)', [48.35, 65.7, 50.0, 77.2], 0.9)
W(Cn, 'door', (49.0, 65.6), (49.9, 65.6), '주방 1 직원 뒷문 0.9 m(불투명·저절로 닫힘, 안쪽 비닐 발 가림) → 복도(재료·쓰레기, 영업 전후)', (0, 1))
A(Cn, '주방 1 뒷문 정면 비움(창가까지)', [48.5, 61.6, 50.4, 65.55], 1.8)   # v5e 검토 #12
A(Cn, '주방 1 직원 뒷문 안쪽', [48.35, 65.65, 50.0, 66.6], 0.9)
A(Cn, '주방 1 내주는 선반 앞 1.5 m 비움', [43.35, 65.65, 45.1, 77.2], 1.5)
# ======================= v5g 소방 설비 자리 (평면 좌표, 3D safety18은 ChatGPT a25가 이 자리로 만듦) =======================
# kind: exitsign = 피난구 유도등(초록, 실제 피난 문 위에만 — RULES 6장·영화관 줄과 같은 뜻), guide = 통로 유도등(바닥 매립, dir = 가까운 출구 쪽),
#       fire = 벽 매립(앞 1 m 비움, 문 열린 폭 + 0.3 m 밖 — RULES 6장)
def FX(side, room, kind, b, label, **kw):
    o = dict(side=side, room=room, kind=kind, shape='rect', box=[round(v, 3) for v in b], label=label, seat=0, face=kw.get('face'), win=True, plan='AB', frame=False)
    o.update({k: v for k, v in kw.items() if k != 'face'}); objs.append(o)
# 피난구 유도등 — 실제 피난 문 4곳(카페·바 손님 문, 카페·바 비상문) + 레스토랑 1 입구
FX('W', CF, 'exitsign', [23.85, 61.5, 24.0, 62.1], '피난구 유도등(손님 문 위)', door='손님 문')
FX('W', CF, 'exitsign', [14.8, 63.65, 15.4, 63.8], '피난구 유도등(비상문 위)', door='비상문')
FX('E', BAR, 'exitsign', [56.0, 61.5, 56.15, 62.1], '피난구 유도등(손님 문 위)', door='손님 문')
FX('E', BAR, 'exitsign', [64.6, 63.65, 65.2, 63.8], '피난구 유도등(비상문 위)', door='비상문')
FX('C', RS, 'exitsign', [39.7, 65.6, 40.3, 65.75], '피난구 유도등(입구 위)', door='입구')
# 통로 유도등(바닥 매립, 화살표 = 가까운 출구 쪽)
for sd, rm, x, y, d in (('W', CF, 9.5, 59.25, 'E'), ('W', CF, 19.0, 59.25, 'E'), ('E', BAR, 61.5, 59.25, 'W'), ('E', BAR, 70.0, 59.25, 'W')):
    FX(sd, rm, 'guide', [x - 0.15, y - 0.05, x + 0.15, y + 0.05], '통로 유도등(바닥, → 출구)', dir=d)
# 소화기(벽 매립함, 보행 20 m 안) — 카페·바 각 1, 주방 K급 3
FX('W', CF, 'fire', [14.5, 62.0, 14.62, 62.4], '소화기(분말, 화장실 벽 매립)', face='E')
FX('E', BAR, 'fire', [65.38, 62.0, 65.5, 62.4], '소화기(분말, 화장실 벽 매립)', face='W')
FX('E', BK, 'fire', [67.9, 62.86, 68.02, 63.1], 'K급 소화기(바 주방, 주방 문 열린 폭 + 0.3 m 밖)', face='E')
FX('W', CP, 'fire', [18.4, 63.0, 18.52, 63.25], 'K급 소화기(카페 준비실)', face='E')
FX('C', K1, 'fire', [46.2, 65.6, 46.6, 65.72], 'K급 소화기(주방 1)', face='N')
# 옥내소화전(복도 벽 매립, 호스 25 m) — 서·동 계단 옆 + 레스토랑 입구 옆
FX('W', '복도', 'fire', [20.0, 65.48, 20.9, 65.6], '옥내소화전(복도 벽 매립)', face='S')
FX('E', '복도', 'fire', [59.1, 65.48, 60.0, 65.6], '옥내소화전(복도 벽 매립)', face='S')
FX('C', '복도', 'fire', [42.2, 65.48, 43.1, 65.6], '옥내소화전(복도 벽 매립)', face='S')
for o in objs:
    if o['room'] == RS and o['kind'] == 'chair': o['style'] = 'arm'
    o.pop('new', None)
    o.setdefault('frame', False)

def seats(side, room=None):
    return sum(o['seat'] for o in objs if o['side'] == side and 'A' in o['plan'] and (room is None or o['room'] == room))
SUM = dict(카페_키오스크=sum(1 for o in objs if o['kind']=='kiosk'), 바_탁자단말=sum(1 for o in objs if o['kind']=='tablet'), 카페_카운터길이=3.5, 예외_카페입구통로_m=EXC_W, 카페=seats('W', CF), 바=seats('E', BAR), 레스토랑1=seats('C', RS), EV홀=seats('E', H) + seats('W', H),
           카페_창가스툴=NST_W, 바_창가스툴=NST_E, 바_카운터스툴=NBS, 바_둥근탁자=NRT_E, 카페_둥근탁자=NRT_W)
json.dump(dict(설명='16층 정식 도면 v5g (v5f + 카페·바 앞면 유리 비상문 1.0 m·피난 통로·소방 설비 자리(kind exitsign/guide/fire), 광수 12/20 20:35) / v5f (v5e + 화물 EV 서·동 16층 연장 — 문은 승강로 북쪽 면에서 식재료 창고로, 문 앞 1.5 m 비움, 광수 12/20 20:26) / v5e (도안팀 블라인드 검토 57점 고침: 문 다 열림(미닫이 slide)·의자 뒤 0.15/0.45 m·스툴 뒤 0.3 m+통로 1.2 m·낮은 전망석·창고/휴게 나눔·포디움·선반 35 cm·카페 탁자 Ø60) / v5d (v5b + 카페 카운터 동쪽 1 m → 3.5 m·키오스크 1대(카운터 끝 옆)·입구 통로 1.16 m 예외 / v5b = v5 + 카페 키오스크 2·주문 줄·카운터 3칸, 바 탁자 주문 단말·ㄱ자 모서리 빈칸·튀김기와 작업대 0.3 m. 서=전망 카페 v8 확정, 동=전망 바 v11 확정, 가운데 = v4). 좌표 m(floor-16F.json 과 같음). '
               '상자=[x0,y0,x1,y1], 원=c,r, 다각형=pts. side E/W/C, frame=True = 동·서 거울 틀. 벽 kind: glass_ext/glass_int/wall/door/pass, sv=문 여는 쪽.',
               합계=SUM, objs=objs, walls=walls, aisles=aisles), open(OUT, 'w'), ensure_ascii=False, indent=0)
if __name__ == '__main__':
    print(SUM)
