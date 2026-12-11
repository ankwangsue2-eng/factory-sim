# 백화점 평면 자리표 — 회의_평면.md 결론(2026-12-11) + 광수 확정(11~12층 영화관, 13층 문화층)
# 좌표: 자료 좌표 x 동, y 북 (m). 시뮬 변환은 build.py가 함(X = x+260, Z = 18-y).
import math
from engine import *

DATE = '2026-12-11'
UPS = [f'{i}F' for i in range(1, 18)]
BS = ['B5', 'B4', 'B3', 'B2', 'B1']
ALL = BS + UPS
def FL(a, b):
    L = ALL + ['RF']; return L[L.index(a):L.index(b) + 1]

# 통로 폭: 1~13층·지하1층 = 중정 쪽 5.5 m(걷는 길 4 + 창가 쉼터 1.5), 14~17층 = 3.0 m
CW = {f: 5.5 for f in FL('B1', '13F')}
CW.update({f: 3.4 for f in FL('14F', '16F')}); CW['17F'] = 3.0
LABEL = {**{f'B{i}': f'지하 {i}층' for i in range(1, 6)}, **{f'{i}F': f'{i}층' for i in range(1, 18)}, 'RF': '옥상'}
TITLE = {'B5': '주차 · 기계실·물탱크·발전기', 'B4': '주차 · 전기실·공조', 'B3': '주차', 'B2': '주차 · 직원 출입·후방 창고',
         'B1': '식품관 · 푸드홀', '1F': '정문 · 화장품 · 명품 잡화 · 하역장', '2F': '해외 명품 · 시계 · 주얼리 · VIP 상담실',
         '3F': '여성 컨템포러리 · 슈즈 · 핸드백', '4F': '캐주얼 · 영패션 · 란제리', '5F': '남성 · 골프 · 스포츠',
         '6F': '아동 · 완구 · 패밀리 라운지', '7F': '식당가 "하늘 정원" · 아치 데크', '8F': '리빙(서 가구·침구 / 동 주방)',
         '9F': '가전·테크관(아치 다리 + 중정 다리로 한 바퀴)', '10F': '서점·취미(서) · 반려동물·여행(동)', '11F': '영화관(4관) · 매표·매점 · 대기 라운지',
         '12F': '영화관 위층(관 4개 뚫림) · 영사실', '13F': '문화층 · 문화홀 · 문화센터', '14F': '직원 식당 · 휴게 · 탈의',
         '15F': '백화점 사무실', '16F': '전망 레스토랑', '17F': 'VIP 라운지 · 전망 레스토랑 · 전망 바', 'RF': '옥상광장 · 헬기 구조공간 · 설비'}
CAT_NAMES = dict(shop='매장', food='식품', fnb='식당·카페', culture='문화·영화', service='고객 편의', staff='직원·사무',
                 lobby='로비·홀', parking='주차', mech='기계·전기', outdoor='야외(면적 제외)', dock='하역·물류',
                 wc='화장실', store='창고', view='전망', queue='줄 서는 곳')

# ---------------- 코어 ----------------
def mirror_parts(parts):
    out = []
    for p in parts:
        q = dict(p); g = p['geom']
        q['geom'] = (lambda f, g=g: MX(g(f))) if callable(g) else MX(g)
        out.append(q)
    return out

NOWC_A = ['11F', '12F', '17F', 'RF']   # A 구석 화장실 없는 층(11·12층 = 관 2, 17층 = 레스토랑 살림)
def core_A(west=True):   # 북서(서 섬). 2차: 손님 EV 4(각층 2 + 급행 2) + 비상 1, 앞면 y 65.6, 계단·옥상 탑 1.2 m 북쪽
    ALLB = FL('B5', '17F')
    wcf = [f for f in ALLB if f not in (NOWC_A if west else ['11F', '12F', 'RF'])]
    exp = BS[:-1] + ['1F', '13F', '16F', '17F']          # 급행이 서는 층: B5~B2, 1, 13, 16, 17
    parts = [dict(name='여자 화장실', kind='wc', clip=True, geom=R(9.0, 65.6, 12.4, 72.6), door_to=['화장실 앞', 'corridor'], floors=wcf),
             dict(name='남자 화장실', kind='wc', clip=True, geom=R(12.4, 65.6, 15.2, 72.6), door_to=['화장실 앞', 'corridor'], floors=wcf),
             dict(name='화장실 앞', kind='hall', geom=R(9.0, 62.6, 15.2, 65.6), clip=True, door_to=['corridor'], floors=wcf),
             dict(name='계단', kind='stair', geom=R(19.2, 65.6, 23.2, 73.6), door_to=['부속실']),
             dict(name='부속실', kind='vest', geom=R(15.2, 65.6, 19.2, 69.6), door_to=['corridor'], floors=ALLB),
             dict(name='부속실', kind='vest', geom=R(23.2, 65.6, 25.2, 73.6), door_to=['corridor'], floors=['RF']),
             dict(name='비상용 EV', kind='ev', geom=R(15.2, 69.6, 17.8, 72.2), door_to=['부속실'], floors=ALLB, service='비상용(평소 직원 카드)'),
             dict(name='EV 홀', kind='hall', geom=unary_union([R(25.8, 65.6, 29.4, 74.0), R(23.2, 65.6, 32.0, 69.2)]), door_to=['corridor'], door_w=3.0, floors=ALLB),
             dict(name='고객 EV 1', kind='ev', geom=R(23.2, 69.2, 25.8, 71.6), door_to=['EV 홀'], floors=ALLB, stops=FL('B5', '13F'), service='각층'),
             dict(name='고객 EV 2', kind='ev', geom=R(23.2, 71.6, 25.8, 74.0), door_to=['EV 홀'], floors=ALLB, stops=FL('B5', '13F'), service='각층'),
             dict(name='고객 EV 3', kind='ev', geom=R(29.4, 69.2, 32.0, 71.6), door_to=['EV 홀'], floors=ALLB, stops=exp, service='급행'),
             dict(name='고객 EV 4', kind='ev', geom=R(29.4, 71.6, 32.0, 74.0), door_to=['EV 홀'], floors=ALLB, stops=exp, service='급행')]
    used = unary_union([p['geom'] for p in parts if 'RF' not in p.get('floors', [])])
    sh = R(15.2, 65.6, 32.0, 80.0).difference(used)     # 급기·PS·EPS·주방 배기 — 바깥벽까지(가는 자투리 방이 안 생기게)
    parts.append(dict(name='설비 샤프트', kind='shaft', geom=sh, floors=ALLB))
    return parts

def core_S():   # 남쪽, 정문 통로 바로 서쪽. B5~7F. 2차: 손님 EV 2, 1층 계단 문은 공원(남서) 쪽 바깥으로
    return [dict(name='계단', kind='stair', geom=R(26.8, -8.4, 34.6, -4.6), door_to=['부속실', '피난 출구(공원 쪽)']),
            dict(name='부속실', kind='vest', geom=R(30.8, -4.6, 34.6, -1.4), door_to=['S 홀', 'corridor']),
            dict(name='고객 EV 1', kind='ev', geom=R(28.2, -4.6, 30.8, -1.4), door_to=['S 홀', 'corridor'], service='각층'),
            dict(name='고객 EV 2', kind='ev', geom=R(25.6, -4.0, 28.2, -1.4), door_to=['S 홀', 'corridor'], service='각층'),
            dict(name='설비 샤프트', kind='shaft', geom=unary_union([R(24.2, -4.0, 25.6, -1.4), R(26.8, -4.6, 28.2, -4.0)])),
            dict(name='S 홀', kind='hall', geom=R(25.6, -1.4, 34.6, 2.2), clip=True, door_to=['corridor'], door_w=3.0),
            dict(name='피난 출구(공원 쪽)', kind='vest', geom=R(26.8, -13.0, 34.6, -8.4), floors=['1F'], door_to=['outside'])]

