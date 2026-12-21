# 17층 v3g (나)안 = v3f + 도안팀 v3f 재검토(77점) F1·F3·F4·F5·F6·F8 고침
# 광수 확정(00_최종결정.md)은 그대로: (나)안 배치(서쪽 바·라운지·동쪽 끝), 67석, 두 번째 비상문 없음, 놋쇠 봉 없음, 덤웨이터 없음, 재질·글씨·그림, 안쪽 유리
# F2(천장 TV)는 광수 결정 사항이라 여기서 안 바꿈 → 안 3개는 /home/claude/review/17F_TV안/ (광수 재확인 대기)
import json, copy, math
DIR = '/home/claude/review/17F_완성/도면/'
D = json.load(open(DIR + '17F_v3f_나_안.json'))
D['안'] = '나 v3g'
D['설명'] = ('17층 v3g (나)안 — v3f + 도안팀 v3f 재검토 F1(남쪽 보조 출구 2곳 양여닫이 되돌림) · F3(장애인 화장실 세면대 옮김·동쪽 좌우 대칭) · '
            'F4(코트 니치 문 없음) · F5(셀러·냉장고 자리 바꿈) · F6(룸 A 의자 60° 고르게·보조장 100·트롤리·옷 레일 자립) 고침. '
            '천장 TV는 v3f 그대로(화면 하단 1.355 m + 화분 띠 — 광수 재확인 대기). 좌표 = floor-17F.json 평면(m)')
RA, RB, RV, BP, RP, L = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)', '룸 전실', '샴페인 바 팬트리', '프라이빗 룸 팬트리', 'VIP 라운지'
WC = ('장애인 화장실(서)', '장애인 화장실(동)')
CH = []
def chg(b, t, rv): CH.append(dict(n=len(CH) + 1, box=[round(v, 3) for v in b], t=t, rv=rv))
def rot_sq(cx, cy, s, ang):
    c, si = math.cos(ang), math.sin(ang)
    return [[round(cx + c * u - si * v, 4), round(cy + si * u + c * v, 4)] for u, v in ((-s/2, -s/2), (s/2, -s/2), (s/2, s/2), (-s/2, s/2))]
CA = (74.20, 64.275); R_ = 0.86
ANG = [0, 60, 120, 180, 240, 300]                 # F6: 평소 6인 고르게 60°(의자 사이 0.177 m)
ANG_W = {120: 0.95, 240: 0.95}                    # 휠체어 손님 때: 180° 의자 빼고 양옆 의자만 0.09 m 뒤로(탁자에서 0.95)
def chair(a, r=R_): return rot_sq(CA[0] + r * math.cos(math.radians(a)), CA[1] + r * math.sin(math.radians(a)), 0.50, math.radians(a))
def mx(b): return [round(80 - b[2], 4), b[1], round(80 - b[0], 4), b[3]]   # 서 ↔ 동 좌우 대칭(x = 40 축)
FLIP = {'E': 'W', 'W': 'E', 'N': 'N', 'S': 'S', None: None}

objs = []; ci = 0
for o in D['objs']:
    o = copy.deepcopy(o); r, k, lb = o['room'], o['kind'], o['label']
    if r in WC and o.get('new') == 'v3f': continue            # F3: 화장실 안 기구는 아래에서 새로(서 = 기준, 동 = 좌우 대칭)
    # F4 동쪽 전실: 코트장 → 문 없는 오픈 코트 니치 50×55, 벤치 0.05 m 북쪽(전실 통로 y 64.0 앞까지)
    if r == RV and k == 'locker':
        o['box'] = [70.98, 62.65, 71.48, 63.20]; o.pop('slide', None); o['open'] = True
        o['label'] = '오픈 코트 니치 50×55'; o['desc'] = '문 없음(순개구 0.48 m) — 월넛 패널·놋쇠 행거봉·간접등'
    if r == RV and k == 'bench': o['box'] = [72.00, 63.05, 72.45, 64.00]
    # F6 룸 A: 의자 60° 고르게, 보조장 120 → 100
    if r == RA and k == 'chair':
        a = ANG[ci]; ci += 1; o['pts'] = chair(a); o['ang'] = a
        if a == 180: o['label'] = '식사 의자(빼면 휠체어 자리)'
        elif a in ANG_W: o['label'] = '식사 의자(휠체어 때 0.09 m 뒤로)'
        else: o['label'] = '식사 의자'
    if r == RA and lb.startswith('보조장'): o['box'] = [72.50, 62.68, 72.95, 63.68]; o['label'] = '보조장 100×45(미닫이 문 — 접시·와인)'
    # F6 룸 B 옷 레일 = 바닥 자립형(문짝 넣는 벽에 안 박음)
    if r == RB and k == 'rail': o['label'] = '옷 레일 0.9 m(바닥 자립형)'; o['desc'] = '바닥 자립형 — 룸 B 문짝 넣는 벽(y 67.10~68.10)에 안 박음'; o['free'] = True
    # F5 버틀러 팬트리: 서랍형 셀러 ↔ 냉장고 자리 바꿈(셀러 = 남쪽 넓은 곳, 냉장고 = 북쪽 슬림 60·문 동쪽)
    if r == RP and '와인 셀러' in lb: o['box'] = [71.00, 70.15, 71.60, 70.75]; o['label'] = '서랍형 와인 셀러(위 커피 머신)'
    if r == RP and lb.startswith('직립 냉장'):
        o['box'] = [71.00, 71.05, 71.70, 71.65]; o['label'] = '직립 냉장 슬림 60(문 = 동쪽)'; o['face'] = 'E'
        o['door'] = dict(hinge=[71.70, 71.05], r=0.6, a0=0, a1=90, front=[71.70, 71.05, 72.20, 71.55])
    # F6 바 팬트리 트롤리 0.17 m 남쪽(곡면 유리와 0.15 m↑)
    if r == BP and k == 'cart': o['box'] = [7.20, 70.28, 8.10, 70.78]
    objs.append(o)
