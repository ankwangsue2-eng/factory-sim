# 15층 v4 정식 도면 — v3 + 복도 의자 더(광수 12/22 02:55 'ㄱㅊ 복도 라인에 의자나 더 만들자')
#   직원 복도(U자, 중정 둘레) 라인을 따라 2인 벤치·1인 라운지 의자 + 작은 탁자·화분을 섞어 더 넣음(아래 'v4 복도 의자 더')
#   16·17층 복도 벤치와 같은 종류·간격(2인 벤치 120×45, 화분 Ø44를 사이사이, 약 3.5 m 리듬)
#   지킴: 주 복도 통로 1.8 m 이상 · 문 앞 0.9 m · EV 문 앞 2.2 m · 피난 50 m 이하 · 겹침 0 · 직원 층 팔레트(애쉬 #DCD3C3 · 청회 #5B7894)
# ---- 아래는 v3 설명 ----
# 15층 v3 정식 도면 — v2 + 유리 원칙(광수 12/21 13:06~13:09, 00_최종결정.md 맨 끝 두 줄)
#   보이는 곳만 유리: 유리 가능 지도(유리가능지도_점_14F_17F.json, 원본 /home/claude/review/유리전망/) 파랑 = 유리, 빨강·주황(경사 지붕·지붕 테두리 띠에 막힘) = 막힌 벽
#   ① 북쪽(뒤쪽) 겉 = 유리 띠(16·17층과 같음) — 방이 보는 곳 = 진짜 유리, 화장실·코어·통신실 앞 = 겉 유리 띠 + 안쪽 막힌 벽(skin_ext)
#   ② 중정 쪽 바깥 껍데기 줄 파랑 구간 = 유리(glass_court) + 창 보는 벤치(16·17층 복도처럼), 양 끝(지붕 테두리 띠) = 막힌 벽
#   ③ 쉼터·복도 남쪽 유리 16 m×2 → 막힌 벽. 쉼터는 옆(서·동) 유리로 경치를 봄 — 턱 벤치·기대는 선반을 옆 유리 앞으로
#   안쪽 벽(방↔복도·방↔방)은 그대로 유리 아님
# v2 = 바탕을 지금 게임 a25 floor-15F.json으로 바꿈(직원 EV W3·E3 + 직원 EV 홀, 커밋 c40b9331 / 광수 12/20 18:38).
#      v1은 옛 duet3 plan_15F.json 바탕이라 직원 EV·홀이 빠지고 MD팀 47·영업지원팀 30·고객관리팀 47·총무·시설팀 30 ㎡였음
#      (a25 = 33·18·33·18 ㎡). v1의 결정은 모두 그대로 다시 얹음.
# 반영: ① 안 가 칸막이 방 ② 입구 홀 위쪽 벽 → 안 복도 문(카드 게이트 지나 바로) ③ 바깥 유리(바깥을 보는 방·복도 끝·EV 홀 끝)
#       ④ W2·E2 계단 없음 → 쉼터/복도 ⑤ 사람 0(가구만) ⑥ EV 홀 꾸밈 = 16·17층과 같은 종류(벤치·분리수거함·화분)
#       ⑦ 직원 EV 홀(서·동): EV 문 앞 2.2 m 비우는 한도 안에서 벤치·분리수거함·화분(14층 진행자 방식) + 끝 바깥 유리
#       ⑧ 줄어든 팀 방 4곳 가구 다시 맞춤 ⑨ 막다른 길 = 문제 아님(광수 12/21 10:58) → 예외 표시 없음
# 좌표 = 평면(m) x, y (위 = 북). 게임 X = 260 + x, Z = 18 − y
import json, os
from shapely.geometry import Polygon, MultiPolygon, box, LineString, Point
from shapely.ops import unary_union, linemerge

REPO = '/home/claude/factory-sim/'
OUT = REPO + 'lab/gpt/in/15F/도면/'
SRC = REPO + 'lab/gpt/a25/src/layout20/floor-15F.json'
A = json.load(open(SRC))
MAP = json.load(open(OUT + '유리가능지도_점_14F_17F.json'))['층']['15']
import numpy as _np
_MP = _np.array([[m[0], m[1]] for m in MAP])
def view(x, y):
    i = int(((_MP - (x, y)) ** 2).sum(1).argmin()); d = float(((_MP[i] - (x, y)) ** 2).sum() ** 0.5)
    if d > 0.45: raise SystemExit(f'지도 점과 너무 멂 {x:.2f},{y:.2f} {d:.2f}')
    return MAP[i][2], MAP[i][3]
E1 = json.load(open('/home/claude/review/회의/15F사무실/전문가_1_가구표.json'))['안가']['가구']

def poly(p):
    if isinstance(p[0][0], (int, float)): return Polygon(p).buffer(0)
    return unary_union([poly(q) for q in p])
def rnd(g): return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]
Z = {}
for i, z in enumerate(A['zones']):
    zid = A['zoneIDs'][i]
    g = poly(z[2])
    Z[zid] = Z[zid].union(g) if zid in Z else g        # 15F-61(벽 메움)은 두 조각
R261 = Z['15F-07']
def R(x0, y0, x1, y1): return box(x0, y0, x1, y1)

# ---------------- 칸(방) ----------------
NOOK_W = box(4.05, 52.7, 8.0, 57.0); NOOK_E = box(72.0, 52.7, 75.95, 57.0)
ALC1 = box(37.1, 71.7, 38.2, 72.65); ALC2 = box(45.35, 71.7, 46.45, 72.65)   # 대회의실 문 들임(0.95 m)
ROOMS = {}
def room(n, g, kind, use, src):
    ROOMS[n] = dict(g=g, kind=kind, use=use, src=src)
room('점장실', R(29.3, 71.7, 37.0, 78.5).intersection(R261), 'office', '점장실 — 애쉬 책상·응접 소파·옷장', '안 가')
room('대회의실(18인)', R(37.1, 71.7, 46.5, 78.5).intersection(R261).difference(ALC1).difference(ALC2), 'meeting', '18인 회의·아침 조회, 문 2개 밖여닫이(들임)', '안 가')
room('중회의실(8인)', R(46.6, 71.7, 50.7, 78.5).intersection(R261), 'meeting', '8인 회의', '안 가')
room('안 복도', unary_union([R(29.3, 70.0, 50.7, 71.6), ALC1.union(box(37.1, 71.6, 38.2, 71.7)), ALC2.union(box(45.35, 71.6, 46.45, 71.7))]), 'corridor', '안 복도 1.6 m — 양 끝 EV 홀로 나감, 가구 없음', '안 가')
room('비서·대기', R(29.3, 65.6, 33.3, 69.9), 'office', '비서 책상·점장 보고 대기 의자', '안 가')
room('소회의실(6인)', R(33.4, 65.6, 37.9, 69.9), 'meeting', '6인 회의', '안 가')
room('입구 홀·출입 게이트', R(38.0, 65.6, 42.0, 69.9), 'hall', '직원 카드 게이트 2대 → 위쪽 문으로 안 복도', '안 가 + 광수 12/21')
room('문서고·복합기', R(42.1, 65.6, 46.3, 69.9), 'store', '서가·복합기·파쇄기', '안 가')
room('탕비실', R(46.4, 65.6, 50.7, 69.9), 'pantry', '싱크·냉장고·정수기·높은 탁자', '안 가')
room('MD팀(상품)', Z['15F-12'], 'office', 'MD팀 책상 6 + 팀장(남쪽 띠로 옮김)', 'a25(47→33 ㎡)')
room('고객관리팀', Z['15F-03'], 'office', 'VIP·상품권, 책상 6 + 팀장 + 금고', 'a25(47→33 ㎡)')
room('영업지원팀', Z['15F-10'], 'office', '부점장·매출 상황판, 책상 3 + 팀장(5→3)', 'a25(30→18 ㎡)')
room('총무·시설팀', Z['15F-04'], 'office', '총무·시설 책상 3 + 팀장(5→3)', 'a25(30→18 ㎡)')
room('직원 EV 홀(서)', Z['15F-SW'], 'evhall', '직원 EV W3 타는 곳 — 카드 문, 끝 바깥 유리, 벤치·분리수거함·화분', 'a25 새 칸')
room('직원 EV 홀(동)', Z['15F-SE'], 'evhall', '직원 EV E3 타는 곳 — 카드 문, 끝 바깥 유리, 벤치·분리수거함·화분', 'a25 새 칸')
room('안전·보안 보조실', Z['15F-09'], 'office', 'CCTV 보조 화면 6면(방재실은 1층)', '옛 영업지원팀 2')
room('시설 당직·통신실', Z['15F-05'], 'tech', '서버 랙·UPS·가스 소화·당직 책상', '옛 총무·시설팀 2')
room('전망 쉼터(서)', NOOK_W, 'nook', '옛 W2 계단 자리 — 서쪽 옆 유리로 경치(남쪽은 막힌 벽), 턱 벤치·기대는 선반은 옆 유리 앞', '광수 12/21 + v3 유리 원칙')
room('전망 쉼터(동)', NOOK_E, 'nook', '옛 E2 계단 자리 — 동쪽 옆 유리로 경치(남쪽은 막힌 벽), 턱 벤치·기대는 선반은 옆 유리 앞', '광수 12/21 + v3 유리 원칙')
room('장애인·가족 화장실(서)', Z['15F-13'], 'wc', '', '그대로')
room('장애인·가족 화장실(동)', Z['15F-02'], 'wc', '', '그대로')
SK = {}
for kind, cid, name, pp in A['cores']:
    if cid in ('W2', 'E2') and kind in ('stair', 'vest'): continue   # ④ 양 끝 계단·부속실 없음(14층에서 끝)
    nm = {'A': '서', 'B': '동', 'W2': '서', 'E2': '동', 'W3': '서', 'E3': '동'}.get(cid, '')
    key = f"{name}({nm})" if nm else name
    if kind == 'hall': key = name
    if kind == 'shaft': key = f"설비·배관 샤프트({'서' if 'W' in cid else '동'})"
    if kind == 'stair': key = f"계단 {cid}(피난)"
    g = poly(pp)
    if key in SK: SK[key]['g'] = SK[key]['g'].union(g)
    else: SK[key] = dict(g=g, kind=kind, id=cid)