def core_W1():  # 서쪽 팔 아래. B5~10F. 2차: 손님 EV 2
    return [dict(name='부속실', kind='vest', geom=R(4.05, 24.0, 8.0, 27.0), door_to=['W1 홀', 'outside'], floors=FL('B5', '10F')),
            dict(name='계단', kind='stair', geom=R(4.05, 27.0, 8.0, 35.0), door_to=['부속실']),
            dict(name='W1 홀', kind='hall', geom=unary_union([R(10.5, 24.0, 20.0, 31.0), R(8.0, 24.0, 10.5, 26.0)]), clip=True, door_to=['corridor'], door_w=3.0),
            dict(name='고객 EV 1', kind='ev', geom=R(8.0, 26.0, 10.5, 28.6), door_to=['W1 홀'], service='각층'),
            dict(name='고객 EV 2', kind='ev', geom=R(8.0, 28.6, 10.5, 31.2), door_to=['W1 홀'], service='각층')]

def core_W2():  # 서쪽 팔 위. 계단 B5~12F, 화물 EV B5~15F(직원 겸용), 손님 EV B5~12F(영화관 직행)
    return [dict(name='부속실', kind='vest', geom=R(4.05, 46.0, 8.0, 49.0), door_to=['W2 홀', 'outside'], floors=FL('B5', '12F')),
            dict(name='계단', kind='stair', geom=R(4.05, 49.0, 8.0, 57.0), door_to=['부속실'], floors=FL('B5', '12F')),
            dict(name='고객 EV', kind='ev', geom=R(8.0, 43.4, 10.5, 46.0), door_to=['W2 홀'], floors=FL('B5', '12F'), service='각층(영화관 직행)'),
            # 2026-12-11: 화물 EV 문 목적지에 'corridor' 추가 — 지하 2~5층 W2는 홀·방이 없어 문이 빠졌음 → 동쪽 면 복도 쪽 문(268.0, -40.3)
            dict(name='화물 EV', kind='ev', geom=R(4.05, 57.0, 8.0, 59.6), door_to=['화물 홀', 'room', 'corridor'], floors=FL('B5', '15F'), service='화물·직원 카드'),
            dict(name='화물 홀', kind='hall', geom=R(8.0, 57.0, 20.0, 59.6), clip=True, door_to=['corridor'], floors=FL('11F', '15F')),
            dict(name='W2 홀', kind='hall', geom=R(8.0, 46.0, 20.0, 49.0), clip=True, door_to=['corridor'], door_w=3.0, floors=FL('B5', '12F'))]

def esc_W(): return [dict(name='에스컬레이터', kind='esc', geom=R(10.5, 31.0, 14.5, 46.0), door_to=['corridor'], door_w=3.0)]
def esc_S():    # 정문 통로 바로 동쪽, 띠 방향(298°)으로 기운 15 m
    a = math.radians(298); cx, cy = 40 + 27.5 * math.cos(a), 24 + 27.5 * math.sin(a)
    t = (-math.sin(a), math.cos(a)); n = (math.cos(a), math.sin(a))
    pts = [(cx + t[0] * u + n[0] * v, cy + t[1] * u + n[1] * v) for u, v in ((-7.5, -2), (7.5, -2), (7.5, 2), (-7.5, 2))]
    return [dict(name='에스컬레이터', kind='esc', geom=Polygon(pts), door_to=['corridor'], door_w=3.0)]

def court_exit(a):
    a = math.radians(a); p0 = (40 + 19.5 * math.cos(a), 24 + 19.5 * math.sin(a)); p1 = (40 + 38 * math.cos(a), 24 + 38 * math.sin(a))
    return LineString([p0, p1]).buffer(1.6, cap_style=2).intersection(BAND)
EXITS = [dict(name='중정 비상 출구', kind='hall', geom=court_exit(215), floors=['1F'], door_to=['corridor', 'outside'], door_w=3.0, clip=True)]
CORES = [dict(id='A', floors=FL('B5', 'RF'), parts=core_A(True)),
         dict(id='B', floors=FL('B5', 'RF'), parts=mirror_parts(core_A(False))),
         dict(id='S', floors=FL('B5', '7F'), parts=core_S()),
         dict(id='W1', floors=FL('B5', '10F'), parts=core_W1()),
         dict(id='E1', floors=FL('B5', '10F'), parts=mirror_parts(core_W1())),
         dict(id='W2', floors=FL('B5', '15F'), parts=core_W2()),
         dict(id='E2', floors=FL('B5', '15F'), parts=mirror_parts(core_W2())),
         dict(id='ESC-W', floors=FL('B1', '11F'), parts=esc_W()),
         dict(id='ESC-E', floors=FL('B1', '11F'), parts=mirror_parts(esc_W())),
         dict(id='ESC-S', floors=FL('B1', '7F'), parts=esc_S()),
         dict(id='EX-SW', floors=['1F'], parts=EXITS), dict(id='EX-SE', floors=['1F'], parts=[dict(EXITS[0], geom=court_exit(325))])]

# ---------------- 바닥(지하·옥상) ----------------
# 손님 차 램프 = 4차 회의 1안 — 광수 "1안 고고"(2026-12-11 13:01). 옛 곧은 램프(서·동 바깥 29 m, 옆 연결 띠)는 지움.
#  땅 ↔ B2 = 건물 바깥 큰 곡선 2개(들어감: 서쪽 도로 북서 → 북쪽 둘레 → 동쪽 → B2 동쪽 문 / 나감: B2 남동 → 남쪽 둘레 → 남서에서 서쪽 도로).
#  지하끼리 = 층마다 자리가 바뀌는 곧은 램프(본 경사 + 양 끝 완화 5 m는 경사 절반). 주차층 안 = 모두 시계방향 한 방향.
#    내려감: B2→B3 서쪽 띠(남→북) · B3→B4 동쪽 띠(북→남) · B4→B5 서쪽 띠(남→북)
#    올라감: B5→B4 북쪽 띠(서→동) · B4→B3 남쪽 띠(동→서) · B3→B2 북쪽 띠(서→동)
#  띠 = 바깥 고리 차로 안쪽 주차 줄(폭 5.2 m) 또는 옛 북·남 차로 자리. 북 차로는 모든 층에서 5.2 m 남쪽(y 50.8~56.8)으로,
#  남 차로는 B3·B4에서만 6 m 북쪽(y 4.6~10.6)으로 옮김(옛 남 차로 자리 = 올라감 램프 B4→B3).
#  B1(식품관)은 램프가 안 지나감. 차가 꺾는 곳은 모두 평평한 층 차로 위(램프 위에서 안 꺾음), 꺾는 안쪽 모서리 둥글게(r 3 m).
RW, R_WALL, R_CURB, R_EASE = 5.2, 0.2, 0.3, 5.0       # 램프 판 폭(벽 포함), 벽, 연석, 완화 길이
STRIP_W, STRIP_E = (18.4, 23.6), (56.4, 61.6)          # 서·동 띠 x
STRIP_N, STRIP_S = (56.8, 62.0), (-1.2, 4.0)           # 북·남 띠 y (x 18.4~61.6)
S_END_X = 35.0                                          # 남 띠 램프 서쪽 끝(S 코어 홀 앞 비움)
STORE_WALK = [R(7.2, 37.0, 12.4, 43.0), R(67.6, 37.0, 72.8, 43.0)]   # 바깥 줄을 건너 입주 매장 지하 창고로 가는 보행 틈(옛 띠 자리)
S_SHIFT = ('B3', 'B4')                                  # 남 차로를 옮긴 층
def s_aisle(f): return (4.6, 10.6) if f in S_SHIFT else (-1.4, 4.6)
N_AISLE = (50.8, 56.8)
def ramp_len(rise, g):   # 본 경사 g, 양 끝 완화(R_EASE, 경사 g/2) → 전체 길이
    return round(rise / g - R_EASE + 2 * R_EASE, 2)
def _st(id_, way, lo, hi, a, b, x0, y0, x1, y1, g):
    rise = LEVEL[hi] - LEVEL[lo]; L = ramp_len(rise, g)
    return dict(id=id_, way=way, lo=lo, hi=hi, rise=round(rise, 2), g=g, L=L, start=a, end=b, rect=R(x0, y0, x1, y1), kind='straight', ease=R_EASE)
