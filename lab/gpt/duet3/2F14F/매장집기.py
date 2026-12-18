# 12-나 — 1~10층 손님 매장에 집기·상품을 넣는다 (할일.md 12번 나, Duet3). a19 코드는 안 고침, 읽기만.
# 실행: python3 lab/gpt/duet3/2F14F/매장집기.py 1F 2F ... (빈칸이면 1F~10F 전부)
# 좌표 = 평면 m (x 동+, y 북+). 게임 X = 260 + x, Z = 18 − y. 집기 방향 face = 앞면(손님 쪽)이 보는 쪽(평면 각도, 동=0°, 북=90°).
#   게임 회전 rotY = atan2(fx, −fy) : 집기의 앞(+Z 쪽)이 그 방향을 보게 돌린 값.
# 자료: docs/doan/실제브랜드_진열표.json·인테리어_1217.md·제품목록_1217.md (origin/main), a19/retail/매장_브랜드표.json,
#       a19/report/data/fashion_proof_qa.json(1~6층 a19 상품 수), 2F14F/<층>/plan_<층>.json(12-가 새 평면)
import json, math, os, sys, re, subprocess, zlib
ARGS = sys.argv[1:]
sys.argv = ['x']
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
import 재조립 as R
import numpy as np
import shapely
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely.ops import unary_union, linemerge
from shapely import affinity
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly
plt.rcParams['font.family'] = R.plt.rcParams['font.family'] if hasattr(R, 'plt') else plt.rcParams['font.family']
plt.rcParams['axes.unicode_minus'] = False
ROOT = R.R
A19 = os.path.join(ROOT, 'lab/gpt/a19')

def gshow(p):
    try: return subprocess.check_output(['git', '-C', ROOT, 'show', 'origin/main:' + p]).decode()
    except Exception: return open('/tmp/brand/' + os.path.basename(p), encoding='utf-8').read()
TABLE = json.loads(gshow('docs/doan/실제브랜드_진열표.json'))
PRODMD = gshow('docs/doan/실제브랜드_제품목록_1217.md')
BTAB = json.load(open(os.path.join(A19, 'retail/매장_브랜드표.json'), encoding='utf-8'))['brands']
QA = json.load(open(os.path.join(A19, 'report/data/fashion_proof_qa.json'), encoding='utf-8'))

# ───── 집기 사전 (가로 w × 깊이 d × 높이 h, m) : 진열표 1장 + 더한 것(추정)
LIB = {k: dict(w=v['w'], d=v['d'], h=v['h'], cap=v.get('cap', {}), src='진열표') for k, v in TABLE['집기'].items()}
def add(k, w, d, h, cap=None, src='추정'): LIB[k] = dict(w=w, d=d, h=h, cap=cap or {}, src=src)
add('진열장(유리)', 1.2, 0.6, 1.0, {'소품': 24}); add('벽장(유리)', 1.2, 0.5, 2.4, {'소품': 36}); add('시계진열장', 1.2, 0.6, 1.0, {'시계': 30})
add('상담석', 1.6, 1.4, 0.74); add('셀프계산대', 0.9, 0.7, 0.95); add('포스대', 1.2, 0.6, 0.95); add('도난방지기둥', 0.35, 0.12, 1.5); add('작은창고칸', 1.5, 1.2, 2.4, {'여벌 상자': 20}); add('창고칸', 2.4, 1.8, 2.4, {'여벌 상자': 40})
add('부엌장면', 3.6, 2.4, 2.2, {'대형가전': 4}); add('거실장면', 3.0, 3.0, 1.0, {'TV': 1, '소품': 6}); add('침실장면', 2.4, 2.6, 1.0, {'침구': 4, '집옷': 12})
add('청소기시험바닥', 1.5, 2.0, 0.02, {'청소기': 3}); add('수선대', 1.8, 0.8, 0.9); add('발측정기', 0.8, 0.8, 1.2); add('유니폼새김대', 1.8, 0.7, 0.95)
add('화면', 2.0, 0.15, 1.2); add('화분', 0.6, 0.6, 1.5); add('앉는자리', 1.8, 0.6, 0.45); add('사람조립대', 1.2, 0.6, 0.9, {'부품통': 24})
add('러닝상담대', 1.4, 0.8, 0.74); add('침대전시', 2.2, 1.8, 0.6, {'침구': 6}); add('소파세트', 2.4, 1.0, 0.8, {'소파': 1})
add('식탁세트', 1.8, 1.6, 0.75, {'식탁': 1}); add('책장벽', 0.9, 0.35, 2.1, {'책': 180}); add('책평대', 1.5, 0.9, 0.8, {'책': 60})
add('4인탁자', 1.7, 1.4, 0.74, {'좌석': 4}); add('2인탁자', 0.8, 1.5, 0.74, {'좌석': 2}); add('벽쪽2인석', 1.2, 1.4, 0.74, {'좌석': 2})
add('주문대', 2.4, 0.7, 1.0); add('쇼케이스', 1.8, 0.8, 1.2, {'디저트': 40}); add('악기벽', 1.2, 0.45, 2.2, {'악기': 6}); add('놀이매트', 3.0, 3.0, 0.05)
add('휠체어탈의실', 1.6, 1.8, 2.3)
LIB['탈의실']['h'] = 2.3
# 쓰임: wall=벽에 붙임 / center=가운데 / low=입구 쪽 낮은 것 / front=쇼윈도
WALL = {'벽행거', '벽행거(패딩)', '벽선반', '신발벽', '벽곤도라', '벽타공판', '벽선반(가방)', 'TV벽', '냉장고줄', '세탁건조탑', '벌크브릭벽', '인형벽',
        '벽장(유리)', '화면', '책장벽', '악기벽', '부엌장면', '벽쪽2인석', '쇼케이스'}
FRONT = {'마네킹받침', '모형받침'}
ROWABLE = {'양면곤도라', '일자행거', '평대', '평대(소품)', '책평대', '신발평대', '펜대', '진열장(유리)', '시계진열장', '이단평대(소품)'}
GROUP_COL = dict(wall='#5a5a5a', center='#3d6fb6', low='#6fc4d6', fit='#8e6bbf', counter='#d0393b', front='#2e9d55', special='#e08a2c', store='#a08a5a')

def group_of(t):
    if t in FRONT or t == '도난방지기둥': return 'front'
    if t in ('계산대', '셀프계산대', '주문대', '포스대'): return 'counter'
    if t in ('창고칸', '작은창고칸'): return 'store'
    if t in ('탈의실', '휠체어탈의실'): return 'fit'
    if t == '창고칸': return 'store'
    if t in WALL: return 'wall'
    if t in ('수선대', '발측정기', '유니폼새김대', '러닝상담대', '사람조립대', '꾸미기대', '청소기시험바닥', '거실장면', '침실장면', '화분', '앉는자리', '놀이매트', '상담탁자', '상담석'):
        return 'special'
    return 'low' if LIB[t]['h'] <= 0.9 else 'center'

# ───── 실제 브랜드 14곳 (할일 12-나 2)
REALCAT = {'올리브영': 'cos', '무신사 스탠다드': 'apparel', '유니클로': 'apparel', '리바이스': 'apparel', '나이키': 'apparel', '아디다스': 'apparel',
           '뉴발란스': 'apparel', '노스페이스': 'apparel', '뉴발란스키즈': 'apparel', '레고': 'toy', '자주': 'living', '삼성스토어': 'bigapp',
           'LG베스트샵': 'bigapp', '아트박스': 'stationery'}
# 방 번호가 아니라 (층, 방 이름)으로 찾음 — 평면을 다시 돌려 번호가 바뀌어도 안 빗나감(부계정 12/18: 10F-23→25로 바뀌어 아트박스가 빠졌던 일)
REAL_NAME = {('4F', '영패션 편집숍(앵커)'): '무신사 스탠다드', ('4F', '영패션 1'): '유니클로', ('4F', '캐주얼 2'): '리바이스', ('4F', '영패션 3'): '올리브영',
             ('5F', '스포츠 1'): '나이키', ('5F', '골프 2'): '아디다스', ('5F', '스포츠 3'): '뉴발란스', ('5F', '스포츠 2'): '노스페이스',
             ('6F', '완구 큰 매장(앵커)'): '레고', ('6F', '아동 신발'): '뉴발란스키즈', ('8F', '인테리어 소품'): '자주',
             ('9F', '가전·IT 체험관(통합, 중정 다리 앞)'): '삼성스토어', ('9F', 'IT 1'): 'LG베스트샵', ('10F', '문구'): '아트박스'}
SUB_NAME = {('6F', '완구 큰 매장(앵커)'): 60, ('6F', '아동 신발'): 165}   # 큰 매장 안 한 구역(㎡). 나머지는 원래 가상 브랜드 그대로
assert len(set(REAL_NAME.values())) == 14 == len(REALCAT)
TROW = {m['이름'].replace('(JAJU)', ''): m for m in TABLE['매장']}
FILE = {'무신사 스탠다드': '무신사스탠다드', '삼성스토어': '삼성스토어', 'LG베스트샵': 'LG베스트샵'}
# 인테리어_1217.md 3장(확인·추정 표시는 그 파일 그대로) + 4장 못 찾은 것 더 찾은 결과(12/17 Duet3)
INTERIOR = {
 '올리브영': dict(벽='#FFFFFF 흰색', 바닥='#E9E9E6 타일', 천장='흰색 + 5000K 밝은 줄 조명', 조명='5000K', 포인트='연두 #9BCE26, 칸마다 이름판 조명', 근거='추정(색값) · 확인(일반 매장 = 촘촘한 진열)'),
 '유니클로': dict(벽='#F7F5F0 흰색·베이지', 바닥='밝은 나무 #D9C7A8', 천장='흰색', 조명='4000K', 포인트='봉 은색, 셀프 계산대', 근거='확인(흰색과 베이지, 셀프 계산대, 휠체어 피팅룸) · 추정(색값)'),
 '무신사 스탠다드': dict(벽='#F2F2F0', 바닥='콘크리트 회색 #A9A9A6', 천장='노출 회색(추정)', 조명='4000K(추정)', 포인트='봉·틀 검정 #1E1E1E', 근거='확인(회색 바닥 = 무신사 스탠다드 구역, 피팅룸은 계산대 둘레) · 추정(색값)'),
 '리바이스': dict(벽='콘크리트 미장 #CFCBC4', 바닥='넓은 나무 #B08D62', 천장='노출(추정)', 조명='3500K(추정)', 포인트='검은 철 #2A2A2A 파이프 봉, 빨강은 글자 간판만', 근거='확인(걸린 청바지 벽, 가운데 수선대, 넓은 피팅룸) · 추정(색값)'),
 '나이키': dict(벽='솔질 금속 #B9BCBE + 흰색', 바닥='매끈한 콘크리트 #9C9C9A', 천장='검정 노출 + 줄 조명', 조명='4000K', 포인트='신발벽 6 m + 큰 화면 1', 근거='확인(금속 재질, 큰 화면, 파노라마 신발벽) · 추정(색값)'),
 '아디다스': dict(벽='운동 구역 흰 벽 / 오리지널스 밝은 나무 #C9AE88', 바닥='운동 #8F9396 회색 / 오리지널스 나무', 천장='흰색(추정)', 조명='4000K(추정)', 포인트='검정 봉, 바닥 색으로 두 구역 나눔', 근거='확인(운동·오리지널스 두 구역, 발 재는 기계, 유니폼 새기는 자리) · 추정(색값)'),
 '뉴발란스': dict(벽='회색 단계 #E4E4E2 #C9CBCB #A7AAAB #7F8385 #55595C', 바닥='물들인 나무 #9A948A', 천장='길게 늘어선 얇은 판', 조명='3500~4000K(추정)', 포인트='산화 알루미늄 진열장, 빨강 #B3202A 조금, 가죽 의자 #8A6F57', 근거='확인(회색 약 10가지 + 빨강, 알루미늄 진열장, 얇은 판 천장) · 추정(색값)'),
 '뉴발란스키즈': dict(벽='회색 단계 #E4E4E2 #C9CBCB #A7AAAB', 바닥='물들인 나무 #9A948A', 천장='길게 늘어선 얇은 판', 조명='4000K(추정)', 포인트='모서리 둥글게, 빨강 #B3202A 조금', 근거='확인(뉴발란스와 같은 재질) · 추정(둥근 모서리·색값)'),
 '노스페이스': dict(벽='#3B3E40 짙은 회색', 바닥='나무 #A98B63', 천장='검정 노출(추정)', 조명='3500K(추정)', 포인트='바위 느낌 받침 #77736B, 화분 2 + 앉는 자리', 근거='추정(벽·바닥 재질: 12/17 Duet3가 다시 찾았으나 기사에 재질 없음 — 롯데월드몰 메가스토어 기사는 "신발 구역을 보통 매장의 약 2배"만 확인)'),
 '레고': dict(벽='노랑 #F6C800 + 흰 선반', 바닥='#EDEAE3', 천장='흰색(추정)', 조명='4000K(추정)', 포인트='투명 통 낱개 브릭 벽, 작은 사람 조립대', 근거='확인(낱개 브릭 통 벽, 사람 조립대, 모형 전시) · 추정(색값)'),
 '자주': dict(벽='#F5F1E8', 바닥='#DCCFB8', 천장='흰색(추정)', 조명='3000K(추정)', 포인트='나무 #CDB38B, 장면 2개(침실 한쪽·부엌 한쪽)', 근거='확인(집처럼 꾸민 장면, 옷 앞쪽) · 추정(색값) · 상품 가짓수는 다시 찾아도 못 찾음'),
 '삼성스토어': dict(벽='#F4F5F6', 바닥='#CFC8BC', 천장='흰색(추정)', 조명='4000K(추정)', 포인트='모바일 탁자 밝은 나무, 부엌 장면 1 + 거실 장면 1 + 상담탁자 2', 근거='확인(모바일·가전 두 구역, 입구 큰 TV) · 추정(색값)'),
 'LG베스트샵': dict(벽='#E9E3D8', 바닥='#A88B6A 나무 + 짙은 회색 #4A4A4A', 천장='흰색(추정)', 조명='3500K(추정)', 포인트='절반 = 부엌·세탁 장면, 청소기 시험 바닥 1.5×2 m, 상담탁자 3', 근거='확인(절반 고급 가전, 입구 대표 TV, 청소기 시험 바닥) · 추정(색값)'),
 '아트박스': dict(벽='흰색 + 원색 상품', 바닥='#E6E2DA', 천장='흰색(추정)', 조명='4000K(추정)', 포인트='걸이판 벽 위주, 입구 키링 벽', 근거='확인(키링·블라인드 상자·스티커 앞세움) · 추정(색값) · 상품 가짓수는 다시 찾아도 못 찾음'),
}
MORE_FOUND = [
 ('유니클로 광복점 피팅룸 수', '확인: 롯데 아쿠아몰(광복) 매장 1,100㎡, 피팅룸 12 → 21개, 계산대 8 → 12대(셀프 늘림). 1,100 ÷ 21 ≈ 52㎡에 1칸(계산) — 명동 60㎡와 비슷', 'biz.newdaily.co.kr/site/data/html/2026/05/08/2026050800168.html'),
 ('노스페이스 벽·바닥 재질', '못 찾음: 롯데월드몰 메가스토어 기사에 재질 없음. 신발 구역이 보통 매장의 약 2배라는 것만 확인 → 신발벽을 진열표보다 줄이지 않음', 'koreaherald.com/article/10730878'),
 ('무신사 용산 매장 넓이', '못 찾음: 용산 메가스토어 기사에 넓이 없음(성수 약 2,000평은 다른 매장). 바닥 색으로 두 매장을 나눈다는 것은 확인', 'viva100.com/article/20251210500897'),
 ('자주·아트박스 매장당 상품 가짓수', '못 찾음(검색 2번, 공개 자료 없음) → 개수는 집기 칸 수로 계산', '-'),
]