# F3 장애인 화장실: 문 앞 1.0 × 1.9 m 곧게 비움 — 세면대 북서 구석(북벽, 남쪽 봄), 변기 북동, 동쪽 = 서쪽 좌우 대칭
WEST = [dict(kind='equip', box=[31.025, 67.50, 31.475, 68.20], label='변기(벽에서 가운데 0.45)', face='S', mat='white'),
        dict(kind='grab', box=[31.66, 67.20, 31.70, 68.10], label='안전손잡이(벽)', face='W', mat='gold'),
        dict(kind='grab', box=[30.94, 67.40, 30.98, 68.10], label='안전손잡이(접이)', face='E', mat='gold'),
        dict(kind='equip', box=[29.40, 67.65, 30.00, 68.20], label='세면대(아래 무릎 빈칸)', face='S', mat='white', knee=True)]
for nm in WC:
    east = nm.endswith('(동)')
    for q in WEST:
        q = copy.deepcopy(q)
        if east: q['box'] = mx(q['box']); q['face'] = FLIP[q['face']]
        objs.append(dict(side='E' if east else 'W', room=nm, shape='rect', seat=0, win=False, new='v3g', **q))
    objs.append(dict(side='E' if east else 'W', room=nm, kind='zone', shape='circ', c=[49.6 if east else 30.4, 66.75], r=0.75, label='휠체어 회전 Ø1.5', seat=0, face=None, win=False, new='v3g', mat=None))
# F6 라운지 남쪽 대기 소파 ↔ 유리 사이 작은 화분(둥근 Ø0.44)
for x in (36.0, 44.0):
    objs.append(dict(side='C', room=L, kind='plant', shape='circ', c=[x, 66.05], r=0.22, label='작은 화분', seat=0, face=None, win=False, new='v3g', mat='plant'))
# 유리 원칙(광수 12/21 13:08, 15F/00_최종결정.md 끝): 남쪽 양 끝 16.5 m×2(바로 앞 경사 지붕) = 막힌 벽(돌), 가운데 39 m = 유리
BLK = [[4.0, 20.5], [59.5, 76.0]]
D['유리원칙'] = dict(막힘=BLK, 유리=[20.5, 59.5], 근거='광수 12/21 13:08 — 가능지도_17F.png 빨강 = 바로 앞 지붕')
# 창 보는 벤치: 막힌 벽 앞 6개 빼고, 가운데 유리 앞 빈 곳(기둥 옆 길·기둥 거울 자리 양옆)에 4개 새로
oldb = [o for o in objs if o['room'] == '복도' and o['kind'] == 'bench']
tmpl = copy.deepcopy(oldb[0])
gone = [o for o in oldb if any(min(o['box'][2], b) - max(o['box'][0], a) > 0 for a, b in BLK)]
objs = [o for o in objs if o not in gone]
newb = [[28.6, 29.8], [34.2, 35.4], [44.6, 45.8], [50.2, 51.4]]
for x0, x1 in newb:
    b = copy.deepcopy(tmpl); b['box'] = [x0, 63.10, x1, 63.55]; b['new'] = 'v3g'; objs.append(b)
