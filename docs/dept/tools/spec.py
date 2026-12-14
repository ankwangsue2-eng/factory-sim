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
TITLE = {'B5': '손님 직접 주차 · 집수정', 'B4': '손님 직접 주차', 'B3': '손님 직접 주차', 'B2': '발렛 124 · 큰 설비(냉동기·전기·발전기·저수조)',
         'B1': '식품관 · 푸드홀', '1F': '정문 · 화장품 · 명품 잡화 · 하역장', '2F': '해외 명품 · 시계 · 주얼리 · VIP 상담실',
         '3F': '여성 컨템포러리 · 슈즈 · 핸드백', '4F': '캐주얼 · 영패션 · 란제리', '5F': '남성 · 골프 · 스포츠',
         '6F': '아동 · 완구 · 패밀리 라운지', '7F': '식당가 "하늘 정원" · 아치 데크', '8F': '리빙(서 가구·침구 / 동 주방)',
         '9F': '가전·테크관(아치 다리 + 중정 다리로 한 바퀴)', '10F': '서점·취미(서) · 반려동물·여행(동)', '11F': '영화관(4관) · 매표·매점 · 대기 라운지',
         '12F': '영화관 위층(관 4개 뚫림) · 영사실', '13F': '문화층 · 문화홀 · 문화센터', '14F': '위층 직원 시설(11~17층 직원) · 식당 · 휴게 · 탈의',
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
        if 'door_face' in q: q['door_face'] = {'E': 'W', 'W': 'E'}.get(q['door_face'], q['door_face'])
        out.append(q)
    return out

# 화장실 여자 칸 늘리기(광수 2026-12-12 19:16 '1에서 4 오케이' — 허락 docs/dept/승인/평면_2026-12-12_수용인원_시설4.md):
#  층마다 여자 칸 >= 남자 칸 + 소변기. 여자를 동쪽(바깥벽이 더 먼 쪽)으로 옮기고 1~17층은 남(앞 홀 쪽 0.6 m)·북(0.7 m, 바깥벽 앞)으로 3.4 x 8.3 m, 지하 2~5층은 북쪽(코어 설비 공간)으로만 3.4 x 8.8 m → 칸 6,
#  남자는 서쪽 2.8 x 7.0 m 그대로(칸 4 + 소변기 2). 1~17층 앞 홀은 여자 앞만 2.4 m 깊이. 지하 1층은 B1 반장 몫이라 옛 자리 그대로.
WC_OLD = ('B1',)
def WC_W(f, west=True):
    if f in WC_OLD: return R(9.0, 65.6, 12.4, 72.6)
    if f.startswith('B'): return R(11.8, 65.6, 15.2, 74.4)   # 지하 2~5층: 북쪽 코어 설비 공간으로만 8.8 m(앞 홀 3 m 그대로 — 남자 문 앞이 좁아지지 않게, dept_check 문 길)
    return R(11.8, 65.0, 15.2, 73.3)   # 1~17층: 앞 홀 2.4 m 남김(홀 → 통로 문 자리 2.4 m — 3D 문 길 검사), 3D 칸 = 길이 − 2.25 → 6칸
def WC_M(f): return R(12.4, 65.6, 15.2, 72.6) if f in WC_OLD else R(9.0, 65.6, 11.8, 72.6)
def WC_M17(f):   # 17층 동(B) 남자: 칸 줄 쪽만 바 쪽으로 1.2 m 넓힘(4.0 m) → 대변기 4 + 소변기 2, 칸 앞 통로 1.95 m (광수 12/14 21:18)
    return unary_union([R(9.0, 65.6, 11.8, 72.6), R(7.8, 67.8, 9.0, 72.6)])
def WC_H(f, west=True):
    if f in ('B3', 'B4', 'B5'): return R(9.0, 62.6, 16.9 if west else 16.8, 65.6)   # 지하3~5층: 칸막이 뒤 막다른 구석(1.7×3 m, 큰 로비 자투리)을 화장실 앞에 합침 — 칸막이 x 276.9 / 323.2(광수 12/12 22:49, 허락 평면_2026-12-12_지하피난계단_S홀벽_구석.md ③)
    return R(9.0, 62.6, 15.2, 65.6) if f.startswith('B') else R(9.0, 62.6, 15.2, 65.6).difference(R(11.8, 65.0, 15.2, 65.6))
NOWC_A = ['11F', '12F', '17F', 'RF']   # A 구석 화장실 없는 층(11·12층 = 관 2, 17층 = 레스토랑 살림)
def core_A(west=True):   # 북서(서 섬). 2차: 손님 EV 4(각층 2 + 급행 2) + 비상 1, 앞면 y 65.6, 계단·옥상 탑 1.2 m 북쪽
    ALLB = FL('B5', '17F')
    wcf = [f for f in ALLB if f not in (NOWC_A if west else ['11F', '12F', 'RF'])]
    exp = BS[:-1] + ['1F', '13F', '16F', '17F']          # 급행이 서는 층: B5~B2, 1, 13, 16, 17
    parts = [dict(name='여자 화장실', kind='wc', clip=True, geom=(lambda f, w_=west: WC_W(f, w_)), door_to=['화장실 앞', 'corridor'], door_face='S', floors=wcf),
             dict(name='남자 화장실', kind='wc', clip=True, geom=(lambda f, w_=west: WC_M17(f) if (f == '17F' and not w_) else WC_M(f)), door_to=['화장실 앞', 'corridor'], floors=wcf),
             dict(name='화장실 앞', kind='hall', geom=(lambda f, w_=west: WC_H(f, w_).union(R(6.8, 62.6, 9.0, 65.6)) if (f == '17F' and not w_) else WC_H(f, w_)), clip=True, door_to=['corridor'], floors=wcf),
             dict(name='계단', kind='stair', geom=R(19.2, 65.6, 23.2, 73.6), door_to=['부속실']),
             dict(name='부속실', kind='vest', geom=R(15.2, 65.6, 19.2, 69.6), door_to=['corridor', 'room?'], floors=ALLB),
             dict(name='부속실', kind='vest', geom=R(23.2, 65.6, 25.2, 73.6), door_to=['corridor'], floors=['RF']),
             # EV 넓히기(광수 2026-12-12 07:11 '그래' — 18인승, 허락 docs/dept/승인/평면_2026-12-12_EV넓힘.md): 고객 4대 = 홀 양쪽 두 줄(문이 서로 마주 봄, 승강로 3.55×3.09),
             #  북쪽 설비 샤프트 쪽으로(y 69.55~76.65 — 1층 위 바깥벽 곡선 y 76.66 안, 표.md 안보다 1.05 m 남쪽), 가운데 홀 폭 2.62 m + 남쪽 앞 홀 8.8×3.95 m. 비상용 = 동쪽 샤프트 1.4 m까지(4.0×2.6). 문 면은 door_face(build.py가 그 면 가운데에 문)
             dict(name='비상용 EV', kind='ev', geom=R(15.2, 69.6, 19.2, 72.2), door_to=['부속실'], door_face='S', floors=ALLB, service='비상용(평소 직원 카드)'),
             dict(name='EV 홀', kind='hall', geom=unary_union([R(26.29, 65.6, 28.91, 76.65), R(23.2, 65.6, 32.0, 69.55)]), door_to=['corridor'], door_w=3.0, floors=ALLB),
             dict(name='고객 EV 1', kind='ev', geom=R(23.2, 69.55, 26.29, 73.1), door_to=['EV 홀'], door_face='E', floors=ALLB, stops=FL('B5', '13F'), service='각층'),
             dict(name='고객 EV 2', kind='ev', geom=R(23.2, 73.1, 26.29, 76.65), door_to=['EV 홀'], door_face='E', floors=ALLB, stops=FL('B5', '13F'), service='각층'),
             dict(name='고객 EV 3', kind='ev', geom=R(28.91, 69.55, 32.0, 73.1), door_to=['EV 홀'], door_face='W', floors=ALLB, stops=exp, service='급행'),
             dict(name='고객 EV 4', kind='ev', geom=R(28.91, 73.1, 32.0, 76.65), door_to=['EV 홀'], door_face='W', floors=ALLB, stops=exp, service='급행')]
    if not west:   # 17층 동(B): 장애인·가족 화장실 2.2×2.2(남녀 밖 1실) — 광수 2026-12-14 21:18 '벽 옮기는 것 OK, 남자 대변기 원래대로'
        parts.append(dict(name='장애인·가족 화장실', kind='wc', clip=True, geom=R(6.8, 65.6, 9.0, 67.8), door_to=['화장실 앞'], door_face='S', floors=['17F']))
    used = unary_union([(p['geom']('B1') if callable(p['geom']) else p['geom']) for p in parts if 'RF' not in p.get('floors', [])])   # 화장실(층마다 다름)은 옛 자리(B1)로 셈 — 샤프트 모양 그대로
    sh = R(15.2, 65.6, 32.0, 80.0).difference(used)     # 급기·PS·EPS·주방 배기 — 바깥벽까지(가는 자투리 방이 안 생기게)
    parts.append(dict(name='설비 샤프트', kind='shaft', geom=sh, floors=ALLB))
    return parts

def core_S():   # 남쪽, 정문 통로 바로 서쪽. B5~7F. 2차: 손님 EV 2, 1층 계단 문은 공원(남서) 쪽 바깥으로
    return [dict(name='계단', kind='stair', geom=R(26.8, -8.4, 34.6, -4.6), door_to=['부속실', '피난 출구(공원 쪽)']),
            dict(name='부속실', kind='vest', geom=R(30.8, -4.6, 34.6, -1.4), door_to=['S 홀', 'corridor']),
            # EV 넓히기(광수 2026-12-12): 두 대를 한 줄로 넓게(3.3×3.75), 앞을 홀 쪽 1.15 m — 옛 샤프트 조각 자리 포함, 샤프트 = 계단 위 띠 4.0×0.6
            dict(name='고객 EV 1', kind='ev', geom=R(27.5, -4.0, 30.8, -0.25), door_to=['S 홀', 'corridor'], door_face='N', service='각층'),
            dict(name='고객 EV 2', kind='ev', geom=R(24.2, -4.0, 27.5, -0.25), door_to=['S 홀', 'corridor'], door_face='N', service='각층'),
            dict(name='설비 샤프트', kind='shaft', geom=R(26.8, -4.6, 30.8, -4.0)),
            dict(name='S 홀', kind='hall', geom=R(24.2, -1.4, 34.6, 4.2), clip=True, door_to=['corridor'], door_w=3.0, door_open=True, open=True, floors=['B1']),   # 지하1층: EV 2 문 앞이 홀 밖 막힘이라 벽을 돌아가던 것(광수 2026-12-13 00:27 '엘리베이터 있고도 돌아가고', 검사 66) → 홀을 EV 2 앞(x 24.2)까지
            dict(name='S 홀', kind='hall', geom=R(25.6, -1.4, 34.6, 2.2), clip=True, door_to=['corridor'], door_w=3.0, door_open=True, open=True, floors=FL('1F', '7F')),
            # 주차층(지하2~5층)은 동쪽 면(x 34.6 = 시뮬 X 294.6)을 벽 + 유리 자동문 하나로(광수 2026-12-12 22:49 '그렇게해' — 허락 docs/dept/승인/평면_2026-12-12_지하피난계단_S홀벽_구석.md)
            dict(name='S 홀', kind='hall', geom=R(25.6, -1.4, 34.6, 2.2), clip=True, door_to=['corridor'], door_w=2.4, door_face='E', floors=FL('B5', 'B2')),   # door_open·open: 통로 쪽 벽 없이 다 트임(EV 넓히기로 홀이 1.15 m 얕아짐, 광수 12/12)
            dict(name='피난 출구(공원 쪽)', kind='vest', geom=R(26.8, -13.0, 34.6, -8.4), floors=['1F'], door_to=['outside'])]

def core_W1():  # 서쪽 팔 아래. B5~10F. 2차: 손님 EV 2
    return [dict(name='부속실', kind='vest', geom=R(4.05, 24.0, 8.0, 27.0), door_to=['W1 홀', 'outside'], floors=FL('B5', '10F')),
            dict(name='계단', kind='stair', geom=R(4.05, 27.0, 8.0, 35.0), door_to=['부속실']),
            # EV 넓히기(광수 2026-12-12): 1호기 = 홀 쪽 깊게(4.41×2.6), 2호기 = 북쪽으로(2.5×3.7, 에스컬레이터 출구 때문에 15명까지). 승강기가 홀보다 먼저 자리 잡음
            dict(name='고객 EV 1', kind='ev', geom=R(8.0, 26.0, 12.41, 28.6), door_to=['W1 홀'], door_face='E', service='각층'),
            dict(name='고객 EV 2', kind='ev', geom=R(8.0, 28.6, 10.5, 32.3), door_to=['W1 홀'], door_face='E', service='각층'),
            dict(name='W1 홀', kind='hall', geom=unary_union([R(10.5, 24.0, 20.0, 31.0), R(8.0, 24.0, 10.5, 26.0)]), clip=True, door_to=['corridor'], door_w=3.0)]

# ---- 직원 EV 2대·층 작은 휴게(광수 2026-12-12 16:57 허락 — docs/dept/승인/평면_2026-12-12_직원EV_층휴게_14층.md, 근거 /home/claude/ws/research/upper2/보고.md) ----
#  새 직원 EV(서 W3·동 E3, 20인승, 승강로 2.75×2.75): 후방 방 곡선 바깥벽 쪽(화장실 서쪽), 문 = 남쪽 면 → 직원 EV 홀(화물 EV와 같은 홀).
#  서는 층: 지금 1~10층. **지하 1층은 B1 담당(dept:B1, 2안 직원 시설)이 B1 문 자리(둘레 쪽 뒷문)와 맞춘 뒤 STAFF_EV_FL에 'B1'을 넣음**(HANDOFF).
#  11·12층은 영화관 관 모서리와 겹쳐 10층에서 끝(11~17층 직원 = 14층 직원 시설, A·B 비상용·화물 EV).
STAFF_EV_FL = FL('B1', '10F')   # 지하 1층 = 둘레 2안 직원 시설로(B1 반장 12/12 — 문 = 둘레 고리 쪽 바깥 면)
STAFF_HALL_FL = FL('2F', '10F')          # 후방 방을 홀·뒷길·짧은 휴게·쓰레기 잠깐·창고로 나누는 층
STAFF_EV = R(4.45, 62.6, 7.2, 65.35)     # 서쪽(동쪽 = 거울). 보고서 그림 자리(x 5.8~8.6)에서 바깥벽 쪽으로 1.35 m — 화장실 벽 쪽 1.8 m를 직원 뒷길로
STAFF_HALL = R(4.0, 59.6, 14.5, 62.6)    # (12/14 전문가 회의: 동쪽 끝 15.4 → 14.5 = 손님 통로 선, 0.9 m 턱 때문에 문 폭 0.8 m였음) 직원 EV 홀(화물 EV 북쪽 면 ~ 새 EV 남쪽 면, 동쪽 끝 = 손님 통로 문 1.8 m)
STAFF_LANE = R(7.2, 62.6, 9.0, 70.3)     # 직원 뒷길 1.8 m(홀 → 쓰레기·창고·짧은 휴게 문)

def core_W2():  # 서쪽 팔 위. 계단 B5~12F, 화물 EV B5~15F(직원 겸용), 손님 EV B5~12F(영화관 직행)
    return [dict(name='부속실', kind='vest', geom=R(4.05, 46.0, 8.0, 49.0), door_to=['W2 홀', 'outside'], floors=FL('B5', '12F')),
            dict(name='계단', kind='stair', geom=R(4.05, 49.0, 8.0, 57.0), door_to=['부속실'], floors=FL('B5', '12F')),
            dict(name='고객 EV', kind='ev', geom=R(8.0, 41.59, 10.5, 46.0), door_to=['W2 홀'], door_face='N', floors=FL('B5', '12F'), service='각층(영화관 직행)'),   # EV 넓히기(광수 2026-12-12): 뒤(남쪽)로 깊게 2.5×4.41
            # 2026-12-11: 화물 EV 문 목적지에 'corridor' 추가 — 지하 2~5층 W2는 홀·방이 없어 문이 빠졌음 → 동쪽 면 복도 쪽 문(268.0, -40.3)
            # 2026-12-12 광수 "2번 오케이": 지하 3~5층 화물 EV 문 = 직원 뒷통로 쪽(손님 로비로 열리지 않게, 체크리스트 F1)
            dict(name='화물 EV', kind='ev', geom=R(4.05, 57.0, 8.0, 59.6), door_to=['#뒷통로(직원·물건)'], floors=FL('B5', 'B3'), service='화물·직원 카드'),
            dict(name='화물 EV', kind='ev', geom=R(4.05, 57.0, 8.0, 59.6), door_to=['화물 홀', 'room', 'corridor'], floors=[f_ for f_ in FL('B2', '15F') if f_ not in STAFF_HALL_FL and f_ != '14F'], service='화물·직원 카드'),
            # 광수 2026-12-14 21:14 '14층 화물 EV 뒷문 탈의실로 바로 열리지 않게(평면 바꿈 허락)': 14층은 화물 홀 쪽 문 하나만, 화물 홀은 직원 복도까지 늘려 복도 문(아래)
            dict(name='화물 EV', kind='ev', geom=R(4.05, 57.0, 8.0, 59.6), door_to=['화물 홀'], floors=['14F'], service='화물·직원 카드'),
            # 직원 EV·층 휴게(광수 2026-12-12 16:57, 허락 docs/dept/승인/평면_2026-12-12_직원EV_층휴게_14층.md): 2~10층 화물 EV 문 = 북쪽 면 → 직원 EV 홀(매장으로 안 열림)
            dict(name='화물 EV', kind='ev', geom=R(4.05, 57.0, 8.0, 59.6), door_to=['#직원 EV 홀'], door_face='N', floors=list(STAFF_HALL_FL), service='화물·직원 카드'),
            dict(name='화물 홀', kind='hall', geom=R(8.0, 57.0, 15.0, 59.6), clip=True, door_to=['corridor'], floors=[f_ for f_ in FL('11F', '15F') if f_ != '14F']),
            dict(name='화물 홀', kind='hall', geom=R(8.0, 57.0, 17.5, 59.6), clip=True, door_to=['corridor'], floors=['14F']),   # 14층: 복도까지(광수 12/14 21:14)
            dict(name='W2 홀', kind='hall', geom=R(8.0, 46.0, 20.0, 49.0), clip=True, door_to=['corridor'], door_w=3.0, floors=FL('B5', '12F'))]

def esc_W(): return [dict(name='에스컬레이터', kind='esc', geom=R(10.5, 31.0, 14.5, 46.0), door_to=['corridor'], door_w=3.0, floors=FL('B1', '11F')),
                     dict(name='에스컬레이터', kind='esc', geom=R(10.5, 31.0, 14.5, 46.0), door_to=['ends'], door_w=3.0, floors=FL('B5', 'B2'))]   # 9차 지하: 타고 내리는 곳 = 남·북 끝(W1 홀·W2 홀 쪽)
def esc_S():    # 정문 통로 바로 동쪽, 띠 방향(298°)으로 기운 15 m
    a = math.radians(298); cx, cy = 40 + 27.5 * math.cos(a), 24 + 27.5 * math.sin(a)
    t = (-math.sin(a), math.cos(a)); n = (math.cos(a), math.sin(a))
    pts = [(cx + t[0] * u + n[0] * v, cy + t[1] * u + n[1] * v) for u, v in ((-7.5, -2), (7.5, -2), (7.5, 2), (-7.5, 2))]
    return [dict(name='에스컬레이터', kind='esc', geom=Polygon(pts), door_to=['corridor'], door_w=3.0)]

def court_exit(a):
    a = math.radians(a); p0 = (40 + 19.5 * math.cos(a), 24 + 19.5 * math.sin(a)); p1 = (40 + 38 * math.cos(a), 24 + 38 * math.sin(a))
    return LineString([p0, p1]).buffer(1.6, cap_style=2).intersection(BAND)
EXITS = [dict(name='중정 비상 출구', kind='hall', geom=court_exit(215), floors=['1F'], door_to=['corridor', 'outside'], door_w=3.0, clip=True)]
# ---- 지하 피난계단 SE·SW(광수 2026-12-12 22:49 '그렇게해' — 허락 docs/dept/승인/평면_2026-12-12_지하피난계단_S홀벽_구석.md ①,
#  회의 docs/dept/회의/피난계단/2026-12-12_소방.md) — 남동·남서 구석에서 계단이 멀어(직선 70~80 m) 빈 '피난계단 로비' 자리에 특별피난계단(계단 + 부속실 + 급기 샤프트).
#  지하5층~지하1층 같은 자리로 쌓고 지하1층 위로 땅(1층 바깥 마당)까지 — 땅 위 계단 탑·바깥 문은 1층/외피 단계(1층 자료에 자리 표시만).
#  계단 7.3 × 3.8 m = 한 줄 1.8 m × 2(RULES 1장, 법 판매시설 1.2 m↑) + 계단참 1.8 m, 부속실 약 14 ㎡(법 3 ㎡↑), 문 1.8 m.
# SE 2안(광수 2026-12-13 10:05 '식당부속계단 2안으로' + 팀장 10:1x (나) — 허락 docs/dept/승인/평면_2026-12-13_SE피난계단_2안.md):
#  계단을 눕혀(동서 7.2 × 남북 3.8) 지하1층 직원 식당 남벽(y −24 = 시뮬 Z 42) 바로 밖, 급기 샤프트 = 계단 남쪽 띠(y −30까지 = 옛 칸 줄 끝).
#  부속실은 층마다 다름: 지하1층 = 계단 서쪽(식당 쪽 문, vest_b1), 지하2~5층 = 계단 북쪽 계단 폭 그대로(x 83~90.2 — 코어가 네모 한 덩이로 칸 줄·보행 띠에 딱 맞음, 광수 11:41; 차로 X 335.6~343 안 건드림, vest).
#  계단 문 자리(stair_at): 지하1층 = 서쪽 면, 지하2~5층 = 북쪽 면 서쪽 끝 — 모든 층 층계참이 서쪽 끝(위아래 같은 모양).
EVAC = {'SE': dict(stair=R(83.0, -27.8, 90.2, -24.0), vest=R(83.0, -24.0, 90.2, -20.0), shaft=R(83.0, -30.0, 90.2, -27.8), b1='#직원 식당', b2='corridor',
                   vest_b1=R(80.2, -30.0, 83.0, -24.0), stair_at=(83.9, -24.0), stair_at_b1=(83.0, -25.9)),
        'SW': dict(stair=R(-0.6, -41.0, 6.7, -37.2), vest=R(6.7, -41.0, 9.4, -35.7), shaft=R(-0.6, -37.2, 6.7, -35.7), b1='#직원 주차장', b2='#큰 뒷통로')}   # SW 부속실 = 동쪽 끝(문 앞이 보행 띠·건널목, 옛 로비 문 자리 쪽)
def core_evac(k):
    e = EVAC[k]
    st = ([dict(name='계단', kind='stair', geom=e['stair'], door_to=['부속실'], door_at=e['stair_at'], floors=FL('B5', 'B2')),
           dict(name='계단', kind='stair', geom=e['stair'], door_to=['부속실'], door_at=e['stair_at_b1'], floors=['B1'])] if 'stair_at' in e else
          [dict(name='계단', kind='stair', geom=e['stair'], door_to=['부속실'])])
    return st + [
            dict(name='부속실', kind='vest', geom=e['vest'], door_to=['corridor', 'room?'], floors=FL('B5', 'B3')),
            dict(name='부속실', kind='vest', geom=e['vest'], door_to=[e['b2'], 'room?'], floors=['B2'], service=('' if e['b2'] == 'corridor' else '직원 구역 피난')),
            dict(name='부속실', kind='vest', geom=e.get('vest_b1', e['vest']), door_to=[e['b1'], 'room?'], floors=['B1'], service='직원 구역 피난'),
            dict(name='급기 샤프트', kind='shaft', geom=e['shaft'])]
EVAC_FOOT = unary_union([v[k_] for v in EVAC.values() for k_ in ('stair', 'vest', 'shaft')])   # 지하2~5층 자리(지하1층 부속실 vest_b1은 B1만 — 지하2~5층은 차로)
CORES = [dict(id='SE', floors=FL('B5', 'B1'), parts=core_evac('SE'), wide=True), dict(id='SW', floors=FL('B5', 'B1'), parts=core_evac('SW'), wide=True),
         dict(id='A', floors=FL('B5', 'RF'), parts=core_A(True)),
         dict(id='B', floors=FL('B5', 'RF'), parts=mirror_parts(core_A(False))),
         dict(id='S', floors=FL('B5', '7F'), parts=core_S()),
         dict(id='W1', floors=FL('B5', '10F'), parts=core_W1()),
         dict(id='E1', floors=FL('B5', '10F'), parts=mirror_parts(core_W1())),
         dict(id='W2', floors=FL('B5', '15F'), parts=core_W2()),
         dict(id='E2', floors=FL('B5', '15F'), parts=[x for q in mirror_parts(core_W2()) for x in ([dict(q, stops=[])] if (q['name'] == '화물 EV' and q.get('floors') == FL('B5', 'B3')) else
                                                    [dict(q, floors=[f_ for f_ in q['floors'] if f_ != '1F']), dict(q, floors=['1F'], door_to=['#검품장'], door_face='N')] if (q['name'] == '화물 EV' and '1F' in q.get('floors', [])) else [q])]),   # 뒤통로 1안(광수 2026-12-12 16:04 '1안고'): E2 화물 EV 1층 문 = 명품 잡화 3 → 검품장·쓰레기 집하장(쓰레기 반출 길)   # 동쪽엔 직원 뒷통로가 없어 지하 3~5층은 서지 않음(손님 로비로 안 열림, 광수 12/12 '2번')
         dict(id='ESC-W', floors=FL('B5', '11F'), parts=esc_W()),   # 9차: 큰 로비 에스컬레이터 B5→1층 전층
         dict(id='ESC-E', floors=FL('B5', '11F'), parts=mirror_parts(esc_W())),
         dict(id='ESC-S', floors=FL('B1', '7F'), parts=esc_S()),
         dict(id='FRT', floors=FL('B5', 'B2'), parts=[dict(name='화물 EV 2', kind='ev', geom=R(4.1, 65.6, 9.0, 70.5), door_to=['#뒷통로(직원·물건)'], floors=FL('B5', 'B3'), service='화물·직원 카드(9차 새 화물 EV)'),
                                                       dict(name='화물 EV 2', kind='ev', geom=R(4.1, 65.6, 9.0, 70.5), door_to=['room', 'corridor'], floors=['B2'], service='화물·직원 카드(9차 새 화물 EV)'),
                                                       dict(name='화물 EV 3', kind='ev', geom=R(4.1, 70.5, 9.0, 75.4), door_to=['room', 'corridor'], service='화물·직원 카드(9차 새 화물 EV)')]),
         # 뒤통로 1안(광수 2026-12-12 16:04 '1안고'): 1층 하역장 안쪽(남쪽) 벽에 화물 EV 2대(3,000 kg, 승강로 3.5×3.9 m) → 바로 밑 B1 검품 창고 직통. 하역장·검품 창고의 통로 문(x 33.9·40·46.1) 사이에 둠
         dict(id='DOCK', floors=['B1', '1F'], parts=[dict(name=f'하역 화물 EV {i}', kind='ev', geom=R(x0, 65.6, x0 + 3.5, 69.5), door_to=['#하역장'], door_face='N', floors=['1F'], service='화물 전용(하역장↔검품 창고)') for i, x0 in ((1, 35.2), (2, 41.3))]
                                                 + [dict(name=f'하역 화물 EV {i}', kind='ev', geom=R(x0, 65.6, x0 + 3.5, 69.5), door_to=['#식품 검품'], door_face='N', floors=['B1'], service='화물 전용(하역장↔검품 창고)') for i, x0 in ((1, 35.2), (2, 41.3))]),
         dict(id='W3', floors=STAFF_EV_FL, parts=[dict(name='직원 EV', kind='ev', geom=STAFF_EV, door_to=['#직원 EV 홀', '#방재센터', '#검품장'], door_face='S', floors=FL('1F', '10F'), service='직원 전용(20인승, 지하1~10층)'),
                                                  dict(name='직원 EV', kind='ev', geom=STAFF_EV, door_to=['#둘레 창고!'], door_face='W', floors=['B1'], service='직원 전용(20인승, 지하1~10층) — 지하1층 문 = 둘레 고리(바깥 면)')]),
         dict(id='E3', floors=STAFF_EV_FL, parts=mirror_parts([dict(name='직원 EV', kind='ev', geom=STAFF_EV, door_to=['#직원 EV 홀', '#방재센터', '#검품장'], door_face='S', floors=FL('1F', '10F'), service='직원 전용(20인승, 지하1~10층)'),
                                                               dict(name='직원 EV', kind='ev', geom=STAFF_EV, door_to=['#둘레 창고!'], door_face='W', floors=['B1'], service='직원 전용(20인승, 지하1~10층) — 지하1층 문 = 둘레 고리(바깥 면) → 직원 시설 약 13 m')])),
         dict(id='EX-SW', floors=['1F'], parts=EXITS), dict(id='EX-SE', floors=['1F'], parts=[dict(EXITS[0], geom=court_exit(325))])]

# ---------------- 바닥(지하·옥상) ----------------
# 지하 = 9차 도안(광수 "오케이 시작해 이제." 2026-12-11 15:20) — 좌표·칸은 plan9.py(회의 스크립트 사본) 그대로.
#  지하 크게(대지 넓힘, 위 건물 그대로): 자료 x −17.5~114.8, y −53~109.9. 둘레 띠 12 m = 램프 3줄. 주차장 안 램프 0.
#  B2 = 서쪽 큰 설비 + 큰 뒷통로 6 m + 발렛 전용 124칸 + 발렛 존(맡기는 줄 3·라운지·찾는 줄 2)
#  B3·B4·B5 = 넓은 직접 주차(일자 남북 칸 줄, 차로 9 m, 칸 2.7×5.3, 가로 길·둘레 길, 막다른 길 0). B5 = 집수정.
#  램프(층마다 엇갈림): 내려감 = 북 띠 서→동(북서 문 → 아래층 북동 문), 올라감 = 남 띠 동→서(남동 문 → 위층 남서 문).
#    B2↔B3는 B2 문이 x 35~85(발렛·설비 틀)라 짧음(38 m, 본 경사 약 14%).
#  땅↔B2: 들어감 1 = 북 띠(서쪽 도로 북서 입구 → B2 북동 문), 나감 1 = 남 띠(B2 남동 문 → 서쪽 도로 남서),
#          들어감 2 = 동 안쪽 띠(북쪽 새 길 → B2 동남 문), 나감 2 = 동 바깥 띠(B2 동북 문 → 남쪽 새 길).
import plan9 as P9
EXT = P9.EXT
# ---- 둘레 나선 램프(광수 2026-12-11 17:42 "오케이 고.") — 평면 바뀜 ----
#  B4·B5: 서쪽 새 램프 띠 x −17.5~−6.6 → 서쪽 바깥·안 칸 줄 뺌, 서쪽 둘레 차로 x −6.6~2.1(8.7 m), 'SW 로비' → 남쪽 벽 x −0.6~9.4
#  문(층 ↔ 램프 마당): B2 들어옴 동북·나감 북서 / B3 들어옴 남동·나감 동북2(동쪽 벽, 안 띠 밑으로 바깥 띠) / B4 들어옴 서(서쪽 차로 옆)·나감 남동 / B5 들어옴 북서2·나감 서
WEST_BAND = R(-17.5, -53.0, -6.6, 109.9)
SW_LOB_NEW = R(-0.6, -41.0, 9.4, -35.7)
NEW_DOORS = {'동북2': R(84.9, 80.0, 90.2, 92.0), '서': R(-6.6, -25.0, -6.0, -13.0), '북서2': R(-6.0, 92.0, 6.0, 97.3)}
_floor9 = P9.floor
def _floor_spiral(fl):
    F = dict(_floor9(fl)); F['doors'] = dict(F['doors']); F['doors'].update(NEW_DOORS)
    if fl in ('B4', 'B5x'):
        F['A'] = dict(F['A']); F['A']['링서'] = R(-6.6, -35.7, 2.1, 92.0); F['A']['링북'] = R(-6.6, 83.0, 84.9, 92.0); F['A']['링남'] = R(-6.6, -35.7, 84.9, -26.7)
        F['A']['가로S'] = R(-6.6, 8.0, 75.9, 17.0)
        F['rows'] = [r for r in F['rows'] if not (r[0] < -11 and r[4] == 'E') and r[0] != -3.2]
        F['rows'] = [(max(r[0], -2.4) if r[4] in 'NS' else r[0],) + tuple(r[1:]) for r in F['rows']]
        F['lob'] = dict(F['lob']); F['lob'].pop('SW 로비', None); F['lob']['SW 로비'] = SW_LOB_NEW
        F['field'] = R(-6.6, -41.0, 90.2, 97.3)
    if fl == 'B2':
        F['serv'] = R(-6.0, -41.0, 29.3, 97.3)
    if fl == 'B3':   # 피난계단 SW = 지하4·5층 자리로 쌓음 → 지하3층 옛 SW 로비 자리는 비워 칸·빗금으로(빈 방 0, 광수 12/12 22:44)
        F['lob'] = dict(F['lob']); F['lob'].pop('SW 로비', None); F['lob']['SW 로비'] = SW_LOB_NEW
    if fl in ('B3', 'B4', 'B5x'): F = _west_lobby(F)
    if fl in ('B2', 'B3', 'B4', 'B5x'): F = _east_block(F)   # B2도(광수 12/12 06:41 '지하2층도 … 싹다 고쳐')
    if fl in ('B3', 'B4', 'B5x'):
        F = dict(F); FREED[fl] = [g for nm, g in F['rooms'] if NO_MECH_B35(nm)]
        F['rooms'] = [(nm, g) for nm, g in F['rooms'] if not NO_MECH_B35(nm)]
        # 빈 설비방 자리 → 칸(팀장 12/12 '빈 공간 낭비 싫어함'): 차로에 닿는 자리만 이웃 칸과 같은 2.7×5.3
        #  · 북 줄(링북 앞, 북쪽 보는 칸)을 분전반실 자리까지 서쪽으로 — 뒷통로 벽(4.1) + 벽 두께 0.2
        #  · 분전반·통신 단자실 자리(B3·B4) 남쪽 끝 = 링남 앞 남쪽 보는 칸 1개(폭 5.0 m라 1칸)
        #  나머지(스프링클러 밸브실·팬룸 자리, 칸 뒤 자투리)는 차로에 안 닿거나(사방 막힘) 깊이 5.0 m < 5.3 m → 노란 빗금 섬(ISLANDS)
        F['rows'] = [((4.3,) + tuple(r[1:])) if (r[4] == 'N' and abs(r[0] - 9.2) < .01 and abs(r[2] - 77.7) < .01) else r for r in F['rows']]
        F['rows'] = F['rows'] + [(4.3, 9.3, -26.7, -21.4, 'S')]   # B5는 집수정 자리라 안 들어감(free 검사가 막음)
    return F
FREED = {}
MOTO = {}
# ---- 지하 설비는 지하 2층에만(RULES.md 4장, 광수 12/12 06:25 '꼭 필요해서 넣었나') ----
#  B3~B5 서쪽 뒷통로 옆 분전반(·통신 단자)실·스프링클러 밸브실·팬룸(급기) 없앰 → 그 자리는 벽 없는 주차장 바닥(칸 없음, 칸 줄 뒤).
#  남김: 청소 도구실(설비 아님), 화물EV 홀, 집수정·배수 펌프실(B5, 물 모이는 맨 아래층). 검사: tools/dept_geom_check.js '설비실 B2만'.
MECH_ONLY_B2 = ('분전반', '통신 단자', '스프링클러', '밸브실', '팬룸', '전기실', '기계실', '발전기', '펌프실', '저수조', '냉동기', '보일러')
def NO_MECH_B35(nm):
    n = nm.replace('\n', '')
    return any(k in n for k in MECH_ONLY_B2) and '집수정' not in n
# ---- 서쪽 큰 로비 넓힘(광수 2026-12-11 20:15 "ㅇㅋ", 20:36 "가로에" = 안 가) — 에스컬레이터(서) 동쪽에 옆 통로 2.4 m(동쪽 틀과 같게) ----
#  로비 동쪽 끝 x 14.6 → 16.9. 차로 a1은 밀면 S 코어(x 24.2~)를 뚫어서 서쪽만 좁힘 9.4 → 7.1 m(16.9~24.0, C1 예외 — 이 차로만), 칸 줄 그대로(928대).
#  코어 줄 남쪽 칸(9.3~14.6) → 11.6~16.9(a1에 닿게), 북쪽 칸(62~65.6)은 로비(서 북문)로, 가로N 서쪽 끝 16.9.
WL_X = 16.9
# ---- 동쪽 칸 블록 틈 없앰(광수 2026-12-12 06:29 "주차라인앞뒤로 흑색선이한줄 비워져잇냐 다붗여야지") ----
#  동쪽 블록만 등 맞댄 두 칸 줄 사이에 2.1 m 빈 띠(68.5~70.6)가 있었음 → 동쪽 줄을 2.1 m 서쪽으로(68.5~73.8, 다른 블록처럼 바로 붙임), 줄 앞 차로는 링동 쪽으로 넓힘(칸 줄 있는 구간만). 칸 수 그대로.
def _east_block(F):
    F = dict(F); F['A'] = dict(F['A']); rows = []
    for r in F['rows']:
        if r[4] == 'E' and abs(r[0] - 70.6) < .01 and r[2] < 0:   # 남쪽 블록만(북쪽은 등 맞댄 줄이 없음)
            rows.append((68.5, 73.8) + tuple(r[2:])); F['A'][f'링동 앞 {r[2]:.0f}'] = R(73.8, r[2], 75.9, r[3])
        else: rows.append(r)
    F['rows'] = rows
    return F
def _west_lobby(F):   # 안 (가): 차로 a1을 서쪽만 좁힘(9.4 → 7.1 m, 16.9~24.0) — S 코어(x 24.2~)와 안 부딪침, 칸 줄은 그대로
    F = dict(F); F['A'] = dict(F['A']); F['lob'] = dict(F['lob'])
    F['A']['a1'] = R(WL_X, 22.0, 24.0, 65.6); F['A']['a1 남'] = R(14.6, -26.7, 24.0, 22.0)   # 로비 옆만 7.1 m, 로비 남쪽은 원래 9.4 m(칸 줄과 방 사이 빈 띠 없앰 — 광수 12/12 06:33 '두 갈래 합치라')
    if '가로N' in F['A']: g = F['A']['가로N'].bounds; F['A']['가로N'] = R(WL_X, g[1], g[2], g[3])
    F['rows'] = [r for r in F['rows'] if not (r[4] == 'E' and abs(r[0] - 9.3) < .01 and r[2] > 60)]   # 코어 줄 북쪽 칸(62~65.6)은 차로에 안 닿음 → 로비(화장실 앞과 이어짐)
    for k in ('서 큰 로비', '서 남문', '서 북문'):
        if k in F['lob']: g = F['lob'][k].bounds; F['lob'][k] = R(g[0], g[1], WL_X, 65.6 if k == '서 북문' else g[3])
    return F
P9.floor = _floor_spiral
P9.DOORS_USED.update({'B3': ['남동', '동북2'], 'B4': ['서', '남동'], 'B5x': ['북서2', '서']})   # B2 칸 막는 문은 그대로(발렛 124 그대로)
P9.RES.update({'B2': P9.stalls('B2'), 'B3': P9.stalls('B3'), 'B4': P9.stalls('B4'), 'B5': P9.stalls('B5x')})   # B2도 다시(동쪽 블록 틈 없앰, 광수 12/12 06:41)
DOORS_RAMP = {'B2': ['동북', '북서'], 'B3': ['남동', '동북2'], 'B4': ['서', '남동'], 'B5': ['북서2', '서']}
SE_POCKET = R(84.9, -35.7, 90.2, -30.0)   # 시뮬 X 344.9~350.2, Z 48~53.7 (팀장 결정 대기 시 (a) — 지하3·4층 칸 1개씩 빗금)
WC_FRONT = R(9.0, 62.6, 15.2, 65.6)   # A 화장실 앞(손님 길) — 9차 도안 칸 줄(9.3~14.6, 62~65.6)의 칸 1개가 화장실 문을 막아서 뺌(B3·B4·B5 각 1칸)
for _k, (_F, _st, _co) in list(P9.RES.items()):
    _ok = lambda g: max(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1]) >= 5.29   # 9차 도안 B2 서쪽 B 코어 옆 줄(43.6~48.0)은 깊이 4.4 m라 칸이 안 됨 → 뺌(4칸)
    _pk = SE_POCKET if _k in ('B3', 'B4') else Polygon()   # SE 2안 계단 남쪽 칸 조각(램프 마당 안, 보행 띠가 계단에 끊김 — 지하2·5층은 남쪽 가로 띠로 이어져 그대로)
    P9.RES[_k] = (_F, [q for q in _st if q[0].intersection(WC_FRONT).area < 0.5 and q[0].intersection(EVAC_FOOT.buffer(0.25)).area < 0.3 and q[0].intersection(_pk).area < 0.3 and _ok(q[0])], _co)   # 피난계단 자리 칸 뺌(지하3층 SW 4칸, 12/12 22:49)
