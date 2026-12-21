# 17층 v3f (나)안 = v3e + 도안팀 v3e 재검토(74점) 고칠것 V1~V12 고침
# 광수 확정(00_최종결정.md)은 그대로: (나)안, 전실 1.5 m, 두 번째 비상문 없음, 놋쇠 봉 없음, 덤웨이터 없음, 천장 TV 3대 플립다운, 손님 자리(라운지 45·바 13·룸 A 6·룸 B 3)
import json, copy, math
DIR = '/home/claude/review/17F_완성/도면/'
D = json.load(open(DIR + '17F_v3e_나_안.json'))
D['안'] = '나 v3f'
D['설명'] = '17층 v3f (나)안 — v3e + 도안팀 v3e 재검토 V1~V12 고침(전실 벤치 벽에 붙임·코트장 미닫이, 바 상판 냉장 서랍 뺌, EV 홀 출구 포켓 미닫이, 천장 TV 하단 1.375 m + 화분 띠 등). 좌표 = floor-17F.json 평면(m)'
RA, RB, RV, BAR, BP, RP, L = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)', '룸 전실', '샴페인·티 바', '샴페인 바 팬트리', '프라이빗 룸 팬트리', 'VIP 라운지'
CH = []
def chg(b, t, rv): CH.append(dict(n=len(CH) + 1, box=[round(v, 3) for v in b], t=t, rv=rv))
def rot_sq(cx, cy, s, ang):
    c, si = math.cos(ang), math.sin(ang)
    return [[round(cx + c * u - si * v, 4), round(cy + si * u + c * v, 4)] for u, v in ((-s/2, -s/2), (s/2, -s/2), (s/2, s/2), (-s/2, s/2))]
CA = (74.20, 64.275); ANG = [0, 53, 106, 180, 254, 307]   # 룸 A: 휠체어 자리(180°) 양옆 의자 14°씩 비킴
objs = []; ci = 0
for o in D['objs']:
    o = copy.deepcopy(o); r, k, lb = o['room'], o['kind'], o['label']
    # V1 전실 벤치 벽(x 72.45)에 붙임 + 코트장 55×55 미닫이
    if r == RV and k == 'bench': o['box'] = [72.00, 63.00, 72.45, 63.95]; o['label'] = '대기 2인 벤치(서쪽 봄, 등 = 방 벽)'
    if r == RV and k == 'locker': o['box'] = [70.98, 62.65, 71.53, 63.20]; o['label'] = '코트장 55×55(미닫이 문)'; o['slide'] = True
    if r == RV and k == 'fire': o['box'] = [70.95, 66.50, 71.01, 66.90]; o['label'] = '소화기(분말, 벽 속 완전 매립·돌출 0 — 전실·룸·버틀러 팬트리)'
    # V3 EV 홀 북쪽 끝 벤치 3인 → 2인(출구 문과 0.65 m 띄움)
    if r == 'EV 홀' and k == 'bench' and abs(o['box'][1] - 73.1) < 1e-6:
        o['box'][3] = 74.30; o['seat'] = 2; o['label'] = '벤치 2인(출구 앞 비움)'
    # V4 천장 TV 앞(화면 아래) 낮은 화분 띠 → 아래에서 아래 글
    # V7 남쪽 보조 출구 앞 대기 소파 묶음(소파-탁자-소파)을 90° 돌려 출구 옆 1.0 m 띄운 세로 줄로
    if r == L and (o.get('mat') == 'arm_wait' or (k == 'side' and o['shape'] == 'circ' and abs(o['c'][1] - 67.0) < 1e-6)):
        cx0 = o['box'][0] if o['shape'] == 'rect' else o['c'][0]
        W_ = cx0 < 40; xa, xb = (35.6, 36.4) if W_ else (43.6, 44.4)
        if o['shape'] == 'circ': o['c'] = [round((xa + xb) / 2, 2), 68.1]
        else:
            first = (cx0 < 34.5) if W_ else (cx0 > 45.5)   # 출구 쪽 소파 → 남쪽(입구 쪽), 안쪽 소파 → 북쪽
            o['box'] = [xa, 66.6, xb, 67.4] if first else [xa, 68.8, xb, 69.6]; o['face'] = 'N' if first else 'S'
    # V7b 복도 창 보는 벤치 0.15 m 북쪽(유리 앞 발 0.50 m)
    if r == '복도' and k == 'bench': o['box'] = [o['box'][0], 63.10, o['box'][2], 63.55]
    # V8 룸 A: 보조장 미닫이, 휠체어 자리 양옆 의자 비킴
    if r == RA and k == 'equip': o['label'] = '보조장 120×45(미닫이 문 — 접시·와인)'; o['slide'] = True
    if r == RA and k == 'chair':
        a = math.radians(ANG[ci]); ci += 1
        o['pts'] = rot_sq(CA[0] + 0.86 * math.cos(a), CA[1] + 0.86 * math.sin(a), 0.50, a)
    # V5 룸 B: 탁자 북쪽 0.2(무릎 0.35), 옷 레일 1.0 m·남쪽(거울과 0.30)
    if r == RB and k == 'table': o['c'] = [74.15, 67.45]
    if r == RB and k == 'rail': o['box'] = [72.45, 67.58, 72.90, 68.48]; o['label'] = '옷 레일 0.9 m'
    # V6 버틀러: 와인 셀러 = 서랍형(위에 커피·티 머신), 쓰레기통 줄임
    if r == RP and lb == '와인 셀러': o['label'] = '서랍형 와인 셀러(위 커피 머신)'; o['desc'] = '서랍형 와인 셀러 60, 서랍 앞으로 0.5 m, 위에 커피·티 머신'; o['drawer'] = 0.5
    if r == RP and k == 'bin': o['box'] = [71.00, 71.70, 71.40, 72.00]; o['label'] = '쓰레기통 2칸 40×30(음식물·일반, 동쪽으로 뺌)'
    # V9 바 팬트리 트롤리 0.10 m 서쪽(냉장고와 0.10 m), 소화기 매립
    if r == BP and k == 'cart': o['box'] = [7.20, 70.45, 8.10, 70.95]
    if r == BAR and k == 'fire': o['box'] = [o['box'][2] - 0.06, o['box'][1], o['box'][2], o['box'][3]]; o['label'] = '소화기(분말, 벽 속 완전 매립·돌출 0)'
    if k == 'fire' and r == L:
        o['label'] = o['label'].replace('벽 매립', '벽 속 완전 매립·돌출 0'); b_ = o['box']
        o['box'] = [b_[0], b_[1], b_[0] + 0.06, b_[3]] if o['face'] == 'E' else [b_[2] - 0.06, b_[1], b_[2], b_[3]]
    # V12 라운지 서비스장·AV장(글씨 짧게, 닫힌 가구형)
    if lb.startswith('서비스장 120'): o['label'] = '서비스장 120'; o['desc'] = '물·잔·쟁반·냅킨'
    if lb.startswith('AV 장비장'): o['label'] = 'AV장 120'; o['desc'] = '닫힌 가구형 문(앞으로 열림, 잠금)·뒤 환기 갤러리·방음 — 천장 TV 3·룸 TV·바 음악'
    objs.append(o)