def _pt(a, d, L): return (a[0] + d[0] * L, a[1] + d[1] * L)
def inner_ramps():
    out = []
    # 내려감(들어가는 차): 출발 = 위층(hi), 끝 = 아래층(lo)
    y0 = s_aisle('B2')[1]; L = ramp_len(4.5, .12); out.append(_st('D1', 'down', 'B3', 'B2', (21.0, y0), (21.0, y0 + L), *STRIP_W[:1], y0, STRIP_W[1], y0 + L, .12))
    y0 = N_AISLE[0]; L = ramp_len(3.6, .12); out.append(_st('D2', 'down', 'B4', 'B3', (59.0, y0), (59.0, y0 - L), STRIP_E[0], y0 - L, STRIP_E[1], y0, .12))
    y0 = s_aisle('B4')[1]; room = N_AISLE[0] - 1.0 - y0; g = round(4.5 / (room - R_EASE), 4)   # 남 차로를 옮긴 층이라 짧음 → 조금 가파르게
    L = ramp_len(4.5, g); out.append(_st('D3', 'down', 'B5', 'B4', (21.0, y0), (21.0, y0 + L), STRIP_W[0], y0, STRIP_W[1], y0 + L, g))
    # 올라감(나가는 차): 출발 = 아래층(lo), 끝 = 위층(hi)
    yc = sum(STRIP_N) / 2; L = ramp_len(4.5, .12); out.append(_st('U1', 'up', 'B5', 'B4', (18.4, yc), (18.4 + L, yc), 18.4, STRIP_N[0], 18.4 + L, STRIP_N[1], .12))
    # B4→B3: 남 띠. 서쪽 끝은 S 코어 홀(x 25.6~34.6) 앞을 비워야 해서 x 35에서 끝 → 26.6 m, 본 경사 16.7%(곧은 17% 이하)
    yc = sum(STRIP_S) / 2; L = 61.6 - S_END_X; g = round(3.6 / (L - R_EASE), 4)
    out.append(_st('U2', 'up', 'B4', 'B3', (61.6, yc), (S_END_X, yc), S_END_X, STRIP_S[0], 61.6, STRIP_S[1], g))
    yc = sum(STRIP_N) / 2; L = ramp_len(4.5, .12); out.append(_st('U3', 'up', 'B3', 'B2', (18.4, yc), (18.4 + L, yc), 18.4, STRIP_N[0], 18.4 + L, STRIP_N[1], .12))
    # 도착 끝 → 층 차로까지 평평한 마무리 길(도착 층에만)
    for r in out:
        (ex, ey) = r['end']; x0, y0, x1, y1 = r['rect'].bounds
        if r['id'] in ('D1', 'D3'): r['run'] = R(x0, ey, x1, N_AISLE[0] + 0.01)
        elif r['id'] == 'D2': r['run'] = R(x0, s_aisle('B4')[1] - 0.01, x1, ey)
        elif r['id'] in ('U1', 'U3'): r['run'] = R(ex, y0, 61.61, y1)
        else: r['run'] = None
    return out