D['벤치_유리원칙'] = dict(뺌=len(gone), 옮김=len(newb), 앞=len(oldb), 뒤=len(oldb) - len(gone) + len(newb))
D['objs'] = objs
# 휠체어 때 룸 A 의자(검사용)
D['룸A_휠체어때'] = dict(뺌=180, 의자=[chair(a, ANG_W.get(a, R_)) for a in ANG if a != 180])
# 벽·문
for w in D['walls']:
    if w['kind'] == 'wall' and w['label'].startswith('화장실 벽(미닫이 들어가는 벽') and w['side'] == 'E':   # F3 동쪽 문짝 들어가는 벽 = 서쪽 대칭
        w['a'], w['b'] = [48.3, 65.6], [49.55, 65.6]; w['label'] = '화장실 벽(미닫이 들어가는 벽 1.25)'
    if w['kind'] != 'door': continue
    lb = w['label']
    if lb.startswith('장애인 화장실 문'): w['pocket'] = 'E' if w['side'] == 'W' else 'W'
    # F1: 남쪽 보조 출구(가로 벽 y 65.6) = v3e 그대로 양여닫이(복도로 열림)
    if '보조 출구' in lb:
        w['label'] = '라운지 보조 출구 1.2 m(양여닫이, 복도로 열림)'; w['sv'] = [0, -1]; w.pop('slide', None); w.pop('pocket', None)
    # EV 홀 출구 2곳(세로 벽 x 29.3/50.7) 포켓 미닫이 = 그대로 + 화재·정전 자동 열림 + 손 비상 열림
    if ('서쪽 출구' in lb or '동쪽 출구' in lb) and abs(w['a'][0] - w['b'][0]) < 1e-6:
        w['label'] = lb.split(' 1.0 m')[0] + ' 1.0 m(포켓 미닫이 — 북쪽 벽 속, 화재·정전 때 자동 열림 고정 + 손 비상 열림 손잡이 양쪽)'; w['failsafe'] = True
    # F3: 동쪽 장애인 화장실 문 = 서쪽 문의 좌우 대칭 자리
    if lb.startswith('장애인 화장실 문') and w['side'] == 'E': w['a'], w['b'] = [49.55, 65.6], [50.55, 65.6]
# 유리 원칙: 남쪽 끝 바깥 유리(바·룸 A) → 돌 벽, 복도 끝 구간도 돌 벽 선 추가
SOLID = '바깥 막힌 벽(돌) — 바로 앞 경사 지붕(유리 원칙 12/21)'
for w in D['walls']:
    if w['kind'] == 'glass_ext' and w['label'] == '바깥 유리(남)': w['kind'] = 'wall'; w['label'] = SOLID; w['solid'] = True
D['walls'] += [dict(side='W', kind='wall', a=[9.05, 62.6], b=[20.5, 62.6], label=SOLID, solid=True),
               dict(side='E', kind='wall', a=[59.5, 62.6], b=[70.95, 62.6], label=SOLID, solid=True)]
# 통로
A = []
for a in D['aisles']:
    n = a['name']
    if n == '코트장 앞 서는 자리(0.55)': a['name'] = '코트 니치 앞 서는 자리(0.45, 문 없음)'; a['box'] = [70.98, 63.20, 71.48, 63.65]
    if n == '전실 벤치 앞 다리 자리(0.45)': a['box'] = [71.55, 63.05, 72.00, 64.00]
    if n.startswith('룸 A 휠체어'):
        a['box'] = [72.45, 63.825, 73.75, 64.725]; a['name'] = '룸 A 휠체어 자리 0.90×1.30(180° 의자 빼고 양옆 0.09 m 뒤로, 앞 0.15는 탁자 밑)'
        a['skip_label'] = ['식사 의자(빼면 휠체어 자리)', '식사 의자(휠체어 때 0.09 m 뒤로)', '둥근 탁자 Ø1.2(월넛)']; a['wheel_mode'] = True
    if n == '버틀러 냉장고 문 앞 0.9': a['name'] = '버틀러 냉장고 문 앞(동쪽 0.5)'; a['box'] = [71.70, 71.05, 72.20, 71.55]
    if n == '셀러 앞 길': a['name'] = '셀러 서랍 뒤 서는 자리(0.45↑)'; a['box'] = [72.10, 70.15, 72.55, 70.75]
    if n == '바 팬트리 작업대 앞': a['box'] = [6.6, 69.65, 8.1, 70.28]
    if n.startswith('장애인 화장실 문 앞') and a['box'][0] > 40: a['box'] = [49.55, 64.1, 50.55, 65.55]
    A.append(a)
for nm, x0 in (('서', 29.45), ('동', 49.55)):
    A.append(dict(side='W' if nm == '서' else 'E', name=f'장애인 화장실({nm}) 문 안 곧게 1.0×1.9', box=[x0, 65.65, x0 + 1.0, 67.50], minw=0.9))