# V4 화분 띠(높이 0.45) — 화면 아래 바닥을 막아 사람이 화면에 부딪히지 않게
for cx in (35.0, 40.0, 45.0):
    objs.append(dict(side='C', room=L, kind='planter', shape='rect', box=[cx - 0.72, 74.00, cx + 0.72, 74.50], label='화분 띠', desc='낮은 화분 띠 높이 0.45 m, TV 화면 아래', seat=0, face=None, win=False, new='v3f', mat='plant', h=0.45))
# V10 장애인 화장실 안 기구(양쪽)
for nm, x0, x1 in (('장애인 화장실(서)', 29.3, 31.7), ('장애인 화장실(동)', 48.3, 50.7)):
    side = 'W' if x0 < 40 else 'E'
    objs += [dict(side=side, room=nm, kind='equip', shape='rect', box=[x1 - 0.675, 67.50, x1 - 0.225, 68.20], label='변기(벽에서 가운데 0.45)', seat=0, face='S', win=False, new='v3f', mat='white'),
             dict(side=side, room=nm, kind='grab', shape='rect', box=[x1 - 0.04, 67.20, x1, 68.10], label='안전손잡이(벽)', seat=0, face='W', win=False, new='v3f', mat='gold'),
             dict(side=side, room=nm, kind='grab', shape='rect', box=[x1 - 0.76, 67.40, x1 - 0.72, 68.10], label='안전손잡이(접이)', seat=0, face='E', win=False, new='v3f', mat='gold'),
             dict(side=side, room=nm, kind='equip', shape='rect', box=[x0, 66.40, x0 + 0.55, 67.00], label='세면대(아래 무릎 빈칸)', seat=0, face='E', win=False, new='v3f', mat='white', knee=True),
             dict(side=side, room=nm, kind='zone', shape='circ', c=[x0 + 1.10, 66.75], r=0.75, label='휠체어 회전 Ø1.5', seat=0, face=None, win=False, new='v3f', mat=None)]