for v in SK.values(): v['g'] = v['g'].buffer(0.002).buffer(-0.002)
HALLS = {k: v['g'] for k, v in SK.items() if v['kind'] == 'hall'}
# 직원 복도 = a25 판 − 칸 − 코어(옛 W2·E2 계단 포함) − 쉼터. a25에는 복도 칸이 따로 없음
A_PLATE = poly(A['plate'])
_taken = unary_union(list(Z.values()) + [poly(c[3]) for c in A['cores']] + [NOOK_W, NOOK_E])
CORR = A_PLATE.difference(_taken).buffer(-0.005).buffer(0.005)
if CORR.geom_type != 'Polygon': CORR = max(CORR.geoms, key=lambda g: g.area)
room('직원 복도', CORR, 'corridor', 'U자 복도(중정 둘레) — 손님 안 옴', 'a25 판에서 계산')

# ---------------- 판(바닥) ----------------
parts = [z for k, z in Z.items()] + [v['g'] for v in SK.values()] + [NOOK_W, NOOK_E, CORR]
PLATE = unary_union([g.buffer(0.01) for g in parts]).buffer(-0.01).simplify(0.005)
if PLATE.geom_type != 'Polygon': PLATE = max(PLATE.geoms, key=lambda g: g.area)
PLATE = Polygon(PLATE.exterior)

# ---------------- 바깥벽 나누기(유리 / 돌판 / 중정) ----------------
GLASS_ROOMS = {'점장실', '대회의실(18인)', '중회의실(8인)', 'MD팀(상품)', '고객관리팀', '영업지원팀', '총무·시설팀', '전망 쉼터(서)', '전망 쉼터(동)', '직원 복도', '직원 EV 홀(서)', '직원 EV 홀(동)'}
def where(pt):
    for n, r in ROOMS.items():
        if r['g'].buffer(0.001).contains(pt): return n
    for n, s in SK.items():
        if s['g'].buffer(0.001).contains(pt): return n
    return None
ring = list(PLATE.exterior.coords)
if PLATE.exterior.is_ccw is False: ring = ring[::-1]       # 반시계 → 안쪽 = 왼쪽
pieces = []
for (x0, y0), (x1, y1) in zip(ring[:-1], ring[1:]):
    L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    if L < 1e-6: continue
    n = max(1, int(L / 0.1) + 1)
    nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    for i in range(n):
        a = (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); b = (x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n)
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); sp = None
        for d in (0.3, 0.6, 0.9, 1.2):
            sp = where(Point(m[0] + nx * d, m[1] + ny * d))
            if sp: break
        pieces.append([a, b, sp])
for i, pc in enumerate(pieces):                     # 방 사이 얇은 틈(벽 두께) 조각 = 앞 조각과 같은 칸으로
    if pc[2] is None and i > 0 and pieces[i - 1][2] and not pieces[i - 1][2].startswith(('직원 EV(', '화물')):
        pc[2] = pieces[i - 1][2]
def cls(a, b, sp):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    cat, side = view(mx, my)
    see = cat == '가능'
    why = {'막힘': '경사 지붕·지붕 테두리 띠에 막힘', '사생활': '경사 지붕 밑 + 아래 14층 탈의실 보임'}.get(cat, '')
    if sp == '직원 복도' and side == '안쪽':
        return ('glass_court', '중정 쪽 유리(파랑 — 중정 너머 보임)') if see else ('wall_court', f'중정 쪽 막힌 벽({why})')
    if not see:
        return 'wall_ext', f'막힌 벽 — {why}({sp or "벽 메움"})'
    if sp in HALLS and my > 76.5: return 'glass_ext', f'{sp} 끝 유리(가리던 벽판 뺌)'
    if sp in ('전망 쉼터(서)', '전망 쉼터(동)'): return 'glass_ext', f'{sp} 옆면 바깥 유리(경치 보는 창)'
    if sp in GLASS_ROOMS: return 'glass_ext', f'{sp} 바깥 유리'
    return 'skin_ext', f'겉 유리 띠 + 안 막힌 벽({sp or "벽 메움"})'
segs = []
for a, b, sp in pieces:
    k, lb = cls(a, b, sp)
    if segs and segs[-1]['kind'] == k and segs[-1]['label'] == lb and segs[-1]['pts'][-1] == [round(a[0], 3), round(a[1], 3)]:
        segs[-1]['pts'].append([round(b[0], 3), round(b[1], 3)])
    else:
        segs.append(dict(kind=k, label=lb, pts=[[round(a[0], 3), round(a[1], 3)], [round(b[0], 3), round(b[1], 3)]]))
if len(segs) > 1 and segs[0]['kind'] == segs[-1]['kind'] and segs[0]['label'] == segs[-1]['label']:
    segs[0]['pts'] = segs[-1]['pts'][:-1] + segs[0]['pts']; segs.pop()
EXT = []
for s in segs:
    ls = LineString(s['pts']).simplify(0.01)
    pts = [[round(x, 3), round(y, 3)] for x, y in ls.coords]
    w = dict(kind=s['kind'], a=pts[0], b=pts[-1], pts=pts, len=round(ls.length, 2), label=s['label'])
    if s['kind'] == 'glass_ext':
        nook = '쉼터' in s['label']
        w['sill'] = 0.45 if nook else 0.10
        w['sill_note'] = '턱 0.45 m(턱 벤치 겸, 쉼터 옆 유리)' if nook else '턱 0.10 m'
    if s['kind'] == 'glass_court': w['sill'] = 0.10; w['sill_note'] = '턱 0.10 m(16·17층 중정 쪽 복도와 같게), 앞에 창 보는 벤치'
    if s['kind'] == 'skin_ext': w['note'] = '겉(바깥 면) = 유리 띠(16·17층과 같은 3D 띠), 안쪽 0.3 m 뒤 = 막힌 벽(불투명 뒷판) — 화장실·코어는 안 보임'
    EXT.append(w)
EXT_LINE = unary_union([LineString(w['pts']) for w in EXT])

# ---------------- 문 ----------------
# o: 'h' = 가로 벽(y 고정) / 'v' = 세로 벽(x 고정). swing: 문짝이 열리는 쪽 'N','S','E','W' 또는 None(미닫이)
DOORS = []
def door(x, y, o, w, frm, to, swing=None, slide=False, label='', exit=False, double=False, new=None):
    DOORS.append(dict(x=x, y=y, o=o, w=w, frm=frm, to=to, swing=swing, slide=slide, double=double, exit=exit, label=label, new=new))