# ───── 가상 브랜드(매장_브랜드표) · a19 상품 수
def vbrand(fl, name):
    base = re.sub(r'·서쪽 칸$', '', name)
    for b in BTAB:
        if b['층'] == fl and (b['지금이름'] == base or b['지금이름'].startswith(base.split('(')[0]) and base.startswith('가전·IT')):
            return b
    return None
def a19count(fl, vb, name):
    q = QA.get(fl, {}).get('items_by_store', {})
    return q.get(vb) if vb in q else q.get(name)

# ───── 매장 종류 → 집기 묶음 (a19 매장이 쓰던 종류를 진열표 크기로)
TPL = {
 'apparel': dict(wall=['벽행거', '벽선반'], center=['일자행거', '평대', '사방행거'], low=['이단평대'], fit=60, man=True, goods='옷'),
 'lux': dict(wall=['벽장(유리)', '벽선반(가방)'], center=['진열장(유리)', '일자행거'], low=['진열장(유리)'], fit=80, man=True, extra=['상담석'], goods='명품'),
 'jew': dict(wall=['벽장(유리)'], center=['시계진열장', '진열장(유리)'], low=['진열장(유리)'], fit=0, man=False, extra=['상담석', '상담석'], goods='주얼리·시계'),
 'shoes': dict(wall=['신발벽'], center=['신발평대', '신는의자'], low=['신발평대'], fit=0, man=True, goods='신발'),
 'bags': dict(wall=['벽선반(가방)'], center=['진열장(유리)', '평대(소품)'], low=['평대(소품)'], fit=0, man=True, goods='가방'),
 'cos': dict(wall=['벽곤도라'], center=['시연대', '평대(소품)'], low=['평대(소품)'], fit=0, man=False, goods='화장품'),
 'toy': dict(wall=['벽곤도라', '인형벽'], center=['양면곤도라', '놀이탁자', '끝매대'], low=['평대(소품)'], fit=0, man=False, goods='장난감'),
 'play': dict(wall=['벽곤도라'], center=['놀이매트', '놀이탁자'], low=[], fit=0, man=False, goods='놀이'),
 'living': dict(wall=['벽곤도라'], center=['평대(소품)', '양면곤도라'], low=['이단평대(소품)'], fit=0, man=False, goods='생활 소품'),
 'bedding': dict(wall=['벽선반'], center=['침대전시', '평대'], low=['평대'], fit=0, man=False, goods='침구'),
 'furniture': dict(wall=['벽곤도라'], center=['소파세트', '식탁세트', '침대전시'], low=[], fit=0, man=False, extra=['상담탁자'], goods='가구'),
 'bigapp': dict(wall=['냉장고줄', '세탁건조탑', 'TV벽'], center=['체험대'], low=[], fit=0, man=False, extra=['상담탁자'], goods='가전'),
 'smallapp': dict(wall=['벽곤도라', 'TV벽'], center=['체험대', '평대(소품)'], low=['평대(소품)'], fit=0, man=False, extra=['상담탁자'], goods='가전·IT'),
 'books': dict(wall=['책장벽'], center=['책평대'], low=['책평대'], fit=0, man=False, goods='책'),
 'stationery': dict(wall=['벽타공판', '벽곤도라'], center=['펜대', '평대(소품)'], low=['평대(소품)'], fit=0, man=False, goods='문구'),
 'pets': dict(wall=['벽곤도라'], center=['양면곤도라', '평대(소품)'], low=['평대(소품)'], fit=0, man=False, goods='반려동물 용품'),
 'hobby': dict(wall=['악기벽', '벽곤도라'], center=['체험대', '평대(소품)'], low=['평대(소품)'], fit=0, man=False, goods='취미·악기'),
 'fnb': dict(wall=['벽쪽2인석'], center=['4인탁자', '2인탁자'], low=[], fit=0, man=False, goods='좌석', counter='주문대'),
 'cafe': dict(wall=['벽쪽2인석', '쇼케이스'], center=['2인탁자', '4인탁자'], low=[], fit=0, man=False, goods='좌석', counter='주문대'),
 'popup': dict(wall=['벽곤도라'], center=['평대(소품)', '이단평대(소품)'], low=['이단평대(소품)'], fit=0, man=True, goods='팝업 상품'),
 'lounge': dict(wall=[], center=['상담탁자'], low=[], fit=0, man=False, goods='상담', counter='계산대'),
}
# 방 이름과 브랜드표 업종이 다를 때 브랜드표를 따름 (팀장 결정 12/18: SACQUELLE 3F-10 = 브랜드표 '여성 핸드백')
BRANDCAT = {'SACQUELLE': 'bags'}
def cat_of(k, n):
    if k == 'fnb': return 'cafe' if '카페' in n else 'fnb'
    if k == 'jew' or '주얼리' in n: return 'jew'
    if k == 'cos' or '화장품' in n: return 'cos'
    if k == 'popup' or '팝업' in n: return 'popup'
    if k == 'lounge': return 'lounge'
    if '해외 명품 F' in n: return 'shoes'
    if k == 'lux' and '잡화' in n: return 'bags'
    if k == 'lux': return 'lux'
    for key, c in (('슈즈', 'shoes'), ('신발', 'shoes'), ('핸드백', 'bags'), ('완구', 'toy'), ('체험', 'play'), ('침구', 'bedding'), ('가구', 'furniture'),
                   ('대형 가전', 'bigapp'), ('주방 가전', 'bigapp'), ('가전', 'smallapp'), ('IT', 'smallapp'), ('모바일', 'smallapp'), ('서점', 'books'),
                   ('문구', 'stationery'), ('반려', 'pets'), ('취미', 'hobby'), ('그릇', 'living'), ('주방', 'living'), ('인테리어', 'living')):
        if key in n: return c
    return 'apparel'

# ───── 제품목록_1217 표 읽기
PROD = {}
cur = None
for ln in PRODMD.splitlines():
    m = re.match(r'## (.+?) \(', ln)
    if m: cur = m.group(1).replace('(JAJU)', '').strip(); PROD[cur] = []; continue
    if cur and ln.startswith('|') and not ln.startswith('|---') and '제품 |' not in ln and '제품|' not in ln:
        c = [x.strip() for x in ln.strip('|').split('|')]
        if len(c) >= 2 and c[0] not in ('제품', ''): PROD[cur].append(c)

# ───── 기하 도우미
def mp(polys): return unary_union([Polygon(p[0], p[1:]) for p in polys]).buffer(0)
def big(g): return max(R.parts(g), key=lambda p: p.area) if not g.is_empty else g
def rect(cx, cy, fx, fy, w, d):
    tx, ty = -fy, fx
    return Polygon([(cx + tx * w / 2 + fx * d / 2, cy + ty * w / 2 + fy * d / 2), (cx - tx * w / 2 + fx * d / 2, cy - ty * w / 2 + fy * d / 2),
                    (cx - tx * w / 2 - fx * d / 2, cy - ty * w / 2 - fy * d / 2), (cx + tx * w / 2 - fx * d / 2, cy + ty * w / 2 - fy * d / 2)])