# ---- 차가 꺾는 모서리 둥글게(광수 2026-12-11 21:30 "오케이. 그리고 길은 일단 뭐 해봐." = ③안) ----
#  한 방향 흐름(one_way)에서 차가 다른 차로로 꺾어 들어가는 안쪽 모서리만 안쪽 반지름 6 m(칸 줄 모서리를 깎아 차로로), 그 곡선에 0.2 ㎡ 넘게 걸리는 칸·기둥은 뺌. 나머지 모서리는 직각.
TURN_R = 6.0
def turn_fillets(f):
    if f not in ('B3', 'B4', 'B5'): return []
    from shapely.geometry import LineString as _LS
    F9 = P9F(f); P = unary_union(list(F9['A'].values()))
    cor = []
    for poly in getattr(P, 'geoms', [P]):
        for Rg in [list(poly.exterior.coords)[:-1]] + [list(h.coords)[:-1] for h in poly.interiors]:
            n = len(Rg)
            for i in range(n):
                a, b, c_ = Rg[i - 1], Rg[i], Rg[(i + 1) % n]
                la, lc = math.dist(a, b), math.dist(b, c_)
                if la < 1 or lc < 1: continue
                u = ((a[0] - b[0]) / la, (a[1] - b[1]) / la); v = ((c_[0] - b[0]) / lc, (c_[1] - b[1]) / lc)
                if abs(u[0] * v[0] + u[1] * v[1]) > .2: continue
                if P.contains(Point(b[0] + (u[0] + v[0]) * .2, b[1] + (u[1] + v[1]) * .2)): continue
                cor.append((b, u, v))
    segs = [(tuple(l[0]), tuple(l[1])) for l in one_way(f)]
    used = set()
    for A_ in segs:
        dA = (A_[1][0] - A_[0][0], A_[1][1] - A_[0][1]); l = math.hypot(*dA); dA = (dA[0] / l, dA[1] / l)
        for B_ in segs:
            if B_ is A_: continue
            dB = (B_[1][0] - B_[0][0], B_[1][1] - B_[0][1]); l = math.hypot(*dB); dB = (dB[0] / l, dB[1] / l)
            if abs(dA[0] * dB[0] + dA[1] * dB[1]) > .2: continue
            X = _LS(A_).intersection(_LS(B_))
            if X.is_empty:
                if _LS(A_).distance(Point(B_[0])) < 1.0: X = Point(B_[0])
                else: continue
            X = (X.x, X.y)
            if math.dist(X, B_[1]) < 1.0: continue
            w = (-dA[0] + dB[0], -dA[1] + dB[1]); best = None
            for k, (b, u, v) in enumerate(cor):
                rx, ry = b[0] - X[0], b[1] - X[1]
                if rx * w[0] + ry * w[1] <= 0 or abs(rx) > 9 or abs(ry) > 9: continue
                if (rx * w[0] > 0 or abs(w[0]) < 1e-6) and (ry * w[1] > 0 or abs(w[1]) < 1e-6):
                    d = math.hypot(rx, ry)
                    if best is None or d < best[0]: best = (d, k)
            if best: used.add(best[1])
    OB = unary_union(list(P9.CORES.values()) + list(P9.ESC.values()) + list(F9['lob'].values()) + list(F9['shaft'].values()) + [g for _, g in F9['rooms']] + F9['corr'] + P9.NEWFRT + ([F9['serv']] if F9.get('serv') is not None else []))
    out = []
    for k in sorted(used):
        b, u, v = cor[k]; r = TURN_R; cx, cy = b[0] + (u[0] + v[0]) * r, b[1] + (u[1] + v[1]) * r
        sq = Polygon([b, (b[0] + u[0] * r, b[1] + u[1] * r), (cx, cy), (b[0] + v[0] * r, b[1] + v[1] * r)])
        cut = sq.difference(Point(cx, cy).buffer(r, 48))
        if cut.intersection(OB).area > 0.05: TURN_SKIP.setdefault(f, []).append(b); continue   # 건물(코어·로비·방) 모서리는 못 깎음 — 칸 줄 모서리만
        out.append(dict(corner=b, center=(cx, cy), cut=cut))
    return out