# 안 가 안쪽 문
door(36.4, 71.65, 'h', 0.9, '안 복도', '점장실', 'N', label='점장실 문 0.9 (안여닫이)')
door(37.65, 72.65, 'h', 0.9, '안 복도', '대회의실(18인)', 'S', label='대회의실 문 1 0.9 (밖여닫이, 0.95 m 들임 — 안 복도 안 막음)', exit=True)
door(45.9, 72.65, 'h', 0.9, '안 복도', '대회의실(18인)', 'S', label='대회의실 문 2 0.9 (밖여닫이, 0.95 m 들임)', exit=True)
door(50.1, 71.65, 'h', 0.9, '안 복도', '중회의실(8인)', 'N', label='중회의실 문 0.9 (안여닫이)')
door(32.8, 69.95, 'h', 0.9, '안 복도', '비서·대기', 'S', label='비서·대기 문 0.9')
door(37.4, 69.95, 'h', 0.9, '안 복도', '소회의실(6인)', 'S', label='소회의실 문 0.9')
door(40.0, 69.95, 'h', 1.2, '입구 홀·출입 게이트', '안 복도', None, slide=True, label='입구 홀 → 안 복도 문 1.2 (자동 미닫이, 문짝은 동쪽 벽 속 x 40.6~41.8) — 카드 게이트 지나 바로', new=2)
door(45.85, 69.95, 'h', 0.9, '안 복도', '문서고·복합기', 'S', label='문서고 문 0.9')
door(47.0, 69.95, 'h', 0.9, '안 복도', '탕비실', 'S', label='탕비실 문 0.9')
door(29.3, 70.8, 'v', 1.2, '안 복도', '서쪽 EV 홀', None, slide=True, exit=True, label='안 복도 서쪽 끝 문 1.2 (포켓 미닫이 — 북쪽 벽 속, 화재 때 열림 고정)')
door(50.7, 70.8, 'v', 1.2, '안 복도', '동쪽 EV 홀', None, slide=True, exit=True, label='안 복도 동쪽 끝 문 1.2 (포켓 미닫이 — 북쪽 벽 속, 화재 때 열림 고정)')
door(40.0, 65.6, 'h', 1.8, '직원 복도', '입구 홀·출입 게이트', None, slide=True, exit=True, label='입구 홀 문 1.8 (자동 양미닫이)')
# 팀 방(그대로) — 안여닫이
door(15.94, 60.3, 'h', 1.12, '직원 복도', 'MD팀(상품)', 'S', label='MD팀 문 1.12')
door(64.4, 55.7, 'h', 1.8, '직원 복도', '고객관리팀', 'N', double=True, label='고객관리팀 문 1.8 (양여닫이)')
door(13.5, 63.8, 'h', 1.8, '직원 복도', '영업지원팀', 'S', double=True, label='영업지원팀 문 1.8 (양여닫이)')
door(66.5, 63.8, 'h', 1.8, '직원 복도', '총무·시설팀', 'S', double=True, label='총무·시설팀 문 1.8 (양여닫이)')
door(8.47, 65.6, 'h', 0.9, '직원 복도', '안전·보안 보조실', 'N', label='보안 보조실 문 0.9')
door(71.55, 65.6, 'h', 0.9, '직원 복도', '시설 당직·통신실', 'N', label='통신실 문 0.9 (방화)')
door(9.2, 55.7, 'h', 1.0, '직원 복도', '장애인·가족 화장실(서)', None, slide=True, label='장애인 화장실 미닫이 1.0')
door(70.8, 55.7, 'h', 1.0, '직원 복도', '장애인·가족 화장실(동)', None, slide=True, label='장애인 화장실 미닫이 1.0')
# 코어 문(그대로, W2·E2 계단 문은 뺌)
TY = {'wc': '화장실 문', 'ev': 'EV 문', 'fire': '방화문', 'shaft': '샤프트 점검문'}
for X_, Zg, a_, w_, t_, rm_ in A['doors']:
    if rm_ != 'core': continue
    x_, y_ = round(X_ - 260, 3), round(18 - Zg, 3)
    if (x_, y_) in ((6, 49), (74, 49), (8, 47.5), (72, 47.5)): continue     # 옛 W2·E2 계단·부속실 문
    o = 'h' if abs(a_) < 0.1 or abs(abs(a_) - 3.1416) < 0.1 else 'v'
    lb = f"{TY[t_]} {w_} (그대로)"
    if t_ == 'ev' and abs(y_ - 59.6) < 0.01: lb = f"직원 EV 문 {w_} (a25 그대로)"
    door(x_, y_, o, w_, '코어', '코어', None, slide=t_ in ('ev', 'shaft'), label=lb, exit=t_ == 'fire')
# 직원 EV 홀 카드 문(a25 자리 그대로: 복도 → 홀, 홀 쪽으로 열림)
door(8.5, 62.9, 'h', 0.9, '직원 복도', '직원 EV 홀(서)', 'S', label='직원 EV 홀(서) 카드 문 0.9 (a25 그대로)')
door(71.5, 62.9, 'h', 0.9, '직원 복도', '직원 EV 홀(동)', 'S', label='직원 EV 홀(동) 카드 문 0.9 (a25 그대로)')
STAIR_DOORS = [(21.2, 67.8), (58.8, 67.8)]       # 계단 A·B 문(부속실 → 계단)
for d in DOORS:
    if d['frm'] == '코어' and d['label'].startswith('방화문'):
        d['label'] += ' — 계단 ' + ('A' if d['x'] < 40 else 'B') + (' 부속실 입구' if abs(d['y'] - 65.6) < 0.01 and d['x'] in (21.2, 58.8) else '')

# ---------------- 가구 ----------------
PAL = dict(DESK='#DCD3C3', CH='#3B3E43', CAB='#E9E8E4', BOSS='#CFC4B2')
RM = {'MD팀': 'MD팀(상품)', '영업지원팀 1': '영업지원팀', '총무·시설팀 1': '총무·시설팀', '영업지원팀 2': '안전·보안 보조실',
      '총무·시설팀 2': '시설 당직·통신실', '쉼터 서': '전망 쉼터(서)', '쉼터 동': '전망 쉼터(동)'}
def kind_of(n, shape):
    for k, ws in (('chair', ('의자', '스툴')), ('desk', ('책상',)), ('table', ('탁자',)), ('sofa', ('소파',)), ('screen', ('화면', '상황판')),
                  ('cabinet', ('장', '서가', '서랍', '금고')), ('equip', ('복합기', '파쇄기', '냉장고', '정수기', '조리대', '랙', 'UPS', '약제통', '수거함')),
                  ('gate', ('게이트',)), ('partition', ('칸막이',)), ('bench', ('벤치',)), ('shelf', ('선반',)), ('plant', ('화분',)), ('sign', ('안내판',))):
        if any(w in n for w in ws): return k
    return 'chair' if shape == '원(의자)' else 'box'
OBJ = []
def add(room_, label, cx, cy, w, d, h, col, kind=None, new=None, seat=0, **kw):
    o = dict(room=room_, label=label, kind=kind or kind_of(label, ''), shape='rect',
             box=[round(cx - w / 2, 3), round(cy - d / 2, 3), round(cx + w / 2, 3), round(cy + d / 2, 3)], h=h, col=col, seat=seat, new=new)
    o.update(kw); OBJ.append(o); return o
for f in E1:
    rm = RM.get(f['방'], f['방'])
    if rm == '시설 당직·통신실': continue                        # 3-6: 기존 4줄 빼고 새로
    if rm.startswith('전망 쉼터'): continue                        # 쉼터는 아래에서 3-1 값으로
    if rm in ('영업지원팀', '총무·시설팀'): continue                 # ⑧ a25에서 30→18 ㎡ — 아래에서 새로 맞춤
    if rm in ('MD팀(상품)', '고객관리팀') and any(k in f['이름'] for k in ('팀장', '낮은 장', '금고')): continue   # ⑧ 옛 서·동쪽 끝 자리 = 지금 직원 EV
    cx, cy = round(f['X'] - 260, 3), round(18 - f['Z'], 3)
    k = kind_of(f['이름'], f['모양']); col = f['색']
    if k == 'desk': col = PAL['DESK']
    if k == 'chair': col = PAL['CH']
    if k == 'cabinet' and '금고' not in f['이름']: col = PAL['CAB']
    if f['이름'].startswith('점장 책상'): col = PAL['BOSS']
    add(rm, f['이름'], cx, cy, f['X폭'], f['Z폭'], f['높이'], col, k, seat=1 if (k == 'chair' and '스툴' not in f['이름']) else 0)
# 동쪽 경계 = 50.7(동쪽 EV 홀 벽) — 진행자 그림의 51.06은 EV 홀과 겹쳐 고침
for o in OBJ:
    if o['room'] == '탕비실' and o['label'] == '냉장고 2': o['box'] = [49.95, 66.55, 50.65, 68.05]
    if o['room'] == '탕비실' and o['label'].startswith('분리수거함'): o['box'] = [50.195, 68.895, 50.645, 69.745]
    if o['label'].startswith('CCTV 화면벽'): o['box'] = [8.87, o['box'][1], 8.99, o['box'][3]]