class Shop:
    def __init__(s, fl, sid, name, kind, g, door, cor, extra_keep=None):
        s.fl, s.id, s.name, s.kind, s.g = fl, sid, name, kind, big(g)
        s.area = s.g.area
        s.cor = cor
        s.fx = []      # 놓인 집기
        s.log = []
        s.keep = []
        x, y, w = door['x'], door['y'], door['w']
        L_ = math.hypot(door.get('dx', 1), door.get('dy', 0)) or 1
        ux, uy = door.get('dx', 1) / L_, door.get('dy', 0) / L_
        nx, ny = -uy, ux
        if not s.g.buffer(0.02).contains(Point(x + nx * 0.5, y + ny * 0.5)): nx, ny = -nx, -ny
        s.door = dict(x=x, y=y, w=w, ux=ux, uy=uy, nx=nx, ny=ny)
        s.din = Point(x + nx * 0.8, y + ny * 0.8)
        # 입구 비움: 문 폭 + 0.6 × 깊이 2.0 (입구 1.5 m 안 + 0.5)
        kd = 2.0 if g.area >= 60 else 1.4   # 작은 팝업(약 38㎡, 깊이 4 m): 입구 앞 1.4 m만 비움(1.2 m 길보다 넓게)
        s.keep.append(('입구 앞 비움', rect(x + nx * kd / 2, y + ny * kd / 2, nx, ny, w + 0.6, kd)))
        for k in (extra_keep or []): s.keep.append(k)
        bd = s.g.exterior
        fr = bd.intersection(cor.buffer(0.6)) if cor is not None else LineString()
        s.front = fr
        s.walls = []
        wl = bd.difference(fr.buffer(0.35)) if not fr.is_empty else bd
        for _, kg in s.keep: wl = wl.difference(kg.buffer(0.3))
        wl = linemerge(wl) if wl.geom_type == 'MultiLineString' else wl
        s.walls = [p for p in R.parts(wl) if p.geom_type == 'LineString' and p.length > 0.8]
    def drop(s, f):
        """집기를 빼면 그 집기 앞 비움도 같이 없앰(남은 빈 띠가 다른 집기를 막지 않게)."""
        s.fx.remove(f)
        if f.get('keep') is not None: s.keep = [k for k in s.keep if k[1] is not f['keep']]
    def occ(s): return unary_union([f['g'] for f in s.fx] + [f['zone'] for f in s.fx if f.get('zone') is not None])
    def ok_rect(s, r, gap=0.02):
        if not s.g.buffer(0.02).contains(r): return False
        for _, kg in s.keep:
            if r.intersects(kg): return False
        for f in s.fx:
            if r.distance(f['g']) < gap or (f.get('zone') is not None and r.intersects(f['zone'])): return False
        return True
    def put(s, t, r, fx_, fy_, cx, cy, zone=None, label='', extra=None):
        d = dict(t=t, g=r, fx=fx_, fy=fy_, x=cx, y=cy, w=LIB[t]['w'], d=LIB[t]['d'], h=LIB[t]['h'], grp=group_of(t), label=label, zone=zone)
        if extra: d.update(extra)
        s.fx.append(d); return d
    # 벽을 따라 w 폭 칸 찾기 (등뒤 = 벽, 앞 = 매장 안)
    def wall_slots(s, w, d, step=0.15):
        out = []
        for run in s.walls:
            L = run.length; t0 = 0.05
            while t0 + w <= L - 0.05:
                p0, p1 = run.interpolate(t0), run.interpolate(t0 + w)
                cx, cy = (p0.x + p1.x) / 2, (p0.y + p1.y) / 2
                ch = math.hypot(p1.x - p0.x, p1.y - p0.y)
                if ch > w - 0.12:
                    tx, ty = (p1.x - p0.x) / ch, (p1.y - p0.y) / ch
                    seg = shapely.ops.substring(run, t0, t0 + w)
                    if seg.distance(Point(cx, cy)) < 0.14:
                        nx_, ny_ = -ty, tx
                        if not s.g.contains(Point(cx + nx_ * 0.3, cy + ny_ * 0.3)): nx_, ny_ = -nx_, -ny_
                        off = 0.04 + max(0, max(Point(c).distance(LineString([p0, p1])) for c in seg.coords))
                        out.append((t0, run, cx + nx_ * (off + d / 2), cy + ny_ * (off + d / 2), nx_, ny_, off))
                t0 += step
        return out
    def put_wall(s, t, prefer=None, clear=0.0, label='', extra_depth=0.0, keep_open=False):
        L = LIB[t]; w, d = L['w'], L['d'] + extra_depth
        best = None; cands = []
        for (t0, run, cx, cy, nx_, ny_, off) in s.wall_slots(w, d):
            r = rect(cx, cy, nx_, ny_, w, d)
            if not s.ok_rect(r): continue
            fr_clear = rect(cx + nx_ * (d / 2 + clear / 2), cy + ny_ * (d / 2 + clear / 2), nx_, ny_, w, clear) if clear else None
            if fr_clear is not None and (not s.g.buffer(0.02).contains(fr_clear) or any(fr_clear.intersects(f['g']) for f in s.fx)): continue
            sc = prefer(cx, cy) if prefer else 0
            cands.append((sc, r, cx, cy, nx_, ny_, fr_clear))
            if best is None or sc < best[0]: best = (sc, r, cx, cy, nx_, ny_, fr_clear)
        if not best: return None
        if keep_open:   # 계산대: 놓은 뒤에도 매장 바닥이 한 덩어리(1.2 m 길)로 남는 자리만
            best = None
            occ0 = unary_union([f['g'] for f in s.fx] + [f['zone'] for f in s.fx if f.get('zone') is not None]) if s.fx else Polygon()
            for c in sorted(cands, key=lambda c: c[0]):
                free = s.g.difference(occ0.union(c[1])).buffer(-0.6)
                big_parts = [q for q in R.parts(free) if q.area > 1.5]
                if len(big_parts) > 1: continue
                # Duet D5(12/19): 남는 바닥이 '입구 쪽' 덩어리여야 함 — 입구 옆 작은 주머니만 남기고 안쪽을 막는 자리(7F-40) 금지
                tot = sum(q.area for q in R.parts(free))
                door_side = sum(q.area for q in R.parts(free) if q.distance(s.din) < 0.3)
                if tot > 0 and door_side < 0.85 * tot: continue
                best = c; break
            if not best: return None
        _, r, cx, cy, nx_, ny_, fc = best
        if extra_depth:   # 계산대: 앞 0.7만 계산대, 뒤 0.9 = 직원 길
            body = rect(cx + nx_ * (d / 2 - L['d'] / 2), cy + ny_ * (d / 2 - L['d'] / 2), nx_, ny_, w, L['d'])
            staff = rect(cx - nx_ * (L['d'] / 2), cy - ny_ * (L['d'] / 2), nx_, ny_, w, extra_depth)
            f = s.put(t, body, nx_, ny_, cx + nx_ * (d / 2 - L['d'] / 2), cy + ny_ * (d / 2 - L['d'] / 2), zone=staff, label=label)
        else:
            f = s.put(t, r, nx_, ny_, cx, cy, label=label)
        if fc is not None:
            s.keep.append((t + ' 앞 비움', fc))
            if f is not None: f['keep'] = fc
        return f
    def dd(s, x, y): return math.hypot(x - s.door['x'], y - s.door['y'])
    def maxd(s): return max(s.dd(*c) for c in s.g.exterior.coords)
    def axis(s):
        mr = s.g.minimum_rotated_rectangle; c = list(mr.exterior.coords)
        e = [(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) for i in range(2)]
        a, b = sorted(e, key=lambda v: -math.hypot(*v))
        L_ = math.hypot(*a); return (a[0] / L_, a[1] / L_)
    def put_center(s, t, target, gap=1.2, label='', near=None):
        L = LIB[t]; w, d = L['w'], L['d']
        inner = s.g.buffer(-gap)
        if inner.is_empty: return None
        ax_, ay_ = s.axis()
        oris = [(ay_, -ax_), (-ay_, ax_), (ax_, ay_), (-ax_, -ay_)]
        x0, y0, x1, y1 = inner.bounds
        xs, ys = np.arange(x0, x1 + 0.01, 0.3), np.arange(y0, y1 + 0.01, 0.3)
        if len(xs) * len(ys) == 0: return None
        X, Y = np.meshgrid(xs, ys); X, Y = X.ravel(), Y.ravel()
        pts = shapely.points(X, Y); m = shapely.contains(inner, pts); X, Y = X[m], Y[m]
        if len(X) == 0: return None
        occb = unary_union([f['g'].buffer(gap, join_style=2) for f in s.fx] + [f['zone'] for f in s.fx if f.get('zone') is not None]
                           + [kg for _, kg in s.keep])
        lowmax = L['h'] <= 0.9 or t in FRONT
        dpt = Point(s.door['x'], s.door['y'])
        # 줄 잇기: 같은 집기를 끝과 끝을 붙여 한 줄(최대 4개)로 — 실제 매장처럼 곤도라·행거·평대가 줄로 섬
        if (t in ROWABLE or t == '끝매대') and near is None:
            rows = {}
            for f in s.fx:
                if (f['t'] == t or (t == '끝매대' and f['t'] == '양면곤도라')) and f.get('row') is not None: rows.setdefault(f['row'], []).append(f)
            bestr = None
            for rid, fs in rows.items():
                if len(fs) >= (8 if w < 1.0 else 5): continue
                if t == '끝매대' and any(f['t'] == '끝매대' for f in fs) and len([f for f in fs if f['t'] == '끝매대']) >= 2: continue
                others = unary_union([f['g'].buffer(gap, join_style=2) for f in s.fx if f.get('row') != rid] + [f['zone'] for f in s.fx if f.get('zone') is not None]
                                     + [kg for _, kg in s.keep])
                mine = unary_union([f['g'] for f in fs])
                for f in fs:
                    tx, ty = -f['fy'], f['fx']
                    for sg in (1, -1):
                        if t == '끝매대':   # 줄 끝에 가로로: 앞면이 줄 밖을 봄
                            if f['t'] == '끝매대': continue
                            off = f['w'] / 2 + d / 2 + 0.02; ox, oy = sg * tx, sg * ty
                        else:
                            off = f['w'] / 2 + w / 2; ox, oy = f['fx'], f['fy']
                        x, y = f['x'] + sg * tx * off, f['y'] + sg * ty * off
                        r = rect(x, y, ox, oy, w, d)
                        if not r.within(inner) or (not others.is_empty and r.intersects(others)) or r.intersection(mine).area > 1e-4: continue
                        if not lowmax and r.distance(dpt) < 3.0: continue
                        sc = abs(s.dd(x, y) - target)
                        if bestr is None or sc < bestr[0]: bestr = (sc, r, x, y, ox, oy, rid)
            if bestr:
                _, r, x, y, a, b, rid = bestr
                return s.put(t, r, a, b, x, y, label=label, extra=dict(row=rid))
        if t == '끝매대': return None   # 끝매대는 줄 끝에만(혼자 서지 않음)
        cen = [f for f in s.fx if f['grp'] in ('center', 'low', 'special')]
        best = None
        for (fx_, fy_) in oris[:2] if abs(w - d) > 0.05 else oris[:1]:
            rs = np.array([rect(x, y, fx_, fy_, w, d) for x, y in zip(X, Y)])
            ok = shapely.within(rs, inner)
            if not occb.is_empty: ok &= ~shapely.intersects(rs, occb)
            if not lowmax: ok &= shapely.distance(rs, dpt) >= 3.0
            idx = np.nonzero(ok)[0]
            if len(idx) == 0: continue
            occa = unary_union([f['g'] for f in s.fx]) if s.fx else None
            gapd = shapely.distance(rs[idx], occa) if occa is not None else np.full(len(idx), 3.0)
            for i, gd_ in zip(idx, gapd):
                x, y = X[i], Y[i]
                dd = s.dd(x, y)
                sc = 0.25 * abs(dd - target) + min(gd_, 4.0)   # 촘촘히: 이미 놓인 집기에서 1.2 m 띄운 줄로
                if near is not None: sc = math.hypot(x - near[0], y - near[1])
                if best is None or sc < best[0]: best = (sc, rs[i], x, y, fx_, fy_)
        if not best: return None
        _, r, x, y, fx_, fy_ = best
        # 앞면은 입구 쪽을 보게
        if (s.door['x'] - x) * fx_ + (s.door['y'] - y) * fy_ < 0 and abs(w - d) > 0.05: fx_, fy_ = -fx_, -fy_
        s.nrow = getattr(s, 'nrow', 0) + 1
        return s.put(t, rect(x, y, fx_, fy_, w, d), fx_, fy_, x, y, label=label, extra=dict(row=s.nrow if t in ROWABLE else None))
    def put_gates(s, cat):
        """옷·신발·가방·화장품 매장 입구 양옆 도난 방지 기둥(문 폭 끝 바로 안쪽, 입구 비움 밖)."""
        if cat not in ('apparel', 'shoes', 'bags', 'cos', 'sports'): return
        d = s.door; got = 0
        for sg in (1, -1):
            o = d['w'] / 2 + 0.3 + 0.2
            x, y = d['x'] + sg * d['ux'] * o + d['nx'] * 0.35, d['y'] + sg * d['uy'] * o + d['ny'] * 0.35
            r = rect(x, y, d['nx'], d['ny'], 0.35, 0.12)
            if s.ok_rect(r, 0.3): s.put('도난방지기둥', r, d['nx'], d['ny'], x, y, label='입구 도난 방지'); got += 1
        if got < 2: s.log.append(f'도난 방지 기둥 2 → {got}(문 옆이 바로 벽 끝·쇼윈도)')
    def put_front(s, t, label=''):
        L = LIB[t]; w, d = L['w'], L['d']
        if s.front.is_empty: return None
        best = None
        for seg in R.parts(s.front):
            if seg.geom_type != 'LineString': continue
            t0 = 0.0
            while t0 + w <= seg.length:
                p0, p1 = seg.interpolate(t0), seg.interpolate(t0 + w)
                ch = math.hypot(p1.x - p0.x, p1.y - p0.y)
                if ch > w - 0.15:
                    tx, ty = (p1.x - p0.x) / ch, (p1.y - p0.y) / ch; nx_, ny_ = -ty, tx
                    cx, cy = (p0.x + p1.x) / 2, (p0.y + p1.y) / 2
                    if not s.g.contains(Point(cx + nx_ * 0.3, cy + ny_ * 0.3)): nx_, ny_ = -nx_, -ny_
                    X, Y = cx + nx_ * (0.35 + d / 2), cy + ny_ * (0.35 + d / 2)
                    r = rect(X, Y, -nx_, -ny_, w, d)
                    if s.ok_rect(r, 0.6):
                        sc = abs(s.dd(X, Y) - 3.0)
                        if best is None or sc < best[0]: best = (sc, r, X, Y, -nx_, -ny_)
                t0 += 0.2
        if not best: return None
        _, r, X, Y, a, b = best
        return s.put(t, r, a, b, X, Y, label=label)

    # 길 1.2 m 검사: 집기 뺀 바닥을 0.58 m 깎아도 문에서 집기 앞까지 이어지나
    def reach(s):
        occ = unary_union([f['g'] for f in s.fx] + [f['zone'] for f in s.fx if f.get('zone') is not None])
        free = s.g.difference(occ).buffer(-0.58)
        comp = None
        for p in R.parts(free):
            if p.distance(s.din) < 0.3: comp = p if comp is None else comp.union(p)
        bad = []
        for f in s.fx:
            if f['grp'] == 'front': continue
            ap = Point(f['x'] + f['fx'] * (f['d'] / 2 + 0.62), f['y'] + f['fy'] * (f['d'] / 2 + 0.62))
            if comp is None or comp.distance(ap) > 0.12: bad.append(f)
        return bad, comp