D['aisles'] = A
D['설비']['버틀러_상판']['비고'] = '커피·티 머신은 서랍형 와인 셀러 위(셀러 = 남쪽 y 70.15~70.75, 서랍 뒤 서는 자리 0.45↑). 냉장고 = 북쪽 슬림 60·문 동쪽. 상판 동쪽 끝은 곡면벽이라 비움.'
D['운영'] = [x for x in D['운영'] if not x.startswith('장애인 화장실(V10')] + [
    '장애인 화장실(F3, v3g): 문 안 1.0×1.9 m 곧게 비움 — 세면대 = 북서 구석 북벽(무릎 빈칸, 남쪽 봄), 변기 = 북동, 동쪽은 서쪽과 좌우 대칭(문 x 49.55~50.55). 원본 floor-17F.json(동쪽 1곳·0.70 m 문·safety18 빈칸)은 ChatGPT 제작 넣을 때 이 도면대로 맞춤.',
    'EV 홀 출구 포켓 미닫이(F1, v3g): 화재·정전 때 자동 열림 고정(Fail-safe Open) + 양쪽 손 비상 열림 손잡이. 남쪽 보조 출구 2곳은 1.2 m 양여닫이(복도로 열림) 그대로.',
    '룸 A(F6, v3g): 평소 6인 60° 고르게. 휠체어 손님 예약 때 직원이 서쪽(180°) 의자 하나 빼고 양옆 의자만 0.09 m 뒤로 뺌.',
    '동쪽 전실(F4, v3g): 코트장 = 문 없는 오픈 코트 니치(놋쇠 행거봉·간접등), 옷걸이 그대로 넣음.',
    '버틀러 팬트리(F5, v3g): 서랍형 와인 셀러 ↔ 직립 냉장 자리 바꿈 — 셀러 서랍 뒤 직원 서는 자리 0.45 m↑.']
chg([70.95, 62.6, 72.45, 64.05], 'F4 전실 코트장 → 문 없는 오픈 코트 니치 50×55(순개구 0.48) · 벤치 0.05 m 북쪽', '도안 F4')
chg([29.3, 65.6, 31.7, 68.2], 'F3 장애인 화장실(서) 세면대 → 북서 구석(문 안 1.0×1.9 곧게 비움)', '도안 F3')
chg([48.3, 65.6, 50.7, 68.2], 'F3 장애인 화장실(동) 서쪽과 좌우 대칭(문 49.55~50.55 · 세면대 북동 · 변기 북서)', '도안 F3')
chg([33.3, 64.9, 34.7, 65.7], 'F1 남쪽 보조 출구(서) 1.2 m 양여닫이 되돌림(v3f 스크립트 버그)', '도안 F1')
chg([45.3, 64.9, 46.7, 65.7], 'F1 남쪽 보조 출구(동) 1.2 m 양여닫이 되돌림(v3f 스크립트 버그)', '도안 F1')
chg([71.0, 70.1, 72.6, 71.7], 'F5 버틀러: 서랍형 셀러 ↔ 냉장고 자리 바꿈(서랍 뒤 0.45 m↑)', '도안 F5')
chg([72.45, 62.6, 75.4, 65.5], 'F6 룸 A 의자 60° 고르게(사이 0.177 m) · 보조장 100 · 휠체어 때 1개 빼고 양옆 0.09 m 뒤로', '도안 F6')
chg([7.15, 70.2, 8.15, 70.85], 'F6 바 팬트리 트롤리 0.17 m 남쪽(곡면 유리와 0.15 m)', '도안 F6')
chg([72.45, 67.5, 72.95, 68.55], 'F6 룸 B 옷 레일 바닥 자립형', '도안 F6')
chg([35.7, 65.75, 44.3, 66.35], 'F6 라운지 남쪽 대기 소파 ↔ 유리 사이 작은 화분 2', '도안 F6')
chg([4.0, 62.3, 20.5, 63.7], '유리 원칙 남쪽 서쪽 끝 16.5 m 유리 → 막힌 벽(돌) · 창 보는 벤치 3개 뺌', '광수 12/21 13:08')
chg([59.5, 62.3, 76.0, 63.7], '유리 원칙 남쪽 동쪽 끝 16.5 m 유리 → 막힌 벽(돌) · 창 보는 벤치 3개 뺌', '광수 12/21 13:08')
chg([28.4, 62.9, 35.6, 63.7], '유리 원칙 벤치 2개 가운데 유리 앞으로(기둥 옆 길 양옆)', '광수 12/21 13:08')
chg([44.4, 62.9, 51.6, 63.7], '유리 원칙 벤치 2개 가운데 유리 앞으로(기둥 거울 자리 양옆)', '광수 12/21 13:08')
D['바뀐곳_앞판'] = D.get('바뀐곳', [])
D['바뀐곳'] = CH
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats
json.dump(D, open(DIR + '17F_v3g_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('자리', seats, '손님(라운지·바·룸)', seats[L] + seats['샴페인·티 바'] + seats[RA] + seats[RB])