# 3-6 시설 당직·통신실 (당직 책상·의자는 문 열림 자리 비키려 동쪽 0.15)
T = '시설 당직·통신실'
add(T, '공구 벽장 45×180', 71.25, 68.6, 0.45, 1.8, 2.0, PAL['CAB'], 'cabinet', new=8)
add(T, '당직 책상 140×70', 72.75, 66.3, 1.4, 0.7, 0.74, PAL['DESK'], 'desk', new=8)
add(T, '당직 의자', 72.75, 67.05, 0.6, 0.6, 1.0, PAL['CH'], 'chair', new=8, seat=1)
add(T, '서버 랙 2', 72.9, 68.9, 1.0, 1.2, 2.0, '#1C1E21', 'equip', new=8)
add(T, 'UPS', 73.9, 67.3, 0.6, 0.8, 1.2, '#4A4F55', 'equip', new=8)
add(T, '가스 소화 약제통', 72.5, 69.85, 0.4, 0.4, 1.5, '#C62828', 'equip', new=8)
# ⑧ 줄어든 팀 방 4곳 다시 맞춤(a25 칸 모양). 서쪽을 만들고 동쪽은 좌우 거울(x → 80 − x)
def addx(rm, label, x0, y0, x1, y1, h, col, kind, mirror=False, new=14, **kw):
    if mirror: x0, x1 = 80 - x1, 80 - x0
    return add(rm, label, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, h, col, kind, new=new, **kw)
for mir, rm in ((False, 'MD팀(상품)'), (True, '고객관리팀')):
    n = 15 if mir else 14
    addx(rm, '팀장 책상 160x80', 8.6, 58.4, 10.2, 59.2, 0.74, PAL['BOSS'], 'desk', mir, n)          # 남쪽 띠(옛 낮은 장 자리)
    addx(rm, '팀장 의자', 9.075, 59.225, 9.725, 59.875, 1.1, PAL['CH'], 'chair', mir, n, seat=1)
    addx(rm, '낮은 장 80x40x105 x3', 10.8, 59.9, 13.2, 60.3, 1.05, PAL['CAB'], 'cabinet', mir, n)  # 북쪽 벽(통로 0.95 m 남김)
    if mir: addx(rm, '금고 60x60x120', 8.0, 58.35, 8.6, 58.95, 1.2, '#4A4F55', 'cabinet', mir, n)
for mir, rm in ((False, '영업지원팀'), (True, '총무·시설팀')):
    n = 15 if mir else 14
    for i, x0 in enumerate((9.1, 10.5, 11.9)):
        addx(rm, '책상 140x70', x0, 60.3, x0 + 1.4, 61.0, 0.74, PAL['DESK'], 'desk', mir, n)
        addx(rm, '의자', x0 + 0.4, 61.1, x0 + 1.0, 61.7, 1.0, PAL['CH'], 'chair', mir, n, seat=1)
    addx(rm, '팀장 책상 160x80', 13.7, 60.9, 14.5, 62.5, 0.74, PAL['BOSS'], 'desk', mir, n)
    addx(rm, '팀장 의자', 13.025, 61.375, 13.675, 62.025, 1.1, PAL['CH'], 'chair', mir, n, seat=1)
    addx(rm, '복합기', 11.95, 63.15, 12.55, 63.8, 1.15, '#D9DADB', 'equip', mir, n)
    addx(rm, '낮은 장 80x40x105 x2', 10.25, 63.4, 11.85, 63.8, 1.05, PAL['CAB'], 'cabinet', mir, n)
    if not mir: addx(rm, '매출 상황판(벽)', 9.01, 61.9, 9.09, 62.8, 1.1, '#1C1E21', 'screen', mir, n, wall=True)
# ⑦ 직원 EV 홀(서·동) — 4.95 × 3.0 m. EV 문(x 6.5~7.6) 앞 2.2 m(y 59.6~61.8)·카드 문 앞 0.9 m 비움
for mir, rm in ((False, '직원 EV 홀(서)'), (True, '직원 EV 홀(동)')):
    n = 5 if mir else 4
    addx(rm, '벤치 3인(애쉬 + 방석)', 4.4, 62.1, 6.2, 62.6, 0.45, '#DCD3C3', 'bench', mir, n, seat=3, cushion='#6E7A86')       # 북쪽 벽(화물 EV 벽)
    addx(rm, '벤치 3인(애쉬 + 방석) — 끝 유리 앞', 4.05, 60.2, 4.55, 62.0, 0.45, '#DCD3C3', 'bench', mir, n, seat=3, cushion='#6E7A86')
    addx(rm, '분리수거함 3칸', 6.35, 62.15, 7.25, 62.6, 0.9, '#7E8B6A', 'equip', mir, n)
    addx(rm, '분리수거함 3칸', 8.05, 59.65, 8.95, 60.1, 0.9, '#7E8B6A', 'equip', mir, n)
    addx(rm, '화분', 4.08, 59.65, 4.52, 60.09, 1.2, '#7E9270', 'plant', mir, n)
# 입구 홀: 게이트 옆 막이(유리 0.9 m) — 게이트로만 지나게
add('입구 홀·출입 게이트', '게이트 옆 막이(낮은 유리 0.9 m)', 38.55, 67.2, 1.1, 0.06, 0.9, '#9FB3C1', 'partition', new=2)
add('입구 홀·출입 게이트', '게이트 옆 막이(낮은 유리 0.9 m)', 41.45, 67.2, 1.1, 0.06, 0.9, '#9FB3C1', 'partition', new=2)
# 3-1 전망 쉼터(서·동 거울)
for side in ('서', '동'):
    X = (lambda x: x) if side == '서' else (lambda x: 80 - x)
    rm = f'전망 쉼터({side})'
    def addm(label, x0, y0, x1, y1, h, col, kind, **kw):
        a, b = sorted((X(x0), X(x1)))
        return add(rm, label, (a + b) / 2, (y0 + y1) / 2, b - a, y1 - y0, h, col, kind, new=5, **kw)
    # v3: 남쪽은 막힌 벽 → 턱 벤치·기대는 선반을 옆(서·동) 유리 앞으로. 옆 유리 = 지도 파랑(y 약 53.7~57.0)
    addm('창가 턱 벤치(높이 45·깊이 50, 애쉬 판 + 방염 방석) — 옆 유리 앞', 4.05, 53.8, 4.55, 55.6, 0.45, '#DCD3C3', 'bench', seat=3, cushion='#6E7A86')
    addm('기대는 선반(높이 105·깊이 30, 손스침 겸) — 옆 유리 앞', 4.05, 55.7, 4.35, 56.95, 1.05, '#DCD3C3', 'shelf')
    addm('높은 스툴(선반 앞)', 4.45, 56.05, 4.85, 56.45, 0.75, '#3B3E43', 'chair', seat=1)
    addm('등받이 벤치 2인(막힌 남쪽 벽에 기댐, 애쉬 + 방석)', 5.0, 52.7, 6.8, 53.25, 0.45, '#DCD3C3', 'bench', seat=2, cushion='#6E7A86')
    addm('벽 액자(막힌 남쪽 벽, 옛 동네 사진)', 5.2, 52.7, 6.6, 52.74, 1.6, '#5D4E3A', 'sign', wall=True)
    addm('화분(방염 처리, 지름 50)', 7.3, 56.3, 7.8, 56.8, 1.4, '#7E9270', 'plant')
# ⑥ EV 홀 꾸밈 — 16층 v5h·17층 v3f와 같은 종류(벤치 3인 50×180·분리수거함 3칸 45×90·화분 Ø44), 벽에 붙임, 벤치 사이 0.1~0.3
#   15층은 안 복도 끝 문(y 70.2~71.4)이 같은 벽에 있어 그 앞 0.9 m는 비움
BENCH, BIN, PLANT = '#DCD3C3', '#7E8B6A', '#7E9270'
for side, x0, x1 in (('서', 28.75, 29.25), ('동', 50.75, 51.25)):
    hall = '서쪽 EV 홀' if side == '서' else '동쪽 EV 홀'
    def hb(label, y0, y1, kind, col, h, seat=0, w=None, **kw):
        xa, xb = (x0, x1) if w is None else ((x1 - w, x1) if side == '서' else (x0, x0 + w))
        return add(hall, label, (xa + xb) / 2, (y0 + y1) / 2, xb - xa, y1 - y0, h, col, kind, new=10, seat=seat,
                   face='W' if side == '서' else 'E', **kw)
    hb('분리수거함 3칸', 65.75, 66.65, 'equip', BIN, 0.9, w=0.45)
    o = hb('화분', 66.78, 67.22, 'plant', PLANT, 1.2, w=0.44)
    hb('벤치 3인(애쉬 + 방석)', 67.3, 69.1, 'bench', BENCH, 0.45, seat=3, cushion='#6E7A86')
    hb('벤치 3인(애쉬 + 방석)', 71.7, 73.5, 'bench', BENCH, 0.45, seat=3, cushion='#6E7A86')
    hb('벤치 3인(애쉬 + 방석)', 73.6, 75.4, 'bench', BENCH, 0.45, seat=3, cushion='#6E7A86')
    hb('분리수거함 3칸', 75.55, 76.45, 'equip', BIN, 0.9, w=0.45)