FILLETS = {}   # 아래 파일 끝에서 채움(one_way·P9F 정의 뒤)
TURN_SKIP = {}   # 차가 꺾지만 건물 모서리라 못 깎은 곳
ISLANDS = {}   # 둥근 모서리로 빠진 칸 자리(섬)
def shared_len(a, b):
    g = a.boundary.intersection(b.buffer(0.05))
    return g.length if not g.is_empty else 0.0
def core_cut(f):
    if f not in ('B2', 'B3', 'B4', 'B5'): return None
    return unary_union([g for g, _ in P9.RES[f][1]])   # 코어 홀·화장실 앞은 주차 칸 자리를 못 씀
R_WALL, R_CURB, R_EASE = 0.2, 0.3, 5.0
RW3 = 10.9                                   # 램프 판 폭(3줄 3.3×3 + 연석 0.3×2 + 벽 0.2×2 = 10.9 — 띠 12 m 안)
NB_Y, SB_Y, EBI_X, EBO_X = 103.9, -47.0, 96.8, 108.8    # 북·남·동 안쪽·동 바깥 띠 가운데 줄
import spiral as SPI
LEVEL.setdefault('G', 0.0)
def spiral_ramps():
    out = []
    for l in SPI.legs():
        lv = lambda f: LEVEL[f]
        hA, hB = (lv(l['hi']), lv(l['lo'])) if l['way'] == 'down' else (lv(l['lo']), lv(l['hi']))
        P_ = l['pts']; keep = [p for i, p in enumerate(P_) if p[3] == 'A' or i % 4 == 0 or i == len(P_) - 1 or (i + 1 < len(P_) and P_[i + 1][3] == 'A') or (i > 0 and P_[i - 1][3] == 'A')]
        pts = [(round(p[0], 2), round(p[1], 2), round(p[4], 3)) for p in keep]
        pts[0] = pts[0][:2] + (hA,); pts[-1] = pts[-1][:2] + (hB,)
        st = SPI.stats(l)
        out.append(dict(id=l['id'], way=l['way'], lo=l['lo'], hi=l['hi'], rise=round(abs(hB - hA), 2), g=round(max(st['g_line'], st['g_arc']) / 100, 4),
                        g_line=st['g_line'] / 100, g_arc=st['g_arc'] / 100, L=st['L'], arc=st['arc'], kind='spiral', ease=SPI.EASE, w=SPI.W, r_mid=SPI.R,
                        pts=pts, start=pts[0][:2], end=pts[-1][:2], clear_min=round(SPI.clear()[0], 2)))
    return out
INNER_RAMPS = spiral_ramps()
OUTER_RAMPS = []   # 나선: 땅↔B2도 띠 안(IN 북서에서 들어옴 · OUT 남서로 나감)
HEAD_FREE = 2.6
DRIVE_REL = 1.5   # 층에서 차가 쓰는 램프 부분 = 그 층 바닥 끝에서 판 높이 ±1.5 m 안(위아래로 겹친 다른 층 몫과 안 맞닿게)
def _line(pts): return LineString([(p[0], p[1]) for p in pts])
def ramp_drive_part(r, f):
    """층 f에서 차가 쓰는 램프 부분(그 층 끝에서 이어진, 판 높이 ±DRIVE_REL 안) — 납작 끝 띠 다각형"""
    if r['kind'] != 'spiral': return None
    P_ = r['pts']; y0 = LEVEL[f]; fromStart = abs(P_[0][2] - y0) < .01
    seq = P_ if fromStart else P_[::-1]; part = []
    for p in seq:
        if abs(p[2] - y0) > DRIVE_REL: break
        part.append(p)
    if len(part) < 2: part = seq[:2]
    return _line(part).buffer(r['w'] / 2, cap_style=2, join_style=2)
def pit_polys(f):
    """층 f 바닥보다 낮게 내려간 램프 부분(바닥판에 구멍) — 이 층에 걸친 램프만"""
    out = []
    for r in ramps_on(f):
        P_ = r['pts']; y0 = LEVEL[f]; run = []
        for p in P_ + [None]:
            if p is not None and p[2] < y0 - .05: run.append(p); continue
            if len(run) >= 2: out.append(_line(run).buffer(r['w'] / 2, cap_style=2, join_style=2))
            run = []
    return out
def landing_polys(f):
    """층 f의 마당(문 앞 평평한 곳) 다각형 + 문 — 차로(corridor)로 씀"""
    out = []
    for nm, line, s0, s1, dr in SPI.LANDINGS[f]:
        P_ = SPI.D if line == 'D' else SPI.U; a_, b_ = min(s0, s1), max(s0, s1)
        seg = [(p[0], p[1]) for p in P_ if a_ - .01 <= p[2] <= b_ + .01]
        out.append(LineString(seg).buffer(SPI.W / 2 + .6, cap_style=2, join_style=2).intersection(EXT.buffer(-.6, join_style=2)))   # +0.6 = 띠와 바닥 사이 벽 건넘(문과 이어짐) · 바깥 벽에서 0.6 m 안
        if f == 'B3' and nm == '나감': out.append(R(90.2, 80.0, 102.8, 92.0))   # 동쪽 벽 문 → 안 띠 밑(위로 IN 램프, 4 m 넘게 위) → 바깥 띠 마당
    return out
def ramps_on(f):
    return [r for r in INNER_RAMPS if f in (r['lo'], r['hi'])]
FLOOR_DOORS = DOORS_RAMP
def P9F(f): return P9.floor('B5x' if f == 'B5' else f)
FRT_NEW = [R(4.1, 65.6, 9.0, 70.5), R(4.1, 70.5, 9.0, 75.4)]   # 새 화물 EV 2대(B5~B1, 1층 하역장 연결은 다음 단계) + W2 화물 EV = 3대
# B2 큰 설비(나선 램프 OUT이 서쪽 띠를 지나감 → 서쪽 방 폭 15 m → 4.1 m): 큰 방은 남쪽 띠(B2 높이 — 밑에 B3→B4·B5→B4 램프)로 옮김. 3D 물건은 B2 작업자(Duet)가 맞춤.
B2_BIG = [('냉동기·보일러실', R(-6.0, -52.4, 22.0, -44.0)), ('저수조·소화수조', R(22.0, -52.4, 48.0, -44.0)), ('소화·급수 펌프실', R(48.0, -52.4, 66.0, -44.0)),
          ('전기실(수배전·변압기)', R(-6.0, -5.0, -1.9, 45.0)), ('창고·쓰레기', R(-6.0, 45.0, -1.9, 90.0)), ('비상 발전기실', R(4.1, -35.4, 23.3, -18.0)),
          ('연료 탱크실', R(4.1, -18.0, 23.3, -8.4)), ('방재실·주차 관제실', R(4.1, -8.4, 24.2, 8.0)), ('대차·매장 창고', R(4.1, 8.0, 24.2, 24.0)), ('팬룸', R(9.0, 77.7, 23.3, 91.3))]
B2_BACK = unary_union([R(-1.9, -41.0, 4.1, 97.3), R(-6.0, -44.0, 66.0, -41.0)])   # B2 큰 뒷통로 6 m + 남쪽 띠 설비 복도 3 m
SITE_ROADS = {'북쪽 새 길': R(-19.5, 112.4, 116.8, 119.4), '남쪽 새 길': R(-19.5, -62.0, 116.8, -55.0)}
def basement_plate(f): return EXT
def basement_ring(f): return OUTER.buffer(0) if f == 'B1' else EXT
def roof_plate(): return R(19.2, 63.8, 60.8, 77.0).intersection(OUTER.buffer(-0.8))

# 영화관(11~12층 통) 관 자리
CIN_W = [R(8.0, 49.0, 14.5, 61.0), R(4.0, 63.4, 14.0, 80.0)]   # 12/14 광수 '지금 해. 11층': 관 1·3 동쪽 끝 20 → 14.5(통로 선) — 팔 통로가 관에 막혀 11·12층이 3~4덩어리였음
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

# ---- 12/14 최종 위층 재배치(광수 09:40 '진짜 IMAX 크기 … 한 번만'): plan_override.json에 있는 층은 방·통로를 그 파일에서 그대로 씀 ----
#  형식 {"floors": {층: [{name, cat, use, poly:[[X,Z],…](시뮬 좌표), door_to?, void?, nowalk?, seats?, queue?}]}, "corridors": {층: [[[X,Z],…], …]}, "lines": {층: [[[X,Z],…],…]}}
import json as _json, os as _os
_OVR_PATH = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'plan_override.json')
OVR = _json.load(open(_OVR_PATH, encoding='utf-8')) if _os.path.exists(_OVR_PATH) else {"floors": {}, "corridors": {}}
def _ovr_poly(pts):
    from shapely.geometry import Polygon as _P
    return _P([(X - 260.0, 18.0 - Z) for X, Z in pts]).buffer(0)
def ovr_rooms(f, c):
    out = []
    for r in OVR['floors'].get(f, []):
        g = _ovr_poly(r['poly']).intersection(c.plate)
        if g.is_empty or g.area < 0.5: continue
        d = dict(name=r['name'], cat=r.get('cat', 'shop'), geom=g, use=r.get('use', r['name']))
        if r.get('void'): d.update(void=True, nowalk=True, door_to=[])
        elif r.get('nowalk'): d.update(nowalk=True, door_to=[])
        else: d['door_to'] = r.get('door_to', ['corridor'])
        for k in ('seats', 'queue', 'outdoor', 'multi_door', 'two_doors', 'door_w', 'doors_at'):
            if k in r: d[k] = r[k]
        out.append(d)
    return out
def ovr_corridors(f, c):
    ps = [_ovr_poly(p) for p in OVR['corridors'].get(f, [])]
    z = unary_union(ps).buffer(0).intersection(c.plate) if ps else Polygon()
    lines = [(LineString([(X - 260.0, 18.0 - Z) for X, Z in l]), True) for l in OVR.get('lines', {}).get(f, [])]
    return dict(polys=[z] if not z.is_empty else [], lines=lines)