def build_shop(S, cat, real=None):
    tp = TPL[cat]
    A = S.area
    far = lambda x, y: -S.dd(x, y)
    if real:
        build_real(S, real); return
    # 1) 쇼윈도 마네킹 (마네킹 안 쓰는 매장 = 상품 보이는 모형받침)
    if tp.get('man'):
        for i in range(1 if A < 100 else 2):
            S.put_front('마네킹받침', '쇼윈도') or S.log.append('쇼윈도 자리 없음 → 마네킹받침 1 뺌')
    else:
        S.put_front('모형받침', '쇼윈도(대표 상품·메뉴 모형)') or S.log.append('쇼윈도 자리 없음(복도 쪽 벽이 문뿐) → 모형받침 뺌')
    S.put_gates(cat)
    # 4) 창고(먼저): 붙은 매장 창고가 없으면 안쪽에 창고칸
    if not S.has_store and cat not in ('fnb', 'cafe', 'lounge', 'play', 'popup') and A < 30:
        S.log.append('30㎡ 안 되는 매장 → 창고칸 없이 계산대 밑 수납(여벌 적게)')
    elif not S.has_store and cat not in ('fnb', 'cafe', 'lounge', 'play', 'popup') and A < 40:
        S.put_wall('작은창고칸', prefer=far, clear=1.2, label='작은 창고(안쪽 끝)') or S.log.append('작은 매장 → 작은 창고칸 자리 없음(층 창고 없음: 계산대 밑 수납으로)')
    elif not S.has_store and cat not in ('fnb', 'cafe', 'lounge', 'play', 'popup'):
        S.put_wall('창고칸', prefer=far, clear=1.2, label='창고(안)') or S.log.append('안쪽 창고칸 자리 없음 → 층 창고 씀')
    # 2) 계산대(복도에서 보이는 안쪽)
    md = S.maxd()
    vis = lambda x, y: abs(S.dd(x, y) - 0.55 * md) + (0 if LineString([(S.door['x'], S.door['y']), (x, y)]).within(S.g.buffer(0.05)) else 50)
    ct = tp.get('counter', '계산대')
    if A < 30 and ct == '계산대': ct = '포스대'; S.log.append('30㎡ 안 되는 매장 → 계산대를 작은 포스대(1.2 m)로')
    nct = 1 if A < 150 else 2 if A < 230 else 3
    if cat in ('fnb', 'cafe', 'lounge', 'play'): nct = 1
    for i in range(nct):
        S.put_wall(ct, prefer=vis, clear=1.5, label='계산대' if i == 0 else '셀프 계산대', extra_depth=0.9, keep_open=True) or \
            (i == 0 and S.put_center(ct, 0.55 * md, label='계산대(섬)') and (S.log.append('벽에 자리 없어 계산대를 가운데 섬으로') or True)) or \
            (i == 0 and (S.put_wall('포스대', prefer=vis, clear=1.2, label='작은 계산대', extra_depth=0.8, keep_open=True) or S.put_center('포스대', 0.55 * md, label='작은 계산대(섬)')) and (S.log.append('벽이 거의 없는 열린 매장이라 작은 계산대(포스대 1.2×0.6) 둠') or True)) or \
            (i == 0 and (S.put_wall('포스대', prefer=vis, clear=1.2, label='작은 계산대', extra_depth=0.8)) and (S.log.append('작은 계산대(포스대)를 벽에') or True)) or \
            S.log.append(f'{ct} 자리 없음')
    # 3) 피팅룸
    if tp['fit'] and A >= 50:
        n = max(1, round(A / tp['fit']))
        for i in range(n):
            t = '휠체어탈의실' if (i == 0 and n >= 3) else '탈의실'
            S.put_wall(t, prefer=far, clear=1.5, label='피팅룸') or S.log.append(f'피팅룸 {i + 1}번 자리 없음')
    # 5) 덧붙이는 것(상담석 등)
    for t in tp.get('extra', []):
        S.put_center(t, 0.6 * md) or S.log.append(f'{t} 자리 없음')
    # 6) 벽 집기: 벽이 남는 동안 차례로
    i = 0; miss = 0
    while tp['wall'] and miss < len(tp['wall']) and i < 80:
        t = tp['wall'][i % len(tp['wall'])]
        if S.put_wall(t, clear=1.2, label='벽'): miss = 0
        else: miss += 1
        i += 1
    # 7) 가운데: 바닥 차지 26 %까지
    S._tp, S._md = tp, md
    fill_center(S)

def fill_center(S):
    tp, md, A = S._tp, S._md, S.area
    occ_ratio = lambda: sum(f['g'].area for f in S.fx) / A
    for t in tp['low']:
        if occ_ratio() < 0.30: S.put_center(t, 3.2)
    j = 0; miss = 0
    while tp['center'] and occ_ratio() < 0.26 and miss < len(tp['center']) and j < 60:
        t = tp['center'][j % len(tp['center'])]
        if S.put_center(t, 0.55 * md): miss = 0
        else: miss += 1
        j += 1

def build_real(S, brand):
    row = TROW[brand]
    s = S.area / row['넓이']
    S.scale = s
    md = S.maxd()
    far = lambda x, y: -S.dd(x, y)
    vis = lambda x, y: abs(S.dd(x, y) - 0.55 * md) + (0 if LineString([(S.door['x'], S.door['y']), (x, y)]).within(S.g.buffer(0.05)) else 50)
    want = []
    for b in row['배치']:
        t, n, z = b['집기'], b['개수'], b['자리']
        if t == '꾸미기대' and brand == '리바이스': t, z = '수선대', '가운데 수선·자수대(인테리어 파일)'
        if t == '탈의실' or t == '계산대': continue
        if brand == '리바이스' and t == '벽선반': t, n, z = '벽행거', n, '벽 = 걸린 청바지(인테리어 파일: 걸어서 보여 줌, 접은 것은 아래 2단)'
        g = group_of(t)
        k = n if g in ('front',) else max(1, round(n * s)) if g in ('center', 'low', 'special') else max(1, round(n * min(1.0, s) if s < 1 else n * s))
        want.append([t, k, z, n])
    # 인테리어 파일 기준(확인 숫자에서 계산)
    fit = {'유니클로': 4, '무신사 스탠다드': 5, '리바이스': 2, '나이키': 2, '아디다스': 2, '뉴발란스': 1, '노스페이스': 4, '뉴발란스키즈': 3}.get(brand, 0)
    cnt = {'유니클로': 3, '무신사 스탠다드': 3}.get(brand, 1)
    extra = {'나이키': [('화면', '복도에서 보이는 벽 큰 화면'), ('러닝상담대', '러닝 상담')],
             '아디다스': [('발측정기', '발 재는 기계'), ('유니폼새김대', '유니폼 이름·번호 새기는 대')],
             '노스페이스': [('화분', '안쪽 쉬는 자리 화분'), ('화분', '안쪽 쉬는 자리 화분'), ('앉는자리', '쉬는 자리')],
             '레고': [('사람조립대', '작은 사람 조립대')], '자주': [('침실장면', '장면 1 침실 한쪽')], '삼성스토어': [('부엌장면', '부엌 장면'), ('거실장면', '거실 장면')],
             'LG베스트샵': [('부엌장면', '고급 부엌 장면'), ('청소기시험바닥', '청소기 시험 바닥(나무+카펫)')], '올리브영': []}.get(brand, [])
    if brand == '나이키':   # 신발벽 6 m(1.2 × 5칸)을 복도에서 보이는 벽에 — 진열표 8+6을 5로
        want = [w for w in want if w[0] != '신발벽'] + [['신발벽', 5, '복도 정면 벽 = 파노라마 신발벽 6 m(인테리어 파일)', 14]]
    if brand == '노스페이스': fit = 4
    S.fit_want, S.cnt_want = fit, cnt
    # 1) 쇼윈도
    for w in want:
        if w[0] in FRONT:
            got = sum(1 for _ in range(w[1]) if S.put_front(w[0], w[2]))
            if got < w[1]: S.log.append(f'{w[0]} {w[1]} → {got}(쇼윈도 길이)')
    if not any(f['grp'] == 'front' for f in S.fx):
        S.put_front('모형받침', '쇼윈도(대표 상품)') or S.log.append('쇼윈도 자리 없음 → 모형받침 뺌')
    S.put_gates(REALCAT.get(brand, 'apparel'))
    if not S.has_store:   # 창고칸 먼저(피팅룸·벽 집기보다)
        S.put_wall('창고칸', prefer=far, clear=1.2, label='창고(안)') or S.log.append('안쪽 창고칸 자리 없음 → 층 창고 씀')
    # 2) 계산대
    for i in range(cnt):
        t = '계산대' if i == 0 else '셀프계산대'
        S.put_wall(t, prefer=vis, clear=1.5, label='계산대' if i == 0 else '셀프 계산대', extra_depth=0.9 if i == 0 else 0.0) or S.log.append(f'{t} 자리 없음')
    # 3) 피팅룸 (무신사 = 계산대 둘레: 계산대에 가까운 쪽)
    cxy = next(((f['x'], f['y']) for f in S.fx if f['t'] == '계산대'), None)
    pref = (lambda x, y: math.hypot(x - cxy[0], y - cxy[1])) if (brand == '무신사 스탠다드' and cxy) else far
    for i in range(fit):
        t = '휠체어탈의실' if (i == 0 and fit >= 3) else '탈의실'
        f = S.put_wall(t, prefer=pref, clear=1.5, label='피팅룸')
        if not f: S.log.append(f'피팅룸 {fit} → {i}(벽 자리)'); break
    # 4) 특별 집기(가운데·벽)
    for t, lab in extra:
        if group_of(t) == 'wall' or t == '화면':
            ok = S.put_wall(t, prefer=(lambda x, y: -abs(S.dd(x, y))) if t != '화면' else (lambda x, y: abs(S.dd(x, y) - 0.6 * md)), clear=1.2, label=lab)
        else:
            ok = S.put_center(t, 0.6 * md, label=lab)
        if not ok: S.log.append(f'{lab}({t}) 자리 없음')
    S.want, S._md = want, md
    fill_real(S, brand)

# ───── 실제 브랜드 채우기 (14번, 팀장 12/17): 벽은 틈 없이 이어 붙이고, 가운데는 줄 맞춰, 목표 물건 수까지
GOALX = {'리바이스': {'걸이': 620, '접은옷': 160}, '자주': {'접은옷': 360, '걸이': 120}}
EXTRA_WALL = {'자주': ['벽선반', '벽행거'], '유니클로': ['벽선반'], '나이키': ['신발벽', '벽행거'], '아트박스': ['벽타공판', '벽곤도라']}
CAPN = {'마네킹', '큰 모형', '여벌 상자', '부품통', '청소기'}
def goal_of(S, brand):
    row = TROW[brand]; k = min(S.area / row['넓이'], 1.25)
    g = dict(row['계산']['상품']); g.update(GOALX.get(brand, {}))
    return {u: v * k for u, v in g.items() if u not in CAPN}
def have_of(S):
    h = {}
    for f in S.fx:
        for u, v in LIB[f['t']]['cap'].items(): h[u] = h.get(u, 0) + v
    return h
def unit_of(t): return next(iter(LIB[t]['cap']), None)
def ratio(S, t):
    u = unit_of(t)
    if u is None or u not in S.goal: return 9
    return have_of(S).get(u, 0) / S.goal[u]