# v3 중정 쪽 창 보는 벤치(16·17층 복도처럼) — 중정 유리 바로 앞(0.05 m 띄움), 앞 통로 1.8 m 넘게 남김
COURT = [w for w in EXT if w['kind'] in ('glass_court', 'wall_court')]
CLINE = unary_union([LineString(w['pts']) for w in COURT])
def court_top(xa, xb):
    g = CLINE.intersection(box(xa, 58.0, xb, 63.0))
    return max(y for ln in (g.geoms if hasattr(g, 'geoms') else [g]) for _, y in ln.coords)
CB = []
for x0 in (30.6, 32.6, 45.6, 47.6):
    y0 = round(court_top(x0, x0 + 1.8) + 0.05, 3)
    CB.append(add('직원 복도', '창 보는 벤치 3인(애쉬 + 방석) — 중정 유리 앞', x0 + 0.9, y0 + 0.25, 1.8, 0.5, 0.45, '#DCD3C3', 'bench', new=16, seat=3, cushion='#6E7A86', face='S'))
for x0 in (29.95, 49.61):
    y0 = round(court_top(x0, x0 + 0.44) + 0.05, 3)
    add('직원 복도', '화분', x0 + 0.22, y0 + 0.22, 0.44, 0.44, 1.2, '#7E9270', 'plant', new=16)
for side in ('서', '동'):
    xa = 19.45 if side == '서' else 60.05
    CB.append(add('직원 복도', '창 보는 벤치 2인(애쉬 + 방석) — 중정 유리 앞(다리)', xa + 0.25, 55.35, 0.5, 1.2, 0.45, '#DCD3C3', 'bench', new=17, seat=2, cushion='#6E7A86', face='E' if side == '서' else 'W'))
# ---------------- v4 복도 의자 더(광수 12/22 02:55) ----------------
#   G = 묶음 번호(그림 분홍 번호와 같음). 서쪽을 만들고 동쪽은 좌우 거울(x → 80 − x)
ASH, BLUEGRAY = '#DCD3C3', '#5B7894'
V4 = []
def v4(o, g): o['v4'] = g; V4.append(o); return o
def court_item(label, xa, xb, d, h, col, kind, g, seat=0, **kw):     # 중정 유리 바로 앞(0.05 m 띄움), 중정을 봄
    y0 = round(court_top(xa, xb) + 0.05, 3)
    o = add('직원 복도', label, (xa + xb) / 2, y0 + d / 2, xb - xa, d, h, col, kind, new=18, seat=seat, face='S', **kw)
    CB.append(o); return v4(o, g)
def court_set(xa, g, mir):
    # 1인 라운지 의자 2 + 작은 탁자 1(가운데) = 폭 2.1 m, 깊이 0.7 m
    for a, b, lb, k, d, h, col, s in ((0.0, 0.7, '1인 라운지 의자(청회 패브릭 + 애쉬 다리) — 중정 유리 앞', 'chair', 0.7, 0.8, BLUEGRAY, 1),
                                      (0.8, 1.3, '작은 탁자 Ø50(애쉬) — 중정 유리 앞', 'table', 0.5, 0.5, ASH, 0),
                                      (1.4, 2.1, '1인 라운지 의자(청회 패브릭 + 애쉬 다리) — 중정 유리 앞', 'chair', 0.7, 0.8, BLUEGRAY, 1)):
        x0, x1 = xa + a, xa + b
        if mir: x0, x1 = 80 - x1, 80 - x0
        yy = round(court_top(x0, x1) + 0.05, 3) + (0.1 if k == 'table' else 0.0)   # 굽은 곳은 하나씩 유리를 따라감
        o = add('직원 복도', lb, (x0 + x1) / 2, yy + d / 2, x1 - x0, d, h, col, k, new=18, seat=s, face='S'); CB.append(o); v4(o, g)
def X(x, mir): return 80 - x if mir else x
for mir in (False, True):
    s = 1 if mir else 0
    # ① 다리 중정 유리 앞: 2인 벤치 위쪽(북쪽)에 화분
    xa, xb = (19.5, 19.94) if not mir else (60.06, 60.5)
    v4(add('직원 복도', '화분(방염, Ø44) — 다리 중정 유리 앞', (xa + xb) / 2, 56.35, 0.44, 0.44, 1.2, PLANT, 'plant', new=18), 1 + s)
    # ② 다리 쪽 복도 벽(MD팀·고객관리팀 벽)에 등 대고 중정을 보는 2인 벤치 + 화분 (a24 라운지 '복도 입구 2.5 m' y 57.75 아래는 비움)
    xa, xb = sorted((X(16.65, mir), X(17.1, mir)))
    v4(add('직원 복도', '벽 쪽 벤치 2인(애쉬 + 방석) — 다리 복도 벽, 중정 봄', (xa + xb) / 2, 58.6, xb - xa, 1.2, 0.45, ASH, 'bench', new=18, seat=2, cushion='#6E7A86', face='W' if mir else 'E'), 3 + s)
    xa, xb = sorted((X(16.66, mir), X(17.1, mir)))
    v4(add('직원 복도', '화분(방염, Ø44) — 다리 복도 벽', (xa + xb) / 2, 59.6, xb - xa, 0.44, 1.2, PLANT, 'plant', new=18), 3 + s)
    # ③ EV 홀 앞 복도(굽은 곳) 중정 유리 앞: 2인 벤치 · 화분 · 라운지 의자 2 + 탁자 · 2인 벤치
    for a, b, k in ((23.2, 24.4, 'B'), (24.75, 25.19, 'P'), (25.55, None, 'S'), (28.0, 29.2, 'B')):
        if k == 'S': court_set(a, 5 + s, mir); continue
        x0, x1 = sorted((X(a, mir), X(b, mir)))
        if k == 'B': court_item('창 보는 벤치 2인(애쉬 + 방석) — 중정 유리 앞(EV 홀 앞)', x0, x1, 0.45, 0.45, ASH, 'bench', 5 + s, seat=2, cushion='#6E7A86')
        else: court_item('화분(방염, Ø44) — 중정 유리 앞(EV 홀 앞)', x0, x1, 0.44, 1.2, PLANT, 'plant', 5 + s)
    # ④ 북쪽 복도 벽(비서·소회의실 벽 / 문서고·탕비 벽)에 등 대고 중정을 보는 줄: 벤치 · 화분 · 라운지 의자 2 + 탁자 · 화분 · 벤치
    yw = 65.55
    for a, b, k in ((30.2, 31.4, 'B'), (31.75, 32.19, 'P'), (32.6, 34.7, 'S'), (35.1, 35.54, 'P'), (35.9, 37.1, 'B')):
        x0, x1 = sorted((X(a, mir), X(b, mir)))
        if k == 'B': v4(add('직원 복도', '벽 쪽 벤치 2인(애쉬 + 방석) — 북쪽 복도 벽, 중정 봄', (x0 + x1) / 2, yw - 0.225, 1.2, 0.45, 0.45, ASH, 'bench', new=18, seat=2, cushion='#6E7A86', face='S'), 7 + s)
        elif k == 'P': v4(add('직원 복도', '화분(방염, Ø44) — 북쪽 복도 벽', (x0 + x1) / 2, yw - 0.22, 0.44, 0.44, 1.2, PLANT, 'plant', new=18), 7 + s)
        else:
            for c, e, lb, kk, dd, hh, col, st in ((0.0, 0.7, '1인 라운지 의자(청회 패브릭 + 애쉬 다리) — 북쪽 복도 벽', 'chair', 0.7, 0.8, BLUEGRAY, 1),
                                                  (0.8, 1.3, '작은 탁자 Ø50(애쉬) — 북쪽 복도 벽', 'table', 0.5, 0.5, ASH, 0),
                                                  (1.4, 2.1, '1인 라운지 의자(청회 패브릭 + 애쉬 다리) — 북쪽 복도 벽', 'chair', 0.7, 0.8, BLUEGRAY, 1)):
                p0, p1 = sorted((X(a + c, mir), X(a + e, mir)))
                yc = yw - 0.35 if kk == 'chair' else yw - 0.35
                v4(add('직원 복도', lb, (p0 + p1) / 2, yc, p1 - p0, dd, hh, col, kk, new=18, seat=st, face='S'), 7 + s)