def corridors(f, c):
    if f in OVR['corridors']: return ovr_corridors(f, c)
    if f == 'RF':
        eq = unary_union([R(25.6, 64.4, 33.2, 72.8), R(46.8, 64.4, 54.4, 72.8), Point(40, 69.2).buffer(5.0),
                          R(19.2, 65.6, 25.2, 73.6), R(54.8, 65.6, 60.8, 73.6)])
        z = clean(c.plate.difference(eq).buffer(-0.9).buffer(0.9).intersection(c.plate.difference(eq)), 2)
        return dict(polys=[z], lines=[(LineString([(26, 74.6), (34, 74.6), (36, 75.5), (44, 75.5), (46, 74.6), (54, 74.6)]), False)])
    if f in ('B2', 'B3', 'B4', 'B5'):
        F9 = P9F(f)
        aisles = list(F9['A'].values())
        doors = [F9['doors'][d].union(R(*F9['doors'][d].bounds[:1], F9['doors'][d].bounds[1] - (0.6 if F9['doors'][d].bounds[1] < -35 else 0), F9['doors'][d].bounds[2], F9['doors'][d].bounds[3] + (0.6 if F9['doors'][d].bounds[3] > 92 else 0))) for d in FLOOR_DOORS[f]]
        if f == 'B2': doors.append(R(84.9, 49.0, 91.3, 61.0))   # 동북 문 → 동 안 띠 마당(벽 0.6 m 건넘)
        rr = [ramp_drive_part(r, f) for r in ramps_on(f)]
        polys = aisles + doors + rr + landing_polys(f) + [q['cut'] for q in FILLETS.get(f, [])]   # 꺾는 모서리 둥근 자리(차로)
        lines = [(box_line(b, 'y' if (b.bounds[3] - b.bounds[1]) > (b.bounds[2] - b.bounds[0]) else 'x'), True) for b in aisles]
        return dict(polys=[p.intersection(c.plate) for p in polys if not p.is_empty], lines=lines, cut=EVAC_FOOT)   # cut = 피난계단 코어 자리는 통로에서 뺌(build.py가 합친 뒤 뺌 — SE 2안 계단이 옛 보행 띠 X 343~344.9를 차지, 12/13)
    z = corridor_zone(c.ring_plate, c.cw)
    lines = []
    extra = []
    if f == 'B1':
        # 리모델링 1안(광수 2026-12-12 22:13 — docs/dept/승인/평면_2026-12-12_B1리모델링_1안.md): 가운데 남북 통로 없앰(마켓 한 칸·좌석 광장), 동서 큰 길 4.0 → 4.6 m(방화 셔터 줄)
        sp = [R(19.5, 29.7, 60.5, 34.3)]
        extra = [g.intersection(INNER.buffer(0.5)) for g in sp]
        lines += [(LineString([(16.0, 32), (64.0, 32)]), True)]
        # 넓힌 안: 지하 1층 매장은 옛 바깥선 안 그대로, 둘레 띠는 들어감·나감 길과 창고(rooms)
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