D['objs'] = objs
# 벽·문
for w in D['walls']:
    if w['kind'] == 'door' and w.get('sv') and '라운지' in w['label'] and '출구' in w['label']:
        w.pop('sv'); w['slide'] = True
        w['label'] = w['label'].split(' 1.0 m')[0] + ' 1.0 m(포켓 미닫이 — 북쪽 벽 속, 화재·정전 때 자동 열림 고정)'; w['pocket'] = 'N'
    if w['kind'] == 'door' and w['label'].startswith('룸 A 문'): w['label'] += ' — 문짝은 남쪽 벽 속(y 63.85~64.85)'; w['pocket'] = 'S'
    if w['kind'] == 'door' and w['label'].startswith('룸 B 문'): w['label'] += ' — 문짝은 북쪽 벽 속(y 67.10~68.10)'; w['pocket'] = 'N'
# 통로
A = []
for a in D['aisles']:
    n = a['name']
    if n.startswith('TV 밑 비움'): continue           # 화분 띠로 바뀜
    if n == '복도 본 통로 폭': a['box'][1] = 63.55
    if n == '보조 출구 앞': a['box'][3] = 69.80; a['name'] = '보조 출구 앞(러그 통로까지 곧게 4.2 m)'
    if n.startswith('룸 A 휠체어'): a['box'] = [72.45, 63.88, 73.75, 64.78]; a['name'] = '룸 A 휠체어 자리 0.90×1.30(의자 빼면, 앞 0.15는 탁자 밑)'; a['skip_label'] = ['식사 의자(빼면 휠체어 자리)', '둥근 탁자 Ø1.2(월넛)']
    if n == '버틀러 상판 앞 서는 자리': a['box'] = [71.95, 69.65, 73.10, 70.35]
    A.append(a)
A += [dict(side='E', name='전실 벤치 앞 다리 자리(0.45)', box=[71.55, 63.00, 72.00, 63.95], minw=0.0),
      dict(side='E', name='코트장 앞 서는 자리(0.55)', box=[70.98, 63.20, 71.53, 63.75], minw=0.0),
      dict(side='W', name='서쪽 출구 앞 EV 홀 쪽(문 ↔ 벤치)', box=[28.75, 74.30, 29.30, 74.95], minw=0.0),
      dict(side='E', name='동쪽 출구 앞 EV 홀 쪽(문 ↔ 벤치)', box=[50.70, 74.30, 51.25, 74.95], minw=0.0)]
D['aisles'] = A
# 설비 줄
S = D['설비']
S['서쪽바_앞줄']['top'] = [['POS', 5.45, 5.75], ['잔 탑(샴페인 타워) 자리', 5.77, 6.33]]   # V2: 샴페인 냉장 서랍(위) 뺌 → 백바 와인·샴페인 냉장 60에 같이
S['서쪽바_앞줄']['비고'] = '샴페인은 백바 와인·샴페인 냉장 60에 같이 둠(v3e 상판 냉장 서랍 = 개수대 위라 뺌). 상판 위 물건은 개수대·손 씻는 곳·얼음통 위에 안 놓음.'
S['버틀러_상판']['top'] = []                                                              # V6: 커피·티 머신 → 서랍형 와인 셀러 위
S['버틀러_상판']['비고'] = '커피·티 머신은 서랍형 와인 셀러 위(앞 서는 깊이 0.9 m). 상판 동쪽 끝은 곡면벽이라 서는 깊이 모자라 비움.'
# V4 천장 TV: 경첩 0.3 m 북쪽 + 화면 가운데 1.65 → 1.76 m(하단 1.245 → 1.355) + 화분 띠
for t in D['천장TV']:
    cx = t['c'][0]
    t.update(c=[cx, 74.3], box=[cx - 0.8, 74.25, cx + 0.8, 75.15], hinge='남쪽 끝 y 74.25', screen=[cx - 0.72, 74.27, cx + 0.72, 74.37],
             screen_h=[1.355, 2.165], center_h=1.76, eye=[cx, 71.5], dist=round(74.27 - 71.5, 2), angle_deg=round(math.degrees(math.atan2(0.66, 74.27 - 71.5)), 1),
             guard='낮은 화분 띠 0.45 m(화면 아래 y 74.00~74.50) — 사람이 화면 밑으로 못 들어감')
# 소방: 해치가 옮겨져 S·D가 해치와 가까우면 옮김
from shapely.geometry import box as _b, Point as _P
HT = [_b(*t['box']) for t in D['천장TV']]
moved = []
for kk, lim in (('S', 0.6), ('D', 0.5)):
    for s in D['소방'][kk]:
        p = _P(*s['p'])
        if min(h.distance(p) for h in HT) < lim:
            old = list(s['p'])
            # 해치 옆(가로)으로 비켜 놓음
            hx = min(HT, key=lambda h: h.distance(p)); x0, y0, x1, y1 = hx.bounds
            if y0 - lim - 0.02 > 73.86 + 0.0 and False: pass
            nx = x0 - lim - 0.02 if p.x < (x0 + x1) / 2 else x1 + lim + 0.02
            s['p'] = [round(nx, 2), s['p'][1]]; moved.append((kk, old, s['p']))