# ⑤ 가운데(입구 홀 앞) 중정 유리 앞 — x 40 기준 좌우 같게: 화분 · 라운지 세트 · 화분 · 2인 벤치(가운데) · 화분 · 라운지 세트 · 화분
for a, b in ((34.9, 35.34), (38.3, 38.74), (41.26, 41.7), (44.66, 45.1)):
    court_item('화분(방염, Ø44) — 중정 유리 앞(가운데)', a, b, 0.44, 1.2, PLANT, 'plant', 9)
court_set(35.75, 9, False); court_set(42.15, 9, False)
court_item('창 보는 벤치 2인(애쉬 + 방석) — 중정 유리 앞(가운데, 입구 홀 맞은편)', 39.4, 40.6, 0.45, 0.45, ASH, 'bench', 9, seat=2, cushion='#6E7A86')
CB_Y1 = max(o['box'][3] for o in CB if o['box'][1] > 58)
for o in OBJ:
    if o['room'] not in ROOMS and o['room'] not in SK: raise SystemExit('방 이름 없음: ' + o['room'])

# ---------------- 통로·비움 ----------------
AISLE = []
def aisle(name, b, minw, room_=None, **kw):
    AISLE.append(dict(name=name, box=[round(v, 3) for v in b], minw=minw, room=room_, **kw))
aisle('안 복도 1.6 m', (29.3, 70.0, 50.7, 71.6), 1.6, '안 복도')
aisle('입구 홀 게이트 → 안 복도 길', (39.1, 65.6, 40.9, 69.9), 1.2, '입구 홀·출입 게이트', skip=['출입 게이트 2대(폭90)'])
aisle('복도 서쪽 팔(쉼터 앞 → 계단 A, a24 창가 라운지 앞)', (8.0, 52.7, 20.0, 54.5), 1.2, '직원 복도')
aisle('복도 동쪽 팔(쉼터 앞 → 계단 B, a24 창가 라운지 앞)', (60.0, 52.7, 72.0, 54.5), 1.2, '직원 복도')
# v4: 북쪽 벽 쪽 가구 자리(x 30.2~37.1 / 42.9~49.8)는 뺌 — 대신 아래 '주 복도 1.8 m(중정 가구 ↔ 벽 쪽 가구 사이)'가 지킴
aisle('복도 북쪽(코어 앞, 서)', (14.5, 63.8, 30.1, 65.6), 1.2, '직원 복도')
aisle('복도 북쪽(입구 홀 문 앞, 가운데)', (37.2, 63.8, 42.8, 65.6), 1.2, '직원 복도')
aisle('복도 북쪽(코어 앞, 동)', (49.9, 63.8, 65.5, 65.6), 1.2, '직원 복도')
aisle('쉼터(서) 가운데 비움 1.8×1.8', (5.0, 53.6, 6.8, 55.4), 1.8, '전망 쉼터(서)')
aisle('쉼터(동) 가운데 비움 1.8×1.8', (73.2, 53.6, 75.0, 55.4), 1.8, '전망 쉼터(동)')
aisle('중정 창 벤치 앞 통로 1.8 m(북쪽 복도)', (29.9, CB_Y1 + 0.02, 50.1, CB_Y1 + 1.82), 1.8, '직원 복도')
aisle('중정 창 벤치 옆 통로 1.8 m(서쪽 다리)', (17.6, 54.75, 19.4, 55.95), 1.2, '직원 복도', need_w=1.8, wx=(16.6, 19.45))
aisle('중정 창 벤치 옆 통로 1.8 m(동쪽 다리)', (60.6, 54.75, 62.4, 55.95), 1.2, '직원 복도', need_w=1.8, wx=(60.55, 63.4))
# v4 새 통로
WB_Y0 = min(o['box'][1] for o in V4 if o['v4'] in (7, 8))
aisle('주 복도 1.8 m(중정 가구 ↔ 북쪽 벽 쪽 가구 사이)', (22.0, CB_Y1 + 0.02, 58.0, CB_Y1 + 1.82), 1.8, '직원 복도', gap=(round(CB_Y1, 3), round(WB_Y0, 3)))
aisle('다리 통로 1.8 m(서, 벽 쪽 벤치 ↔ 중정 유리)', (17.15, 58.0, 18.95, 59.9), 1.8, '직원 복도')
aisle('다리 통로 1.8 m(동, 벽 쪽 벤치 ↔ 중정 유리)', (61.05, 58.0, 62.85, 59.9), 1.8, '직원 복도')
aisle('다리 통로 1.8 m(서, 화분 ↔ MD팀 벽)', (16.62, 56.15, 18.42, 57.75), 1.6, '직원 복도', need_w=1.8, wx=(16.6, 19.5))
aisle('다리 통로 1.8 m(동, 화분 ↔ 고객관리팀 벽)', (61.58, 56.15, 63.38, 57.75), 1.6, '직원 복도', need_w=1.8, wx=(60.5, 63.4))
aisle('EV 문 앞 대기·피난 길(서, 2.2 m 비움)', (26.3, 65.65, 28.5, 76.6), 1.5, '서쪽 EV 홀')
aisle('EV 문 앞 대기·피난 길(동, 2.2 m 비움)', (51.5, 65.65, 53.7, 76.6), 1.5, '동쪽 EV 홀')
# 방 안 주통로(1.2 m 이상) — 문에서 자리 줄까지
aisle('점장실 문 → 책상 앞', (35.95, 71.7, 37.0, 76.4), 1.05 - 0.0, '점장실')    # 문 폭 0.9 + 여유
aisle('대회의실 남쪽 통로(문 2개 사이)', (38.25, 71.7, 45.3, 73.15), 1.2, '대회의실(18인)')
aisle('MD팀 문 → 책상 줄', (14.9, 59.4, 16.6, 60.3), 0.9, 'MD팀(상품)')
aisle('MD팀 주통로', (10.8, 55.95, 14.9, 56.25), 0.0, 'MD팀(상품)')
aisle('고객관리팀 문 → 책상 줄', (63.5, 55.7, 65.3, 56.9), 1.2, '고객관리팀')
aisle('MD팀 북쪽 통로(책상 ↔ 낮은 장)', (10.4, 58.95, 15.0, 59.9), 0.9, 'MD팀(상품)')
aisle('고객관리팀 북쪽 통로(책상 ↔ 낮은 장)', (65.0, 58.95, 69.6, 59.9), 0.9, '고객관리팀')
aisle('고객관리팀 서쪽 통로(문 → 북쪽)', (63.4, 56.9, 64.6, 59.9), 1.2, '고객관리팀')
aisle('영업지원팀 주통로(문 ↔ 책상 뒤)', (10.2, 61.85, 13.0, 63.1), 1.2, '영업지원팀')
aisle('영업지원팀 문 앞', (12.6, 62.9, 14.4, 63.8), 0.9, '영업지원팀')
aisle('총무·시설팀 주통로(문 ↔ 책상 뒤)', (67.0, 61.85, 69.8, 63.1), 1.2, '총무·시설팀')
aisle('총무·시설팀 문 앞', (65.6, 62.9, 67.4, 63.8), 0.9, '총무·시설팀')
aisle('직원 EV 문 앞 2.2 m 비움(서)', (6.35, 59.6, 7.75, 61.8), 1.4, '직원 EV 홀(서)')
aisle('직원 EV 문 앞 2.2 m 비움(동)', (72.25, 59.6, 73.65, 61.8), 1.4, '직원 EV 홀(동)')
aisle('직원 EV 홀 카드 문 → EV 길(서)', (8.02, 60.1, 8.98, 62.9), 0.9, '직원 EV 홀(서)')
aisle('직원 EV 홀 카드 문 → EV 길(동)', (71.02, 60.1, 71.98, 62.9), 0.9, '직원 EV 홀(동)')
aisle('탕비실 조리대 앞', (46.85, 66.3, 49.9, 67.5), 1.2, '탕비실')
aisle('문서고 작업대 앞', (42.55, 66.25, 45.5, 67.4), 0.9, '문서고·복합기')
aisle('EV 홀 북쪽 통행(서)', (26.3, 72.7, 28.7, 76.9), 1.2, '서쪽 EV 홀')
aisle('EV 홀 북쪽 통행(동)', (51.3, 72.7, 53.7, 76.9), 1.2, '동쪽 EV 홀')