def pack_walls(S, brand):
    """벽 한 줄기마다 처음부터 끝까지 이어 붙임. 같은 종류는 4칸씩 묶음."""
    lab = {}
    for w in S.want:
        if group_of(w[0]) == 'wall': lab.setdefault(w[0], []).append(w[2])
    types = list(lab)
    for t in EXTRA_WALL.get(brand, []):
        if t not in types: types.append(t)
        lab.setdefault(t, ['벽(빈자리 채움)'])
    types = [t for t in types if t not in ('화면',)]
    if not types: return
    cnt = {}
    for run in sorted(S.walls, key=lambda r: -r.length):
        t0 = 0.02; blk = 0; cur_t = None
        while t0 < run.length - 0.5:
            if cur_t is None or blk >= 4:
                cur_t = min(types, key=lambda t: (ratio(S, t) * (0.45 if t in ('신발벽', '벽행거(패딩)', '벽선반(가방)') else 1), types.index(t))); blk = 0   # 신발·패딩은 벽이 먼저(옷은 가운데 행거로)
            placed = False
            for t in [cur_t] + sorted([q for q in types if q != cur_t], key=lambda q: (ratio(S, q), LIB[q]['w'])):
                w, d = LIB[t]['w'], LIB[t]['d']
                if t0 + w > run.length: continue
                p0, p1 = run.interpolate(t0), run.interpolate(t0 + w)
                ch = math.hypot(p1.x - p0.x, p1.y - p0.y)
                if ch < w - 0.10: continue
                seg = shapely.ops.substring(run, t0, t0 + w)
                cx, cy = (p0.x + p1.x) / 2, (p0.y + p1.y) / 2
                tx, ty = (p1.x - p0.x) / ch, (p1.y - p0.y) / ch; nx_, ny_ = -ty, tx
                if not S.g.contains(Point(cx + nx_ * 0.3, cy + ny_ * 0.3)): nx_, ny_ = -nx_, -ny_
                off = 0.03 + max(0, max(Point(c).distance(LineString([p0, p1])) for c in seg.coords))
                if off > 0.25: continue
                x, y = cx + nx_ * (off + d / 2), cy + ny_ * (off + d / 2)
                g = rect(x, y, nx_, ny_, w - 0.01, d)
                if not S.ok_rect(g, 0.0) or any(g.intersection(f['g']).area > 5e-4 for f in S.fx): continue
                fc = rect(x + nx_ * (d / 2 + 0.6), y + ny_ * (d / 2 + 0.6), nx_, ny_, w - 0.02, 1.2)
                if not S.g.buffer(0.02).contains(fc) or any(fc.intersection(f['g']).area > 1e-3 for f in S.fx): continue
                L_ = lab[t]; n = cnt.get(t, 0); cnt[t] = n + 1
                f = S.put(t, g, nx_, ny_, x, y, label=L_[(n // 4) % len(L_)])
                S.keep.append((t + ' 앞 비움', fc)); f['keep'] = fc
                if t == cur_t: blk += 1
                t0 += w; placed = True; break
            if not placed: t0 += 0.05; blk = 9

def lay_rows(S, brand):
    """가운데 집기를 줄로. 줄 방향·시작점을 바꿔 가며 목표에 가장 가까운 배치를 고름. 줄 사이 1.25 m, 가로 길 1.3 m."""
    md = S._md
    lows = [w for w in S.want if group_of(w[0]) in ('center', 'low') and w[0] not in ('끝매대', '신는의자')]
    types = []
    for w in lows:
        if w[0] not in types: types.append(w[0])
    ends = any(w[0] == '끝매대' for w in S.want)
    lab = {w[0]: w[2] for w in lows}
    if not types: return
    if brand == '리바이스': types = [t for t in types if t != '평대'] + ['평대']
    solid = unary_union([f['g'] for f in S.fx] + [f['zone'] for f in S.fx if f.get('zone') is not None])
    keeps = unary_union([k for _, k in S.keep])
    free = S.g.buffer(-1.2).union(S.g.difference(S.g.buffer(-1.2)).difference(S.g.exterior.buffer(0))) if False else S.g.buffer(-0.5)
    free = free.difference(solid.buffer(1.2, join_style=2)).difference(keeps)
    # 빈 벽(집기 없는 벽) 앞도 1.2 m 길이거나 막힘이어야 함 → 1.2 m 띄움
    nofront = S.g.exterior.difference(S.front.buffer(0.35)) if not S.front.is_empty else S.g.exterior
    free = S.g.buffer(-0.35, join_style=2).difference(solid.buffer(1.2, join_style=2)).difference(keeps).difference(nofront.buffer(1.2))
    if free.is_empty: return
    dpt = Point(S.door['x'], S.door['y'])
    base = have_of(S)
    maxd_ = max(LIB[t]['d'] for t in types)
    ax = S.axis(); angs = {round(math.atan2(*ax[::-1]) + k * math.pi / 2, 4) for k in (0, 1)}
    angs |= {round(math.atan2(S.door['ny'], S.door['nx']) + k * math.pi / 2, 4) for k in (0, 1)}
    for run in S.walls:
        if run.length > 4:
            a, b = run.coords[0], run.coords[-1]; angs.add(round(math.atan2(b[1] - a[1], b[0] - a[0]), 4))
    best = None
    for an in angs:
        u = (math.cos(an), math.sin(an)); v = (-u[1], u[0])
        cs = [c for p in R.parts(free) for c in p.exterior.coords]
        us = [c[0] * u[0] + c[1] * u[1] for c in cs]; vs = [c[0] * v[0] + c[1] * v[1] for c in cs]
        for off in np.arange(0, maxd_ + 1.25, 0.35):
            have = dict(base); put = []; pv = min(vs) + off
            while pv < max(vs):
                rowd = 0; pu = min(us); n = 0
                rat = lambda t: have.get(unit_of(t), 0) / S.goal.get(unit_of(t), 1e-9) if unit_of(t) in S.goal else 5
                order = sorted(types, key=rat)
                rt = None
                while pu < max(us):
                    if n >= 6: pu += 1.3; n = 0; rt = None; continue
                    ok = False
                    for t in ([rt] if rt else order):
                        w, d = LIB[t]['w'], LIB[t]['d']
                        if rat(t) > 1.08: continue
                        cx = (pu + w / 2) * u[0] + (pv + d / 2) * v[0]; cy = (pu + w / 2) * u[1] + (pv + d / 2) * v[1]
                        g = rect(cx, cy, v[0], v[1], w, d)
                        if not free.contains(g): continue
                        if LIB[t]['h'] > 0.9 and g.distance(dpt) < 3.0: continue
                        put.append((t, g, v, cx, cy, round(pv, 3), len(put) and put[-1][6] if (n and rt) else len(put)))
                        c = LIB[t]['cap']
                        for q in c: have[q] = have.get(q, 0) + c[q]
                        rowd = max(rowd, d); pu += w; n += 1; rt = t; ok = True; break
                    if not ok:
                        if n: pu += 1.25; n = 0; rt = None
                        else: pu += 0.1
                pv += (rowd + 1.25) if rowd else 0.15
            sc = sum(min(1.0, have.get(q, 0) / S.goal[q]) for q in S.goal) + 0.002 * len(put)
            if best is None or sc > best[0]: best = (sc, put, u, v)
    for (t, g, v, x, y, pv, rid) in best[1]:
        S.put(t, g, v[0], v[1], x, y, label=lab[t], extra=dict(row=f'{pv}_{rid}'))
    if ends:   # 줄 끝에 끝매대
        u = best[2]; rows = {}
        for f in S.fx:
            if f['t'] == '양면곤도라': rows.setdefault(f['row'], []).append(f)
        z = next(w[2] for w in S.want if w[0] == '끝매대')
        for rid, fs in rows.items():
            for sg in (1, -1):
                f = max(fs, key=lambda f: sg * (f['x'] * u[0] + f['y'] * u[1]))
                o = f['w'] / 2 + 0.2 + 0.01; x, y = f['x'] + sg * u[0] * o, f['y'] + sg * u[1] * o
                g = rect(x, y, sg * u[0], sg * u[1], 0.9, 0.4)
                oth = unary_union([q['g'] for q in S.fx if q.get('row') != rid])
                if S.g.buffer(-0.5).contains(g) and not g.intersects(keeps) and g.distance(oth) >= 1.2 and g.distance(dpt) >= 3:
                    S.put('끝매대', g, sg * u[0], sg * u[1], x, y, label=z, extra=dict(row=rid))

def fill_real(S, brand):
    S.goal = goal_of(S, brand); S.brand = brand
    md = S._md
    if brand in ('삼성스토어', 'LG베스트샵'):
        for w in S.want:
            if w[0] in ('체험대', '평대(소품)'):
                for _ in range(min(w[1], 3)): S.put_center(w[0], 0.45 * md, label=w[2])
    # 특별 집기(수선대·꾸미기대·상담탁자 …) 먼저 — 빠지지 않게
    for w in S.want:
        if group_of(w[0]) == 'special':
            for _ in range(w[1]):
                if not S.put_center(w[0], 0.6 * md, label=w[2]): S.log.append(f'{w[0]}({w[2]}) 자리 모자람'); break
    pack_walls(S, brand)
    lay_rows(S, brand)
    for w in S.want:   # 신는 의자: 신발벽 앞
        if w[0] == '신는의자':
            sh = [f for f in S.fx if f['t'] == '신발벽']
            for i in range(min(w[1], 3)):
                if not sh: break
                f = sh[(2 * i + 1) % len(sh)]
                if not S.put_center('신는의자', 2.0, gap=1.2, label=w[2], near=(f['x'] + f['fx'] * 1.75, f['y'] + f['fy'] * 1.75)): break
    for w in S.want:
        n = sum(1 for f in S.fx if f['t'] == w[0] and f.get('label') == w[2])
        if len(w) > 4: w[4] = n
        else: w.append(n)

def refill_walls(S):
    if getattr(S, "goal", None): return
    if not S.has_store and S.area >= 30 and S.cat not in ('fnb', 'cafe', 'lounge', 'play', 'popup') and not any(f['grp'] == 'store' for f in S.fx):
        for t in (('작은창고칸',) if S.area < 40 else ('창고칸', '작은창고칸')):
            if S.put_wall(t, prefer=lambda x, y: -S.dd(x, y), clear=1.2, label='창고(안, 다시 놓음)'):
                S.log.append(f'{t} 다시 놓음(길 닿는 자리)'); break
        else:   # 벽 자리가 없으면 안쪽 벽 집기를 하나씩 비우고 창고를 먼저
            far_w = sorted([f for f in S.fx if f['grp'] == 'wall'], key=lambda f: -S.dd(f['x'], f['y']))
            for v in far_w[:4]:
                S.drop(v)
                if S.put_wall('작은창고칸', prefer=lambda x, y: -S.dd(x, y), clear=1.2, label='창고(안쪽 끝)'):
                    bad, _ = S.reach()
                    if not any(f['grp'] == 'store' for f in bad):
                        S.log.append(f"{v['t']} 1개 빼고 그 자리에 작은 창고칸"); break
                    S.drop(S.fx[-1])
                S.fx.append(v)
                if v.get('keep') is not None: S.keep.append((v['t'] + ' 앞 비움', v['keep']))
    if getattr(S, '_tp', None) is not None:
        ws = S._tp['wall']; miss = 0; i = 0
        while ws and miss < len(ws) and i < 60:
            if S.put_wall(ws[i % len(ws)], clear=1.2, label='벽'): miss = 0
            else: miss += 1
            i += 1
        return
    pend = [w for w in getattr(S, 'want', []) if group_of(w[0]) == 'wall' and len(w) > 4]
    while pend:
        for w in list(pend):
            have = sum(1 for f in S.fx if f['t'] == w[0] and f.get('label') == w[2])
            if have >= w[1] or not S.put_wall(w[0], clear=1.2, label=w[2]): pend.remove(w)
    for w in getattr(S, 'want', []):
        if group_of(w[0]) == 'wall' and len(w) > 4: w[4] = sum(1 for f in S.fx if f['t'] == w[0] and f.get('label') == w[2])

def real_center(S):
    return
    md = S._md
    for w in S.want:
        t, k, z = w[0], w[1], w[2]
        g = group_of(t)
        if g not in ('center', 'low', 'special') or t == '신는의자': continue
        have = sum(1 for f in S.fx if f['t'] == t and f.get('label') == z)
        for _ in range(max(0, k - have)):
            if not S.put_center(t, 3.2 if g == 'low' else 0.55 * md, label=z): break
        w[4] = sum(1 for f in S.fx if f['t'] == t and f.get('label') == z)

# ───── 상품 붙이기
PREV_GOODS = {}   # (매장 id, 집기 번호, 집기 종류) → 지난번 상품 종류 — run_floor 시작에 그 층 옛 집기_<층>.json에서 읽음
def load_prev_goods(fl):
    PREV_GOODS.clear(); p = os.path.join(H, fl, f'집기_{fl}.json')
    if not os.path.exists(p): return
    for s_ in json.load(open(p, encoding='utf-8')).get('매장', []):
        for q in s_.get('집기', []):
            if q.get('상품'): PREV_GOODS[(s_['id'], q['번호'], q['집기'])] = q['상품']['종류']
def goods_for(S, f, brand, cat):
    cap = dict(LIB[f['t']]['cap'])
    if not cap: return {}, '', ''
    if brand:
        zones = TROW[brand]['상품']
        lab = f.get('label', '') + ' ' + f['t']
        kw = {'신발': ['신발', '운동화', '러닝', '화', '생활'], '옷': ['옷', '패딩', '청바지', '재킷', '윗옷', '바지', '겉옷', '기본'], '가방': ['가방'], '소품': ['소품', '용품']}
        z = None
        for zz in zones:
            if any(w_ in lab for w_ in re.split(r'[·, ]', zz['구역']) if len(w_) >= 2): z = zz; break
        if z is None:
            unit = next(iter(cap))
            key = '신발' if '신발' in unit else '가방' if '가방' in unit else '옷' if unit in ('걸이', '접은옷', '패딩') else '소품'
            cands = [zz for zz in zones if any(k_ in zz['구역'] for k_ in kw[key])] or zones
            pv = PREV_GOODS.get((S.id, f['no'], f['t']))   # 지난번 이 집기에 넣은 상품 그대로(다시 돌려도 상품 이름 안 섞임, 부계정 12/18)
            z = next((zz for zz in cands if pv and zz['구역'] == pv), None) or cands[zlib.crc32((S.id + f['no']).encode()) % len(cands)]   # 없으면 고정 해시(파이썬 hash는 돌릴 때마다 바뀜)
        prods = [p for p in PROD.get(brand.replace('스탠다드', '스탠다드'), []) if any(w_ in (p[0] + p[1]) for w_ in re.split(r'[·, ]', z['구역']) if len(w_) >= 2)]
        names = ', '.join(p[0] for p in prods[:3])
        if len(names) < 8: names = z['품목']
        return cap, z['구역'], names
    return cap, TPL[cat]['goods'], ''

# ───── 층 읽기
CUST = ('shop', 'lux', 'jew', 'fnb', 'cos', 'popup', 'lounge')
def load_floor(fl):
    if fl == '1F':
        F1 = R.F1
        plate = R.PLATE1
        zs = []
        fr = {f['bid']: f for f in F1['plan197']['frontage']}
        for k, n, p, meta in F1['zones']:
            g = Polygon(p[0], p[1:]).buffer(0)
            bid = meta.get('bid')
            d = None
            if bid in fr:
                X, Z, a, w = fr[bid]['entry'][:4]
                d = dict(x=X - 260, y=18 - Z, w=w, dx=math.cos(a), dy=-math.sin(a))
                # 문 방향: 매장 경계 위 가장 가까운 토막 방향
                q = Point(X - 260, 18 - Z); bd = g.exterior; t0 = bd.project(q)
                p0, p1 = bd.interpolate(max(0, t0 - 0.5)), bd.interpolate(min(bd.length, t0 + 0.5))
                d.update(x=bd.interpolate(t0).x, y=bd.interpolate(t0).y, dx=p1.x - p0.x, dy=p1.y - p0.y)
            zs.append(dict(id=f'1F-{bid}', kind=k, name=fr[bid]['name'] + f' ({n})' if bid in fr and fr[bid]['name'] != n else n, base=n, g=g, door=d))
        sk = unary_union([s['g'] for s in R.SK0])
        cor = plate.difference(unary_union([z['g'] for z in zs]).buffer(0.01)).difference(sk.buffer(0.01))
        return dict(f='1F', name=F1['name'], plate=plate, zones=zs, cor=cor, sk=[(s['k'], s['g']) for s in R.SK0])
    D = json.load(open(os.path.join(H, fl, f'plan_{fl}.json'), encoding='utf-8'))['plan']
    zs = [dict(id=z['id'], kind=z['kind'], name=z['name'], base=z['name'], g=mp(z['poly']), door=z.get('door'), area=z['area']) for z in D['zones']]
    cor = mp(D['corridor'])
    sk = [(s['kind'], mp(s['poly'])) for s in D['skeleton']]
    plate = unary_union([z['g'] for z in zs] + [cor] + [g for _, g in sk]).buffer(0.05).buffer(-0.05)
    return dict(f=fl, name=D['name'], plate=plate, zones=zs, cor=cor, sk=sk)

def z2_has_door_elsewhere(st, gb):
    """창고 문이 이 조각 경계에 없으면(나눈 매장의 다른 조각 쪽이면) 이 조각 창고가 아님."""
    d2 = st.get('door')
    return bool(d2) and Point(d2['x'], d2['y']).distance(gb.exterior) > 0.35

def split_side(g, door, cor, target):
    """큰 매장 안 한 구역: 정면 방향으로 옆에서 잘라 target ㎡ — 입구 쪽 끝을 한 구역으로."""
    L_ = math.hypot(door['dx'], door['dy']); ux, uy = door['dx'] / L_, door['dy'] / L_
    xs = [x * ux + y * uy for x, y in g.exterior.coords]
    lo, hi = min(xs), max(xs)
    def part(c):
        big_ = 500
        hp = Polygon([(ux * lo - uy * big_ - ux * 1, uy * lo + ux * big_ - uy * 1), (ux * c - uy * big_, uy * c + ux * big_),
                      (ux * c + uy * big_, uy * c - ux * big_), (ux * lo + uy * big_ - ux * 1, uy * lo - ux * big_ - uy * 1)])
        return g.intersection(hp)
    dpos = door['x'] * ux + door['y'] * uy
    side = 'hi' if dpos - lo < hi - dpos else 'lo'    # 문에서 먼 끝을 한 구역으로 → 원래 매장이 문을 지킴
    a, b = lo, hi
    for _ in range(40):
        c = (a + b) / 2
        A = part(c).area if side == 'lo' else g.difference(part(c)).area
        if (A < target) == (side == 'lo'): a = c
        else: b = c
    c = (a + b) / 2
    sub = part(c) if side == 'lo' else g.difference(part(c))
    rest = g.difference(sub)
    return big(sub.buffer(0)), big(rest.buffer(0))

def front_door(g, cor, w=1.8):
    fr = g.exterior.intersection(cor.buffer(0.6))
    segs = [p for p in R.parts(fr) if p.geom_type == 'LineString']
    if not segs: return None
    s_ = max(segs, key=lambda p: p.length)
    if s_.length < w: return None
    m = s_.interpolate(0.5, normalized=True); p0, p1 = s_.interpolate(max(0, s_.project(m) - .5)), s_.interpolate(min(s_.length, s_.project(m) + .5))
    return dict(x=m.x, y=m.y, w=w, dx=p1.x - p0.x, dy=p1.y - p0.y)

def run_floor(fl):
    load_prev_goods(fl)
    P = load_floor(fl)
    shops = []
    stores = [z for z in P['zones'] if z['kind'] == 'store']
    for z in P['zones']:
        if z['kind'] not in CUST or not z.get('door'): continue
        if fl == '1F' and z['kind'] == 'lounge' and '상담' not in z['name']: continue
        cat = cat_of(z['kind'], z['base'])
        vb = vbrand(fl, z['base'])
        if vb and vb['브랜드'] in BRANDCAT: cat = BRANDCAT[vb['브랜드']]
        real = REAL_NAME.get((fl, z['name']))
        pieces = [(z['g'], z['door'], real, z['id'], z['name'])]
        if (fl, z['name']) in SUB_NAME:
            sub, rest = split_side(z['g'], z['door'], P['cor'], SUB_NAME[(fl, z['name'])])
            fd = front_door(sub, P['cor'], 2.4) or z['door']
            pieces = [(rest, z['door'], None, z['id'], z['name'] + ' (나머지)'), (sub, fd, real, z['id'] + '·안', f'{real} (구역, {z["name"]} 안)')]
        for g, door, rb, sid, nm in pieces:
            gb = big(g)
            # 이 매장 쪽으로 열리는 남의 문(창고·주방·직원 방): 문 폭 + 0.2 × 1.2 m 안쪽은 비움
            ek, sdoor = [], False
            for z2 in P['zones']:
                d2 = z2.get('door')
                if z2 is z or not d2 or z2['kind'] in CUST: continue
                q = Point(d2['x'], d2['y'])
                if q.distance(gb.exterior) > 0.35: continue
                L_ = math.hypot(d2.get('dx', 1), d2.get('dy', 0)) or 1; ux, uy = d2.get('dx', 1) / L_, d2.get('dy', 0) / L_
                nx, ny = -uy, ux
                if not gb.buffer(0.02).contains(Point(d2['x'] + nx * 0.4, d2['y'] + ny * 0.4)): nx, ny = -nx, -ny
                if not gb.buffer(0.02).contains(Point(d2['x'] + nx * 0.4, d2['y'] + ny * 0.4)): continue
                ek.append((f"{z2['name']} 문 앞 비움", rect(d2['x'] + nx * 0.65, d2['y'] + ny * 0.65, nx, ny, d2['w'] + 0.3, 1.3)))
                if z2['kind'] == 'store': sdoor = True
            S = Shop(fl, sid, nm, z['kind'], g, door, P['cor'], extra_keep=ek)
            has_store = sdoor or any(z['base'] in st['name'] and st['g'].distance(gb) < 0.3 and not z2_has_door_elsewhere(st, gb) for st in stores)
            S.has_store = has_store
            S.other_doors = [k for k, _ in ek]
            S.cat, S.real, S.vb = (REALCAT.get(rb, cat) if rb else cat), rb, vb
            S.virtual = (vb['브랜드'] if vb else z['base'])
            if fl == '1F': S.virtual = z['name'].split(' (')[0]
            build_shop(S, cat, rb)
            # 길 검사 → 못 닿는 집기 빼고 다시
            for rnd in range(4):
                fix_narrow(S); fix_counter_path(S)   # 좁은 틈 먼저 풀고(그래야 뒤쪽 집기가 덜 갇힘)
                for _ in range(3):
                    bad, comp = S.reach()
                    bad = [f for f in bad if f['grp'] not in ('counter',)]
                    if not bad: break
                    for f in bad:
                        S.drop(f); S.log.append(f"{f['t']} 1개 뺌 — 1.2 m 길로 못 닿음")
                fix_narrow(S); fix_counter_path(S)
                if rnd == 3: break
                n0 = len(S.fx)
                refill_walls(S)   # 뺀 자리 벽을 다시 채움
                if getattr(S, '_tp', None) is not None: fill_center(S)   # 뺀 만큼 가운데를 다시 채움
                elif rb: real_center(S)
                if len(S.fx) == n0: break
            S.comp = S.reach()[1]
            for i, f in enumerate(S.fx): f['no'] = f'F{i + 1:02d}'
            for f in S.fx:
                cap, zone, names = goods_for(S, f, rb, cat)
                f['goods'], f['zone_name'], f['items'] = cap, zone, names
            shops.append(S)
    return P, shops

PRI = dict(counter=0, fit=1, store=1, front=2, special=3, wall=4, center=5, low=6)
BACK = {'wall', 'fit', 'store', 'counter'}
def narrow_pairs(S):
    """줄 이웃이 아닌 두 집기 사이가 0.45~1.2 m = 사람이 들어가지만 1.2 m 길이 안 되는 틈."""
    out = []
    fx = S.fx
    for i in range(len(fx)):
        for j in range(i + 1, len(fx)):
            a, b = fx[i], fx[j]
            if a.get('row') is not None and a.get('row') == b.get('row'): continue
            if a['t'] == '도난방지기둥' or b['t'] == '도난방지기둥': continue
            if a['grp'] in BACK and b['grp'] in BACK and a['fx'] * b['fx'] + a['fy'] * b['fy'] > -0.5: continue   # 나란한 벽 집기 사이는 길이 아님
            dd_ = a['g'].distance(b['g'])
            if 0.45 < dd_ < 1.19: out.append((dd_, a, b))
    return sorted(out, key=lambda x: x[0])

def fix_narrow(S):
    for _ in range(40):
        pr = narrow_pairs(S)
        if not pr: break
        dd_, a, b = pr[0]
        v = b if (PRI.get(b['grp'], 5), S.fx.index(b)) >= (PRI.get(a['grp'], 5), S.fx.index(a)) else a
        S.drop(v); S.log.append(f"{v['t']} 1개 뺌 — 옆 집기와 {dd_:.2f} m(1.2 m 길 안 됨)")

def fix_counter_path(S):
    """계산대 손님 쪽까지 1.2 m 길: 막으면 계산대에 가까운 집기부터 뺌."""
    for c in [f for f in S.fx if f['grp'] == 'counter']:
        for _ in range(8):
            bad, _c = S.reach()
            if c not in bad: break
            ap = Point(c['x'] + c['fx'] * (c['d'] / 2 + 0.62), c['y'] + c['fy'] * (c['d'] / 2 + 0.62))
            cand = sorted([f for f in S.fx if f['grp'] not in ('counter', 'fit', 'store')], key=lambda f: f['g'].distance(ap))
            if not cand: break
            v = cand[0]; S.drop(v); S.log.append(f"{v['t']} 1개 뺌 — 계산대 가는 1.2 m 길")

# ───── 검사
def checks(S):
    c = {}
    fx = S.fx
    ov = 0
    for i in range(len(fx)):
        for j in range(i + 1, len(fx)):
            if fx[i]['g'].intersection(fx[j]['g']).area > 0.012: ov += 1   # 1.2 cm 안 맞닿음은 겹침 아님
    c['겹침'] = ov
    c['입구 막힘'] = sum(1 for f in fx if f['g'].intersects(S.keep[0][1]))
    bad, _ = S.reach(); c['1.2 m 길로 못 닿음'] = len(bad)
    c['1.2 m 안 되는 틈'] = len(narrow_pairs(S))
    c['남의 문 앞 막음'] = sum(1 for k, kg in S.keep[1:] if '문 앞' in k and any(f['g'].intersects(kg) for f in fx))
    c['창고'] = 1 if (S.has_store or any(f['t'] in ('창고칸', '작은창고칸') for f in fx) or S.cat in ('fnb', 'cafe', 'lounge', 'play', 'popup') or S.area < 30) else 0
    ct = [f for f in fx if f['t'] in ('계산대', '주문대', '포스대')]
    c['계산대 안 보임'] = sum(1 for f in ct if not LineString([(S.door['x'], S.door['y']), (f['x'], f['y'])]).within(S.g.buffer(0.1)))
    c['계산대 없음'] = 0 if ct or S.cat == 'play' else 1
    c['빈 선반'] = sum(1 for f in fx if LIB[f['t']]['cap'] and not f['goods'])
    c['높은 집기 입구 3 m 안'] = sum(1 for f in fx if f['grp'] == 'center' and f['g'].distance(Point(S.door['x'], S.door['y'])) < 3.0)
    c['바닥 차지 %'] = round(100 * sum(f['g'].area for f in fx) / S.area)
    gaps = []
    for i in range(len(fx)):
        for j in range(i + 1, len(fx)):
            a, b = fx[i], fx[j]
            if (a.get('row') is not None and a.get('row') == b.get('row')) or '도난방지기둥' in (a['t'], b['t']): continue
            g_ = a['g'].distance(b['g'])
            if g_ > 0.45: gaps.append(g_)
    c['가장 좁은 길 m'] = round(min(gaps), 2) if gaps else None
    return c

# ───── 그림
GLAB = dict(wall='벽 집기', center='가운데(높이 1.35 m 안팎)', low='낮은 평대', fit='피팅룸', counter='계산대', front='쇼윈도 마네킹', special='체험·상담·장면', store='창고칸')
def draw_shop(ax, S, nums=True, big_label=False):
    R.pg(ax, S.g, fc='#fbf3e3' if not S.real else '#fde2c8', ec='#333', lw=.8, zorder=2)
    for _, kg in S.keep[:1]: R.pg(ax, kg.intersection(S.g), fc='none', ec='#c00', lw=.4, ls=':', zorder=3)
    for f in S.fx:
        if f.get('zone') is not None: R.pg(ax, f['zone'], fc='#eeeeee', ec='#bbb', lw=.3, hatch='...', zorder=3)
        R.pg(ax, f['g'], fc=GROUP_COL[f['grp']], ec='k', lw=.25, zorder=4, alpha=.9)
        if nums: ax.text(f['x'], f['y'], f['no'][1:], fontsize=3.2, ha='center', va='center', color='w', zorder=5, clip_on=True)
        # 앞면 표시
        ax.plot([f['x'] + f['fx'] * f['d'] / 2], [f['y'] + f['fy'] * f['d'] / 2], marker='.', ms=1.2, color='#ff0', zorder=5)
    d = S.door
    ax.plot([d['x'] - d['ux'] * d['w'] / 2, d['x'] + d['ux'] * d['w'] / 2], [d['y'] - d['uy'] * d['w'] / 2, d['y'] + d['uy'] * d['w'] / 2], color='#0a0', lw=2.4, zorder=6, solid_capstyle='butt')
    c = S.g.representative_point()
    nm = S.real or S.virtual
    if big_label:
        ax.text(c.x, c.y, nm, fontsize=9 if S.real else 6, ha='center', va='center', zorder=8, weight='bold' if S.real else 'normal',
                bbox=dict(fc='#fff' if S.real else '#ffffffaa', ec='#c00' if S.real else 'none', lw=.8, pad=1.2))

def floor_overview(P, shops, path):
    fig, ax = plt.subplots(figsize=(9, 11.5))
    R.pg(ax, P['plate'], fc='#fff6d8', ec='k', lw=1.2, zorder=1)
    R.pg(ax, P['cor'], fc='#ffe9a8', ec='none', zorder=1.5)
    for z in P['zones']:
        if z['kind'] in CUST: continue
        R.pg(ax, z['g'], fc=R.COL.get(z['kind'], '#ddd'), ec='#666', lw=.4, zorder=2)
    for k, g in P['sk']: R.pg(ax, g, fc=R.CK.get(k, '#999'), ec='k', lw=.4, zorder=3)
    for S in shops: draw_shop(ax, S, nums=False, big_label=True)
    nreal = len([S for S in shops if S.real])
    nfx = sum(len(S.fx) for S in shops)
    ax.set_title(f'{P["f"]} 매장·집기 한눈 — 손님 매장 {len(shops)}곳 · 집기 {nfx}개 · 실제 브랜드 {nreal}곳(빨간 테두리)', fontsize=11)
    from matplotlib.patches import Patch
    ax.legend(handles=[Patch(fc=GROUP_COL[k], label=v) for k, v in GLAB.items()] + [Patch(fc='#0a0', label='주 입구')], loc='lower left', fontsize=7, ncol=3, framealpha=.9)
    ax.set_aspect('equal'); ax.axis('off')
    x0, y0, x1, y1 = P['plate'].bounds; ax.set_xlim(x0 - 1, x1 + 1); ax.set_ylim(y0 - 4, y1 + 1)
    fig.tight_layout(); fig.savefig(path, dpi=170); plt.close(fig)

def shops_sheet(P, shops, path):
    n = len(shops); cols = 4; rows = math.ceil(n / cols)
    fig, axs = plt.subplots(rows, cols, figsize=(cols * 4.2, rows * 4.4))
    axs = np.array(axs).reshape(-1)
    for ax, S in zip(axs, shops):
        draw_shop(ax, S)
        x0, y0, x1, y1 = S.g.bounds; m = 1.0
        R.pg(ax, P['cor'].intersection(S.g.buffer(4)), fc='#ffe9a8', ec='none', zorder=1)
        ax.set_xlim(x0 - m, x1 + m); ax.set_ylim(y0 - m, y1 + m); ax.set_aspect('equal')
        cnt = {}
        for f in S.fx: cnt[f['t']] = cnt.get(f['t'], 0) + 1
        ax.set_title(f"{S.id} {S.real or S.virtual}\n{S.area:.0f}㎡ · 집기 {len(S.fx)} · 바닥 {round(100 * sum(f['g'].area for f in S.fx) / S.area)}%", fontsize=8,
                     color='#c00' if S.real else 'k')
        ax.tick_params(labelsize=5)
    for ax in axs[n:]: ax.axis('off')
    fig.suptitle(f'{P["f"]} 매장별 집기 그림 (숫자 = 집기 번호 F, 표와 같음 · 노란 점 = 앞면 · 초록 굵은 선 = 주 입구 · 점선 = 입구 앞 비움)', fontsize=10)
    fig.tight_layout(rect=(0, 0, 1, 0.97)); fig.savefig(path, dpi=150); plt.close(fig)

def brand_fig(P, S, path):
    fig, ax = plt.subplots(figsize=(8, 8))
    R.pg(ax, P['cor'].intersection(S.g.buffer(6)), fc='#ffe9a8', ec='none', zorder=1)
    draw_shop(ax, S)
    S.drawn = []
    for f in S.fx:
        ax.text(f['x'], f['y'], f['no'], fontsize=5, ha='center', va='center', color='w', zorder=7, weight='bold', clip_on=True); S.drawn.append(f['no'])
    x0, y0, x1, y1 = S.g.bounds
    ax.set_xlim(x0 - 2, x1 + 2); ax.set_ylim(y0 - 2, y1 + 2); ax.set_aspect('equal'); ax.grid(lw=.2)
    ax.set_title(f'{S.real} — {S.id} · {S.area:.0f}㎡ · 집기 {len(S.fx)}개 (평면 m: x 동, y 북)', fontsize=11)
    from matplotlib.patches import Patch
    ax.legend(handles=[Patch(fc=GROUP_COL[k], label=v) for k, v in GLAB.items()], loc='upper left', fontsize=6, ncol=2, framealpha=.9)
    fig.tight_layout(); fig.savefig(path, dpi=170); plt.close(fig)

# ───── 내보내기
def fx_json(f):
    deg = round(math.degrees(math.atan2(f['fy'], f['fx'])), 1)
    rot = round(math.atan2(f['fx'], -f['fy']), 4)
    o = dict(번호=f['no'], 집기=f['t'], 쓰임=GLAB[f['grp']], 자리=f.get('label', ''), x=round(f['x'], 2), y=round(f['y'], 2), X=round(260 + f['x'], 2), Z=round(18 - f['y'], 2),
             가로=f['w'], 깊이=f['d'], 높이=f['h'], 앞면각도=deg, rotY=rot, 크기근거=('확인·추정(진열표)' if LIB[f['t']]['src'] == '진열표' else '추정'), 자리근거='계산(이 도면에 놓음)')
    if f.get('zone') is not None: o['뒤 직원 길'] = 0.9
    if f['goods']: o['상품'] = dict(종류=f['zone_name'], 품목=f['items'], 개수=f['goods'], 근거='계산(집기 한 개에 들어가는 수)')
    return o

def shop_json(S):
    cnt = {}; gd = {}
    for f in S.fx:
        cnt[f['t']] = cnt.get(f['t'], 0) + 1
        for k, v in f['goods'].items(): gd[k] = gd.get(k, 0) + v
    a19 = a19count(S.fl, S.virtual, S.name)
    return dict(id=S.id, 이름=S.real or S.virtual, 실제브랜드=bool(S.real), 가상브랜드=S.virtual, 원래이름=S.name, 종류=S.cat, 넓이=round(S.area, 1),
                주입구=dict(x=round(S.door['x'], 2), y=round(S.door['y'], 2), 폭=S.door['w']), 간판='주 입구 위, 이름 글자만',
                집기수=cnt, 상품수=gd, a19상품수=a19, 검사=checks(S), 옮기거나줄인것=S.log, 집기=[fx_json(f) for f in S.fx])

def floor_md(P, shops, J):
    L = [f'# {P["f"]} 매장·집기·상품 개수표 (12-나, Duet3 · 12/17)', '',
         '- 결론: 손님 매장마다 집기를 실제 치수로 놓았다. 길 1.2 m, 입구·계산대 앞 비움, 겹침 0을 도구로 셌다.',
         '- 실제 브랜드가 아닌 매장은 a19의 이름·가상 브랜드·파는 물건 종류 그대로. a19는 집기를 화면에서 자동으로 3.8 × 3.0 m 칸마다 놓아 집기 목록 파일이 없어서, **같은 종류의 집기를 이 새 평면에 같은 규칙으로 다시 놓았다**(진열표 1장 크기).',
         '- 값 표시: 집기 크기 = 확인·추정(진열표), 자리 = 계산(이 도면), 상품 수 = 계산(집기 한 개에 들어가는 수).', '',
         f'그림: `{P["f"]}_매장집기_한눈.png`(폰 한눈) · `{P["f"]}_매장별_집기.png`(매장마다, 숫자 = 집기 번호) · 표: `집기_{P["f"]}.json`', '',
         '| 자리 | 매장(브랜드) | ㎡ | 집기 | 바닥 % | 피팅 | 계산대 | 상품(종류: 개수) | a19 상품 수 | 가장 좁은 길 | 검사 |', '|---|---|---|---|---|---|---|---|---|---|---|']
    for s in J['매장']:
        c = s['검사']; ck = 'O' if (c['겹침'] == 0 and c['입구 막힘'] == 0 and c['1.2 m 길로 못 닿음'] == 0 and c['계산대 안 보임'] == 0 and c['빈 선반'] == 0 and c['높은 집기 입구 3 m 안'] == 0
                     and c['1.2 m 안 되는 틈'] == 0 and c['남의 문 앞 막음'] == 0 and c['창고'] == 1 and c['계산대 없음'] == 0) else 'X'
        if ck == 'O' and c['바닥 차지 %'] < 18: ck = f"△ 바닥 {c['바닥 차지 %']}%(기준 18~40 밑)"
        gd = ', '.join(f'{k} {v}' for k, v in s['상품수'].items())
        nm = f"**{s['이름']}**" if s['실제브랜드'] else s['이름']
        L.append(f"| {s['id']} | {nm} | {s['넓이']:.0f} | {sum(s['집기수'].values())} | {c['바닥 차지 %']} | {s['집기수'].get('탈의실', 0) + s['집기수'].get('휠체어탈의실', 0)} | "
                 f"{s['집기수'].get('계산대', 0) + s['집기수'].get('셀프계산대', 0) + s['집기수'].get('주문대', 0) + s['집기수'].get('포스대', 0)} | {gd} | {s['a19상품수'] if s['a19상품수'] is not None else '-'} | {c['가장 좁은 길 m']} | {ck} |")
    T = J['합계']
    L += ['', f"**층 합계:** 매장 {T['매장']}곳 · 집기 {T['집기']}개 · " + ', '.join(f'{k} {v}' for k, v in T['상품'].items()), '',
          '## 옮기거나 줄인 것(새 자리에 안 맞음)']
    for s in J['매장']:
        if s['옮기거나줄인것']: L.append(f"- {s['id']} {s['이름']}: " + '; '.join(s['옮기거나줄인것']))
    L += ['', '## 집기 종류별 수(층)', '| 집기 | 수 |', '|---|---|'] + [f'| {k} | {v} |' for k, v in sorted(T['집기종류'].items(), key=lambda x: -x[1])]
    return '\n'.join(L) + '\n'

def verify_brand(mdp, S, sj):
    """써 놓은 md를 다시 읽어 ③·④ 표의 F 번호, 그림에 찍은 F 번호, json F 번호, 상품 합계를 서로 맞대 봄."""
    txt = open(mdp, encoding='utf-8').read()
    s3 = txt.split('## ③')[1].split('## ④')[0]; s4 = txt.split('## ④')[1].split('**개수 대조')[0]
    f3 = re.findall(r'^\| (F\d+) \|', s3, re.M); f4 = re.findall(r'^\| (F\d+) \|', s4, re.M)
    fj = [f['번호'] for f in sj['집기']]; fd = list(getattr(S, 'drawn', []))
    tot4 = {}
    for row in re.findall(r'^\| F\d+ \|[^|]*\|[^|]*\| ([^|]*) \|', s4, re.M):
        for it in row.split(', '):
            k, _, v = it.strip().rpartition(' ')
            if k and v.isdigit(): tot4[k] = tot4.get(k, 0) + int(v)
    okF = set(f3) == set(f4) == set(fj) == set(fd) and len(f3) == len(fj)
    okG = tot4 == {k: v for k, v in sj['상품수'].items() if v}
    line = (f"**개수 대조(다시 읽어 셈):** 그림에 찍은 번호 {len(fd)}개 · ③ 표 {len(f3)}줄 · ④ 표 {len(f4)}줄 · json {len(fj)}개 → 번호 모두 같음 {'O' if okF else 'X'}"
            f" · ④ 상품 합계 {', '.join(f'{k} {v}' for k, v in tot4.items())} = 매장 상품 수 {'O' if okG else 'X'}"
            + ('' if okF else f" · 다른 번호: 그림만 {sorted(set(fd) - set(f3))}, 표만 {sorted(set(f3) - set(fd))}"))
    txt = re.sub(r'^\*\*개수 대조:\*\*.*$', line, txt, count=1, flags=re.M)
    open(mdp, 'w', encoding='utf-8').write(txt)
    return dict(그림번호=len(fd), 표3줄=len(f3), 표4줄=len(f4), json=len(fj), 번호같음=okF, 상품합계같음=okG)

def brand_md(S, sj, fl, png):
    b = S.real; row = TROW[b]; I = INTERIOR[b]
    L = [f'# {b} — {sj["id"]} ({fl}) 매장 한 장 (ChatGPT에 넘기는 묶음)', '',
         f'광수 12/17 20:04 "다 가져가서 연결시켜서". 이 파일 하나로 자리·재질·집기·상품이 같은 집기 번호(F)로 이어진다. 브랜드는 **이름 글자만**(로고 그림·캐릭터·광고 사진 X).', '',
         '## ① 자리 · 도면', f'- 자리 번호: **{sj["id"]}** (12-가 새 평면) · 원래 매장 {sj["원래이름"]} · 가상 브랜드였던 이름 {S.virtual} · 넓이 **{sj["넓이"]}㎡**(계산, 도면) · 진열표 넓이 {row["넓이"]}㎡ → 비율 {S.scale:.2f}',
         f'- 주 입구: x {sj["주입구"]["x"]}, y {sj["주입구"]["y"]}, 폭 {sj["주입구"]["폭"]} m (가운데 복도 쪽) · 간판 = 주 입구 위 이름 글자',
         f'- 도면: `{png}` (숫자 = 집기 번호, 노란 점 = 앞면)', f'- 매장 모양(평면 m): `{os.path.basename(png)[:-4]}.json`의 `매장모양`', '',
         '## ② 벽 · 바닥 · 천장 · 조명', '| 무엇 | 값 |', '|---|---|',
         f'| 벽 | {I["벽"]} |', f'| 바닥 | {I["바닥"]} |', f'| 천장 | {I["천장"]} |', f'| 조명 | {I["조명"]} |', f'| 눈에 띄는 것 | {I["포인트"]} |', f'| 근거 | {I["근거"]} |', '',
         '## ③ 집기 하나하나 (좌표 = 집기 가운데, 평면 m · 게임 X/Z · 앞면 각도: 동 0° 북 90°)',
         '| F | 집기 | 자리 | x | y | X | Z | 가로×깊이×높이 | 앞면° | 근거 |', '|---|---|---|---|---|---|---|---|---|---|']
    for f in sj['집기']:
        L.append(f"| {f['번호']} | {f['집기']} | {f['자리'][:24]} | {f['x']} | {f['y']} | {f['X']} | {f['Z']} | {f['가로']}×{f['깊이']}×{f['높이']} | {f['앞면각도']} | 크기 {f['크기근거']}, 자리 계산 |")
    L += ['', '## ④ 집기마다 놓을 상품 (같은 F 번호)', '| F | 상품 구역 | 상품 이름 | 개수 | 근거 |', '|---|---|---|---|---|']
    n_goods = 0
    for f in sj['집기']:
        if '상품' in f:
            g = f['상품']; L.append(f"| {f['번호']} | {g['종류']} | {g['품목'][:60]} | {', '.join(f'{k} {v}' for k, v in g['개수'].items())} | 개수 계산 · 이름 확인(제품목록·진열표) · 놓는 자리 추정 |"); n_goods += 1
        else:
            L.append(f"| {f['번호']} | - | ({f['집기']}: 상품 없음) | 0 | - |")
    n3 = len(sj['집기']); n4 = len(sj['집기'])
    L += ['', f'**개수 대조:** 도면 집기 {n3}개 = ③ 표 {n3}줄 = ④ 표 {n4}줄 (상품 놓는 집기 {n_goods}개, 피팅룸·계산대·특별 집기 {n4 - n_goods}개). 도면에만·표에만 있는 집기 0.', '',
          '## 진열표 개수 ↔ 이 도면', '| 집기 | 진열표 | 이 넓이로 계산 | 놓음 | 까닭 |', '|---|---|---|---|---|']
    for w in getattr(S, 'want', []):
        t, k, z, n0 = w[:4]; got = w[4] if len(w) > 4 else sum(1 for f in S.fx if f['t'] == t and f.get('label') == z)
        L.append(f'| {t} ({z[:16]}) | {n0} | {k} | {got} | {"" if got >= k else "자리 모자람(아래)"} |')
    L.append(f"| 탈의실 | {next((b_['개수'] for b_ in row['배치'] if b_['집기'] == '탈의실'), 0)} | {S.fit_want}(인테리어 파일: 약 60㎡에 1칸) | {sj['집기수'].get('탈의실', 0) + sj['집기수'].get('휠체어탈의실', 0)} | |")
    L.append(f"| 계산대 | {next((b_['개수'] for b_ in row['배치'] if b_['집기'] == '계산대'), 0)} | {S.cnt_want}(인테리어 파일: 약 78㎡에 1대) | {sj['집기수'].get('계산대', 0) + sj['집기수'].get('셀프계산대', 0)} | |")
    L += ['', '## 줄이거나 옮긴 것'] + ([f'- {x}' for x in sj['옮기거나줄인것']] or ['- 없음'])
    c = sj['검사']
    L += ['', '## 검사(도구로 셈)', f"- 겹침 {c['겹침']} · 입구 막힘 {c['입구 막힘']} · 1.2 m 길로 못 닿음 {c['1.2 m 길로 못 닿음']} · 계산대 안 보임 {c['계산대 안 보임']} · 빈 선반 {c['빈 선반']} · 높은 집기 입구 3 m 안 {c['높은 집기 입구 3 m 안']} · 바닥 차지 {c['바닥 차지 %']}%(기준 18~40) · 가장 좁은 길 {c['가장 좁은 길 m']} m",
          '', '## 상품 이름 자료', f'- 제품목록_1217.md "{b}" 표(가격 포함)와 진열표 3장 "{b}" 상품 구역. 만드는 날 공식 사이트를 다시 보고 바뀐 값은 새 값으로(검색지시.md).']
    for p in PROD.get(b, [])[:12]: L.append(f'  - {" · ".join(p)}')
    return '\n'.join(L) + '\n'

def main(fls):
    allj = {}
    BR = os.path.join(H, '브랜드'); os.makedirs(BR, exist_ok=True)
    for fl in fls:
        P, shops = run_floor(fl)
        want = {b for (f_, _), b in REAL_NAME.items() if f_ == fl}; got = {S.real for S in shops if S.real}
        if want - got:   # 점검: 이 층 실제 브랜드가 하나라도 빠지면 멈춤(방 이름이 바뀌었으면 REAL_NAME을 고칠 것)
            raise SystemExit(f"멈춤: {fl} 실제 브랜드 빠짐 {sorted(want - got)} — 평면 방 이름 확인(REAL_NAME)")
        od = os.path.join(H, fl); os.makedirs(od, exist_ok=True)
        J = dict(층=fl, 이름=P['name'], 매장=[shop_json(S) for S in shops])
        tot = dict(매장=len(shops), 집기=sum(len(S.fx) for S in shops), 상품={}, 집기종류={})
        for s in J['매장']:
            for k, v in s['상품수'].items(): tot['상품'][k] = tot['상품'].get(k, 0) + v
            for k, v in s['집기수'].items(): tot['집기종류'][k] = tot['집기종류'].get(k, 0) + v
        J['합계'] = tot
        json.dump(J, open(os.path.join(od, f'집기_{fl}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(os.path.join(od, f'집기_{fl}.md'), 'w', encoding='utf-8').write(floor_md(P, shops, J))
        floor_overview(P, shops, os.path.join(od, f'{fl}_매장집기_한눈.png'))
        shops_sheet(P, shops, os.path.join(od, f'{fl}_매장별_집기.png'))
        for S, sj in zip(shops, J['매장']):
            if not S.real: continue
            nm = FILE.get(S.real, S.real)
            png = os.path.join(BR, f'{nm}.png'); brand_fig(P, S, png)
            bj = dict(브랜드=S.real, 층=fl, 자리=sj['id'], 넓이=sj['넓이'], 매장모양=[[round(x, 2), round(y, 2)] for x, y in S.g.exterior.coords],
                      재질=INTERIOR[S.real], 주입구=sj['주입구'], 집기=sj['집기'], 집기수=sj['집기수'], 상품수=sj['상품수'], 검사=sj['검사'], 줄인것=sj['옮기거나줄인것'],
                      개수대조=dict(도면=len(sj['집기']), 집기표=len(sj['집기']), 상품표=len(sj['집기'])), 더찾은것=[dict(무엇=a, 결과=b, 본곳=c) for a, b, c in MORE_FOUND])
            mdp = os.path.join(BR, f'{nm}.md')
            open(mdp, 'w', encoding='utf-8').write(brand_md(S, sj, fl, f'2F14F/브랜드/{nm}.png'))
            bj['개수대조'] = verify_brand(mdp, S, sj)
            json.dump(bj, open(os.path.join(BR, f'{nm}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        allj[fl] = J
        bad = [(s['id'], {k: v for k, v in s['검사'].items() if (k in ('겹침', '입구 막힘', '1.2 m 길로 못 닿음', '계산대 안 보임', '빈 선반', '높은 집기 입구 3 m 안', '계산대 없음', '1.2 m 안 되는 틈', '남의 문 앞 막음') and v) or (k == '창고' and not v)})
               for s in J['매장']]
        bad = [b for b in bad if b[1]]
        print(fl, '매장', tot['매장'], '집기', tot['집기'], '문제', bad)
    return allj

if __name__ == '__main__':
    fls = ARGS or ['1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F']
    main(fls)
    import glob as _g
    have = set()
    for f_ in _g.glob(os.path.join(H, '*F', '집기_*.json')):
        for s_ in json.load(open(f_, encoding='utf-8')).get('매장', []):
            if s_.get('실제브랜드'): have.add(s_['이름'])
    miss = set(REAL_NAME.values()) - have
    print('실제 브랜드', len(set(REAL_NAME.values()) & have), '/ 14', '모두 있음' if not miss else f'빠짐 {sorted(miss)}')
    if miss: raise SystemExit(1)
