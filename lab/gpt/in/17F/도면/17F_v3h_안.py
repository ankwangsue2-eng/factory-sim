# 17층 v3h (나)안 = v3g + 광수가 정한 두 가지
#  ① 서쪽 바 남쪽 6석: 창가 선반+바 의자 6 → 뱅킷(벽 붙은 긴 소파) 6석 + 둥근 탁자 Ø0.55 × 3, 조명 진열 띠는 소파 등 뒤 벽 속 높이 1.1~2.4 m,
#     서쪽 곡면 선반 남쪽 끝 0.7 m 자름(y 63.85에서 끊음), 바 13석 유지 — 광수 12/22 02:52 '바는 그렇게 해' (회의 /home/claude/review/17F_바남쪽/회의결과.md 1등안)
#  ② 라운지 천장 TV: 화면 아래 화분 띠 → 안2 허리 높이 장식장 1.80×0.65×0.78 m — 광수 12/21 18:58 '그러자' (도면/TV안/안2.png)
#     단, TV는 v3g 자리 그대로 두고 장식장을 그만큼 북쪽에 둠(안2 숫자대로 TV를 0.09 m 남쪽으로 옮기면 가까운 소파 자리 올려봄 15.2° → 15° 기준 넘음).
#     장식장 ↔ 화면 여유는 안2와 같음(좌우 0.18 · 남 0.30 · 북 0.25). 회전 의자는 0.15 m 남쪽만(안2의 0.15 m 바깥 이동은 묶음 사이 1.2 m 통로를 0.10 m 먹어서 뺌).
# 다른 배치는 v3g 그대로.  쓰는 법: python3 17F_v3h_안.py → 17F_v3h_나_안.json
import json, copy, os
from shapely.geometry import Polygon, box
DIR = os.path.dirname(os.path.abspath(__file__)) + '/'
D = json.load(open(DIR + '_보관/17F_v3g_나_안.json'))
D['안'] = '나 v3h'
D['설명'] = ('17층 v3h (나)안 — v3g + 광수 결정 2가지: ① 서쪽 바 남쪽 6석 = 뱅킷(벽 붙은 긴 소파) 6석 + 둥근 탁자 3, 조명 진열 띠 = 소파 위 벽 속 1.1~2.4 m(바 13석 그대로) '
            '② 라운지 천장 TV 화면 아래 = 허리 높이 장식장 1.80×0.65×0.78 m(안2, 화분 띠 없앰). 좌표 = floor-17F.json 평면(m)')
BAR, L = '샴페인·티 바', 'VIP 라운지'
CH = []
def chg(b, t, rv): CH.append(dict(n=len(CH) + 1, box=[round(v, 3) for v in b], t=t, rv=rv))

# ---------- ① 서쪽 바 남쪽 ----------
BQ = [4.30, 62.60, 8.75, 63.20]            # 뱅킷 4.45 × 0.6 (등 = 남쪽 막힌 벽)
TX = (5.05, 6.55, 8.05); TY = 63.50; TR = 0.275
CUT = 63.85                                 # 서쪽 곡면 선반 남쪽 끝
objs = []
for o in D['objs']:
    o = copy.deepcopy(o)
    if o['room'] == BAR and o['kind'] == 'stool' and o.get('face') == 'S': continue        # 남쪽 바 의자 6 빼기
    if o['room'] == BAR and o['kind'] == 'ledge':                                           # 남쪽 선반 빼고 서쪽 곡면만, 남쪽 끝 y 63.85에서 끊음
        g = Polygon(o['pts']).intersection(box(0, CUT, 20, 80))
        g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g
        o['pts'] = [[round(x, 4), round(y, 4)] for x, y in list(g.exterior.coords)[:-1]]
        o['label'] = '창가 카운터(서쪽 곡면, 꿀색 오크 — 남쪽 끝 0.7 m 짧게)'; o['new'] = 'v3h'
    if o['room'] == L and o['kind'] == 'planter': continue                                  # ② 화분 띠 없앰
    objs.append(o)
objs.append(dict(side='W', room=BAR, kind='sofa', shape='rect', box=BQ, label='뱅킷(벽 붙은 긴 소파) 6석', mat='banquette', seat=6, face='N', win=False, new='v3h',
                 banquette=True, h_seat=0.45, h_back=1.0, desc='초록 벨벳(라운지 소파 M08과 같은 천) — 자리 6개 0.7 m 간격, 손님은 벽을 등지고 바·서쪽 유리 쪽을 봄'))