# ---------------- 안쪽 벽(선) ----------------
INNER = []
def wall(a, b, label): INNER.append(dict(kind='wall', a=[round(a[0], 3), round(a[1], 3)], b=[round(b[0], 3), round(b[1], 3)], label=label))
top = lambda x: max(y for _, y in R261.intersection(LineString([(x, 60), (x, 80)])).coords)
# 안 가 칸막이(중심선, 두께 0.1) — 보통 벽(유리 아님, 광수 12/21)
wall((29.3, 71.65), (37.1, 71.65), '점장실 남쪽 벽'); wall((38.2, 71.65), (45.35, 71.65), '대회의실 남쪽 벽'); wall((46.45, 71.65), (50.7, 71.65), '회의실 남쪽 벽')
wall((37.1, 71.65), (37.1, 72.7), '들임 1 서쪽 벽'); wall((38.2, 71.65), (38.2, 72.7), '들임 1 동쪽 벽'); wall((37.1, 72.65), (37.2, 72.65), '들임 1 뒤 벽(문 옆)'); wall((38.1, 72.65), (38.2, 72.65), '들임 1 뒤 벽(문 옆)')
wall((45.35, 71.65), (45.35, 72.7), '들임 2 서쪽 벽'); wall((46.45, 71.65), (46.45, 72.7), '들임 2 동쪽 벽'); wall((45.35, 72.65), (45.45, 72.65), '들임 2 뒤 벽(문 옆)'); wall((46.35, 72.65), (46.45, 72.65), '들임 2 뒤 벽(문 옆)')
wall((37.05, 72.7), (37.05, top(37.05)), '점장실 ↔ 대회의실 벽'); wall((46.55, 72.7), (46.55, top(46.55)), '대회의실 ↔ 중회의실 벽')
wall((29.3, 69.95), (50.7, 69.95), '안 복도 남쪽 벽')
for x, nm in ((33.35, '비서 ↔ 소회의실'), (37.95, '소회의실 ↔ 입구 홀'), (42.05, '입구 홀 ↔ 문서고'), (46.35, '문서고 ↔ 탕비실')):
    wall((x, 65.6), (x, 69.95), nm + ' 벽')
# 기존 칸 경계(그대로) — 칸·코어 테두리에서 바깥벽·트임·안 가 큰 방 안쪽을 뺀 것
OPEN = [LineString([(8.0, 52.7), (8.0, 55.7)]), LineString([(72.0, 52.7), (72.0, 55.7)]),          # 쉼터 ↔ 복도 3.0 m 트임
        LineString([(26.3, 65.6), (29.3, 65.6)]), LineString([(50.7, 65.6), (53.7, 65.6)])]        # EV 홀 ↔ 복도 트임
base = [r['g'] for n, r in ROOMS.items() if r['src'] != '안 가' and n != '입구 홀·출입 게이트'] + [R261] + [s['g'] for s in SK.values()]
lines = unary_union([g.boundary for g in base])
lines = lines.difference(EXT_LINE.buffer(0.03)).difference(unary_union(OPEN).buffer(0.03))
lines = linemerge(lines) if lines.geom_type == 'MultiLineString' else lines
for ln in (lines.geoms if hasattr(lines, 'geoms') else [lines]):
    ln = ln.simplify(0.01)
    if ln.length < 0.05: continue
    c = list(ln.coords)
    for a, b in zip(c[:-1], c[1:]):
        if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 > 0.02: wall(a, b, '칸 경계 벽(그대로)')

# 문 자리는 벽에서 뺌
def dline(d):
    return LineString([(d['x'] - d['w'] / 2, d['y']), (d['x'] + d['w'] / 2, d['y'])]) if d['o'] == 'h' else LineString([(d['x'], d['y'] - d['w'] / 2), (d['x'], d['y'] + d['w'] / 2)])
DCUT = unary_union([dline(d).buffer(0.02, cap_style=2) for d in DOORS])
_W = []
for w in INNER:
    g = LineString([w['a'], w['b']]).difference(DCUT)
    for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
        if ln.is_empty or ln.length < 0.03: continue
        c = list(ln.coords); _W.append(dict(kind='wall', a=[round(c[0][0], 3), round(c[0][1], 3)], b=[round(c[-1][0], 3), round(c[-1][1], 3)], label=w['label']))
INNER = _W

# ---------------- 바뀐 곳 ----------------
CH = []
def chg(b, t): CH.append(dict(n=len(CH) + 1, box=[round(v, 2) for v in b], t=t))
chg([29.3, 65.6, 50.7, 78.0], '큰 방 261 ㎡ → 안 가 칸막이 방(점장실·회의실 3·비서·입구 홀·문서고·탕비 + 안 복도 1.6 m)')
chg([38.0, 69.3, 42.0, 70.6], '입구 홀 위쪽 벽 문 1.2 m(자동 미닫이) — 카드 게이트 지나 바로 안 복도')
chg([29.3, 76.3, 50.7, 78.1], '북쪽 곡면 바깥 유리(점장실·대회의실·중회의실)')
chg([4.05, 59.6, 9.0, 62.9], '직원 EV 홀(서, a25 새 칸): 끝 바깥 유리 3.0 m + 벤치 2·분리수거함 2·화분 1 (EV 문 앞 2.2 m 비움)')
chg([71.0, 59.6, 75.95, 62.9], '직원 EV 홀(동, a25 새 칸): 끝 바깥 유리 3.0 m + 벤치 2·분리수거함 2·화분 1 (EV 문 앞 2.2 m 비움)')
chg([3.9, 52.4, 20.1, 57.1], '옛 W2 계단 → 전망 쉼터(서). v3: 남쪽 16 m(쉼터·복도) = 막힌 벽(경사 지붕에 막힘), 턱 벤치·기대는 선반 → 서쪽 옆 유리 앞, 남쪽 벽엔 등받이 벤치·액자')
chg([59.9, 52.4, 76.1, 57.1], '옛 E2 계단 → 전망 쉼터(동). v3: 남쪽 16 m(쉼터·복도) = 막힌 벽, 턱 벤치·기대는 선반 → 동쪽 옆 유리 앞, 남쪽 벽엔 등받이 벤치·액자')
chg([26.3, 65.6, 29.3, 77.5], '서쪽 EV 홀: 끝 바깥 유리 + 벤치 3·분리수거함 2·화분(16·17층과 같게)')
chg([50.7, 65.6, 53.7, 77.5], '동쪽 EV 홀: 끝 바깥 유리 + 벤치 3·분리수거함 2·화분(16·17층과 같게)')
chg([4.37, 65.55, 9.0, 72.73], '옛 영업지원팀 2 → 안전·보안 보조실(CCTV 보조 화면)')
chg([71.0, 65.58, 75.62, 72.72], '옛 총무·시설팀 2 → 시설 당직·통신실(서버 랙·가스 소화)')
chg([8.0, 55.7, 16.6, 63.8], 'MD팀 33 ㎡·영업지원팀 18 ㎡(a25에서 줄어듦) 가구 다시 맞춤: MD 책상 6 + 팀장(남쪽 띠), 영업지원 책상 5→3 + 팀장')
chg([63.4, 55.7, 72.0, 63.8], '고객관리팀 33 ㎡·총무·시설팀 18 ㎡ 가구 다시 맞춤: 고객관리 책상 6 + 팀장 + 금고, 총무 책상 5→3 + 팀장')
chg([4.0, 57.0, 76.0, 78.1], 'v3: 북쪽(뒤쪽) 겉 전부 유리 띠(16·17층과 같음) — 화장실·코어·통신실·보안실 앞은 겉 유리 + 안 막힌 벽(안 보임)')
chg([19.4, 53.8, 60.6, 62.4], 'v3: 중정 쪽 복도 벽 파랑 구간 = 유리 + 창 보는 벤치 3인×4·2인×2·화분 2(통로 1.8 m 남김), 양 끝(지붕 테두리 띠) = 막힌 벽')