D['운영'] = [x for x in D['운영']] + [
    '천장 TV(V4, v3f): 화면 하단 1.355 m — 화면 아래 낮은 화분 띠(0.45 m)로 사람이 화면 밑·앞에 못 섬. 내려올 때 감지 센서(사람·물건 있으면 멈춤).',
    '룸 B(V5, v3f): 칸막이 열어 한 방으로 쓸 때 3인 소파는 가벼운 모듈 — 동쪽 창가로 돌려 놓음(직원).',
    '버틀러 팬트리(V6, v3f): 커피·티 머신은 서랍형 와인 셀러 위, 쓰레기통 40×30 2칸은 동쪽으로 빼서 비움.',
    '소화기(V9, v3f): 바 바텐더 길·전실 소화기 = 벽 속 완전 매립(통로 돌출 0).',
    'AV장(V12, v3f): 닫힌 가구형 문·잠금·뒤 환기 갤러리·방음, 라운지 쪽에 기계가 안 보이게.',
    '장애인 화장실(V10, v3f): 양쪽 다 변기·세면대(무릎 빈칸)·안전손잡이 2·회전 Ø1.5. 원본 floor-17F.json(동쪽 1곳·0.70 m 문·safety18 빈칸)은 ChatGPT 제작 넣을 때 이 도면대로 맞춤.']
chg([70.95, 62.6, 72.45, 64.0], 'V1 전실 벤치 벽에 붙임(x 72.00~72.45) · 코트장 55×55 미닫이 · 벤치 다리 자리 0.45 비움', '도안 V1')
chg([5.3, 66.58, 8.1, 67.38], 'V2 바 상판 샴페인 냉장 서랍 뺌(개수대 위) → 백바 와인·샴페인 냉장 60에 같이, 잔 탑 = 세척기 위', '도안 V2')
chg([28.7, 73.0, 29.4, 76.0], 'V3 서쪽 EV 홀 출구 = 포켓 미닫이(문 열림 0) · 북쪽 벤치 3인 → 2인(문과 0.65 m)', '도안 V3')
chg([50.6, 73.0, 51.3, 76.0], 'V3 동쪽 EV 홀 출구 = 포켓 미닫이(문 열림 0) · 북쪽 벤치 3인 → 2인(문과 0.65 m)', '도안 V3')
chg([34.2, 73.9, 45.8, 75.2], 'V4 천장 TV 3대: 경첩 0.3 m 북쪽, 화면 하단 1.245 → 1.355 m, 화면 아래 낮은 화분 띠 0.45 m(소파 끝 자리 올려봄 14.7°)', '도안 V4')
chg([71.9, 66.0, 75.2, 69.0], 'V5 룸 B: 탁자 북쪽 0.2(무릎 0.35 m) · 옷 레일 1.2 → 0.9 m(거울과 0.32 m)', '도안 V5')
chg([71.0, 69.6, 73.85, 72.1], 'V6 버틀러: 커피·티 머신 → 서랍형 와인 셀러 위 · 쓰레기통 40×30', '도안 V6')
chg([35.5, 66.5, 44.5, 69.7], 'V7 라운지 대기 소파 묶음 90° 돌려 세로 줄(보조 출구 앞 곧게 비움, 출구와 1.0 m)', '도안 V7')
chg([9.05, 63.05, 70.95, 63.6], 'V7b 복도 창 보는 벤치 0.15 m 북쪽(유리 앞 발 0.50 m, 복도 2.05 m)', '도안 V7b')
chg([72.45, 62.6, 75.4, 65.5], 'V8 룸 A 보조장 미닫이 · 휠체어 자리 0.90×1.30(양옆 의자 14° 비킴) · 룸 A·B 문짝 넣는 벽 표시', '도안 V8')
chg([7.15, 65.6, 9.05, 71.0], 'V9 바 팬트리 트롤리 0.10 m 서쪽(냉장고와 0.10 m) · 소화기 4곳 벽 속 매립(돌출 0.12 → 0.06 m 앞판만)', '도안 V9')
chg([29.3, 65.6, 31.7, 68.2], 'V10 장애인 화장실(서) 변기·세면대·손잡이·회전 Ø1.5', '도안 V10')
chg([48.3, 65.6, 50.7, 68.2], 'V10 장애인 화장실(동) 변기·세면대·손잡이·회전 Ø1.5', '도안 V10')
chg([38.5, 69.1, 41.3, 69.85], 'V12 AV장 닫힌 가구형·환기·방음, 글씨 짧게', '도안 V12')
D['바뀐곳_앞판'] = D.get('바뀐곳', [])
D['바뀐곳'] = CH
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats
json.dump(D, open(DIR + '17F_v3f_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('자리', seats, '손님(라운지·바·룸)', seats[L] + seats[BAR] + seats[RA] + seats[RB])
print('소방 옮김', moved)