for x in TX:
    objs.append(dict(side='W', room=BAR, kind='table', shape='circ', c=[x, TY], r=TR, label='둥근 탁자 Ø0.55(높이 0.7)', mat='table_bar', seat=0, face=None, win=False, new='v3h'))
objs.append(dict(side='W', room=BAR, kind='wallcase', shape='rect', box=[4.40, 62.35, 8.65, 62.60], label='조명 샴페인·와인 진열 띠(벽 속 0.25)', mat='wallcase', seat=0, face='N',
                 win=False, new='v3h', h=[1.1, 2.4], desc='뱅킷 등 뒤 벽 속, 바닥에서 1.1~2.4 m — 병 진열·줄조명 3000K, 방 전체가 봄'))

# ---------- ② 라운지 TV 장식장(안2) ----------
CW, CD, CHH = 1.80, 0.65, 0.78
for t in D['천장TV']:
    cx = t['c'][0]; s = t['screen']
    y0 = round(s[1] - 0.30, 3)               # 화면 남쪽 끝에서 0.30 남쪽 → 북 0.25 여유
    objs.append(dict(side='C', room=L, kind='console', shape='rect', box=[cx - CW / 2, y0, cx + CW / 2, round(y0 + CD, 3)], label='TV 장식장 1.80×0.65(높이 0.78)',
                     mat='console', seat=0, face='S', win=False, new='v3h', h=CHH, desc='허리 높이 장식장(월넛·대리석 상판) — 화면 밑으로 사람이 못 들어감, TV 올리면 그냥 장식장'))
    t['guard'] = f'허리 높이 장식장 0.78 m(화면 아래 y {y0:.2f}~{y0 + CD:.2f}) — 사람이 화면 밑으로 못 들어감'
for o in objs:
    if o['room'] == L and o.get('mat') == 'swivel':                                         # 회전 의자 0.15 m 남쪽(장식장과 틈)
        o['pts'] = [[round(x, 4), round(y - 0.15, 4)] for x, y in o['pts']]; o['new'] = 'v3h'
    if o['room'] == L and o['kind'] == 'rug': o['c'] = [o['c'][0], 72.6]; o['r'] = 1.9; o['label'] = '둥근 러그 Ø3.8'
D['objs'] = objs

# 운영·바뀐 곳
D['운영'] = D['운영'] + [
    '서쪽 바 남쪽(v3h, 광수 12/22 02:52): 뱅킷 6석 + 둥근 탁자 3(둘씩 나란히 앉아 바·서쪽 유리 봄). 진열 띠는 등 뒤 벽 속 1.1~2.4 m. 휠체어 손님은 탁자 앞에 바로 붙음. 바 13석 그대로.',
    '라운지 천장 TV(v3h, 광수 12/21 18:58 안2): 화면 아래 허리 높이 장식장 1.80×0.65×0.78 m(화분 띠 없앰). TV 올리면 장식장만 남음. TV 자리·높이(하단 1.355 m)는 v3g 그대로.']
chg([4.0, 62.3, 9.0, 64.0], '서쪽 바 남쪽: 선반+바 의자 6 → 뱅킷 6석 + 둥근 탁자 Ø0.55 × 3 · 진열 띠 = 소파 위 벽 속 1.1~2.4 m', '광수 12/22 02:52')
chg([4.05, 63.75, 4.75, 64.1], '서쪽 곡면 선반 남쪽 끝 0.7 m 짧게(y 63.85에서 끊음) — 서쪽 3석 그대로', '광수 12/22 02:52')
for t in D['천장TV']:
    cx = t['c'][0]
    chg([cx - 1.4, 72.5, cx + 1.4, 74.75], f'TV({cx:.0f}) 화분 띠 → 허리 장식장 1.80×0.65×0.78 · 회전 의자 0.15 m 남쪽 · 러그 Ø3.8', '광수 12/21 18:58')
D['바뀐곳_앞판'] = D.get('바뀐곳', [])
D['바뀐곳'] = CH
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats
json.dump(D, open(DIR + '17F_v3h_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('자리', seats, '손님(라운지·바·룸)', seats[L] + seats[BAR] + seats['프라이빗 룸 A(6인 식사)'] + seats['프라이빗 룸 B(3인 상담·피팅)'])