# ---------------- v4 바뀐 곳(v3과 비교) · 추가 자리 표 ----------------
GNAME = {1: '서쪽 다리 — 중정 유리 앞(벤치 위쪽)', 2: '동쪽 다리 — 중정 유리 앞(벤치 위쪽)', 3: '서쪽 다리 — MD팀 벽 쪽', 4: '동쪽 다리 — 고객관리팀 벽 쪽',
         5: '서쪽 EV 홀 앞 복도 — 중정 유리 앞', 6: '동쪽 EV 홀 앞 복도 — 중정 유리 앞', 7: '북쪽 복도 벽(비서·소회의실 벽) — 중정 봄', 8: '북쪽 복도 벽(문서고·탕비실 벽) — 중정 봄',
         9: '가운데(입구 홀 맞은편) — 중정 유리 앞'}
CH4 = []; V4SUM = []
for g in sorted(GNAME):
    os_ = [o for o in V4 if o['v4'] == g]
    b = [min(o['box'][0] for o in os_), min(o['box'][1] for o in os_), max(o['box'][2] for o in os_), max(o['box'][3] for o in os_)]
    n = dict(벤치2인=sum(1 for o in os_ if o['kind'] == 'bench'), 라운지의자=sum(1 for o in os_ if o['kind'] == 'chair'),
             작은탁자=sum(1 for o in os_ if o['kind'] == 'table'), 화분=sum(1 for o in os_ if o['kind'] == 'plant'), 자리=sum(o['seat'] for o in os_))
    parts = [f"{k} {v}" for k, v in (('2인 벤치', n['벤치2인']), ('1인 라운지 의자', n['라운지의자']), ('작은 탁자', n['작은탁자']), ('화분', n['화분'])) if v]
    CH4.append(dict(n=g, box=[round(v, 2) for v in b], t=f"{GNAME[g]}: " + ' · '.join(parts) + f" (자리 {n['자리']})"))
    V4SUM.append(dict(번호=g,곳=GNAME[g], **n))

# ---------------- 저장 ----------------
GLASS = dict(종류='고정 복층 Low-E: 바깥 8 강화 + 공기층 12~16 + 안쪽 8+8 접합 강화(깨져도 안 떨어짐), 열리지 않음',
             색='#CEDCE4→#92A8B6 (16·17층 띠와 같은 연한 청회), 3D glassA 불투명도 0.102 한 겹',
             높이='턱 위 ~ 3.20 m(천장) / 천장 위 1.0 m는 막힌 띠(바깥 = 베이지 돌판 #D8CBB4)',
             턱='쉼터 옆 유리 0.45 m = 턱 벤치 겸, 그 밖 0.10 m (v3: 남쪽 유리 없음 — 막힌 벽)',
             원칙='v3 보이는 곳만 유리(광수 12/21 13:08): 지도 파랑 = 유리, 빨강·주황 = 막힌 벽',
             이음='틀 없는 실리콘 이음(쉼터 남쪽 모서리는 v3에서 막힌 벽이라 강철 기둥 뺌)',
             쉼터='옆 유리 앞 턱 벤치 1.8 m + 기대는 선반 1.25 m(높은 스툴 1), 막힌 남쪽 벽 = 등받이 벤치 2인 + 액자, 밤 3000K 100 lx',
             안쪽벽='방↔복도·방↔방 벽은 유리 아님 — 보통 벽 + 문(광수 12/21 10:41 "안쪽은 유리로 할 필요가 없지"). 진행자 3-4의 "복도 쪽 칸막이 유리"는 버림',
             돌판='v3: 지도 빨강·주황(남쪽 다리 끝·모서리 지붕 테두리 띠) = 막힌 벽(돌판). 화장실·통신실·보안 보조실·코어 앞 북쪽 겉 = 유리 띠 + 안 막힌 벽(skin_ext)',
             중정='v3: 중정 쪽 바깥 껍데기 줄 파랑 구간 = 유리(턱 0.10), 양 끝 지붕 테두리 띠 = 막힌 벽')
walls = EXT + INNER
for d in DOORS:
    if d['o'] == 'h': a, b = [d['x'] - d['w'] / 2, d['y']], [d['x'] + d['w'] / 2, d['y']]
    else: a, b = [d['x'], d['y'] - d['w'] / 2], [d['x'], d['y'] + d['w'] / 2]
    w = dict(kind='door', a=[round(v, 3) for v in a], b=[round(v, 3) for v in b]); w.update(d); walls.append(w)
seats = {}
for o in OBJ: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D = dict(설명='15층 v4 정식 도면 — v3 + 복도 의자 더(광수 12/22 02:55) · v3 = v2 + 유리 원칙(보이는 곳만 유리) · 안 가 「칸막이 방」, 바탕 = a25 floor-15F.json(직원 EV W3·E3 + 직원 EV 홀). 좌표 = 평면(m) x, y(위 = 북), 게임 X = 260 + x, Z = 18 − y. 사람 0명(가구만).',
         안='가 v4', 유리지도='lab/gpt/in/15F/도면/유리가능지도_점_14F_17F.json', 바탕='lab/gpt/a25/src/layout20/floor-15F.json', 근거=['lab/gpt/in/15F/00_최종결정.md', '/home/claude/review/회의/15F사무실/진행자_결과.md', '전문가_1_가구표.json(안가)', 'a25 floor-15F.json(커밋 c40b9331 직원 EV)', '/home/claude/review/회의/14F직원층/진행자_결과.md(직원 EV 홀 꾸밈 방식)'],
         판=rnd(PLATE),
         칸={n: dict(kind=r['kind'], 쓰임=r['use'], 출처=r['src'], 면적=round(r['g'].area, 1),
                    poly=(rnd(r['g']) if r['g'].geom_type == 'Polygon' else [rnd(p) for p in r['g'].geoms])) for n, r in ROOMS.items()},
         코어={n: dict(kind=s['kind'], poly=rnd(s['g']) if s['g'].geom_type == 'Polygon' else [rnd(p) for p in s['g'].geoms]) for n, s in SK.items()},
         objs=OBJ, walls=walls, aisles=AISLE, 계단문=STAIR_DOORS, 바깥유리=GLASS, 자리=seats, 사람=0,
         바뀐곳=CH4, 바뀐곳_v3=CH, v4추가=V4SUM,
         막다른길='문제 아님 — 쉼터 끝 → 계단 A·B 길이 이어져 있음. RULES.md "길은 전부 이어짐" = 끊긴 길·못 들어가는 칸 0(광수 12/21 10:58). 점검표 2번 O',
         못넣은것=['직원 EV 홀(서·동)마다 벤치 1개 덜 들어감(고객 EV 홀 3개 → 직원 EV 홀 2개): 4.95 × 3.0 m에서 EV 문 앞 2.2 m·카드 문 앞 0.9 m·문 → EV 길 1.2 m를 비우면 남는 벽이 북쪽 벽·끝 유리 쪽뿐',
                  '영업지원팀·총무·시설팀 책상 5 → 3 (방 30 → 18 ㎡)', 'a25 직원 EV 홀 끝의 쉼 의자(support20 rest s24x)는 끝 유리 앞 벤치로 바꿈'],
         운영=['15층은 사람 0명 — 좌석 수는 가구 수일 뿐(직원 AI는 나중에, 진행자 3-7)',
              '카드 게이트는 화재 때 날개 자동 열림(피난 길)', '안 복도 양 끝 문·입구 홀 문 = 자동 미닫이, 화재 때 열림 고정',
              'EV 홀 ↔ 복도는 트임(문 없음), 쉼터 ↔ 복도 3.0 m 트임, 직원 EV 홀 ↔ 복도 = 카드 문(a25 그대로)', '복도 팔의 a24 창가 라운지(lounge24 벤치·탁자, x 10.45~15.25 / 65.7~69.55, y 54.55~55.7)는 a25 그대로 둠 — 통로 1.8 m 남음. v3에선 앞(남쪽)이 막힌 벽이라 "창가"가 아니라 복도 쉼 자리', '스프링클러·감지기·소화기 개수는 명세_15F.md 10장 다시 세기(계단 2곳 기준) — 이 도면 범위 밖'])
os.makedirs(OUT, exist_ok=True)
json.dump(D, open(OUT + '15F_v4_안.json', 'w'), ensure_ascii=False, indent=0)
k = {}
for w in walls: k[w['kind']] = k.get(w['kind'], 0) + 1
print('v4 추가', len(V4), '개, 자리', sum(o['seat'] for o in V4)); [print(' ', c['n'], c['t']) for c in CH4]
print('칸', len(ROOMS), '가구', len(OBJ), '벽', k, '자리', sum(seats.values()))
print({k: round(sum(w['len'] for w in EXT if w['kind'] == k), 1) for k in ('glass_ext', 'skin_ext', 'wall_ext', 'glass_court', 'wall_court')})
for w in EXT: print(' ', w['kind'], w['len'], w['label'], w['a'], w['b'])