# ---- 식당 좌석 자리 늘리기(광수 2026-12-12 19:16 '1에서 4 오케이' — 허락 docs/dept/승인/평면_2026-12-12_수용인원_시설4.md) ----
#  매장은 식당으로 안 바꿈(바꾸려면 광수 확인 그림 먼저). 대신 ① 카페 바로 옆 야외 정원 = 야외 좌석(3층 테라스 카페·5층 스포츠 카페 옆, 7층 하늘 정원)
#  ② 7층 식당가 중정 쪽 창가 쉼터 띠(1.5 m) = 창가 바 좌석(높은 탁자 + 의자, 걷는 길 4 m는 그대로).
#  좌석 어림(floors.json totals.seats_est): 실내 손님 식당·카페 = 넓이 ÷ 4.9 ㎡(주방 포함 — 지하1층 3D 실측 밀도), 야외 = ÷ 2.0 ㎡, 창가 바 = 0.7 m마다 1석(띠 길이의 60% — 문·기둥 앞 비움).
TERRACE_SEATS = {'3F': '테라스 카페 야외 좌석', '5F': '스포츠 카페 야외 좌석', '7F': '하늘 정원 야외 좌석(테라스동 지붕)'}
SEAT_M2 = dict(indoor=4.9, outdoor=2.0); BAR_EVERY, BAR_USE = 0.7, 0.6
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
            nm_, cat_ = ('테라스 정원(야외)' if i < 6 else '하늘 정원(테라스동 지붕, 야외)'), 'outdoor'
            if f in TERRACE_SEATS: nm_, cat_ = TERRACE_SEATS[f], 'fnb'   # 식당 좌석 늘리기(광수 12/12 19:16) — 카페 옆 야외 정원 = 야외 좌석(매장은 그대로)
            out.append(dict(name=nm_, cat=cat_, outdoor=True, geom=g,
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
def walk_dist(F9, st, cs=0.5):
    """손님 로비(F9['lob'] — EV 홀·에스컬레이터 홀이 열린 로비)에서 걸어서 칸 앞까지 거리(m) 함수.
    칸·코어·에스컬레이터·샤프트·방·직원 구역은 못 지나감, 차로(F9['A'])는 3배(건널목이 적은 길이 가까움 — 검사 59와 같은 셈).
    장애인 칸 자리 매크로(광수 2026-12-12 12:09 '입구 들어가기 제일 좋은 곳', 12:10 '매크로에 항상 넣어서 틀에 맞춰')."""
    import numpy as np, heapq
    fx0, fy0, fx1, fy1 = F9['field'].bounds
    for g in F9['lob'].values():
        b = g.bounds; fx0, fy0, fx1, fy1 = min(fx0, b[0]), min(fy0, b[1]), max(fx1, b[2]), max(fy1, b[3])
    W = int(math.ceil((fx1 - fx0) / cs)); H = int(math.ceil((fy1 - fy0) / cs))
    cost = np.ones((H, W), dtype=np.int8)
    def fill(g, v):
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.is_empty: continue
            b = q.bounds; i0 = max(0, int(round((b[0] - fx0) / cs))); i1 = min(W, int(round((b[2] - fx0) / cs))); j0 = max(0, int(round((b[1] - fy0) / cs))); j1 = min(H, int(round((b[3] - fy0) / cs)))
            if i1 > i0 and j1 > j0: cost[j0:j1, i0:i1] = v
    for g in F9['A'].values(): fill(g, 3)
    for g, _ in st: fill(g, 0)
    obst = list(P9.CORES.values()) + list(P9.ESC.values()) + list(F9['shaft'].values()) + [g for _, g in F9['rooms']] + list(F9['corr']) + list(P9.NEWFRT)
    if F9.get('serv') is not None: obst.append(F9['serv'])
    for g in obst: fill(g, 0)
    D = np.full((H, W), 1e9); pq = []
    for k_, g in F9['lob'].items():
        if '발렛' in k_: continue
        if k_ in ('SE 로비', 'SW 로비'): fill(g, 0); continue   # 피난계단 자리(손님 입구 아님, 12/12 22:49)
        fill(g, 1); b = g.bounds
        for j in range(max(0, int(round((b[1] - fy0) / cs))), min(H, int(round((b[3] - fy0) / cs)))):
            for i in range(max(0, int(round((b[0] - fx0) / cs))), min(W, int(round((b[2] - fx0) / cs)))):
                D[j, i] = 0; pq.append((0.0, j, i))
    heapq.heapify(pq)
    while pq:
        d, j, i = heapq.heappop(pq)
        if d > D[j, i]: continue
        for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            jj, ii = j + dj, i + di
            if 0 <= jj < H and 0 <= ii < W and cost[jj, ii]:
                nd = d + cost[jj, ii]
                if nd < D[jj, ii]: D[jj, ii] = nd; heapq.heappush(pq, (nd, jj, ii))
    FACE = {}
    for g, fc in st: FACE[g.wkb] = fc
    def wd(g):
        fc = FACE.get(g.wkb); x0, y0, x1, y1 = g.bounds; cx_, cy_ = (x0 + x1) / 2, (y0 + y1) / 2
        best = 1e9
        for fc_ in ([fc] if fc else 'EWNS'):
            for o in (0.3, 0.6, 1.0, 1.5):
                px, py = {'E': (x1 + o, cy_), 'W': (x0 - o, cy_), 'N': (cx_, y1 + o), 'S': (cx_, y0 - o)}[fc_]
                i = int((px - fx0) / cs); j = int((py - fy0) / cs)
                if 0 <= i < W and 0 <= j < H: best = min(best, D[j, i])
        if best >= 1e9: best = 1e4 + min(g.centroid.distance(q.centroid) for q in F9['lob'].values())
        return best * cs
    return wd
def stalls_for(f, c, zone, extra=0):
    """9차 칸 목록(plan9) 그대로 — 2.7×5.3, face = 칸 앞(차로 쪽). 종류: 장애인 3%·임산부 2%(로비 가까이), 전기차 5%(서 벽 줄 남쪽에 모음), B2 = 발렛"""
    F9, st, co = P9.RES['B5' if f == 'B5' else f]
    st = list(st); co = list(co)
    lob = [g.centroid for k_, g in F9['lob'].items() if k_ not in ('SE 로비', 'SW 로비')]
    kind = {}
    WD = walk_dist(F9, st)   # 손님 로비에서 걸어서 칸 앞까지(m) — 장애인·임산부 칸 자리 매크로(광수 12/12 12:09·12:10)
    if f != 'B2':   # 장애인 칸 3.3 × 5.3(법): 손님 로비에서 걸어서 가장 가까운 같은 줄 2.7 칸 5개(13.5 m) → 3.3 칸 4개. 총 칸 수의 3% 이상이 될 때까지
        dl = lambda g: WD(g)
        nd = math.ceil((len(st) - 1) * 0.03); made = []
        if extra:   # 빈 바닥 칸까지 합친 마지막 칸 수의 3%(묶음 하나 = 5칸 → 4칸이라 하나에 1칸씩 줄어듦)
            r_ = 1
            while 4 * r_ < math.ceil((len(st) - r_ + extra) * 0.03): r_ += 1
            nd = math.ceil((len(st) - r_ + extra) * 0.03)   # extra = 빈 바닥에 더 그릴 차 칸 수(비율은 합친 칸 수로)
        while len(made) < nd:
            best = None
            for i, (g, fc) in enumerate(st):
                run = [i]
                for j in range(i + 1, len(st)):
                    gp, gj = st[run[-1]][0], st[j][0]
                    if st[j][1] == fc and gp.distance(gj) < 1e-6 and gp.intersection(gj).length > 5 and abs(gp.area - gj.area) < .01 and (gj.bounds[0] - gp.bounds[0] if fc in 'NS' else gj.bounds[1] - gp.bounds[1]) > 0 and all(not isinstance(k_, int) or k_ not in made for k_ in [j]):
                        run.append(j)
                        if len(run) == 5: break
                    elif j > run[-1] + 1: break
                if len(run) == 5 and all(st[k][0].area > 14 for k in run):
                    d = sum(dl(st[k][0]) for k in run) / 5
                    if best is None or d < best[0]: best = (d, run)
            if best is None: break
            run = best[1]; fc = st[run[0]][1]; U = unary_union([st[k][0] for k in run]); x0, y0, x1, y1 = U.bounds
            qw = ((x1 - x0) if fc in 'NS' else (y1 - y0)) / 4   # 칸 5개 자리를 4칸이 꽉 채움(칸 폭이 블록마다 2.7 m 이상이라 3.3 고정이면 끝에 빈틈 — 광수 12/12 06:57)
            new = [(R(x0 + q * qw, y0, x0 + (q + 1) * qw, y1) if fc in 'NS' else R(x0, y0 + q * qw, x1, y0 + (q + 1) * qw), fc) for q in range(4)]
            st = [q for k, q in enumerate(st) if k not in run]
            co = [(Point(min([x0 + q * qw for q in range(5)], key=lambda v: abs(v - p_.x)), p_.y) if fc in 'NS' else Point(p_.x, min([y0 + q * qw for q in range(5)], key=lambda v: abs(v - p_.y)))) if (x0 - .05 < p_.x < x1 + .05 and y0 - .35 < p_.y < y1 + .35) else p_ for p_ in co]   # 기둥을 새 4칸 경계로(칸 한가운데 기둥 0)
            made = [k - sum(1 for r_ in run if r_ < k) for k in made] + list(range(len(st), len(st) + 4)); st += new
        for k in made: kind[k] = '장애인'
    n = len(st); nm = max(1, round(n * 0.02)); ne = max(1, math.ceil((n + extra) * 0.05))
    order = sorted([i for i in range(n) if i not in kind], key=lambda i: WD(st[i][0]))   # 임산부도 걸어서 가까운 순(장애인 다음)
    if f == 'B2':
        kind = {i: '발렛' for i in range(n)}
    else:
        for i in order[:nm]: kind[i] = '임산부'
        ev = sorted([i for i in range(n) if i not in kind], key=lambda i: (st[i][0].centroid.x, st[i][0].centroid.y))[:ne]
        for i in ev: kind[i] = '전기차'
    out = [dict(poly=poly_out(g), t=kind.get(i, ''), size='장애인 칸 3.3×5.3' if kind.get(i) == '장애인' else '넓은 칸 2.7×5.3', face=fc) for i, (g, fc) in enumerate(st)]
    cols = [poly_out(Point(p.x, p.y).buffer(0.3, cap_style=3)) for p in co]
    return out, cols

STAFF_RAMP = dict(id='직원램프', kind='staff', way='both', floor='B1', lanes=2, w=6.5,
                  # 시뮬 좌표 [X, Z, 높이(층 바닥 기준 m)] — 아래 끝(지하1층 바닥, 차단기 쪽 서) → 위 끝(땅, 판 동쪽 끝). 5 m를 44.8 m에(도로 쪽 3 m는 완만) — 광수 18:43 3안
                  pts=[[330.0, 67.75, 0.0], [333.0, 67.75, 0.12], [371.8, 67.75, 4.75], [374.8, 67.75, 5.0]], gate=[327.5, 67.75],
                  note='직원 전용 짧은 램프(땅 ↔ 지하1층, 두 방향) — RULES 4장 둘레 나선 규칙의 유일한 예외(광수 2026-12-12 18:43)')
def rooms(f, c):
    out = []
    if f == 'RF':
        out += [dict(name='헬기 인명구조공간(지름 10 m)', cat='outdoor', outdoor=True, geom=Point(40, 69.2).buffer(5.0, 32)),
                dict(name='냉각탑', cat='mech', geom=R(25.6, 64.4, 33.2, 72.8)),
                dict(name='공조기·실외기', cat='mech', geom=R(46.8, 64.4, 54.4, 72.8))]
        return out
    if f in ('B2', 'B3', 'B4', 'B5'):
        F9 = P9F(f)
        # 로비(6차 표준 틀) — 유리 자동문 → 로비 → 에스컬레이터·EV. 같은 쪽 로비 조각(큰 로비·대기실·남문·북문·앞 광장)은 한 방으로 합침
        stU = core_cut(f)
        grp = {}
        for nm, g in F9['lob'].items():
            key = '서 큰 로비' if nm.startswith('서') else '동 큰 로비' if nm.startswith('동') else nm
            grp[key] = unary_union([grp[key], g]) if key in grp else g
        if f != 'B2': grp['동 큰 로비'] = unary_union([grp['동 큰 로비'], R(63.2, 62.0, 70.6, 65.6)])   # B 화장실 앞 ↔ 차로 a3 사이(칸 줄 빈 곳) = 로비
        isl = unary_union(list(P9.CORES.values()) + list(P9.ESC.values()) + FRT_NEW + list(grp.values())).difference(c.core_union).difference(c.corr).difference(stU)
        taken = unary_union([g for _, g in F9['rooms']] + F9['corr'] + list(F9['shaft'].values()) + ([B2_BACK] + [g for _, g in B2_BIG] if f == 'B2' else []))
        isl = isl.difference(taken)
        lob = {k: g.difference(c.core_union).difference(stU) for k, g in grp.items()}
        for piece in polys(clean(isl.difference(unary_union(list(lob.values()))), 0.2)):
            best = max(lob, key=lambda k: shared_len(piece, lob[k]))
            if shared_len(piece, lob[best]) > 1.0: lob[best] = unary_union([lob[best], piece])
            elif piece.area > 0.5: out.append(dict(name='코어 설비 공간', cat='mech', geom=piece, nowalk=True, door_to=[]))
        for nm, g in lob.items():
            if g.is_empty or g.area < 1.0: continue   # SE·SW 로비 = 피난계단 코어가 다 차지
            if f == 'B2' and nm == '동 큰 로비': nm = '발렛 기사 대기실'   # 광수 2026-12-13 13:05 'A안 … 기존 유지하고 유리 자동문으로'(승인 평면_2026-12-13_B2기사대기실.md): 발렛층은 손님이 주차장을 안 걸어 막다른 동 로비 → 기사 대기(직원). 문 자리·3 m 유리 자동문 그대로라 종류는 lobby 유지(PK.door 유리문 조건)
            out.append(dict(name=nm, cat='lobby', geom=g, door_to=['corridor', 'hall'], multi_door=True, door_w=3.0,
                            **({'door_ats': {'A.화장실 앞': (12.1, 62.6), 'B.화장실 앞': (67.9, 62.6)}} if f in ('B3', 'B4', 'B5') else {})))   # 화장실 앞 문 = 구석 합치기 전 자리(로비 의자 줄과 안 겹침, 12/12 ③)
        for nm, g in F9['shaft'].items(): out.append(dict(name=nm.replace('샤프트', '환기 샤프트'), cat='mech', geom=g, nowalk=True, door_to=[]))
        for g in F9['corr']: out.append(dict(name='뒷통로(직원·물건)', cat='staff', geom=g, door_to=['corridor', 'room'], multi_door=True, door_w=1.5, thin=True))   # 2.0 m(코어 바깥벽 x 4.05 — 칸 줄을 0.6 m 서쪽으로 옮겨 넓힘, 링서 차로 8.4 m)
        for nm, g in F9['rooms']:   # 2026-12-12 광수 "3번 오케이": 지하 3~5층 설비실 문은 직원 뒷통로 쪽 1개(지나가는 방 X)
            if f in ('B3', 'B4', 'B5'): out.append(dict(name=nm.replace('\n', ''), cat='mech', geom=g, door_to=['#뒷통로(직원·물건)'], two_doors=False))
            else: out.append(dict(name=nm.replace('\n', ''), cat='mech', geom=g, door_to=['room', 'corridor'], multi_door=True))
        if f == 'B2':
            out.append(dict(name='큰 뒷통로(직원·물건 6 m)', cat='staff', geom=B2_BACK, door_to=['corridor', 'room'], multi_door=True, door_w=2.4))
            for nm, g in B2_BIG: out.append(dict(name=nm, cat='mech' if '창고' not in nm else 'store', geom=g, door_to=['room'], multi_door=True, door_w=2.4))
            rest = clean(F9['serv'].difference(unary_union([g for _, g in B2_BIG] + [B2_BACK] + list(lob.values()) + list(P9.CORES.values()) + list(P9.ESC.values()) + FRT_NEW + [c.core_union])), 6)   # 로비·코어 자리는 빼고
            for g in polys(rest):
                if g.area > 40: out.append(dict(name='뒷구역 창고', cat='store', geom=g, door_to=['room', 'corridor'], multi_door=True))
                elif g.area > 8: out.append(dict(name='배관 샤프트', cat='mech', geom=g, nowalk=True, door_to=[]))   # 나선 램프 모서리에 잘린 작은 조각
        used = unary_union([r['geom'] for r in out] + [c.corr, c.core_union])
        pk = F9['field'].intersection(c.plate).difference(used)
        # 로비에 둘러싸여 칸·차로 없는 주차 조각 = 빈 띠 → 그 로비 바닥으로 합침. 동 큰 로비 안 '주차장-17'(x 65.5~67.6, y 49~59.6, 2.1×10.6 m, B2~B5) —
        # 광수 2026-12-13 20:19 '아무 의미 없는 빈 통로(벽 둘러싼 긴 띠) 없애기'(승인 평면_2026-12-13_B5빈띠.md, 회의 2026-12-12_건널목_빈바닥 110줄 '로비 상자 안의 주차 조각')
        lobs_ = [r for r in out if r['cat'] == 'lobby']
        for g in polys(pk):
            best = max(lobs_, key=lambda r: shared_len(g, r['geom']), default=None)
            if best is not None and g.area < 40 and shared_len(g, best['geom']) > 0.5 * g.length:
                best['geom'] = unary_union([best['geom'], g]); pk = MultiPolygon([q for q in polys(pk) if not q.equals(g)])   # 나머지 칸 조각 순서 그대로(방 번호 안 바뀜)
        out.append(dict(name='주차장', cat='parking', geom=pk))
        band = clean(c.plate.difference(F9['field']).difference(F9['serv'] if F9['serv'] is not None else Polygon()).difference(used), 2)
        for g in polys(band):
            if g.area >= 3: out.append(dict(name='램프 띠(차 못 감·사람 안 감)', cat='store', geom=g, nowalk=True, door_to=[]))
        return out
    if f == 'B1':
        zone = c.ring_plate.difference(c.corr).difference(INNER)   # ring_plate = 옛 바깥선(build.py basement_ring)
        prog = [[(1, '식품 검품·냉장 창고', 'store')], [(0.5, '식품 창고(서)', 'store'), (1, '정육', 'food')], '수산', '과일·채소', '반찬·델리 1',
                '베이커리 1', '디저트 1', '디저트 2', [(1, '베이커리 2·커피', 'food')], '와인·주류', '건강식품', '반찬·델리 2', '전통식품', [(0.5, '정육·수산 손질실', 'store'), (1, '식품 창고(동)', 'store')]]
        out += ring_rooms(c, prog, zone, cat='food')
        # 식품관 평면 바꿈(광수 2026-12-11 20:59 "그래 그렇게해" — docs/dept/승인/평면_2026-12-11_B1식품관.md, 배치표 4장 제안 ①~④, Duet2 dept:B1)
        #  ① 과일·채소·반찬·델리 2: 손님 문을 낼 자리가 없음 → 직원 칸(진열 보충 창고·예비 냉장), 문은 옆 피난계단 하나(계단 쪽 5 cm 틈은 잘라 문이 계단 면 가운데로)
        #  ② 정육 → 정육·수산 손질실(수산과 문, 화장실 앞 문 없앰)  ③ 동쪽 손질실 → 포장 판매(건강식품·전통식품 2)
        for r in out:
            nm = r['name']
            if nm in ('과일·채소', '반찬·델리 2'):
                w_ = nm == '과일·채소'
                r['geom'] = r['geom'].difference(box(3.9, 30.9, 4.05, 35.0) if w_ else box(75.95, 30.9, 76.1, 35.0))
                r['name'] = '보충 창고(' + ('서)' if w_ else '동)'); r['use'] = '직원 칸 — 진열 보충 창고·예비 냉장'; r['cat'] = 'store'
                r['door_to'] = ['#둘레 창고!']; r['multi_door'] = False; r['two_doors'] = False; r['door_at'] = (4.0, 40.5) if w_ else (76.0, 40.5)   # 광수 2026-12-13 00:26 '문 뒤에는 계단으로 막혀있지 않나' — 계단 문 하나(부속실)만 남겨 층계참이 부속실 쪽, 창고 문은 바깥 면 → 둘레 직원 고리   # 계단 남쪽 면 가운데(계단 옆 1.2 m 턱 쪽 모서리 말고)
            elif nm == '정육':
                r['name'] = r['use'] = '정육·수산 손질실'; r['cat'] = 'store'
                r['door_to'] = ['#수산']; r['multi_door'] = True   # 복도 문 없앰(광수 2026-12-13 00:23 — 뒷길 끝 짧은 흰 벽·문짝): 손질실은 둘레 고리 문·수산 문으로
            elif nm == '정육·수산 손질실':
                r['name'] = '포장 판매(건강·전통)'; r['use'] = '포장 판매(건강식품·전통식품 2) — 다단 냉장·선반'; r['cat'] = 'food'
                r['door_to'] = ['corridor', '#전통식품']; r['multi_door'] = True
        # 수용인원 시설(광수 2026-12-12 19:16 '1에서 4 오케이' — 승인 평면_2026-12-12_수용인원_시설4.md): 동쪽 작은 매장 2칸 → 수유실·유모차 대여(옛 포장 판매), 여자 화장실 추가(옛 전통식품) — 여자 칸 ≥ 남자 칸+소변기
        B1LATE = []   # 뒤에 붙일 방(앞 번호 B1-01~28을 안 밀게)
        for r in list(out):
            if r['name'] == '전통식품':   # 동쪽 작은 매장(75.7 ㎡)을 남·북으로 나눔: 북 = 여자 화장실(추가), 남 = 수유실·유모차 대여 — 둘 다 손님 복도로 문
                g0 = r['geom']; gn = clean(g0.intersection(box(-100, 54.0, 200, 200)), 2); gs = clean(g0.intersection(box(-100, -100, 200, 54.0)), 2)
                r['geom'] = gn; r['name'] = '여자 화장실(추가)'; r['use'] = '여자 화장실 추가 칸(코어 A·B 화장실 보탬)'; r['cat'] = 'wc'; r['door_to'] = ['corridor']; r['multi_door'] = False; r['two_doors'] = False
                B1LATE.append(dict(name='수유실·유모차 대여', use='수유 칸·기저귀 교환대·소파·싱크 + 입구 유모차 대여', cat='service', geom=gs, door_to=['corridor'], multi_door=False, two_doors=False))
        for r in out:
            if r['name'].startswith('베이커리 2'):
                r['doors_at'] = [(40 + 25.6 * math.cos(math.radians(a)), 24 + 25.6 * math.sin(math.radians(a))) for a in (281, 284, 313, 316)]
                r['door_to'] = ['corridor', 'room']; r['multi_door'] = True
        # 서·동 화물 EV 코어 바깥 5 cm 틈(x 4.0~4.05 · 75.95~76.0, 부속실~화물 EV): 수산·전통식품 방에 붙어 있던 것 → 둘레 창고로(화물 EV 둘레 쪽 문이 승강로 면에 서도록 — 2026-12-12 Duet2)
        SLV = [box(3.99, 45.99, 4.05, 59.61), box(75.95, 45.99, 76.01, 59.61)]
        for r in out:
            for sv in SLV:
                if r['geom'].intersection(sv).area > 1e-4: r['geom'] = r['geom'].difference(sv)
        bandb1 = clean(unary_union([c.plate.difference(OUTER)] + [sv.intersection(c.plate) for sv in SLV]), 2)   # 둘레(넓힌 지하): 램프 띠 + 창고·쓰레기·대차 자리 — 문·뒷통로는 B1 만들 때(다음 단계)
        # 둘레 2안(광수 2026-12-12 16:35 — docs/dept/승인/평면_2026-12-12_B1둘레_2안.md): 매장 둘레 한 바퀴 대차·사람 길(4.8 m = 보행 1.8 + 대차 3.0) + 북쪽 띠 후방 방 + 동쪽 띠 건물 전체 직원 시설·온라인 포장, 나머지·램프 띠는 막음.
        #  고리 = 이름 그대로(B1-13 번호 유지 — 식품관 3D·문 자료가 이 이름·번호를 씀). 새 방은 매장 방들 뒤에 붙여 번호(B1-18~)가 앞 번호를 안 밀게. 문은 B1 단계(tools/dept_pack.js)에서.
        STEV = unary_union([box(74.2, 62.6, 76.0, 65.35), box(4.0, 62.6, 5.8, 65.35)])   # 서쪽 직원 EV(W3) 바깥 면 앞도 같이 — 새 직원 EV(동, 지하1~10층 — 광수 16:57, 위층 평면 직원이 코어 R(71.4, 62.6, 74.2, 65.35)로 넣음) 동쪽 문 앞 1.8 m 길: 포장 판매 모서리 → 고리
        for r in out:
            if (r['name'].startswith('포장 판매') or r['name'].startswith('정육·수산 손질실')) and r['geom'].intersection(STEV).area > 1e-3: r['geom'] = clean(r['geom'].difference(STEV), 2)
        RAMPB = unary_union([box(-100, 97.4, 200, 200), box(-100, -100, -5.5, 200)])   # 램프 띠(B1 높이) — dept_food RING.rampZ −79.4·rampX 254.5
        useb = bandb1.difference(RAMPB)
        loop = clean(unary_union([useb.intersection(OUTER.buffer(4.8)), useb.intersection(box(-5.5, 26.0, 0.0, 55.5)), STEV]), 2)   # 고리 + 서쪽 대차 자리(고리에 트임)
        loop = clean(unary_union([loop.simplify(0.45, preserve_topology=True).intersection(useb), STEV]), 2)   # 둥근 모서리 바깥 선을 성글게(벽 토막 수·삼각형 줄임 — 2안 벽이 많아 B1 8만 넘음)
        restb = useb.difference(loop)
        for g in polys(loop):
            if g.area >= 3: out.append(dict(name='둘레 창고·쓰레기·대차 자리(사람 안 감 — B1 단계에서 문)', cat='store', geom=g, nowalk=True, door_to=[]))
        B1RING = [('직원 탈의·휴게(식품관 직원)', box(-5.5, 78.0, 21.0, 97.4), 'staff'), ('사무·보안(검수)', box(21.0, 78.0, 32.0, 97.4), 'staff'),
                  ('검수장', box(32.0, 78.0, 50.0, 97.4), 'dock'), ('냉장·냉동실', box(50.0, 78.0, 80.0, 97.4), 'store'), ('상온 창고', box(70.0, 66.0, 100.0, 97.4), 'store'),
                  ('쓰레기·분리수거', box(76.0, 50.0, 100.0, 66.0), 'dock'), ('직원 시설(건물 전체 — 탈의·휴게·샤워)', unary_union([box(76.0, 14.0, 114.8, 50.0), box(100.0, 50.0, 114.8, 66.0)]), 'staff'),
                  ('온라인 주문 담기·포장', box(76.0, -6.0, 114.8, 14.0), 'store'), ('직원 식당·주방', box(66.0, -24.0, 102.0, -6.0), 'fnb'),
                  ('직원 주차장(직원 전용 램프 포함)', box(-5.5, -53.0, 114.8, -12.0), 'staff')]   # 직원 주차 3안(광수 18:43 '3안ㄱㄱ' — docs/dept/승인/평면_2026-12-12_B1직원주차_3안.md): 남쪽 막음 땅 = 직원 주차 + 남동 직원 전용 램프(STAFF_RAMP, 3D = dept_b1back.js)   # 직원 식당(광수 16:57 — 지하1층 = 아래층 직원 쉬는 곳, 근거 research/upper2/보고.md)
        B1DOOR = {'직원 탈의·휴게(식품관 직원)': (12.0, 82.8, 1.8), '사무·보안(검수)': (26.5, 82.8, 1.8), '검수장': (44.6, 82.8, 2.4), '냉장·냉동실': (60.0, 82.8, 2.4), '상온 창고': (76.0, 73.0, 2.4),
                  '쓰레기·분리수거': (80.8, 59.0, 1.8), '직원 시설(건물 전체 — 탈의·휴게·샤워)': (80.8, 33.0, 1.8), '온라인 주문 담기·포장': (80.8, 10.0, 1.8), '직원 식당·주방': (78.0, -12.0, 1.8), '직원 주차장(직원 전용 램프 포함)': (60.0, -18.0, 1.8)}   # 문 자리(자료 좌표) — 고리 쪽 면에서 가장 가까운 곳   # 동쪽 방은 고리 바깥 둥근 모서리까지 닿게(문이 고리로)
        b1new, used_ = [], Polygon()
        for nm, q, cc in B1RING:
            g = clean(restb.intersection(q).difference(used_), 4)
            if g.is_empty: continue
            g = max(polys(g), key=lambda z: z.area); used_ = used_.union(g)
            dx_, dy_, dw_ = B1DOOR[nm]; b1new.append(dict(name=nm, cat=cc, geom=g, door_to=['#둘레 창고!'], door_at=(dx_, dy_), door_w=dw_, two_doors=False))
        for g in polys(clean(unary_union([restb.difference(used_), bandb1.intersection(RAMPB)]), 3)):
            if g.area >= 3: b1new.append(dict(name='막음(빈 공간 — 사람 안 감)', cat='store', geom=g, nowalk=True, door_to=[]))
        court = INNER.difference(c.corr)
        for nm, q, cc in [('푸드홀 좌석(서)', R(0, -20, 40, 32), 'fnb'), ('푸드홀 음식 가게(동)', R(40, -20, 90, 32), 'fnb'),
                          ('마켓(신선)', R(0, 32, 40, 80), 'food'), ('마켓(가공식품)·계산대', R(40, 32, 90, 80), 'food')]:
            g = court.intersection(q); x0, y0, x1, y1 = g.bounds
            if nm.startswith('마켓'):   # ④ 마켓 문 정리(같은 승인): 들어오는 곳 2(신선 남서·서) + 두 마켓 사이 1 + 나가는 곳 = 계산대 뒤(가공 남쪽 2). 다른 문 없음
                ym = (y0 + y1) / 2
                ats = [(x0 + 2.0, y0), (x0, ym), (x1, ym)] if nm == '마켓(신선)' else [(x0, ym), (x0 + 4.0, y0), (x0 + 14.0, y0)]
                ex = [(x0 + 4.0, y1)] if nm == '마켓(신선)' else [(x1 - 4.0, y1)]   # 비상구: 북쪽 둘레 통로 → 부속실(A·B) 가까이 — 마켓 안 피난 거리 줄임(승인 ④ '안 되면 비상구 표시 문')
                out.append(dict(name=nm, cat=cc, geom=g, door_to=['#문 없음 — doors_at만'], multi_door=True, two_doors=False, doors_at=ats, exit_at=ex))
                continue
            out.append(dict(name=nm, cat=cc, geom=g, door_to=['corridor', 'room'], multi_door=True,
                            doors_at=[(x0, y0), (x0, y1), (x1, y0), (x1, y1), ((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1), (x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)]))
        out += b1new   # 둘레 2안 방·막음(번호 B1-18~)
        out += B1LATE   # 수유실·유모차 대여(번호 맨 뒤)
        # 리모델링 1안(광수 2026-12-12 21:53~22:13 — 승인 평면_2026-12-12_B1리모델링_1안.md): 손님 쪽 가게·구역은 벽 없이(open = 복도·다른 open 방과 사이 벽·문 없음),
        #  벽은 뒤쪽 시설(둘레 고리·손질실·보충 창고·코어·화장실)만. 번호(B1-xx)는 그대로 두고 이름·쓰임만 바꿈(3D·문 자료가 번호를 씀).
        #  남서 둘레 = 푸드홀 주방 7곳(옛 베이커리 1 + 디저트 1의 S 코어 서쪽), 가운데 = 좌석 광장(옛 푸드홀 좌석 + 가게 섬), 북 = 마켓(두 방 사이 통로 없이 한 칸으로 트임), 동북 = 반찬·델리 대면
        d1 = next(r for r in out if r['name'] == '디저트 1'); kw = clean(d1['geom'].intersection(box(-100, -100, 24.2, 200)), 2)
        for r in out:
            nm = r['name']
            if nm == '베이커리 1':
                r['geom'] = clean(unary_union([r['geom'], kw]), 2); r['name'] = '푸드홀 주방(7곳)'; r['use'] = '푸드홀 음식 가게 주방 7곳(앞 카운터 = 좌석 광장 쪽, 뒤 = 둘레 고리)'; r['cat'] = 'fnb'
            elif nm == '디저트 1': r['geom'] = clean(r['geom'].difference(kw), 2)
            elif nm.startswith('포장 판매'): r['name'] = '반찬·델리'; r['use'] = '반찬·델리 대면 판매(뒤 = 둘레 고리 보충)'
            elif nm == '푸드홀 좌석(서)': r['name'] = '좌석 광장(서)'; r['use'] = '좌석 광장 — 2·4·6인 식탁'
            elif nm == '푸드홀 음식 가게(동)': r['name'] = '좌석 광장(동)'; r['use'] = '좌석 광장 — 2·4·6인 식탁'
            if r['name'] in ('수산', '푸드홀 주방(7곳)', '디저트 1', '디저트 2', '베이커리 2·커피', '와인·주류', '반찬·델리', '좌석 광장(서)', '좌석 광장(동)', '마켓(신선)', '마켓(가공식품)·계산대'): r['open'] = True
        # 손질실 좁은 뒷길(수산 북쪽 띠) → 수산에 붙임(광수 2026-12-13 00:23 '혼자 남은 짧은 흰 벽' — 뒷길 끝 벽 조각·문짝). 손질실은 둘레 고리 문으로만, 수산 북쪽 벽 = 화장실 줄과 한 줄
        sj = next((r for r in out if r['name'] == '정육·수산 손질실'), None); sq = next((r for r in out if r['name'] == '수산'), None)
        if sj is not None and sq is not None:
            band = sj['geom'].intersection(box(-100, 0, 100, 62.6))
            if band.area > 1:
                sj['geom'] = clean(sj['geom'].difference(band), 2); sq['geom'] = clean(unary_union([sq['geom'], band]), 2)
                sj['door_to'] = ['#둘레 창고!']; sj['multi_door'] = False; sj['door_at'] = (11.51, 74.26)   # 뒤통로 1안 뒷문 자리(dept_pack 고정 문과 같은 자리 — 하나로 합쳐짐)
                sq['door_to'] = ['corridor', '#W2 홀']; sq['multi_door'] = True   # 넓힌 수산이 화장실 앞 홀에 닿아도 그쪽으로 문 안 냄
        # 직원 화장실(광수 2026-12-13 06:22 ㉘ '문 열어도 아무것도 없는 쓸데없는 공간 해결' · 06:27 ㉙ '화장실도 만들고' · 06:36 '직원 인원에 맞춰서 충분하게'
        #  — 승인 docs/dept/승인/평면_2026-12-13_B1직원문·화장실·식당.md). 번호(B1-xx) 안 밀게: 옛 방은 이름·모양만 바꾸고 새 방은 맨 뒤에 붙임.
        #  서: 보충 창고(서) B1-04(빈 방) → 여 3칸(남쪽 네모) + 남 3칸·소변기 1(북쪽 네모), 계단 뒤 2.5 m 띠 = 화장실 뒤 배관 샤프트(막음). 문은 둘 다 둘레 고리 벽.
        #  동: 막음 쐐기 B1-30 → 직원 화장실 앞 홀(둘레 고리 문 + 청소 싱크), 온라인 포장(B1-25) 서쪽 끝 10 m 띠 → 여 7칸(남쪽) + 남 5칸·소변기 3(북쪽), 문은 앞 홀로.
        WCL = []
        bw = next((r for r in out if r['name'] == '보충 창고(서)'), None)
        if bw is not None:
            g0 = bw['geom']
            gf = clean(g0.intersection(box(3.9, 40.4, 8.0, 46.1)), 2); gm = clean(g0.intersection(box(3.9, 35.0, 8.0, 40.4)), 2); gs_ = clean(g0.difference(box(3.9, 35.0, 8.0, 46.1)), 2)
            bw.update(geom=gf, name='직원 화장실(여자, 서)', use='직원 화장실 — 여자 3칸·세면대', cat='staff', door_to=['#둘레 창고!'], door_at=(4.0, 45.1), door_w=1.4, multi_door=False, two_doors=False)
            WCL.append(dict(name='직원 화장실(남자, 서)', use='직원 화장실 — 남자 3칸·소변기 1·세면대', cat='staff', geom=gm, door_to=['#둘레 창고!'], door_at=(4.0, 39.5), door_w=1.4, multi_door=False, two_doors=False, nS=3, uri=1))
            if not gs_.is_empty: WCL.append(dict(name='막음(화장실 뒤 배관 샤프트)', cat='store', geom=gs_, nowalk=True, door_to=[]))
        on_ = next((r for r in out if r['name'] == '온라인 주문 담기·포장'), None)
        wd = next((r for r in out if r['name'].startswith('막음(빈 공간') and r['geom'].contains(Point(74.5, -1.0))), None)
        if on_ is not None and wd is not None:
            wd.update(name='직원 화장실 앞 청소실(동)', use='직원 화장실 앞 홀 — 청소 싱크·도구함', cat='staff', nowalk=False, door_to=['#둘레 창고!'], door_at=(72.25, 0.3), door_w=1.8, multi_door=False, two_doors=False)
            g0 = on_['geom']; gF = clean(g0.intersection(box(75.9, -6.1, 86.0, 0.3)), 2); gM = clean(g0.intersection(box(75.9, 0.3, 86.0, 6.0)), 2)   # 북쪽 끝 z 12.0(쐐기 끝 꼭짓점 336.9,11.4 에 벽 셋이 모이지 않게 — 검사 68)
            on_['geom'] = clean(g0.difference(box(75.9, -6.1, 86.0, 6.0)), 2)
            WCL.append(dict(name='직원 화장실(여자, 동)', use='직원 화장실 — 여자 7칸·세면대', cat='staff', geom=gF, door_to=['#직원 화장실 앞 청소실'], door_at=(76.0, -3.0), door_w=1.4, multi_door=False, two_doors=False, nS=7))
            WCL.append(dict(name='직원 화장실(남자, 동)', use='직원 화장실 — 남자 5칸·소변기 3·세면대', cat='staff', geom=gM, door_to=['#직원 화장실 앞 청소실'], door_at=(76.0, 1.1), door_w=1.4, multi_door=False, two_doors=False, nS=5, uri=3))
        # 직원 문(같은 승인 — 광수 06:27 '매장을 들어 볼 곳이 많아야 되고'): 보충 창고는 승강로·계단에 막혀 매장 쪽 문 못 냄 → 대신
        #  푸드홀 주방(7곳)·베이커리 2·와인 가게 뒤 → 둘레 고리 직원 문(손님 쪽은 트인 그대로, 가게 3D가 문 앞 1.5 m 비움 — dept_food backDoorBoxes·kitchenRoom 직원 통로 칸)
        for r in out:
            if r['name'] == '정육·수산 손질실':   # 손질실 ↔ 수산 매대 뒤(직원 쪽) 문 — 닿는 곳은 직원 EV 옆 1.8 m 목 끝뿐(문 폭 1.2·자리는 dept_pack MV)
                r['door_to'] = ['#둘레 창고!', '#수산']; r['multi_door'] = True
            if r['name'] in ('푸드홀 주방(7곳)', '베이커리 2·커피', '와인·주류'):
                dt = list(r.get('door_to') or ['corridor'])
                if '#둘레 창고!' not in dt: dt.append('#둘레 창고!')
                r['door_to'] = dt; r['multi_door'] = True
                if r['name'].startswith('푸드홀 주방'): r['door_ats'] = dict(r.get('door_ats') or {}, **{'B1-13': (8.19, 7.18)})   # 가게 4곳 | 직원 통로 칸 | 3곳 — 칸 폭이 고르게(가게 사이 가벽 자리)
        out += WCL
        # 직원 탈의·휴게 2안(광수 2026-12-13 10:57 '2로해 — 구조 자체는 안 바뀌잖아, 틀은 안에서만' — 승인 docs/dept/승인/평면_2026-12-13_B1탈의실_2안.md, 그림 mark/110c):
        #  B1-24 바깥 틀 그대로, 안을 셋으로 — 남 탈의실(남쪽 y 14~28 = 시뮬 Z 4~−10, B1-24 번호 그대로) · 직원 휴게실(가운데 y 28~37) · 여 탈의실(북쪽 y 37~50 + 꺾인 끝).
        #  문은 셋 다 뒤 복도(B1-13) 벽(x 80.73), 남·여 문은 휴게실 벽 쪽 끝에 붙여 안쪽 전실(가림벽, 3D)이 휴게실 벽을 등지게. 나누는 벽 = 방 벽(천장까지).
        #  샤워·세면(남 4·여 4칸 + 세탁기)은 각 탈의실 맨 안쪽 문 달린 벽 너머: 남 = 동쪽 끝 샤워실(y 14~21) → 세면·세탁실(y 21~28, 샤워실 거쳐), 여 = 꺾인 끝 북쪽 끝(y 60~66) 한 방.
        #  번호(B1-xx) 안 밀게 새 방(휴게·여 탈의·샤워 3)은 맨 뒤에 붙임.
        sf = next((r for r in out if r['name'].startswith('직원 시설(건물 전체')), None)
        if sf is not None:
            g0 = sf['geom']; HUGE = 500.0
            wetM, washM, wetF = box(109.0, 14.0, HUGE, 21.0), box(109.0, 21.0, HUGE, 28.0), box(100.0, 60.0, HUGE, HUGE)
            gM = clean(g0.intersection(box(-HUGE, -HUGE, HUGE, 28.0)).difference(unary_union([wetM, washM])), 2)
            gL = clean(g0.intersection(box(-HUGE, 28.0, HUGE, 37.0)), 2)
            gF = clean(g0.intersection(box(-HUGE, 37.0, HUGE, HUGE)).difference(wetF), 2)
            LK = dict(cat='staff', multi_door=False, two_doors=False)
            sf.update(LK, name='직원 탈의실(남자)', use='직원 남자 탈의실 — 사물함·벤치(문 안 전실 가림벽), 맨 안쪽 샤워실', geom=gM, door_to=['#둘레 창고!'], door_at=(80.8, 26.6), door_w=1.8)
            out.append(dict(LK, name='직원 휴게실', use='직원 휴게실(남녀 같이) — 소파·자판기·정수기·TV', geom=gL, door_to=['#둘레 창고!'], door_at=(80.8, 33.0), door_w=1.8))
            out.append(dict(LK, name='직원 탈의실(여자)', use='직원 여자 탈의실 — 사물함·벤치·화장대(문 안 전실 가림벽), 맨 안쪽 샤워·세면실', geom=gF, door_to=['#둘레 창고!'], door_at=(80.8, 38.4), door_w=1.8))
            out.append(dict(LK, name='직원 샤워실(남자)', use='남자 샤워 4칸(옷 벗는 칸·문)', geom=clean(g0.intersection(wetM), 2), door_to=['#직원 탈의실(남자)'], door_at=(109.0, 17.5), door_w=1.8))
            out.append(dict(LK, name='직원 세면·세탁실(남자)', use='남자 세면대·세탁기·건조기(샤워실 거쳐)', geom=clean(g0.intersection(washM), 2), door_to=['#직원 샤워실(남자)'], door_at=(110.6, 21.0), door_w=1.8))
            out.append(dict(LK, name='직원 샤워·세면·세탁실(여자)', use='여자 샤워 4칸(옷 벗는 칸·문)·세면대·세탁기·건조기', geom=clean(g0.intersection(wetF), 2), door_to=['#직원 탈의실(여자)'], door_at=(107.0, 60.0), door_w=1.8))
        return out
    # 지상
    if f in ('11F', '12F'):
        halls = cinema_halls(c)
        zone = c.ring_plate.difference(c.corr).difference(unary_union(halls))
        if f == '11F':
            zone = zone.difference(unary_union([R(4.05, 29, 10.5, 46), MX(R(4.05, 29, 10.5, 46))]))
            names = ['관 1(약 50석)', '관 2(약 60석)', '관 3(약 50석)', '관 4(약 60석)']
            for nm, h, ats in zip(names, halls, [[(14, 61), (14, 49)], [(5.5, 63.4), (12.5, 63.4)], [(66, 61), (66, 49)], [(74.5, 63.4), (67.5, 63.4)]]):
                out.append(dict(name=nm, cat='culture', geom=h, door_to=['corridor', 'hall'], doors_at=ats, two_doors=False))
            for side in (lambda g: g, MX):
                w_ = side is not MX
                out.append(dict(name='매표·매점 로비(서)' if w_ else '무인 발권·대기 라운지(동)', cat='lobby', geom=side(R(4.05, 34.0, 10.5, 40)).intersection(c.ring_plate), door_to=['room'], multi_door=True))   # 12/14: 에스컬레이터 옆면 문 금지 → 줄 서는 곳 거쳐 W2 홀로
                out.append(dict(name='화장실(남·여' + (', 서)' if w_ else ', 동)'), cat='wc', geom=side(R(4.05, 30.0, 10.5, 34.0)).intersection(c.ring_plate), door_to=['room'], multi_door=True))
                out.append(dict(name='매표 줄 서는 곳' + ('(서)' if side is not MX else '(동)'), cat='queue', queue=True, geom=side(R(4.05, 40, 10.5, 46)).intersection(c.ring_plate), door_to=['hall', 'room'], multi_door=True))
            prog = [None, [(1, '영화관 사무실(서)', 'staff')], [(1, '매점 창고(서)', 'store')], None, None,
                    None, None, None, None, None, None, None, [(1, '매점 창고(동)', 'store')],
                    [(1, '영화관 사무실(동)', 'staff')]]
        else:
            for nm, h in zip(['관 1 위(뚫림)', '관 2 위(뚫림)', '관 3 위(뚫림)', '관 4 위(뚫림)'], halls):
                out.append(dict(name=nm, cat='culture', geom=h, void=True, nowalk=True, door_to=[]))   # 12/14: 뚫린 곳엔 문 없음(떨어짐) — 사람 안 감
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
            if r.get('name') == '명품 잡화 1': r['door_to'] = ['corridor']   # 팀장 2026-12-13 ②: 바깥 문이 W2 코어 뒤 5 cm 띠 위·W2 부속실 바깥 문과 겹침 → 뺌(둘레 보도가 사람 길이라 부속실 바깥 문 앞 섬 안 생김)
            if r.get('name') == '화장품 3-2': r['door_to'] = ['corridor', 'outside', '#정문 로비(동)']; r['door_at'] = (62.9, 3.5)   # 팀장 2026-12-12 18:59: 떨어진 조각(복도에 안 닿음) → 바로 옆 정문 로비(동)로 1.8 m 문(모양·크기 그대로)
        # 뒤통로 1안: E2 화물 EV 북쪽 면 앞 띠(명품 잡화 3의 북쪽 끝 x 72~76, y 59.6~61.6)를 검품장·쓰레기 집하장으로 → 화물 EV가 집하장으로 열림
        strip = box(72.0, 59.6, 76.0, 61.7)
        gm = [r for r in out if r['name'] == '명품 잡화 3']; gk = [r for r in out if r['name'].startswith('검품장')]
        if gm and gk:
            cut = gm[0]['geom'].intersection(strip)
            gm[0]['geom'] = clean(gm[0]['geom'].difference(strip), 1); gk[0]['geom'] = clean(unary_union([gk[0]['geom'], cut.buffer(0.02, join_style=2)]).buffer(0), 1)   # 0.02 = 맞닿은 기운 경계 소수점 틈 메움
        # 팀장 2026-12-13 ①: W2 화물 EV 북쪽 면 앞 쐐기 띠(명품 잡화 1, x 4.05~8, y 59.6~61.7)를 방재센터·보안실·직원 출입구로 → 화물 EV가 직원 구역으로 열림(직원 길 1.2 m)
        strip = box(4.0, 59.6, 8.0, 61.7)
        gm = [r for r in out if r['name'] == '명품 잡화 1']; gk = [r for r in out if r['name'].startswith('방재센터')]
        if gm and gk:
            cut = gm[0]['geom'].intersection(strip)
            gm[0]['geom'] = clean(gm[0]['geom'].difference(strip), 1); gk[0]['geom'] = clean(unary_union([gk[0]['geom'], cut.buffer(0.02, join_style=2)]).buffer(0), 1)
    if f == '7F':
        out.append(dict(name='아치 데크(야외, 동↔서 이음)', cat='outdoor', outdoor=True,
                        geom=R(ARCH['x0'], 61.0, ARCH['x1'], 78.5).intersection(OUTER).difference(INNER), door_to=['corridor', 'room'], multi_door=True))
    if f in ('8F', '9F', '10F', '13F', '14F', '15F', '16F', '17F'):
        for r in out: r.setdefault('door_to', ['corridor', 'hall', 'room'])
    if f == '1F':   # 1층 바깥 손님 문 1안(광수 2026-12-13 13:11 '문을 4개 하고 문을 충분히 넓히면' — 승인 평면_2026-12-13_1층바깥문_1안.md): 손님 문 = 정문 양옆 2(좌우 대칭)·서 가운데·동 가운데만, 넓게. 직원·하역 3은 그대로, 비상문(코어 부속실·피난 출구·중정 비상 출구)은 코어 쪽이라 여기 안 탐
        OUT1 = {'화장품 1': ((4.0, 37.5), 3.6), '명품 잡화 2': ((76.0, 37.5), 3.6),
                '고객센터·물품보관': ((23.4, -7.75), 4.8), '정문 로비(동)·컨시어지': ((56.6, -7.75), 4.8)}   # (자료 x,y 문 자리, 폭) — 서·동 = x 40 대칭, 정문 둘 = x 40 대칭
        STAFF_OUT = ('하역장', '방재센터', '검품장')
        for r in out:
            if 'outside' not in (r.get('door_to') or []) or r.get('outdoor'): continue
            if r['name'] in OUT1: r['out_at'], r['out_w'] = OUT1[r['name']]
            elif not r['name'].startswith(STAFF_OUT): r['door_to'] = [t for t in r['door_to'] if t != 'outside']
    return out

def one_way(f):
    """한 방향: 둘레 순환로 시계(북 → 동, 동 → 남, 남 → 서, 서 → 북), 안쪽 세로 차로는 번갈아(남·북), 가로 길은 번갈아(동·서)"""
    F9 = P9F(f); A = dict(F9['A']); fx0, fy0, fx1, fy1 = F9['field'].bounds; L = []
    for k in [k for k in A if k.startswith('링동 앞')]: A.pop(k)   # 링동을 칸 줄 앞만 넓힌 조각 — 따로 한 줄 아님
    if 'a1 남' in A: g1, g2 = A.pop('a1 남'), A['a1']; A['a1'] = R(g1.bounds[0], g1.bounds[1], g2.bounds[2], g2.bounds[3])   # a1(로비 옆 7.1 m) + 남쪽(9.4 m) = 한 줄
    vs = sorted([g for g in A.values() if (g.bounds[3] - g.bounds[1]) > (g.bounds[2] - g.bounds[0])], key=lambda g: g.centroid.x)
    hs = sorted([g for g in A.values() if (g.bounds[3] - g.bounds[1]) <= (g.bounds[2] - g.bounds[0])], key=lambda g: g.centroid.y)
    for i, g in enumerate(vs):
        x = g.centroid.x; ya, yb = g.bounds[1] + 4.5, g.bounds[3] - 4.5
        up = (i == 0) or (i != len(vs) - 1 and i % 2 == 1)
        L.append([(x, ya), (x, yb)] if up else [(x, yb), (x, ya)])
    PICKG = A.get('찾는 줄')   # 지하2층 발렛 찾는 줄: 꺾인 곳(동쪽)으로 들어와 서쪽 끝으로 나감(dept_build.js 발렛 줄, 광수 12/12 13:37 안2) — 번갈아 규칙이 동쪽으로 적었던 것 고침
    for i, g in enumerate(hs):
        y = g.centroid.y; xa, xb = g.bounds[0] + 4.5, g.bounds[2] - 4.5
        east = (i == len(hs) - 1) or (i != 0 and i % 2 == 1)
        if PICKG is not None and g.equals(PICKG): east = False
        L.append([(xa, y), (xb, y)] if east else [(xb, y), (xa, y)])
    # 이어짐 검사(회의 2026-12-12 ⑤, 광수 OK 11:15): 막힌 끝(두 줄이 한 점으로 들어오기만/나가기만·마주 봄)이 있으면
    # 그 끝을 가진 안쪽 세로 줄(둘레 첫·끝 줄 빼고) 방향을 뒤집어 다시 검사 — 줄어들 때만 받아들임, 0이 될 때까지
    nv = len(vs)
    for _ in range(nv):
        bad = one_way_bad(L)
        if not bad: break
        best = None
        for i in sorted({i for i, _k in bad if 0 < i < nv - 1}):
            T = [l[::-1] if j == i else l for j, l in enumerate(L)]; nb = len(one_way_bad(T))
            if nb < len(bad) and (best is None or nb < best[0]): best = (nb, T)
        if best is None: break
        L = best[1]
    return L
def one_way_bad(L, tol=1.5, reach=12.0):
    """한 방향 차로 줄 목록에서 막힌 끝 [(줄 번호, '끝'|'시작')] — 끝에서 앞으로(시작은 뒤로) 12 m 안에 만나는 다른 줄이
    끝은 거기서 끝나지 않고(이어 나감), 시작은 거기서 시작하지 않아야(들어옴) 함. 마주 봄은 이어짐 아님"""
    def U(l):
        dx, dy = l[1][0] - l[0][0], l[1][1] - l[0][1]; n = math.hypot(dx, dy); return dx / n, dy / n, n
    out = []
    for i, a in enumerate(L):
        ua = U(a)
        for k, p0, sg in (('끝', a[1], 1), ('시작', a[0], -1)):
            res = None; s_ = 0.0
            while s_ <= reach and res is None:
                p = (p0[0] + ua[0] * sg * s_, p0[1] + ua[1] * sg * s_)
                for j, b in enumerate(L):
                    if j == i: continue
                    ux, uy, n = U(b); t = (p[0] - b[0][0]) * ux + (p[1] - b[0][1]) * uy; d = abs((p[0] - b[0][0]) * -uy + (p[1] - b[0][1]) * ux)
                    if d > tol or t < -6 or t > n + 6: continue
                    if ua[0] * ux + ua[1] * uy < -.9: res = False; break          # 마주 봄
                    if k == '끝' and t < n - tol: res = True; break               # 그 줄이 여기서 끝나지 않음
                    if k == '시작' and t > tol: res = True; break                 # 그 줄이 여기서 시작하지 않음
                    res = False
                s_ += .5
            if not res: out.append((i, k))
    return out
RAMP_FLOW = dict(plan='둘레 나선(광수 2026-12-11 17:42 "오케이 고.") — 내려감 시계·올라감 반시계, 모서리 하나 = 한 층', inside='주차층 안 시계방향 한 방향, 주차장 안 램프 0',
                 b2='발렛·큰 설비층', b1='식품관 그대로 + 둘레 창고(다음 단계)', doors={k: v for k, v in FLOOR_DOORS.items()}, roads={k: poly_out(g) for k, g in SITE_ROADS.items()})
def ramp_out(r):
    o = {k: v for k, v in r.items() if k not in ('rect', 'pts', 'start', 'end')}
    o['pts'] = [to_sim(x, y) + [h] for x, y, h in r['pts']]; o['start'] = to_sim(*r['start']); o['end'] = to_sim(*r['end'])
    o['y_lo'] = LEVEL[r['lo']]; o['y_hi'] = 0.0 if r['hi'] == 'G' else LEVEL[r['hi']]
    return o

# 빈 바닥 채우기(회의 2026-12-12 ②, 광수 OK 11:15 + 12:43): 주차 구역 − 칸 − 빗금 섬 − 이륜차 칸 − 차로(띠 포함) = 아무 칠 없는 바닥 조각.
# 조각마다 차로(띠)에 붙은 변 = 앞, 깊이 = 그 변에서 안쪽까지. 깊이 5.0 m 이상 = 장애인 칸(3.3 폭) — 단 장애인 수는 법 비율(3%) 그대로라
# 이미 채웠으면 일반 칸(2.5~2.7 폭, 법 2.5×5.0) / 3.6~5.0 = 경차(2.3 폭, 법 2.0×3.6 + 문 여유) / 2.3~3.6 = 이륜차(1.25×2.3) / 그 밖·남는 폭 = 빗금 섬.
# 문 앞 3 m 안·램프 마당(띠 차로)·램프 자리는 안 채움(사람 길·차 길). 층 이름 안 봄(B2 발렛층은 장애인·일반 대신 발렛 칸).
EMPTY_FILL = {}
def fill_empty(f, c, zone, st):
    occ = unary_union([s_[0] for s_ in st] + ISLANDS.get(f, []) + MOTO.get(f, []) + [Polygon()])
    left = zone.difference(occ).difference(c.corr)
    keep = unary_union([P9F(f)['doors'][d] for d in FLOOR_DOORS[f]] + landing_polys(f) + [ramp_drive_part(r, f) for r in ramps_on(f)] + [Polygon()]).buffer(0.3, join_style=2)
    doors = [Point(*xy) for xy in getattr(c, 'doors_xy', [])]   # 주차장 방과 이어진 열린 경계는 뺀 진짜 문(로비·계단·뒷통로 문)
    corr = c.corr; out = dict(stalls=[], moto=[], islands=[], skipped=[])
    # 지하2층 빗금 4곳은 발렛 칸으로(광수 2026-12-13 06:44 '굳이 비워 둔 이유가? 주차 칸으로 쓸 수 있을 텐데', 승인 평면_2026-12-13_B2빗금칸_주차.md):
    # ⓐ 남쪽 줄 동쪽 끝(U32 램프 옆 — '램프 6 m 마당' 판정 안 씀) · ⓑⓒ B코어 남자 화장실 동쪽 · ⓓ B코어 EV 홀 서쪽(남쪽 끝 B 로비 문 앞 3 m는 사람 길로 남김). 그 밖 B2 빈 바닥은 그대로 빗금.
    OKZ = unary_union([R(73.0, 92.0, 84.9, 97.3), R(70.6, 65.6, 75.9, 83.0), R(43.6, 62.6, 47.9, 77.7)]) if f == 'B2' else Polygon()
    G = []
    for g in sorted(polys(left), key=lambda g: (round(g.bounds[0], 2), round(g.bounds[1], 2))):
        if OKZ.is_empty or not g.intersects(OKZ): G.append((g, False)); continue
        G += [(h, True) for h in polys(g.intersection(OKZ))] + [(h, False) for h in polys(g.difference(OKZ))]
    for g, okz in G:
        need = None if not okz else ('E' if g.within(R(70.5, 65.5, 76.0, 83.1)) else 'W' if g.within(R(43.5, 62.5, 48.0, 77.8)) else None)
        if g.area < 2.0 or g.minimum_rotated_rectangle.area < 2.0: continue
        x0, y0, x1, y1 = g.bounds
        if not okz and (g.intersection(keep).area > 0.3 * g.area or g.distance(keep) < 6.0):   # 램프 문 앞 마당 옆(3D 마당 YARDS — 띠 없음 → 칸 못 둠) = 빗금
            out['islands'] += [h for h in polys(clean(g.difference(keep), 0.1)) if h.area > 0.2]; continue   # 마당 = 램프 문 앞 + 블록 끝까지(3D dept_build YARDS) — 띠 없음 → 칸 못 둠
        g = g.difference(keep)
        if any(g.distance(d) < 0.4 for d in doors) and min(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1]) < 2.5: out['skipped'].append((g, '문 있는 좁은 통로 조각(사람 길)')); continue
        if g.is_empty or g.area < 2.0: continue
        front = unary_union([d.buffer(2.0, cap_style=3) for d in doors if g.distance(d) < 2.0] + [Polygon()])   # 문 앞 2 m = 사람 길(칸·빗금 안 둠)
        if not front.is_empty: out['skipped'].append((g.intersection(front), '문 앞(사람 길)'))
        rem = g.difference(front); cb = corr.buffer(0.3)
        if rem.is_empty or rem.area < 2.0: continue
        def cls(dep, wid):
            if f == 'B2' and not okz: return 3   # 발렛층 = 빈 바닥은 빗금만(발렛 칸 줄은 발렛 담당 평면 그대로) — 광수 12/13 허락 4곳(OKZ)만 칸
            if dep >= 5.3 and wid >= 2.7: return 0   # 일반(우리 넓은 칸 2.7×5.3 — 장애인은 법 비율만큼 stalls_for가 로비 가까이 이미 둠)
            if dep >= 3.6 and wid >= 2.3: return 1
            if dep >= 2.3 and wid >= 1.25: return 3 if okz else 2   # 발렛 4곳엔 이륜차 칸 안 둠
            return 3
        for _ in range(12):
            best = None
            for h in polys(rem):
                cs_ = list(h.exterior.coords)
                for (ax, ay), (bx, by) in zip(cs_[:-1], cs_[1:]):
                    L = math.hypot(bx - ax, by - ay)
                    if L < 1.2 or (abs(ax - bx) > .01 and abs(ay - by) > .01): continue   # 곧은(축 나란) 변만
                    hit = LineString([(ax, ay), (bx, by)]).intersection(cb)
                    for sg in [q for q in getattr(hit, 'geoms', [hit]) if q.length > 1.2]:
                        (px, py), (qx, qy) = sg.coords[0], sg.coords[-1]
                        ux, uy = (qx - px) / sg.length, (qy - py) / sg.length; nx, ny = -uy, ux   # 안쪽 = 조각 쪽
                        mx, my = (px + qx) / 2, (py + qy) / 2
                        if not h.buffer(0.01).contains(Point(mx + nx * .2, my + ny * .2)): nx, ny = -nx, -ny
                        RB = rem.buffer(0.02)
                        def dep_at(t):   # 변 위 t 자리에서 안쪽으로 조각 안에 머무는 깊이
                            x, y = px + ux * t, py + uy * t; d = 0.0
                            while d < 10.7 and RB.contains(LineString([(x + ux * .03 + nx * .02, y + uy * .03 + ny * .02), (x + ux * .03 + nx * (d + .1), y + uy * .03 + ny * (d + .1))])): d += .1
                            return d
                        T = [i * .1 for i in range(int(sg.length / .1) + 1)]; D = [dep_at(t) for t in T[:-1]]
                        i = 0
                        while i < len(D):   # 같은 칸 종류 깊이끼리 한 덩어리(오목한 조각을 깊이대로 나눔)
                            k0 = cls(D[i], 99); j = i
                            while j < len(D) and cls(D[j], 99) == k0: j += 1
                            wid = (j - i) * .1; d = min(D[i:j]); k = cls(d, wid)
                            if k != 3:
                                t0 = T[i]; a0 = (px + ux * t0, py + uy * t0); mx_ = {0: 5.3, 1: 5.3, 2: 2.3}[k]; dd = min(d, mx_)
                                if k == 1 and mx_ < d < 2 * 5.3 + .05: dd = min(5.3, d / 2) if d / 2 >= 3.6 else dd   # 양쪽 차로에서 등 맞댄 두 칸이 틈 없이(검사 ㊱)
                                rc = R(a0[0], a0[1], a0[0] + ux * wid + nx * dd, a0[1] + uy * wid + ny * dd)
                                fc = ('E' if nx < -.5 else 'W') if abs(nx) > .5 else ('N' if ny < -.5 else 'S')   # 앞 = 차로 쪽(안쪽의 반대)
                                if need and fc != need: i = j; continue   # 발렛 4곳: 칸 앞은 큰 차로 쪽만(화장실·로비 앞 사람 길 쪽으로 난 칸 X)
                                sc = (k, -wid * dd)
                                if best is None or sc < best[0]: best = (sc, k, rc, wid, d, fc, (ux, uy))
                            i = j
            if best is None: break
            _, k, rc, wid, dep, fc, (ux, uy) = best
            cw = {0: 2.7, 1: 2.3, 2: 1.25}[k]; n = int(wid // cw + 1e-6); w = min(wid / n, {0: 2.95, 1: 2.6, 2: 1.25}[k]) if n else 0   # 칸 폭은 법 최소 + 여유까지만 늘리고 남으면 빗금
            x0, y0, x1, y1 = rc.bounds; cells = []
            for i in range(n):
                cells.append(R(x0 + i * w, y0, x0 + (i + 1) * w, y1) if abs(ux) > .5 else R(x0, y0 + i * w, x1, y0 + (i + 1) * w))
            if k == 2: cells = [q for q in cells if all(q.distance(d) >= 3.0 for d in doors)]   # 이륜차는 문 앞 3 m 밖만(남으면 빗금)
            for q in cells:
                if k == 2: out['moto'].append(q)
                else: out['stalls'].append((q, fc, '발렛' if f == 'B2' else ('' if k == 0 else '경차'), dep))
            if not cells: break
            rem = rem.difference(unary_union(cells).buffer(0.005, join_style=2))
        out['islands'] += [h for h in polys(clean(rem, 0.1)) if h.area > 0.2]   # 남는 폭·뒤·좁은 곳 = 빗금(차·사람 안 섬) — 좁은 틈도(등 맞댄 줄 사이 빈 띠 0, 검사 ㊱)
    EMPTY_FILL[f] = out
    return out
def island_clear(L, zone, c):
    """빗금 섬은 벽·기둥·방 경계에서 0.1 m 띄움(팀장 12/12 — 빗금이 벽 밑으로 들어가 보였음), 0.4 m보다 얇은 조각은 뺌(길게 그은 선처럼 보였음). 차로(띠) 쪽은 그대로"""
    walls = zone.boundary.difference(c.corr.buffer(0.3)).buffer(0.11)
    out = []
    for g in L:
        cu_ = getattr(c, 'core_union', None)
        if cu_ is not None and not cu_.is_empty: g = g.difference(cu_.buffer(0.11, join_style=2))   # 코어(계단·부속실·샤프트) + 0.11 m 띄움, 모 난 채로 — 옛 자리 빗금이 코어 밑으로 들어가 비스듬히 남았음(12/13)
        g_ = g.difference(walls)
        for h in polys(g_.buffer(-0.12, join_style=2).buffer(0.12, join_style=2).intersection(g_)):   # 열기(모 난 채로): 벽 띄움 끝의 0.1~0.2 m 턱·톱니 없앰 — 빗금 섬 깔끔한 네모(광수 12/13 11:41 '딱 맞게')
            if h.area < 0.2: continue
            r = h.minimum_rotated_rectangle; xs = list(r.exterior.coords)
            if min(math.dist(xs[0], xs[1]), math.dist(xs[1], xs[2])) < 0.4: continue
            out.append(h)
    return out
def parking(f, c):
    if f not in ('B2', 'B3', 'B4', 'B5'): return None
    zone = unary_union([r['geom'] for r in c.rooms if r['cat'] == 'parking'])
    st, cols = stalls_for(f, c, zone)
    n2 = 0
    if f in ('B2', 'B3', 'B4', 'B5'):   # 빈 바닥 채우기(위 fill_empty) — 칸 목록·이륜차·빗금에 더함
        pl = lambda L_: [(Polygon([(X - OX, OZ - Z) for X, Z in s_['poly']['outer']]), s_['face']) for s_ in L_]
        ef = fill_empty(f, c, zone, pl(st))
        ex_ = len(ef['stalls'])
        for _ in range(4):   # 장애인 3%·전기차 5%를 채운 칸까지 합친 수로 다시(맞을 때까지)
            if not ef['stalls'] or f == 'B2': break
            st, cols = stalls_for(f, c, zone, extra=ex_); ef = fill_empty(f, c, zone, pl(st)); tot = len(st) + len(ef['stalls'])
            if sum(1 for q in st if q['t'] == '장애인') >= math.ceil(tot * 0.03) and sum(1 for q in st if q['t'] == '전기차') >= math.ceil(tot * 0.05): break
            ex_ += 1
        for q, fc, t, dep in ef['stalls']:
            st.append(dict(poly=poly_out(q), t=t, size=('경차 칸 2.3×' + format(min(dep, 5.0), '.1f')) if t == '경차' or dep < 5.25 or min(q.bounds[2] - q.bounds[0], q.bounds[3] - q.bounds[1]) < 2.68 else '넓은 칸 2.7×5.3', face=fc, fill=1))
        MOTO[f] = MOTO.get(f, []) + ef['moto']; ISLANDS[f] = ISLANDS.get(f, []) + ef['islands']
    return dict(stalls=st, count=len(st), spaces=len(st), double_deck=0, valet=sum(1 for s in st if s['t'] == '발렛'),
                double_deck_note='', disabled=sum(1 for s in st if s['t'] == '장애인'), ev_charge=sum(1 for s in st if s['t'] == '전기차'), pregnant=sum(1 for s in st if s['t'] == '임산부'),
                one_way=[[to_sim(*p) for p in l] for l in one_way(f)], ramps=RAMP_FLOW,
                ramp_polys={r['id']: poly_out(ramp_drive_part(r, f)) for r in ramps_on(f)},
                ramp_list=[ramp_out(r) for r in ramps_on(f)],
                islands=[poly_out(g) for g in island_clear(ISLANDS.get(f, []), zone, c)],
                moto=[poly_out(g) for g in MOTO.get(f, [])], moto_count=len(MOTO.get(f, [])),   # 이륜차 칸(1.25×2.3, 앞 = 가로 차로 쪽 = 시뮬 +z)
                band_lanes=[poly_out(g) for g in polys(unary_union([P9F(f)['doors'][d] for d in FLOOR_DOORS[f]] + landing_polys(f)).buffer(0.3, join_style=2).intersection(c.plate))],   # 띠 차로(문·마당): 보행 띠 안 만듦
                stall_size='넓은 칸 2.7×5.3 m(광수 14:28 확정, 법 확장형 2.6×5.2 이상)', wide=len(st), aisle='차로 9 m(차 3대, 한 방향)', columns=cols, column_grid='3칸마다 기둥 0.6 m — 칸 사이 선 뒤 끝',
                field=poly_out(P9F(f)['field']),
                floor=[poly_out(g) for g in polys(c.plate.difference(unary_union(pit_polys(f)).difference(unary_union([P9F(f)['field']] + ([P9F(f)['serv']] if P9F(f)['serv'] is not None else [])))))] if pit_polys(f) else None)   # 바닥판 = 판 − 띠에서 내려간 램프 자리(구멍). 주차장·설비 밑으로 지나가는 램프 위는 바닥 그대로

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
        for k_, e_ in EVAC.items():   # 지하 피난계단 땅 위 출구(1층/외피 단계에서 계단 탑·바깥 문 그림, 12/12 22:49)
            c_ = unary_union([e_['stair'], e_.get('vest_b1', e_['vest'])]).centroid
            out.append(dict(type='evac_exit', name=f'지하 피난계단 {k_} 땅 위 출구(계단 탑·바깥 문 — 1층/외피 단계)', at=(c_.x, c_.y), foot=[[round(x + 260, 2), round(18 - y, 2)] for x, y in unary_union([e_['stair'], e_.get('vest_b1', e_['vest']), e_['shaft']]).exterior.coords]))
    if f == 'RF':
        out.append(dict(type='label', name='계단실 탑 A·B: 3D보다 1.2 m 북쪽(2단계에서 3D 옮김)\n문은 북쪽 면(냉각탑이 동쪽 면을 막음)', at=(21.0, 63.0)))
    if f == '7F':   # 창가 바 좌석(식당 좌석 늘리기 12/12): 중정 유리벽 안쪽 1.5 m 띠
        gl = INNER.exterior.intersection(c.corr.buffer(0.3))
        for ln in [q for q in getattr(gl, 'geoms', [gl]) if q.geom_type == 'LineString' and q.length > 6]:
            out.append(dict(type='seat_bar', name='창가 바 좌석(중정 쪽, 높은 탁자)', line=ln, depth_m=1.5, seats=int(ln.length * BAR_USE / BAR_EVERY)))
    if f == '11F':
        out.append(dict(type='label', name='퇴장 길: 관 북쪽 출구 → 계단 A·B\n(들어오는 길 = 남쪽 로비, 따로)', at=(21.5, 59.0)))
    return out
# 꺾는 모서리 둥글게 — 칸·기둥 빼기(파일 끝: one_way·P9F 정의 뒤)
# 2026-12-12 광수 "그냥 안쪽구역는 다 내모로해도도ㅑ" · "겉애 램프구간만 곡선으로쳐하던더" — 안쪽 칸 줄 구역·층 안 차로 교차는 모두 직각(③안 둥근 모서리 되돌림). 곡선은 바깥 둘레 램프 구간만(나선 램프 함수 그대로).
TURN_FILLETS_ON = False
FILLETS.update({f: (turn_fillets(f) if TURN_FILLETS_ON else []) for f in ('B3', 'B4', 'B5')})
for _f, _fl in FILLETS.items():
    if not _fl: continue
    _cu = unary_union([q['cut'] for q in _fl]); _k = 'B5' if _f == 'B5' else _f
    _F, _st, _co = P9.RES[_k]
    _rm = [q[0] for q in _st if q[0].intersection(_cu).area > 0.2]
    ISLANDS[_f] = [g for g in polys(clean(unary_union(_rm).difference(_cu.buffer(0.3)), 0.3))] if _rm else []   # 빠진 칸 자리 = 노란 빗금 섬(기둥 보호, 차·사람 안 감)
    P9.RES[_k] = (_F, [q for q in _st if q[0].intersection(_cu).area <= 0.2], [p for p in _co if p.distance(_cu) > 0.35])
# 빈 설비방 자리 중 칸이 안 들어가는 자투리 = 노란 빗금 섬(차·사람 안 감) — 회색 빈 바닥으로 남기지 않음(팀장 12/12)
for _f in ('B3', 'B4', 'B5'):
    _k = 'B5x' if _f == 'B5' else _f
    if not FREED.get(_k): continue
    _st = unary_union([q[0] for q in P9.RES[_f][1]] + [Polygon()])
    _left = unary_union(FREED[_k]).difference(_st)
    # 팬룸 자리(깊이 5.0 m — 차 칸 5.3 m 안 됨, 가로 차로에 닿음) = 이륜차 칸 4개(1.25×2.3 m, 팀장 12/12) + 뒤 2.7 m는 사람 서는 곳(빗금 아님)
    _fan = [g for g in FREED[_k] if abs(g.bounds[1] - 17.0) < .01 and abs(g.bounds[3] - 22.0) < .01]
    if _fan:
        x0, y0, x1, y1 = _fan[0].bounds; x0 += 0.2; n = 4; w = (x1 - x0) / n
        MOTO[_f] = [R(x0 + i * w, y0, x0 + (i + 1) * w, y0 + 2.3) for i in range(n)]
        _left = _left.difference(_fan[0])
    ISLANDS[_f] = ISLANDS.get(_f, []) + [g for g in polys(clean(_left, 0.3)) if g.area > 2.0]   # 틈 없이(틈은 떨어진 사람 칸이 됨)

# ---- 직원 EV 홀·뒷길·층 작은 휴게(광수 2026-12-12 16:57 허락) — 2~10층 후방 방 나눔 ----
#  후방 방(서·동 각 약 72 ㎡, 8~10층 약 45~51 ㎡)을: 직원 EV 홀(화물 EV·새 직원 EV 문 앞, 동쪽 끝 = 손님 통로 문 1.8 m)
#  + 직원 뒷길 1.8 m(홀 → 작은 방 문) + 쓰레기 잠깐(7층 = 음식물 냉장) + 창고 + 짧은 휴게로. 8~10층은 후방 방이 작아 짧은 휴게만(창고·쓰레기는 매장 안 창고).
#  큰 매장(앵커·큰 매장) 진열벽 뒤 작은 창고 = shop_back_store().
_rooms_base = rooms
STAFF_NAMES = {'7F': dict(trash='음식물 냉장(잠깐)', store='식자재 창고', rest='주방 직원 휴게'),
               None: dict(trash='쓰레기 잠깐', store='창고', rest='짧은 휴게')}
def staff_split(f, c, out):
    small = f in ('8F', '9F', '10F')
    NM = STAFF_NAMES.get(f, STAFF_NAMES[None])
    for side, T in (('서', lambda g: g), ('동', MX)):
        back = [r for r in out if r.get('cat') == 'staff' and '후방' in r['name'] and r['name'].endswith(f'({side})')]
        if not back: continue
        b = back[0]; bg = b['geom']
        lane = T(R(7.2, 62.6, 9.0, 65.6 if small else 70.3))     # 8~10층: 뒷길은 새 EV 옆까지, 그 위 1.8 m 칸은 짧은 휴게에 붙임(법 최소 6 ㎡ 넘게)
        H = unary_union([T(R(4.0, 58.5, 14.5, 62.6)).intersection(bg), T(STAFF_HALL), lane.intersection(bg)]).buffer(0)
        for r in out:
            if r.get('outdoor') or r is b: continue
            g2 = r['geom'].difference(H)
            if g2.area < r['geom'].area - 1e-6: r['geom'] = clean(g2, 1)
        rest = bg.difference(H).difference(T(STAFF_EV))
        mk = lambda nm, g, cat, dw=1.8: dict(name=f'{nm}({side})', cat=cat, geom=g, door_to=[f'#직원 EV 홀·뒷길({side})'], door_w=dw, use=nm)
        new = [dict(name=f'직원 EV 홀·뒷길({side})', cat='staff', geom=H, door_to=['corridor'], door_w=1.8, use='직원 EV 홀 + 직원 뒷길 1.8 m(관계자 외 출입금지)')]
        if small:
            new.append(mk(NM['rest'], rest, 'staff'))
        else:
            tr = rest.intersection(T(R(0, 65.35, 7.2, 67.6))); st = rest.intersection(T(R(0, 67.6, 7.2, 70.3)))
            new += [mk(NM['trash'], tr, 'store'), mk(NM['store'], st, 'store'), mk(NM['rest'], rest.difference(tr).difference(st), 'staff')]
        out.remove(b); out += new
    return out
SHOP_STORE_T = [0.25]   # 바깥벽 줄 1/4 자리 — 1/2·3/4는 해외 명품 F 줄 창고가 피난 보행거리 50 m 넘음(check_floors로 확인 2026-12-12)
SHOP_STORE_MIN = 150.0   # 이 넓이(㎡) 넘는 매장 = '큰 매장'
def shop_back_store(f, c, out):
    """큰 매장마다 진열벽 뒤 작은 창고(약 2.6 × 1.8 m ≈ 4.5 ㎡) — 바깥벽 쪽 가운데, 문은 그 매장 안으로만(광수 2026-12-12 16:57)"""
    ext = unary_union([LineString(q.exterior.coords) for q in polys(c.plate)])
    add = []
    for r in out:
        if r.get('cat') != 'shop' or r.get('outdoor') or r['geom'].area < SHOP_STORE_MIN: continue
        g = r['geom']; touch = g.boundary.intersection(ext.buffer(0.15))
        ls = [q for q in getattr(touch, 'geoms', [touch]) if q.geom_type == 'LineString']
        if not ls: continue
        from shapely.ops import linemerge as _lm
        m_ = _lm(ls) if len(ls) > 1 else ls[0]; seg = max(getattr(m_, 'geoms', [m_]), key=lambda q: q.length)
        if seg.length < 4.0: continue
        stairs = [g_.centroid for _, p_, g_ in c.cores if p_['kind'] == 'stair']
        mid = min((seg.interpolate(t_, normalized=True) for t_ in SHOP_STORE_T), key=lambda q: min((q.distance(z) for z in stairs), default=0)); a = seg.interpolate(max(0, seg.project(mid) - 1.3)); b = seg.interpolate(min(seg.length, seg.project(mid) + 1.3))
        tx, ty = b.x - a.x, b.y - a.y; L = math.hypot(tx, ty); tx, ty = tx / L, ty / L
        nx, ny = -ty, tx
        if not g.buffer(0.01).contains(Point(mid.x + nx * 0.9, mid.y + ny * 0.9)): nx, ny = -nx, -ny   # 안쪽
        st = Polygon([(a.x - nx * 0.3, a.y - ny * 0.3), (b.x - nx * 0.3, b.y - ny * 0.3), (b.x + nx * 1.8, b.y + ny * 1.8), (a.x + nx * 1.8, a.y + ny * 1.8)]).intersection(g)
        st = clean(st.difference(c.core_union), 1) if not c.core_union.is_empty else clean(st, 1)
        if st.is_empty or st.area < 3.0 or st.buffer(-0.75).is_empty: continue
        r['geom'] = clean(g.difference(st), 1)
        add.append(dict(name=f"매장 창고({r['name']})", cat='store', geom=st, door_to=['#' + r['name']], door_w=1.8, use='큰 매장 진열벽 뒤 작은 창고(직원만)'))
    return out + add
# ---- 수유실·유모차 대여(광수 2026-12-12 19:16 '1에서 4 오케이' — 허락 docs/dept/승인/평면_2026-12-12_수용인원_시설4.md) ----
#  1층·7층 수유실 = 서남쪽 방(1층 고객센터·물품보관 / 7층 카페(공원 전망))의 서쪽 곧은 벽(옆 방과 맞닿은 벽)을 따라 띠, 문 = 그 방 안으로.
#  1층: 그 띠를 둘로 — 바깥벽 쪽 = 수유실(약 17 ㎡), 통로 문 쪽 = 유모차·휠체어 대여(약 13 ㎡, 고객센터 직원이 같이 봄, 정문 통로에서 약 11 m).
#   (정문 로비(동)·컨시어지를 자르면 1층 3D(듀투2) 가구가 문을 막아 그 방은 안 건드림)
#  7층: 수유실 하나(폭 2.8 m, 약 30 ㎡, 문 = 링 통로 쪽 끝). 남은 방의 통로·바깥 문은 2 m 넘게 떨어짐. (지하 1층 수유실 = B1 반장 몫, 6층 수유실 그대로)
NURSE_EDGE = ((13.22, -0.04), (21.09, 6.92))   # 자료 좌표: 1·7층 서남 방의 서쪽 곧은 벽, 바깥벽 쪽 → 통로 쪽
NURSE = {'1F': '고객센터·물품보관', '7F': '카페(공원 전망)'}
#  (이름, 띠 시작 t, 끝 t, 폭 m) — t = 바깥벽 쪽 끝에서 벽 따라 거리
NURSE_PARTS = {'1F': [('수유실·기저귀 교환', -3.0, 4.8, 3.4, '수유실(수유 칸·기저귀 교환대·젖병 세척대) — 아기와 보호자'),
                      ('유모차·휠체어 대여', 4.8, 11.5, 3.4, '유모차·휠체어 빌려주는 곳(고객센터 옆, 정문 가까이)')],
               '7F': [('수유실·기저귀 교환', -3.0, 14.0, 2.8, '수유실(수유 칸·기저귀 교환대·젖병 세척대) — 아기와 보호자', ['corridor'])]}   # 7층: 띠를 링 통로까지 — 문 = 통로 쪽 끝(유모차가 카페 손님 사이를 안 지나게, 팀장 12/12 21:0x)
NURSE_ON = ('7F', '1F')   # 1층도 켬(본계정 팀장 12/12 21:05 — 듀투2가 고객센터 가구를 새 문 앞 1.2 m 비우게 맞춤)
def family_split(f, c, out):
    if f not in NURSE or f not in NURSE_ON: return out
    (ax, ay), (bx, by) = NURSE_EDGE; L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; nx, ny = -uy, ux
    for r in out:
        if r['name'] != NURSE[f]: continue
        g = r['geom']; cx, cy = g.centroid.x, g.centroid.y
        if (cx - ax) * nx + (cy - ay) * ny < 0: nx, ny = -nx, -ny
        for it in NURSE_PARTS[f]:
            nm, t0, t1, w, use = it[:5]; dt = it[5] if len(it) > 5 else ['#' + NURSE[f]]
            st = clean(g.intersection(Polygon([(ax + ux * t0, ay + uy * t0), (ax + ux * t1, ay + uy * t1), (ax + ux * t1 + nx * w, ay + uy * t1 + ny * w), (ax + ux * t0 + nx * w, ay + uy * t0 + ny * w)])), 1)
            g = clean(g.difference(st), 1)
            out.append(dict(name=nm, cat='service', geom=st, door_to=dt, door_w=1.8, use=use))
        r['geom'] = g
        if f == '1F': r['corr_door_at'] = (24.4, 3.9); r['door_w'] = 2.4   # 고객센터 복도 문 = 대여 칸 모서리 바로 옆, 폭 2.4 m(비스듬한 벽이라 1.8 m면 손님 길이 겨우 안 나옴 — 바깥 문은 원래 2.4 m)(가운데면 동쪽 코어 모서리에 붙어 손님 길 1.8 m가 안 나옴, Duet2 12/12)
        break
    return out
# ---- 1~17층 매장 벽 정리(광수 2026-12-12 23:34 허락 — docs/dept/승인/평면_2026-12-12_전층매장벽_주차안내.md,
#  안 /home/claude/ws/research/allwall/보고.md·wall_list.json) — 지하1층 리모델링과 같은 'room open' 방법:
#  open = 손님 쪽 트인 매장(복도·다른 open 방과 사이 벽·문 없음), glass_front = 통로 쪽 앞면 유리 파사드(명품 부티크·식당), 나머지 벽 그대로.
#  1~7층 방화 구획선이 손님 구역을 지나는 곳 = features 'fire_shutter'(천장 방화 셔터 줄, 밑 바닥 비움) — build.py가 구획 계산 뒤 넣음.
WALL_FL = [f'{i}F' for i in range(1, 18)]
SHUTTER_FL = [f'{i}F' for i in range(1, 8)]
def wall_role(f, r):   # research/allwall/tools/allwall.py role()과 같은 판정
    n, c = r['name'], r['cat']
    if r.get('outdoor'): return 'outdoor'
    if c in ('store', 'staff', 'dock', 'mech', 'wc') or '수유실' in n or 'VIP 상담실' in n: return 'back'
    if r.get('void') or c == 'culture': return 'closed'
    if 'VIP 라운지' in n: return 'closed'
    if f == '2F' and ('해외 명품' in n or '명품 고객 라운지' in n): return 'front'
    if f == '1F' and '명품 잡화' in n: return 'front'
    if f in ('7F', '16F', '17F') and ('식당' in n or '레스토랑' in n): return 'front'
    if '반려동물 카페' in n: return 'front'
    if f in ('14F', '15F'): return 'back'
    return 'open'
def wall_roles(f, out):
    for r in out:
        ro = wall_role(f, r)
        if ro == 'open': r['open'] = True
        elif ro == 'front': r['glass_front'] = True
    return out
# ---- 12/14 전문가 회의(소장클로드, 광수 08:28 A안 OK) — 2~17층 되풀이 실수 ----
#  ① W1·E1 계단 옆 칸(x 4~10.5, y 31~46 / 거울): 사방이 계단·EV·부속실·에스컬레이터라 통로에 안 닿아 매장 문이 특별피난계단실로 바로 열렸음(1층은 바깥문이 있어 그대로) → 2~10층은 사람 안 가는 창고·설비로.
#  ② A·B 코어 화장실 아래 곡선 바깥벽 쪽 쐐기(x ≥ 9 = 남자 화장실 서쪽 끝, y ≥ 72.6 / 거울): 목 폭 0.7 m라 갇힌 바닥·섬·화장실로 난 엉뚱한 문이 생겼음 → 2~17층은 '배관 샤프트(화장실 뒤)'로 떼어 냄.
FIX1214_STAIR_FL = FL('2F', '10F'); FIX1214_WEDGE_FL = FL('2F', '17F')
def fix_1214(f, c, out):
    if f in FIX1214_STAIR_FL:
        for T in (lambda g: g, MX):
            zone = T(R(3.9, 30.9, 10.6, 46.1))
            for r in out:
                if r.get('outdoor') or r.get('nowalk'): continue
                if r['geom'].area > 1 and r['geom'].difference(zone).area < 0.5:
                    r.update(name='설비·창고(계단 옆 — 사람 안 감)', cat='store', nowalk=True, door_to=[], use='계단 옆 막힌 칸(12/14: 통로에 안 닿아 매장 불가)')
    if f in FIX1214_WEDGE_FL:
        add = []
        for T in (lambda g: g, MX):
            zone = T(R(9.0, 72.6, 15.21, 90))
            for r in out:
                if r.get('outdoor') or r.get('nowalk') or r.get('cat') in ('shaft', 'ev'): continue
                cut = r['geom'].intersection(zone)
                if cut.area > 0.3 and r['geom'].area - cut.area <= 3 and f == '17F':   # 17층 동: 남자 화장실 넓힌 뒤 바 조각이 쐐기에만 남음(12/14 21:18) → 통째로 막음
                    r.update(name='막음(화장실 뒤 배관 샤프트)', cat='store', nowalk=True, door_to=[]); continue
                if cut.area > 0.3 and r['geom'].area - cut.area > 3:
                    r['geom'] = clean(r['geom'].difference(zone), 1); add.append(cut)
            if add:
                g = unary_union([q for q in add]).buffer(0); add = []
                if g.area > 0.3: out.append(dict(name='막음(화장실 뒤 배관 샤프트)', cat='store', geom=g, nowalk=True, door_to=[]))
    if f in ('8F', '9F', '10F'):   # ③ 짧은 휴게 안쪽 자투리 매장(10~15 ㎡ — 문이 직원 휴게 안으로만, 동쪽은 거울이 아니라 1.2 m도 안 남) → 짧은 휴게에 합침
        for side, T in (('서', lambda g: g), ('동', MX)):
            zone = T(R(4.4, 65.9, 9.6, 73.0))
            rest = [r for r in out if r.get('name') == f'짧은 휴게({side})']
            if not rest: continue
            for r in list(out):
                if r.get('cat') in ('shop', 'fnb') and not r.get('outdoor') and r['geom'].area < 30 and r['geom'].difference(zone).area < 0.5:
                    rest[0]['geom'] = unary_union([rest[0]['geom'], r['geom']]).buffer(0.01).buffer(-0.01); out.remove(r)
    return out
def rooms(f, c):
    if f in OVR['floors']:
        out = ovr_rooms(f, c)
        if f in WALL_FL: out = wall_roles(f, out)
        return out
    out = _rooms_base(f, c)
    if f in STAFF_HALL_FL: out = staff_split(f, c, out)
    if f in STAFF_EV_FL: out = shop_back_store(f, c, out)
    out = family_split(f, c, out)   # 맨 끝에 붙임(다른 방 번호 그대로)
    out = fix_1214(f, c, out)
    if f in WALL_FL: out = wall_roles(f, out)
    if f == '14F':   # 직원 쉬는 곳 위아래 두 군데(광수 16:57): 지하 1층 = 아래층(지하1~10층) 직원, 14층 = 11~17층 직원
        for r in out:
            if r.get('cat') == 'staff': r['use'] = r['name'] + ' — 11~17층 직원용(아래층 직원은 지하 1층 직원 시설)'
    return out