def _arc(c, r, a0, a1, n=24):
    return [(c[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
ROAD_X = -19.5   # 대지 서쪽 도로 동쪽 가장자리(jyp.js 도로 x −24, 폭 9)
def outer_ramps():
    """땅 ↔ B2 큰 곡선. 점 = 차로 가운데 줄(가는 방향 순서). 곡선 반지름 15 m·9 m(안쪽 반지름 13·7 m, 법 6 m 이상)"""
    pin = [(ROAD_X, 88.0)] + _arc((70.0, 73.0), 15.0, 90, 0) + _arc((76.0, 49.0), 9.0, 0, -90)[1:]
    pout = _arc((72.0, -7.4), 9.0, 90, 0) + _arc((66.0, -20.0), 15.0, 0, -90) + [(ROAD_X, -35.0)]
    return [dict(id='IN', way='down', lo='B2', hi='G', rise=11.0, kind='curve', pts=pin, ease=R_EASE, r_min=9.0,
                 note='서쪽 도로(북서) → 북쪽 둘레 바깥 → 동쪽 → B2 동쪽 문(y 37~43). 처음 약 33 m는 위가 열린 길(깊이 2.6 m까지), 그 뒤 덮인 굴(북쪽 하역장 밑 = 트럭 하중 덮개)'),
            dict(id='OUT', way='up', lo='B2', hi='G', rise=11.0, kind='curve', pts=pout, ease=R_EASE, r_min=9.0,
                 note='B2 남동 문(y −1.4~4.6) → 남쪽 둘레 바깥 → 남서에서 서쪽 도로. 마지막 약 33 m는 위가 열린 길')]
INNER_RAMPS = inner_ramps(); OUTER_RAMPS = outer_ramps()
HEAD_FREE = 2.6   # 판 밑 2.3 m(주차장 높이) + 판 0.3 m — 이보다 높게 떠 있는 램프 밑은 그 층 바닥으로 씀(차로·칸)
def ramp_h(r, s):
    """출발점에서 s m 간 곳의 오른(내린) 높이 0..rise — 양 끝 완화 R_EASE는 경사 절반"""
    E, g, L = R_EASE, r['g'], r['L']; s = max(0.0, min(L, s))
    if s < E: return g / 2 * s
    if s > L - E: return r['rise'] - g / 2 * (L - s)
    return g / 2 * E + g * (s - E)
def ramp_rel(r, f, s):
    """층 f 바닥 기준 판 높이(+ 위로 떠 있음, − 구덩이)"""
    sg = -1 if r['way'] == 'down' else 1
    start = r['hi'] if r['way'] == 'down' else r['lo']
    return sg * ramp_h(r, s) if f == start else sg * (ramp_h(r, s) - r['rise'])
def ramp_drive_part(r, f):
    """층 f에서 차가 쓰는 램프 부분(사각형): 구덩이 층 = 전체, 떠 있는 층 = 바닥 끝 ~ 판 높이 HEAD_FREE까지"""
    if r['kind'] != 'straight': return None
    n = 200; ok = [s_ * r['L'] / n for s_ in range(n + 1) if ramp_rel(r, f, s_ * r['L'] / n) <= HEAD_FREE]
    if all(ramp_rel(r, f, s_ * r['L'] / n) <= 0.01 for s_ in range(n + 1)): ok = [0.0, r['L']]
    s0, s1 = min(ok), max(ok)
    (ax, ay), (bx, by) = r['start'], r['end']; L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L
    p0, p1 = (ax + ux * s0, ay + uy * s0), (ax + ux * s1, ay + uy * s1)
    x0, y0, x1, y1 = r['rect'].bounds
    if abs(ux) > abs(uy): return R(min(p0[0], p1[0]), y0, max(p0[0], p1[0]), y1)
    return R(x0, min(p0[1], p1[1]), x1, max(p0[1], p1[1]))
def ramps_on(f):
    """그 층에 걸친 램프(위·아래 끝 중 하나가 이 층)"""
    return [r for r in INNER_RAMPS + OUTER_RAMPS if f in (r['lo'], r['hi'])]
B2_DOOR_IN, B2_DOOR_OUT = R(67.6, 37.0, 77.0, 43.0), R(64.6, -1.4, 73.0, 4.6)   # B2 바깥 큰 곡선 문(건물 벽을 지나 곡선 시작까지)
def turn_fillets(f):
    """차가 꺾는 안쪽 모서리(평평한 층 차로 위) — 반지름 3 m. (모서리, 빈 쪽 방향)"""
    sa = s_aisle(f); L = []
    if f in ('B2',): L += [((STRIP_W[1], sa[1]), (1, 1)), ((67.6, 37.0), (1, -1)), ((67.6, 4.6), (1, 1))]      # D1 들어감·큰 곡선 들어옴·나감
    if f in ('B4',): L += [((STRIP_W[1], sa[1]), (1, 1)), ((STRIP_E[0], sa[1]), (-1, 1))]                      # D3 들어감 · D2 도착 → 남 차로
    if f in ('B3', 'B5'): L += [((STRIP_W[1], N_AISLE[0]), (1, -1))]                                          # D1·D3 도착 → 북 차로
    if f in ('B3',): L += [((STRIP_E[0], N_AISLE[0]), (-1, -1))]                                               # D2 들어감
    out = []
    for (cx, cy), (sx, sy) in L:
        r = 3.0; sq = R(min(cx, cx + sx * r), min(cy, cy + sy * r), max(cx, cx + sx * r), max(cy, cy + sy * r))
        out.append(sq.difference(Point(cx + sx * r, cy + sy * r).buffer(r, 48)))
    return out
def basement_plate(f):
    if f == 'B2': return unary_union([OUTER, B2_DOOR_IN, B2_DOOR_OUT]).buffer(0)
    return OUTER.buffer(0)
OLD_RAMP_PLATE = unary_union([R(-5.5, 37.0, -0.5, 66.0), R(-5.5, 60.0, 14.0, 66.0), R(-5.5, 37.0, 12.4, 43.0)])   # 옛 램프(땅 넓이 비교용)
def roof_plate(): return R(19.2, 63.8, 60.8, 77.0).intersection(OUTER.buffer(-0.8))

# 영화관(11~12층 통) 관 자리
CIN_W = [R(8.0, 49.0, 20.0, 61.0), R(4.0, 63.4, 14.0, 80.0)]
CIN_PASS_W = R(4.0, 61.0, 24.0, 63.4)
def cinema_halls(c):
    hs = [g.intersection(c.ring_plate) for g in CIN_W] + [MX(g).intersection(c.ring_plate) for g in CIN_W]
    return hs

# ---------------- 통로 ----------------
def box_line(b, along):
    x0, y0, x1, y1 = b.bounds
    return LineString([((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1)]) if along == 'y' else LineString([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)])

AISLES_V = [R(12.4, -1.4, 18.4, 62), R(28.8, -1.4, 34.8, 62), R(45.2, -1.4, 51.2, 62), R(61.6, -1.4, 67.6, 62)]   # 지상층 줄(옛 값) — 지하는 aisles_b()
AISLE_S = R(12.4, -1.4, 67.6, 4.6); AISLE_N = R(8, 56, 67.6, 62); WALK_N = R(9, 62, 71, 65.6)
def corridors(f, c):
    if f == 'RF':
        eq = unary_union([R(25.6, 64.4, 33.2, 72.8), R(46.8, 64.4, 54.4, 72.8), Point(40, 69.2).buffer(5.0),
                          R(19.2, 65.6, 25.2, 73.6), R(54.8, 65.6, 60.8, 73.6)])
        z = clean(c.plate.difference(eq).buffer(-0.9).buffer(0.9).intersection(c.plate.difference(eq)), 2)
        return dict(polys=[z], lines=[(LineString([(26, 74.6), (34, 74.6), (36, 75.5), (44, 75.5), (46, 74.6), (54, 74.6)]), False)])
    if f in ('B2', 'B3', 'B4', 'B5'):
        sa = s_aisle(f)
        vs = [R(12.4, -1.4, 18.4, 62), R(28.8, sa[0], 34.8, N_AISLE[1]), R(45.2, sa[0], 51.2, N_AISLE[1]), R(61.6, -1.4, 67.6, 62)]
        an = R(12.4, N_AISLE[0], 67.6, N_AISLE[1]); asb = R(12.4, sa[0], 67.6, sa[1])
        bxs = [(b, 'y') for b in vs] + [(asb, 'x'), (an, 'x'), (R(8, 56.8, 12.4, 62), 'x'), (WALK_N, 'x')]
        mains = [True] * (len(bxs) - 1) + [False]
        rr = [ramp_drive_part(r, f) for r in ramps_on(f) if r['kind'] == 'straight']
        extra_b = [B2_DOOR_IN, B2_DOOR_OUT] if f == 'B2' else []
        polys = [b.intersection(c.plate) for b, _ in bxs] + rr + extra_b + turn_fillets(f) + STORE_WALK
        if f in S_SHIFT: polys.append(R(12.4, -1.4, S_END_X, s_aisle(f)[0] + 0.01).intersection(c.plate))   # 옛 남 차로 서쪽(S 코어 앞 · B3 남 램프 도착 → 서쪽 끝 차로)
        polys += [r['run'] for r in ramps_on(f) if r.get('run') is not None and f == (r['lo'] if r['way'] == 'down' else r['hi'])]
        lines = [(box_line(b, a).intersection(c.plate.buffer(-0.5)), m) for (b, a), m in zip(bxs, mains)]
        lines = [(LineString([(l.coords[0][0], l.coords[0][1]), (l.coords[-1][0], 63.2)]) if (a == 'y' and b in vs and not l.is_empty) else l, m)
                 for (l, m), (b, a) in zip(lines, bxs)]
        # 사람 길 선은 차로 가운데 줄만(램프 위로는 사람 길 없음)
        return dict(polys=polys, lines=lines)
    z = corridor_zone(c.ring_plate, c.cw)
    lines = []
    extra = []
    if f == 'B1':
        sp = [R(38, 3.0, 42, 63.0), R(19.5, 30, 60.5, 34)]
        extra = [g.intersection(INNER.buffer(0.5)) for g in sp]
        lines += [(LineString([(40, 0.3), (40, 64.0)]), True), (LineString([(16.0, 32), (64.0, 32)]), True)]
        # 1안: 지하 1층은 램프가 안 지나감
    if f in ('11F', '12F'):
        z = z.difference(unary_union(cinema_halls(c)))
        cp = unary_union([CIN_PASS_W, MX(CIN_PASS_W)]).intersection(c.ring_plate)
        extra.append(cp)
        lines += [(LineString([(5.5, 62.2), (24, 62.2)]), False), (LineString([(74.5, 62.2), (56, 62.2)]), False)]
    zz = unary_union([z] + extra).buffer(0)
    for b in bridges(f, c):
        extra.append(b['walk'])
        if b['id'].startswith('BR-A'):
            lines += [(LineString([(31.0, 63.7), (49.0, 63.7)]), True), (LineString([(31.0, 62.2), (31.0, 65.4)]), False), (LineString([(49.0, 62.2), (49.0, 65.4)]), False)]
        else:
            lines += [(LineString([(17.25, 26.0), (62.75, 26.0)]), True)]
    zz = unary_union([z] + extra).buffer(0)
    if f == '17F':
        lines.insert(0, (LineString([(14.0, 64.1), (66.0, 64.1)]).intersection(z), True))
    else:
        lines.insert(0, (medial_ring(c.cw).intersection(z.buffer(-0.3)), True))
    return dict(polys=[zz], lines=lines)

# ---------------- 방 ----------------
SEGS = [('N:48', 'N:32'), ('N:32', 'W:60'), ('W:60', 'W:46'), ('W:46', 'W:31'), ('W:31', 'S:180'), ('S:180', 'S:222'),
        ('S:222', 'S:262'), ('S:262', 'S:278'), ('S:278', 'S:318'), ('S:318', 'S:360'), ('S:360', 'E:31'), ('E:31', 'E:46'),
        ('E:46', 'E:60'), ('E:60', 'N:48')]
def ring_rooms(c, prog, zone=None, cat='shop'):
    """prog: 14칸(SEGS 순서). 칸 = '이름' 또는 [(끝 비율, 이름, 분류)...] 또는 None(이웃 칸에 붙임)"""
    zone = zone if zone is not None else c.ring_plate.difference(c.corr)
    segs = []
    for (k0, k1), p in zip(SEGS, prog):
        if p is None:     # 없음 = 앞 칸을 늘림
            if segs: segs[-1] = (segs[-1][0], k1, segs[-1][2])
            continue
        if isinstance(p, str): p = [(1.0, p, cat)]
        p = [(a, b, cc if cc else cat) for a, b, cc in [(q + (None,))[:3] for q in p]]
        segs.append((k0, k1, [(a, b, '', cc) for a, b, cc in p]))
    out = []
    for r in fill_segments(c, zone, segs):
        r['cat'] = r.get('cat') or cat; r['use'] = r['name']
        if '사람 안 감' in r['name']: r['nowalk'] = True; r['door_to'] = []
        elif r['cat'] in ('staff', 'mech', 'store', 'dock'): r['door_to'] = ['corridor', 'room']; r['multi_door'] = True
        if r['name'].startswith('영사실('): r['door_to'] = ['room']
        if 'door_to' not in r: r['door_to'] = ['corridor', 'hall', 'room?']; r['multi_door'] = True
        out.append(r)
    return out

def back(side): return [(0.45, f'후방 창고·직원 휴게({side})', 'staff'), (1.0, None)]
def P(lst):   # 편의: ('a','b') → 칸 나눔
    return lst
def retail(names, cat='shop'):
    """names: 14칸 이름. 1·13번(북서·북동 모서리) 앞부분은 후방 창고·직원 휴게로"""
    prog = list(names)
    for i, side in ((1, '서'), (13, '동')):
        n = prog[i]
        if isinstance(n, str): prog[i] = [(0.55, n, cat), (1.0, f'후방 창고·직원 휴게({side})', 'staff')] if i == 1 else [(0.45, f'후방 창고·직원 휴게({side})', 'staff'), (1.0, n, cat)]
    return prog

PROG = {
 '1F': [[(1, '하역장(트럭 4칸)', 'dock')], [(1, '방재센터·보안실·직원 출입구', 'staff')], '명품 잡화 1', '화장품 1', '향수',
        '화장품 2', [(1, '고객센터·물품보관', 'service')], None, [(1, '정문 로비(동)·컨시어지', 'service')], '화장품 3', '선글라스·액세서리',
        '명품 잡화 2', '명품 잡화 3', [(1, '검품장·쓰레기 집하장', 'dock')]],
 '2F': retail(['해외 명품 A(앵커)', '해외 명품 B', '해외 명품 C', '해외 명품 D', '시계 1', '주얼리 1', '해외 명품 E', None, '해외 명품 F',
               '주얼리 2', '시계 2', '해외 명품 G', [(0.5, '해외 명품 H', 'shop'), (1, 'VIP 상담실(17층에서 옮김)', 'service')], '해외 명품 I']),
 '3F': retail(['여성 컨템포러리(앵커)', '여성 컨템포러리 1', '여성 컨템포러리 2', '핸드백 1', '슈즈 1', '여성 컨템포러리 3', '여성 컨템포러리 4', None,
               '여성 컨템포러리 5', '슈즈 2', '핸드백 2', '여성 컨템포러리 6', '여성 컨템포러리 7', '여성 컨템포러리 8']),
 '4F': retail(['영패션 편집숍(앵커)', '캐주얼 1', '캐주얼 2', '데님', '수선실', '영패션 1', '영패션 2', None, '영패션 3', '란제리 1', '란제리 2',
               '캐주얼 3', '캐주얼 4', '캐주얼 5']),
 '5F': retail(['남성 편집숍(앵커)', '남성 정장 1', '남성 정장 2', '남성 캐주얼 1', '남성 캐주얼 2', '골프 1', '골프 2', None, '스포츠 1', '스포츠 2',
               '아웃도어 1', '아웃도어 2', '스포츠 3', '골프 3']),
 '6F': [[(1, '완구 큰 매장(앵커)', 'shop')], [(0.55, '유아용품', 'shop'), (1, '후방 창고·직원 휴게(서)', 'staff')], '아동복 1', '아동복 2', '아동복 3',
        [(1, '패밀리 라운지', 'service')], [(1, '수유실·기저귀 교환', 'service')], None, '키즈 체험', '아동 신발', '유아동 가구', '아동복 4', '아동복 5',
        [(0.45, '후방 창고·직원 휴게(동)', 'staff'), (1, '완구 2', 'shop')]],
 '7F': [[(1, '식당 1(큰 식당)', 'fnb')], [(0.55, '식당 2', 'fnb'), (1, '주방 후방·식자재 창고(서)', 'staff')], [(1, '식당 3', 'fnb')], [(1, '식당 4', 'fnb')],
        [(1, '식당 5', 'fnb')], [(0.5, '식당 6', 'fnb'), (1, '식당 7', 'fnb')], [(1, '카페(공원 전망)', 'fnb')], None, [(1, '디저트 카페', 'fnb')],
        [(0.5, '식당 8', 'fnb'), (1, '식당 9', 'fnb')], [(1, '식당 10', 'fnb')], [(1, '식당 11', 'fnb')], [(1, '식당 12', 'fnb')],
        [(0.45, '주방 후방·식자재 창고(동)', 'staff'), (1, '식당 13', 'fnb')]],
 '8F': [None, [(0.6, '침구 2', 'shop'), (1, '후방 창고(서)', 'staff')], '침구 1', '가구 1', '가구 2', '가구 3', '가구 4', None, '그릇 2', '그릇 1', '주방 1',
        '주방 2', '인테리어 소품', [(0.4, '후방 창고(동)', 'staff'), (1, '주방 가전', 'shop')]],
 '9F': [None, [(0.6, '스마트홈 가전', 'shop'), (1, '후방 창고(서)', 'staff')], '대형 가전 1', '대형 가전 2', '대형 가전 3', [(1, '가전·IT 체험관(통합, 중정 다리 앞)', 'shop')], None, None, 'IT 1', None,
        None, 'IT 2', '소형 가전', [(0.4, '후방 창고(동)', 'staff'), (1, '모바일·카메라', 'shop')]],
 '10F': [None, [(0.6, '취미·악기', 'shop'), (1, '후방 창고(서)', 'staff')], '서점', '문구', '서점 2', None, None, None, '여행·생활 서비스', None,
         None, '반려동물 2', '반려동물 1', [(0.4, '후방 창고(동)', 'staff'), (1, '반려동물 카페', 'fnb')]],
 '13F': [[(1, '문화홀(약 150석)', 'culture')], [(0.45, '문화홀 무대 뒤·창고', 'staff'), (1, '강좌실 1', 'culture')], [(1, '강좌실 2', 'culture')],
         [(1, '요리 교실', 'culture')], None, None, None, None, None, None, None, [(1, '강좌실 4', 'culture')], [(1, '강좌실 3', 'culture')],
         [(0.55, '문화센터 안내·대기', 'service'), (1, '문화센터 사무실', 'staff')]],
 '14F': [[(1, '직원 식당', 'staff')], [(0.5, '직원 식당 주방', 'staff'), (1, '직원 휴게실(서)', 'staff')], [(1, '여직원 탈의실·사물함', 'staff')],
         [(1, '직원 상담실', 'staff')], None, None, None, None, None, None, None, [(1, '직원 상담실 2', 'staff')], [(1, '남직원 탈의실·사물함', 'staff')],
         [(1, '직원 휴게실(동)', 'staff')]],
 '15F': [[(1, '점장실·회의실', 'staff')], [(1, '영업지원팀', 'staff')], [(1, 'MD팀', 'staff')], None, None, None, None, None, None, None, None, None,
         [(1, '고객관리팀', 'staff')], [(1, '총무·시설팀', 'staff')]],
 '16F': [[(1, '전망 레스토랑 1', 'fnb')], [(0.6, '전망 레스토랑 2', 'fnb'), (1, '주방(서)', 'staff')], None, None, None,
         None, None, None, None, None, None, None, [(1, '전망 바', 'fnb')], [(0.6, '전망 레스토랑 3', 'fnb'), (1, '주방(동)', 'staff')]],
 '17F': [[(1, 'VIP 라운지', 'service')], [(1, '전망 레스토랑(주방 포함)', 'fnb')], None, None, None, None, None, None, None, None, None, None,
         None, [(1, '전망 바', 'fnb')]],
}
TB_NAME = {'1F': '중정 카페', '2F': '명품 고객 라운지', '3F': '테라스 카페', '4F': '쉼터 라운지', '5F': '스포츠 카페', '6F': '실내 키즈 놀이터'}

def tb_rooms(f, c):
    out = []
    if not c.tb.is_empty:
        out.append(dict(name=TB_NAME[f], cat='fnb' if '카페' in TB_NAME[f] else 'service', geom=c.tb))
    # 아래층 테라스동 지붕 정원(야외)
    i = UPS.index(f) if f in UPS else -1
    if 1 <= i <= 6:
        below = plate_tb(UPS[i - 1]); g = below.difference(c.tb.buffer(0.05)) if not c.tb.is_empty else below
        if i == 6: g = TB[26.0].difference(BAND)
        g = clean(g, 5)
        if not g.is_empty:
            out.append(dict(name='테라스 정원(야외)' if i < 6 else '하늘 정원(테라스동 지붕, 야외)', cat='outdoor', outdoor=True, geom=g,
                            door_to=['corridor', 'room'], multi_door=True))
    return out

SW, SD, COLW, PER = 2.6, 5.2, 0.7, 3      # 확장형 칸 2.6×5.2 m, 3칸마다 기둥(0.7 m) → 기둥 간격 8.5 m
WIDE_ROWS = {(7.2, 12.4), (67.6, 72.8), (34.8, 40.0), (40.0, 45.2)}   # 확장형(2.6) 줄, 나머지 일반형(2.5)
def stall_grid(zone, xs, y0, y1):
    """세로 줄: x 범위(깊이 5.2) 마다 y 방향으로 [칸 3개 + 기둥] 되풀이"""
    st, cols = [], []; zb = zone.buffer(0.01)
    for (xa, xb) in xs:
        SW = 2.6 if (xa, xb) in WIDE_ROWS else 2.5
        y = y0; k = 0
        while y + SW <= y1 + 1e-6:
            if k == PER:
                cols.append(box(xa if xa > 40 else xb - COLW, y, xa + COLW if xa > 40 else xb, y + COLW)); y += COLW; k = 0; continue
            g = box(xa, y, xb, y + SW)
            if zb.contains(g): st.append(g)
            y += SW; k += 1
    return st, cols
def stalls_for(f, c, zone):
    xs = [(7.2, 12.4), (18.4, 23.6), (23.6, 28.8), (34.8, 40.0), (40.0, 45.2), (51.2, 56.4), (56.4, 61.6), (67.6, 72.8)]
    st, cols = stall_grid(zone, xs[1:-1], s_aisle(f)[1], N_AISLE[0])     # 가운데 줄: 남·북 차로 사이
    s2, c2 = stall_grid(zone, [xs[0], xs[-1]], 4.6, 56.0); st += s2; cols += c2   # 바깥 두 줄(서·동 끝 차로를 보고 섬)
    # 남쪽 가로 줄(남쪽 차로를 보고 섬) — 남 차로를 옮긴 층(B3·B4)은 그 자리가 램프라 없음
    zb = zone.buffer(0.01); x = 12.4; k = 0; xe = 67.6 if f not in S_SHIFT else 0
    while x + SW <= xe:
        if k == PER: cols.append(box(x, -6.6, x + COLW, -6.6 + COLW)); x += COLW; k = 0; continue
        g = box(x, -6.6, x + SW, -1.4)
        if zb.contains(g): st.append(g)
        x += SW; k += 1
    near = [Point(24, 63), Point(56, 63), Point(30, 0), Point(10, 28), Point(70, 28)]
    st.sort(key=lambda g: min(g.centroid.distance(p) for p in near))
    nd = max(1, round(len(st) * 0.03)); ne = max(1, round(len(st) * 0.05))
    out = []
    for i, g in enumerate(st):
        t = '장애인' if i < nd else ('전기차' if i >= len(st) - ne else ('2단' if f == 'B2' else ''))
        w = min(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1])
        out.append(dict(poly=poly_out(g), t=t, size='확장형 2.6×5.2' if w > 2.55 else '일반형 2.5×5.2'))
    return out, [poly_out(g) for g in cols if zone.buffer(0.5).contains(g)]

def rooms(f, c):
    out = []
    if f == 'RF':
        out += [dict(name='헬기 인명구조공간(지름 10 m)', cat='outdoor', outdoor=True, geom=Point(40, 69.2).buffer(5.0, 32)),
                dict(name='냉각탑', cat='mech', geom=R(25.6, 64.4, 33.2, 72.8)),
                dict(name='공조기·실외기', cat='mech', geom=R(46.8, 64.4, 54.4, 72.8))]
        return out
    if f in ('B2', 'B3', 'B4', 'B5'):
        svc = {'B5': ('기계실(냉동기·보일러)', '저수조·소화수조', '비상 발전기실'), 'B4': ('전기실(수변전)', '통신실·방재 설비', '기계실(공조)'),
               'B3': ('주차 관리·정산실', '창고', '자전거 보관소'), 'B2': ('주차 관리실', '직원 출입·보안 검색', '후방 창고')}[f]
        for nm, g in zip(svc, [R(4, 66, 14, 80), R(32, 65.6, 48, 80), R(66, 66, 76, 80)]):
            out.append(dict(name=nm, cat='mech' if f in ('B5', 'B4') else 'store', geom=g.intersection(c.plate)))
        busy = unary_union([r['geom'] for r in out] + [c.corr, c.core_union])
        lens_nm = '집수정·배수 펌프실' if f == 'B5' else ('우수 저류조' if f == 'B4' else '창고(남쪽)')
        for nm, g, cc in [(lens_nm, R(-10, -14, 90, -6.65), 'mech' if f in ('B5', 'B4') else 'store'),
                          ('입주 매장 지하 창고(서)', R(4.0, -14, 7.2, 56), 'store'), ('입주 매장 지하 창고(동)', R(72.8, -14, 76.0, 56), 'store')]:
            g = clean(g.intersection(c.plate).difference(busy), 10)
            if not g.is_empty: out.append(dict(name=nm, cat=cc, geom=g, door_to=['corridor', 'room'], multi_door=True))
        used = unary_union([r['geom'] for r in out] + [c.corr, c.core_union])
        pk = c.plate.difference(used)
        out.append(dict(name='주차장', cat='parking', geom=pk))
        return out
    if f == 'B1':
        zone = c.ring_plate.difference(c.corr).difference(INNER)
        prog = [[(1, '식품 검품·냉장 창고', 'store')], [(0.5, '식품 창고(서)', 'store'), (1, '정육', 'food')], '수산', '과일·채소', '반찬·델리 1',
                '베이커리 1', '디저트 1', '디저트 2', [(1, '베이커리 2·커피', 'food')], '와인·주류', '건강식품', '반찬·델리 2', '전통식품', [(0.5, '정육·수산 손질실', 'store'), (1, '식품 창고(동)', 'store')]]
        out += ring_rooms(c, prog, zone, cat='food')
        for r in out:
            if r['name'].startswith('베이커리 2'):
                r['doors_at'] = [(40 + 25.6 * math.cos(math.radians(a)), 24 + 25.6 * math.sin(math.radians(a))) for a in (281, 284, 313, 316)]
                r['door_to'] = ['corridor', 'room']; r['multi_door'] = True
        court = INNER.difference(c.corr)
        for nm, q, cc in [('푸드홀 좌석(서)', R(0, -20, 40, 32), 'fnb'), ('푸드홀 음식 가게(동)', R(40, -20, 90, 32), 'fnb'),
                          ('마켓(신선)', R(0, 32, 40, 80), 'food'), ('마켓(가공식품)·계산대', R(40, 32, 90, 80), 'food')]:
            g = court.intersection(q); x0, y0, x1, y1 = g.bounds
            out.append(dict(name=nm, cat=cc, geom=g, door_to=['corridor', 'room'], multi_door=True,
                            doors_at=[(x0, y0), (x0, y1), (x1, y0), (x1, y1), ((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1), (x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)]))
        return out
    # 지상
    if f in ('11F', '12F'):
        halls = cinema_halls(c)
        zone = c.ring_plate.difference(c.corr).difference(unary_union(halls))
        if f == '11F':
            zone = zone.difference(unary_union([R(4.05, 29, 10.5, 46), MX(R(4.05, 29, 10.5, 46))]))
            names = ['관 1(약 100석)', '관 2(약 60석)', '관 3(약 100석)', '관 4(약 60석)']
            for nm, h, ats in zip(names, halls, [[(14, 61), (14, 49)], [(5.5, 63.4), (12.5, 63.4)], [(66, 61), (66, 49)], [(74.5, 63.4), (67.5, 63.4)]]):
                out.append(dict(name=nm, cat='culture', geom=h, door_to=['corridor', 'hall'], doors_at=ats, two_doors=False))
            for side in (lambda g: g, MX):
                w_ = side is not MX
                out.append(dict(name='매표·매점 로비(서)' if w_ else '무인 발권·대기 라운지(동)', cat='lobby', geom=side(R(4.05, 34.0, 10.5, 40)).intersection(c.ring_plate), door_to=['corridor', 'room'], multi_door=True))
                out.append(dict(name='화장실(남·여' + (', 서)' if w_ else ', 동)'), cat='wc', geom=side(R(4.05, 30.0, 10.5, 34.0)).intersection(c.ring_plate), door_to=['corridor', 'room'], multi_door=True))
                out.append(dict(name='매표 줄 서는 곳' + ('(서)' if side is not MX else '(동)'), cat='queue', queue=True, geom=side(R(4.05, 40, 10.5, 46)).intersection(c.ring_plate), door_to=['corridor', 'room'], multi_door=True))
            prog = [None, [(1, '영화관 사무실(서)', 'staff')], [(1, '매점 창고(서)', 'store')], None, None,
                    None, None, None, None, None, None, None, [(1, '매점 창고(동)', 'store')],
                    [(1, '영화관 사무실(동)', 'staff')]]
        else:
            for nm, h in zip(['관 1 위(뚫림)', '관 2 위(뚫림)', '관 3 위(뚫림)', '관 4 위(뚫림)'], halls):
                out.append(dict(name=nm, cat='culture', geom=h, void=True))
            prog = [None, [(1, '영사실 창고(서)', 'store')], None, [(1, '영사실·기계실(서)', 'mech')], None, None, None, None, None, None, None,
                    [(1, '영사실·기계실(동)', 'mech')], [(1, '영사실 창고(동)', 'store')], None]
        out += ring_rooms(c, prog, zone)
        for r in out:
            if r.get('queue') is None and r['cat'] == 'queue': r['queue'] = True
        return out
    prog = PROG[f]
    out += ring_rooms(c, prog)
    if f in ('8F', '9F', '10F'):
        for r in out:
            pass
    out += tb_rooms(f, c)
    if f == '1F':
        court = INNER.difference(c.tb.buffer(0.05)).difference(c.corr)
        stage = R(27, 8.5, 53, 14.5).intersection(court)   # 2차: 남쪽 잔디, 중정 스크린(남쪽 안쪽 벽 2~6층) 바로 앞. 정문 통로 입구 앞 4 m는 비움
        out.append(dict(name='야외 무대(남쪽, 스크린 앞)', cat='outdoor', outdoor=True, geom=stage, door_to=['corridor', 'room'], multi_door=True))
        out.append(dict(name='중정 잔디 광장(객석·행사)', cat='outdoor', outdoor=True, geom=court.difference(stage.buffer(0.01)),
                        door_to=['corridor', 'room'], multi_door=True))
        out.append(dict(name='정문 통로(야외, 공원↔중정)', cat='outdoor', outdoor=True,
                        geom=R(PASS['x0'], -14, PASS['x1'], 20).intersection(BAND), door_to=['room', 'corridor'], multi_door=True))
        for r in out:
            if not r.get('outdoor'):
                r['door_to'] = ['corridor', 'outside']; r['multi_door'] = True
    if f == '7F':
        out.append(dict(name='아치 데크(야외, 동↔서 이음)', cat='outdoor', outdoor=True,
                        geom=R(ARCH['x0'], 61.0, ARCH['x1'], 78.5).intersection(OUTER).difference(INNER), door_to=['corridor', 'room'], multi_door=True))
    if f in ('8F', '9F', '10F', '13F', '14F', '15F', '16F', '17F'):
        for r in out: r.setdefault('door_to', ['corridor', 'hall', 'room'])
    return out

def one_way(f):  # 시계방향 한 바퀴: 북 차로 동쪽으로 → 동쪽 끝 차로 남쪽으로 → 남 차로 서쪽으로 → 서쪽 끝 차로 북쪽으로. 가운데: V2 남, V3 북
    ys = sum(s_aisle(f)) / 2; yn = sum(N_AISLE) / 2
    L = [[(15.4, yn), (64.6, yn)], [(64.6, yn), (64.6, ys)], [(64.6, ys), (15.4, ys)], [(15.4, ys), (15.4, yn)],
         [(31.8, yn), (31.8, ys)], [(48.2, ys), (48.2, yn)]]
    for r in ramps_on(f):
        if r['kind'] == 'straight': L.append([r['start'], r['end']])
    return L
RAMP_FLOW = dict(plan='4차 회의 1안(광수 "1안 고고" 2026-12-11 13:01)', inside='주차층 안 시계방향 한 방향', b1='지하 1층은 램프 안 지나감')
def ramp_out(r):
    o = {k: v for k, v in r.items() if k not in ('rect', 'pts', 'start', 'end', 'run')}
    if r['kind'] == 'straight':
        o['poly'] = poly_out(r['rect']); o['start'] = to_sim(*r['start']); o['end'] = to_sim(*r['end'])
    else:
        o['pts'] = [to_sim(x, y) for x, y in r['pts']]; o['length'] = round(LineString(r['pts']).length, 1)
    o['y_lo'] = LEVEL[r['lo']]; o['y_hi'] = 0.0 if r['hi'] == 'G' else LEVEL[r['hi']]
    return o
def parking(f, c):
    if f not in ('B2', 'B3', 'B4', 'B5'): return None
    zone = unary_union([r['geom'] for r in c.rooms if r['cat'] == 'parking'])
    st, cols = stalls_for(f, c, zone)
    n2 = sum(1 for s_ in st if s_['t'] == '2단')
    return dict(stalls=st, count=len(st) + n2, spaces=len(st), double_deck=n2,
                double_deck_note='지하 2층(층고 6 m)은 보통 칸을 2단 리프트 주차기로(칸 하나에 2대) — 직원·오래 세우는 손님용' if n2 else '', disabled=sum(1 for s in st if s['t'] == '장애인'), ev_charge=sum(1 for s in st if s['t'] == '전기차'),
                one_way=[[to_sim(*p) for p in l] for l in one_way(f)], ramps=RAMP_FLOW,
                ramp_polys={r['id']: poly_out(ramp_drive_part(r, f)) for r in ramps_on(f) if r['kind'] == 'straight'},
                ramp_list=[ramp_out(r) for r in ramps_on(f)],
                stall_size='확장형 2.6×5.2 m(약 45%) + 일반형 2.5×5.2 m', wide=sum(1 for s in st if s['size'].startswith('확장')), aisle='차로 6.0 m(직각 주차 양쪽)', columns=cols, column_grid='3칸마다 기둥 0.7 m → 기둥 중심 간격 약 8.5 m')

def fire_zones(f, c):
    P_ = c.plate
    if f == 'RF': return [P_]
    if f.startswith('B') or f in FL('1F', '7F') or f == '13F':
        return [z for z in (P_.intersection(R(-50, -50, 40, 200)), P_.intersection(R(40, -50, 200, 200))) if not z.is_empty]
    return polys(P_) if f in FL('8F', '12F') else [P_]


# ================= 2차 회의(2026-12-11) 추가 =================
BR_A = R(ARCH['x0'], 62.0, ARCH['x1'], 65.4)            # (가) 아치 다리 바깥 3.4 m
BR_A_WALK = R(ARCH['x0'], 62.2, ARCH['x1'], 65.2)       # 걷는 폭 3.0 m
BR_A_FLOORS = ['8F', '9F', '10F', '11F']                 # 12층 뺌(아치 곡선·영사실 층)
_bal = Point(40, 27.5).buffer(3.0, 32).intersection(R(37, 28.5, 43, 31))
BR_N = unary_union([R(20.0, 23.5, 60.0, 28.5), _bal])  # (나) 9층 중정 다리 폭 5 m + 가운데 전망 발코니
BR_N_FLOOR = '9F'
def bridges(f, c):
    out = []
    if f in BR_A_FLOORS:
        out.append(dict(id=f'BR-A-{f}', name='아치 다리(가)', outer=BR_A, walk=BR_A_WALK, length_m=15.0, width_outer_m=3.4, width_walk_m=3.0,
                        floor='콘크리트 바닥(내화 피복 강철 상자보 0.6 m, 바닥 띠 약 0.75 m)', counted_area=False,
                        sides='유리 난간 1.2 m(열린 다리)',
                        roof=dict(type='움직이는 덮개', normal='양끝 덮개 상자(머리 위)에 접혀 안 보임',
                                  rain='비 감지기 → 레일 따라 펼침: 투명 폴리카보네이트 판 겹침 미닫이(텔레스코픽) + 낮은 유리 바람막이',
                                  wind='강풍 때는 닫힌 채 고정', note='[추정] 구조(덮개 무게·바람)·소방(연기 빠짐) 확인 필요',
                                  store=[R(ARCH['x0'], 62.0, ARCH['x0'] + 1.2, 65.4), R(ARCH['x1'] - 1.2, 62.0, ARCH['x1'], 65.4)],
                                  rails=[LineString([(ARCH['x0'], 62.1), (ARCH['x1'], 62.1)]), LineString([(ARCH['x0'], 65.3), (ARCH['x1'], 65.3)])]),
                        bearings='서쪽 핀 / 동쪽 미끄럼, 움직임 ±50 mm',
                        ends=[(ARCH['x0'], 63.7), (ARCH['x1'], 63.7)], end_axis='x'))
    if f == BR_N_FLOOR:
        out.append(dict(id='BR-N-9F', name='중정 다리(나)', outer=BR_N, walk=BR_N, length_m=40.0, width_outer_m=5.0, width_walk_m=3.0,
                        floor='콘크리트 바닥(밑면 내화 피복), 양쪽 끝 0.6 m 띠만 유리 [추정]', counted_area=True,
                        sides='층 높이 강철 트러스 옆벽 + 유리(실내, 유리 지붕·환기창)', roof=dict(type='유리 지붕(고정)'),
                        stand='가운데 걷는 길 3 m + 양쪽 난간 쪽 서서 보는 띠 1 m씩, 가운데 전망 발코니(6 m)',
                        bearings='서쪽 핀 / 동쪽 미끄럼, 움직임 ±150 mm', ends=[(20.0, 26.0), (60.0, 26.0)], end_axis='x'))
    return out

def keep_clear(f, c):
    """에스컬레이터 내리는 곳·다리 양끝 3 m 비움 칸(의자·진열·줄 금지)"""
    z = []
    for cid, p, g in c.cores:
        if p['kind'] != 'esc': continue
        r = g.minimum_rotated_rectangle; cs = list(r.exterior.coords)[:4]
        e = [(cs[i], cs[(i + 1) % 4]) for i in range(4)]
        e.sort(key=lambda ab: math.dist(*ab))
        for a_, b_ in e[:2]:   # 짧은 변 = 타는·내리는 끝
            mx, my = (a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2; cx, cy = g.centroid.x, g.centroid.y
            dx, dy = mx - cx, my - cy; L = math.hypot(dx, dy); dx, dy = dx / L, dy / L
            z.append(Polygon([a_, b_, (b_[0] + dx * 3, b_[1] + dy * 3), (a_[0] + dx * 3, a_[1] + dy * 3)]))
    for b in bridges(f, c):
        for (x, y) in b['ends']:
            s_ = -1 if x < 40 else 1
            hw = 1.7 if b['id'].startswith('BR-A') else 2.5
            z.append(R(x, y - hw, x + s_ * 3, y + hw))
    return [g.intersection(unary_union([c.plate, c.corr])).buffer(0) for g in z if not g.is_empty]

GLASS_OUT = ['1F', '7F', '16F', '17F']
def facade(f, c):
    """바깥 벽 종류: 바깥 = 짙은 금속판 + 흰 가로줄(매장 벽면 진열), 1·7·16·17층만 유리. 중정 쪽 안쪽 벽 = 전부 유리.
    선분마다: outer(바깥 벽) / inner(중정 쪽 유리) / arch(아치 구멍 안쪽 면, 유리) / cut(경사 지붕 밑 — 벽 아님)"""
    if f.startswith('B') or f == 'RF': return None
    kind = '유리' if f in GLASS_OUT else '금속판(짙은 색) + 흰 가로줄'
    OL = LineString(OUTER.exterior.coords)
    def cls(a, b):
        m = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if OL.distance(m) < 0.3: return 'outer'
        if c.cut is not None and abs(a[1] - c.cut) < 0.3 and abs(b[1] - c.cut) < 0.3: return 'cut'
        if abs(a[0] - b[0]) < 0.05 and (abs(a[0] - ARCH['x0']) < 0.3 or abs(a[0] - ARCH['x1']) < 0.3 or abs(m.x - 40) < 8) and m.y > 61.5: return 'arch'
        return 'inner'
    lines = []
    for pg in polys(c.plate):
        for ring in [pg.exterior] + list(pg.interiors):
            cs = list(ring.coords); cur = None; pts = []
            for a, b in zip(cs[:-1], cs[1:]):
                k = cls(a, b)
                if k != cur and pts:
                    lines.append((cur, LineString(pts))); pts = []
                if not pts: pts = [a]
                pts.append(b); cur = k
            if pts: lines.append((cur, LineString(pts)))
    return dict(outer=kind, inner='유리(중정 쪽 전부)', arch='유리(아치 구멍 안쪽 면)', cut='경사 금속 지붕 밑(벽 아님)', lines=[(k, g) for k, g in lines if g.length > 0.2])

SCREEN_FLOORS = ['2F', '3F', '4F', '5F', '6F']
def features(f, c):
    out = []
    if f in SCREEN_FLOORS or f == '1F':
        pts = [(40 + 20.0 * math.cos(math.radians(a)), 24 + 20.0 * math.sin(math.radians(a))) for a in range(226, 315, 2)]
        out.append(dict(type='screen', name='중정 대형 스크린(투명 LED, 2~6층)', line=LineString(pts),
                        z_from=LEVEL['2F'], z_to=LEVEL['7F'], width_m=round(LineString(pts).length, 1),
                        note='남쪽 낮은 곡면 안쪽 유리벽에 붙임 — 안에서 밖이 보임. 무대(1층 남쪽 잔디) 바로 뒤' + (' (1층에는 없음, 위에 있음)' if f == '1F' else '')))
    if f == '1F':
        for a in (215, 325):
            out.append(dict(type='label', name='중정 비상 출구(폭 3.2 m)', at=(40 + 31 * math.cos(math.radians(a)) - 3, 24 + 31 * math.sin(math.radians(a)) + 1.6)))
        out.append(dict(type='label', name='S 계단 → 공원 쪽 바깥문', at=(24.5, -10.5)))
    if f == 'RF':
        out.append(dict(type='label', name='계단실 탑 A·B: 3D보다 1.2 m 북쪽(2단계에서 3D 옮김)\n문은 북쪽 면(냉각탑이 동쪽 면을 막음)', at=(21.0, 63.0)))
    if f == '11F':
        out.append(dict(type='label', name='퇴장 길: 관 북쪽 출구 → 계단 A·B\n(들어오는 길 = 남쪽 로비, 따로)', at=(21.5, 59.0)))
    return out
