# 17층 v3c (나)안 — v3b 위에 도안팀 v3 블라인드 검토(고칠것.md #1~#15) 고침. 칸(방) 크기는 그대로.
# 좌표 = floor-17F.json 평면(m). 저장소 파일은 안 고침. 결과 = 17F_v3c_나_안.json
import json, copy, math
from shapely.geometry import Polygon, box, Point, LineString
DIR = '/home/claude/review/17F_완성/도면/'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
PL = Polygon(F['plate'][0])
D = json.load(open(DIR + '17F_v3b_나_안.json'))
D['안'] = '나 v3c'
D['설명'] = ('17층 v3c (나)안 — v3b + 도안팀 v3 블라인드 검토 고침(룸 A·B 가구, 전실 벤치·코트장, 서쪽 바 설비 여유·스툴, '
           '라운지 TV 경첩·우물천장·회전 의자, 복도 벤치 남쪽, 출구 분산, 장애인 화장실 문, 소방 설비 자리). 칸 크기 그대로. 좌표 = floor-17F.json 평면(m)')
CH = []   # 바뀐 곳: (번호, 상자, 짧은 말, 검토 번호)
def chg(b, t, rv): CH.append(dict(n=len(CH) + 1, box=[round(v, 3) for v in b], t=t, rv=rv))
def R(side, room, kind, label, mat, b, seat=0, face=None, **kw):
    o = dict(side=side, room=room, kind=kind, label=label, mat=mat, new='v3c', seat=seat, face=face, win=False, shape='rect', box=[round(v, 4) for v in b]); o.update(kw); return o
def rot_sq(cx, cy, s, ang):
    c, si = math.cos(ang), math.sin(ang)
    return [[round(cx + c * u - si * v, 4), round(cy + si * u + c * v, 4)] for u, v in ((-s/2, -s/2), (s/2, -s/2), (s/2, s/2), (-s/2, s/2))]

BAR, BP, RP, L = '샴페인·티 바', '샴페인 바 팬트리', '프라이빗 룸 팬트리', 'VIP 라운지'
RA, RB, RV = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)', '룸 전실'
objs = []
for o in D['objs']:
    o = copy.deepcopy(o)
    # ---- 동쪽 룸·전실: 새로 놓음
    if o['side'] == 'E' and o['room'] in ('프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(4인 상담)', '룸 전실'): continue
    # ---- 서쪽 바: 코너 창가 스툴 1 뺌(#9), 백바 2.10 m(#10)
    if o['side'] == 'W' and o['room'] == BAR:
        if o['kind'] == 'stool' and o.get('c') and abs(o['c'][0] - 4.8916) < 1e-3: continue
        if o['kind'] == 'equip': o['box'] = [5.90, 68.33, 8.00, 68.98]; o['label'] = '백바 2.10 m(깊이 0.65 — 아래 제빙·냉장, 양 끝 여유)'; o['new'] = 'v3c'
    # ---- 서쪽 바 팬트리: 냉장고 앞 0.9 m·트롤리 자리(#7·#10)
    if o['side'] == 'W' and o['room'] == BP:
        if o['kind'] == 'cart': o['box'] = [7.30, 70.45, 8.20, 70.95]; o['label'] = '트롤리 자리(가로)'; o['new'] = 'v3c'
        if o['label'] == '직립 냉장 1문': o['box'] = [8.20, 71.00, 9.00, 71.70]; o['label'] = '직립 냉장 1문(문 = 남쪽)'; o['new'] = 'v3c'
        if o['label'].startswith('팬트리 작업대'): o['label'] = '작업대 155(개수대·온수기·쓰레기 내장)'; o['new'] = 'v3c'
    # ---- 라운지: 벽걸이 75" → 65"(#8), 회전 의자 = 대화석(#8)
    if o['room'] == L and o['kind'] == 'tv':
        b = o['box']; o['box'] = [b[0], 73.08, b[2], 74.52]; o['label'] = '벽걸이 TV 65"'; o['new'] = 'v3c'
    if o['room'] == L and o['mat'] == 'swivel':
        o['label'] = '회전 1인 의자(대화석)'; o['new'] = 'v3c'
    if o['room'] == L and o['label'].startswith('AV 장비장'):
        o['box'] = [40.0, 69.2, 41.2, 69.75]; o['label'] = 'AV 장비장 120(천장 TV 3·룸 TV·바 음악)'; o['new'] = 'v3c'
    # ---- 복도 벤치·화분 0.5 m 남쪽(#11)
    if o['room'] == '복도' and o['kind'] in ('bench', 'plant'):
        if o['shape'] == 'rect': b = o['box']; o['box'] = [b[0], round(b[1] - 0.5, 3), b[2], round(b[3] - 0.5, 3)]
        else: o['c'] = [o['c'][0], round(o['c'][1] - 0.5, 3)]
        o['new'] = 'v3c'
    # ---- EV 홀: 라운지 서·동 출구 앞 화분·분리수거함 뺌(#6)
    if o['room'] == 'EV 홀' and o['kind'] in ('plant', 'bin'):
        g = o.get('box') or [o['c'][0] - 0.3, o['c'][1] - 0.3, o['c'][0] + 0.3, o['c'][1] + 0.3]
        if g[1] >= 74.9: continue
    objs.append(o)
chg([3.95, 63.4, 5.35, 64.3], '코너 창가 의자 1 뺌(4.7 cm 겹침)', '#9')
chg([5.85, 68.28, 8.05, 69.03], '백바 2.35 → 2.10 m(유리·문틀 10 cm↑)', '#7·#10')
chg([7.25, 70.4, 9.05, 71.75], '팬트리 냉장고 문 남쪽(앞 0.9 m)·트롤리 가로', '#7')
chg([5.25, 63.9, 8.45, 65.85], '스툴 뒤 0.3 m + 통로 따로', '#9')

# 서쪽 바 팬트리 쓰레기·개수대는 작업대 안(설비 줄)
# ---- 동쪽 전실: 2인 벤치(방 벽에 등, 서쪽 봄) + 코트장(#12·#13)
objs += [R('E', RV, 'bench', '대기 2인 벤치(서쪽 봄)', 'arm_cognac', [71.80, 63.00, 72.25, 63.95], seat=2, face='W'),
         R('E', RV, 'locker', '코트장 60×55', 'walnut', [70.98, 62.65, 71.58, 63.20], face='N')]
chg([70.9, 62.6, 72.3, 64.0], '대기 2인 벤치(서쪽 봄) + 코트장', '#12·#13')
# ---- 룸 A: Ø1.25 탁자 + 의자 6(반지름 0.85) + 보조장 120×45(#4·#13), 휠체어 1석(#5)
CA = (74.10, 64.275)
objs.append(R('E', RA, 'rug', '둥근 러그', 'rug_room', [0, 0, 0, 0]))
objs[-1].update(shape='circ', c=list(CA), r=1.25); objs[-1].pop('box')
objs.append(dict(side='E', room=RA, kind='table', label='둥근 탁자 Ø1.25(월넛)', mat='walnut', new='v3c', seat=0, face=None, win=False, shape='circ', c=list(CA), r=0.625))
for i in range(6):
    a = math.radians(i * 60); cx, cy = CA[0] + 0.88 * math.cos(a), CA[1] + 0.88 * math.sin(a)
    fx, fy = -math.cos(a), -math.sin(a)
    face = ('E' if fx > 0 else 'W') if abs(fx) > abs(fy) else ('N' if fy > 0 else 'S')
    lab = '식사 의자(빼면 휠체어 자리)' if i == 3 else '식사 의자'
    objs.append(dict(side='E', room=RA, kind='chair', label=lab, mat='linen', new='v3c', seat=1, face=face, win=True, shape='poly', pts=rot_sq(cx, cy, 0.50, a), back=[round(math.cos(a), 4), round(math.sin(a), 4)]))
objs.append(R('E', RA, 'equip', '보조장 120×45(접시·와인)', 'walnut', [72.30, 62.68, 72.75, 63.88], face='E'))
chg([72.25, 62.6, 75.95, 65.95], '룸 A 탁자 Ø1.4 → 1.25, 의자 50 cm, 의자 뒤 0.6 m↑, 보조장, 휠체어 1석', '#4·#5')
# ---- 룸 B: 3인 소파 + Ø0.6 탁자 + 옷 레일 1.2 + 3면 거울(가운데 43형 거울 TV) — 천장 55형 TV 없앰(#3·#4·#13)
objs += [R('E', RB, 'sofa', '3인 소파(거울 TV 봄)', 'linen', [73.20, 66.10, 75.10, 66.80], seat=3, face='N'),
         dict(side='E', room=RB, kind='table', label='둥근 탁자 Ø0.6', mat='walnut', new='v3c', seat=0, face=None, win=False, shape='circ', c=[74.15, 67.25], r=0.3),
         R('E', RB, 'rail', '옷 레일 1.2 m', 'gold', [72.25, 67.75, 72.75, 68.95], face='E'),
         R('E', RB, 'mirror', '3면 거울 1.3(가운데 43형 거울 TV)', 'tv', [72.85, 68.80, 74.15, 69.00], face='S')]
chg([72.25, 65.95, 75.5, 69.0], '룸 B 3인(소파)+Ø0.6, 옷 레일·3면 거울 TV, 천장 TV 뺌, 문 남쪽으로', '#3·#4·#13')
# ---- 동쪽 버틀러 팬트리: 쓰레기통 2칸(#7)
objs.append(R('E', RP, 'bin', '쓰레기통 2칸(음식물·일반)', 'bin', [71.00, 71.72, 71.40, 72.10], face='E'))
chg([70.95, 69.0, 73.9, 72.2], '버틀러 상판 끝에 커피·티 머신, 쓰레기통 2칸', '#7')
# ---- 라운지 휠체어 자리 2(창가, 0.9×1.3)(#5)
for x0 in (33.05, 46.05):
    objs.append(R('C', L, 'zone', '휠체어 자리 0.9×1.3', None, [x0, 76.12, x0 + 0.9, 77.42], kind2='wheel'))
chg([32.95, 76.05, 34.05, 77.5], '휠체어 자리', '#5'); chg([45.95, 76.05, 47.05, 77.5], '휠체어 자리', '#5')
chg([28.6, 72.9, 29.9, 74.7], '벽걸이 75" → 65"', '#8'); chg([50.1, 72.9, 51.4, 74.7], '벽걸이 75" → 65"', '#8')
chg([39.9, 69.15, 41.3, 69.8], 'AV 장비장 60 → 120', '#7')
chg([9.05, 62.85, 70.95, 63.5], '복도 벤치·화분 0.5 m 남쪽 → 복도 1.65 → 2.15 m', '#11')

D['objs'] = objs

# ===================== 벽·문 =====================
W = []
for w in D['walls']:
    w = copy.deepcopy(w)
    if w['side'] == 'E' and w['a'][0] == 72.25 and w['b'][0] == 72.25: continue   # 방 벽 새로
    if w['kind'] == 'door' and w['label'] == '라운지 보조 출구 1.2 m': continue      # 출구 옮김
    if w['side'] == 'E' and w['kind'] == 'door' and w['label'] == '바 입구 1.4 m':
        w['label'] = '전실 문 1.4 m(미닫이, 복도 유리 앞으로)'; w['slide'] = True
    if w['side'] == 'W' and w['kind'] == 'door' and w['label'] == '바 입구 1.4 m':
        w['label'] = '바 입구 1.4 m(미닫이, 복도 유리 앞으로)'; w['slide'] = True
    if w['label'] == '라운지 정문 1.8 m': w['label'] = '라운지 정문 1.8 m(양여닫이, 복도로 열림)'; w['sv'] = [0, -1]
    if w['label'] == '화장실 벽' and w['a'][1] == 65.6 and w['b'][1] == 68.2: pass
    W.append(w)
# 방 벽(전실|룸) x 72.25 — 문 A 그대로, 문 B 남쪽(66.10~67.10)으로(#2: 팬트리 문과 띄움)
W += [dict(side='E', kind='wall', a=[72.25, 62.6], b=[72.25, 64.85], label='방 벽(불연 판)'),
      dict(side='E', kind='door', a=[72.25, 64.85], b=[72.25, 65.85], label='룸 A 문 1.0 m(스마트 유리 미닫이 — 정전 때 투명·손으로 열림)', slide=True, exit=True),
      dict(side='E', kind='wall', a=[72.25, 65.85], b=[72.25, 66.10], label='방 벽(불연 판)'),
      dict(side='E', kind='door', a=[72.25, 66.10], b=[72.25, 67.10], label='룸 B 문 1.0 m(스마트 유리 미닫이 — 정전 때 투명·손으로 열림)', slide=True, exit=True),
      dict(side='E', kind='wall', a=[72.25, 67.10], b=[72.25, 69.0], label='방 벽(불연 판)')]
chg([72.1, 66.0, 72.4, 67.2], '룸 B 문 67.95 → 66.10(팬트리 문과 1.9 m)', '#2')
# 장애인·가족 화장실 문(#5): 한쪽으로 치우친 1.0 m 미닫이, 문 넣는 벽 1.35 m → 열린 폭 0.95 m
W += [dict(side='E', kind='wall', a=[49.35, 65.6], b=[50.7, 65.6], label='화장실 벽(미닫이 들어가는 벽 1.35)'),
      dict(side='E', kind='door', a=[48.35, 65.6], b=[49.35, 65.6], label='장애인 화장실 문 1.0 m 미닫이(열린 폭 0.95)', slide=True),
      dict(side='W', kind='wall', a=[30.45, 65.6], b=[31.7, 65.6], label='화장실 벽(미닫이 들어가는 벽 1.25)'),
      dict(side='W', kind='door', a=[29.45, 65.6], b=[30.45, 65.6], label='장애인 화장실 문 1.0 m 미닫이(열린 폭 0.95, 기둥에서 1.1 m 뗌)', slide=True)]
chg([48.25, 65.3, 49.45, 65.9], '화장실 문 1.0 미닫이(한쪽)', '#5'); chg([29.35, 65.3, 30.55, 65.9], '화장실 문 1.0 미닫이(기둥 피해 서쪽)', '#5')
# 라운지 출구(#6·#5): 남쪽 보조 출구 2곳 = 기둥에서 떼어 x 33.4 / 45.4, + 서·동 EV 홀 쪽 1.0 m 2곳(창가 통로 끝)
for x0, sv in ((33.4, [0, -1]), (45.4, [0, -1])):
    W.append(dict(side='C', kind='door', a=[x0, 65.6], b=[x0 + 1.2, 65.6], label='라운지 보조 출구 1.2 m(양여닫이, 복도로 열림)', sv=sv, exit=True))
W.append(dict(side='W', kind='door', a=[29.3, 74.95], b=[29.3, 75.95], label='라운지 서쪽 출구 1.0 m(EV 홀로 열림)', sv=[-1, 0], exit=True))
W.append(dict(side='E', kind='door', a=[50.7, 74.95], b=[50.7, 75.95], label='라운지 동쪽 출구 1.0 m(EV 홀로 열림)', sv=[1, 0], exit=True))
for w in W:
    if w['kind'] == 'door' and (w['label'].startswith('라운지 정문') or w['label'].startswith('바 입구') or w['label'].startswith('전실 문')): w['exit'] = True
chg([33.3, 65.3, 34.7, 65.9], '보조 출구 기둥에서 떼어 옮김', '#5·#6'); chg([45.3, 65.3, 46.7, 65.9], '보조 출구 옮김', '#6')
chg([28.9, 74.85, 29.7, 76.05], '서쪽 EV 홀 출구 새로', '#6'); chg([50.3, 74.85, 51.1, 76.05], '동쪽 EV 홀 출구 새로', '#6')
# 계단 부속실 문(코어, 유도등 검사용 — 그림은 코어 문 그대로)
W += [dict(side='W', kind='door', a=[20.5, 65.6], b=[21.9, 65.6], label='계단 A 부속실 문(코어)', core=True, exit=True),
      dict(side='E', kind='door', a=[58.1, 65.6], b=[59.5, 65.6], label='계단 B 부속실 문(코어)', core=True, exit=True)]
D['walls'] = W

# ===================== 통로·문 앞 =====================
A = []
for a in D['aisles']:
    a = copy.deepcopy(a); n = a['name']
    if n in ('전실 통로(폭 1.3)', '방 B 문 앞', '보조 출구 앞'): continue
    if n == '복도 본 통로 폭': a['box'] = [9.05, 63.45, 70.95, 65.6]; a['minw'] = 1.8
    if n == '창가 통로': a['box'] = [29.4, 74.86, 50.6, 76.09]; a['minw'] = 1.2
    if n == '카운터 앞 통로': a['box'] = [5.8, 63.95, 8.4, 65.8]
    if n == '바 팬트리 작업대 앞': a['box'] = [6.6, 69.65, 8.1, 70.40]
    if n.startswith('TV 밑 비움'):
        cx = float(n.split('(')[1].rstrip(')')); a['box'] = [cx - 0.72, 73.85, cx + 0.72, 74.15]
    A.append(a)
A += [dict(side='E', name='전실 통로(폭 1.3)', box=[70.95, 64.0, 72.25, 69.0], minw=1.2),
      dict(side='E', name='방 B 문 앞', box=[72.25, 66.10, 73.15, 67.10], minw=0.9),
      dict(side='E', name='룸 B 문 → 거울 길', box=[72.80, 67.10, 73.84, 68.10], minw=0.9),
      dict(side='E', name='룸 B 거울 앞 서는 자리', box=[72.80, 67.75, 74.15, 68.78], minw=0.0),
      dict(side='E', name='룸 A 휠체어 자리(의자 빼면)', box=[72.90, 63.95, 73.45, 64.6], minw=0.0, skip_label='식사 의자(빼면 휠체어 자리)'),
      dict(side='W', name='바 냉장고 문 앞 0.9', box=[8.20, 70.10, 9.00, 71.00], minw=0.0),
      dict(side='E', name='버틀러 냉장고 문 앞 0.9', box=[71.00, 69.25, 71.70, 70.15], minw=0.0),
      dict(side='C', name='보조 출구 앞', box=[33.4, 65.65, 34.6, 66.55], minw=0.9),
      dict(side='C', name='보조 출구 앞', box=[45.4, 65.65, 46.6, 66.55], minw=0.9),
      dict(side='W', name='서쪽 출구 문 앞(라운지 안)', box=[29.35, 74.95, 30.25, 75.95], minw=0.9),
      dict(side='E', name='동쪽 출구 문 앞(라운지 안)', box=[49.75, 74.95, 50.65, 75.95], minw=0.9),
      dict(side='W', name='서쪽 출구 문 앞(EV 홀 쪽)', box=[28.3, 74.95, 29.25, 75.95], minw=0.9),
      dict(side='E', name='동쪽 출구 문 앞(EV 홀 쪽)', box=[50.75, 74.95, 51.7, 75.95], minw=0.9),
      dict(side='E', name='장애인 화장실 문 앞(복도)', box=[48.35, 64.1, 49.35, 65.55], minw=0.9),
      dict(side='W', name='장애인 화장실 문 앞(복도)', box=[29.45, 64.1, 30.45, 65.55], minw=0.9)]
D['aisles'] = A

# ===================== 천장: TV 해치·우물천장 =====================
TV = []
for cx in (35.0, 40.0, 45.0):
    TV.append(dict(c=[cx, 74.0], box=[cx - 0.8, 73.95, cx + 0.8, 74.85], label='천장 TV 65형(내려옴)', hinge='남쪽 끝 y 73.95',
                   screen=[cx - 0.72, 73.97, cx + 0.72, 74.07], screen_h=[1.245, 2.055], center_h=1.65, eye=[cx, 71.5], dist=2.5, angle_deg=12.4))
D['천장TV'] = TV
D['우물천장'] = [dict(c=[cx, 72.75], r=1.1, label='우물천장 Ø2.2(간접등)') for cx in (35.0, 40.0, 45.0)]
chg([33.8, 71.6, 46.2, 74.9], '천장 TV 해치 경첩 남쪽(화면 y 74.0, 2.5 m)·우물천장 Ø2.8 → 2.2', '#8')

# ===================== 설비 줄(카운터 안·아래) =====================
D['설비'] = dict(
    서쪽바_앞줄=dict(host=[5.30, 8.10], y=[66.58, 67.38], face='N', pad=0.15, items=[
        ('분리수거 빼는 통', 0.30, None), ('잔 세척기 60', 0.60, 'drop'), ('얼음통(샴페인 버킷)', 0.50, None),
        ('개수대 2조', 0.80, None), ('손 씻는 곳', 0.30, None)],
        top=[('POS', 5.45, 5.75), ('잔 탑·버킷 자리', 6.05, 6.95), ('샴페인 냉장 서랍(위)', 7.0, 7.6)]),
    서쪽바_백바=dict(host=[5.90, 8.00], y=[68.33, 68.98], face='S', pad=0.075, items=[
        ('제빙기 45kg', 0.45, 'flap'), ('와인·샴페인 냉장', 0.60, 'door'), ('2문 냉장 90(우유·과일·디저트)', 0.90, 'door2')],
        top=[('디저트 쇼케이스 60', 5.98, 6.58), ('티 온수기', 6.63, 6.84), ('그라인더', 6.88, 7.08), ('에스프레소 2그룹', 7.12, 7.83)]),
    바팬트리_작업대=dict(host=[6.45, 8.00], y=[69.05, 69.65], face='N', pad=0.05, items=[
        ('쓰레기 빼는 통 2', 0.30, None), ('작업 자리', 0.65, None), ('개수대 1조(아래 온수기)', 0.50, None)]),
    버틀러_상판=dict(host=[71.95, 73.82], y=[69.05, 69.65], face='N', pad=0.045, items=[
        ('손 씻는 곳', 0.40, None), ('담는 자리(아래 데우는 서랍 2단)', 0.60, 'drawer'), ('개수대 1조(아래 온수기)', 0.50, None)],
        top=[('커피·티 머신', 73.45, 73.80)]))

# ===================== 소방 설비 자리 (#6) — 16층 v5g와 같은 꼴 =====================
def FX(side, room, kind, b, label, **kw):
    o = dict(side=side, room=room, kind=kind, shape='rect', box=[round(v, 3) for v in b], label=label, seat=0, face=kw.pop('face', None), win=False, new='v3c', mat=None)
    o.update(kw); D['objs'].append(o)
# 피난구 유도등 = 실제 피난 문 위에만
for w in W:
    if not w.get('exit'): continue
    (ax_, ay), (bx, by) = w['a'], w['b']; mx_, my = (ax_ + bx) / 2, (ay + by) / 2
    rm = {'W': BAR, 'E': RV, 'C': L}[w['side']]
    if '라운지' in w['label']: rm = L
    if '룸 A' in w['label']: rm = RA
    if '룸 B' in w['label']: rm = RB
    if '부속실' in w['label']: rm = '복도'
    if abs(ax_ - bx) < 1e-6: FX(w['side'], rm, 'exitsign', [mx_ - 0.06, my - 0.3, mx_ + 0.06, my + 0.3], '피난구 유도등(문 위)', door=w['label'])
    else: FX(w['side'], rm, 'exitsign', [mx_ - 0.3, my - 0.06, mx_ + 0.3, my + 0.06], '피난구 유도등(문 위)', door=w['label'])
# 통로 유도등(바닥, 화살표 = 가까운 계단 부속실 쪽)
for x in (12.0, 28.0, 36.0, 44.0, 52.0, 68.0):
    d = 'W' if x < 40 else 'E'
    if x in (12.0,): d = 'E'
    if x in (68.0,): d = 'W'
    FX('C', '복도', 'guide', [x - 0.15, 64.47, x + 0.15, 64.57], '통로 유도등(바닥, → 계단)', dir=d)
for x, d in ((34.0, 'W'), (46.0, 'E')):
    FX('C', L, 'guide', [x - 0.15, 75.43, x + 0.15, 75.53], '통로 유도등(바닥, → EV 홀 출구)', dir=d)
# 소화기(벽 매립, 보행 20 m 안)
FX('C', L, 'fire', [31.70, 67.30, 31.82, 67.70], '소화기(분말, 화장실 벽 매립)', face='E')
FX('C', L, 'fire', [48.18, 67.30, 48.30, 67.70], '소화기(분말, 화장실 벽 매립)', face='W')
FX('W', BAR, 'fire', [8.88, 65.70, 9.00, 66.10], '소화기(분말, 화장실 벽 매립 — 바·바 팬트리)', face='W')
FX('E', RV, 'fire', [70.95, 66.50, 71.07, 66.90], '소화기(분말, 화장실 벽 매립 — 전실·룸·버틀러 팬트리)', face='E')
# 옥내소화전(+소화기) — 계단 부속실 벽, 호스 25 m(수평거리 25 m로 라운지 끝까지)
FX('W', '복도', 'fire', [19.25, 65.48, 20.15, 65.60], '옥내소화전+소화기(복도 벽 매립)', face='S')
FX('E', '복도', 'fire', [59.85, 65.48, 60.75, 65.60], '옥내소화전+소화기(복도 벽 매립)', face='S')

# 스프링클러(S, 헤드 수평거리 2.3 m) · 감지기(D, 연기 2종) — 칸마다 격자, TV 해치에서 S 0.6 / D 0.5 m 띄움
z = {i: Polygon(zz[2][0]).buffer(0) for i, zz in zip(F['zoneIDs'], F['zones'])}
wcE, wcW = box(48.3, 65.6, 50.7, 68.2), box(29.3, 65.6, 31.7, 68.2)
barE = z['17F-08'].intersection(box(70.9, 62.6, 76.1, 69.0)); panE = z['17F-08'].intersection(box(70.9, 69.0, 76.1, 73))
def mir(g): return Polygon([(80 - x, y) for x, y in g.exterior.coords])
ROOMS = {
    L: z['17F-05'].union(wcW).difference(wcE).difference(wcW),
    BAR: mir(barE), BP: mir(panE), RP: panE,
    RV: barE.intersection(box(70.95, 62.6, 72.25, 69.0)),
    RA: barE.intersection(box(72.25, 62.6, 77, 65.95)), RB: barE.intersection(box(72.25, 65.95, 77, 69)),
    '복도': box(9.05, 62.6, 70.95, 65.6),
    '서쪽 EV 홀': box(26.3, 65.6, 29.3, 78).intersection(PL), '동쪽 EV 홀': box(50.7, 65.6, 53.7, 78).intersection(PL),
    '장애인 화장실(동)': wcE, '장애인 화장실(서)': wcW}
HATCH = [box(*t['box']) for t in TV]
S, Dt = [], []
def grid(room, g, sp, kind, lim):
    x0, y0, x1, y1 = g.bounds; nx = max(1, math.ceil((x1 - x0) / sp)); ny = max(1, math.ceil((y1 - y0) / sp))
    pts = []
    inner = g.buffer(-0.3)
    for i in range(nx):
        for j in range(ny):
            p = Point(x0 + (i + 0.5) * (x1 - x0) / nx, y0 + (j + 0.5) * (y1 - y0) / ny)
            if not inner.contains(p):
                q = inner.exterior.interpolate(inner.exterior.project(p)) if not inner.is_empty else None
                if q is None or q.distance(p) > sp * 0.5: continue
                p = Point(q.x + (inner.centroid.x - q.x) * 0.05, q.y + (inner.centroid.y - q.y) * 0.05)
            for h in HATCH:
                if h.distance(p) < lim:   # 해치에서 밀어냄(남쪽으로)
                    p = Point(p.x, h.bounds[1] - lim - 0.05)
            pts.append([round(p.x, 2), round(p.y, 2)])
    return pts
for rm, g in ROOMS.items():
    if g.is_empty: continue
    sp = 3.0 if rm not in ('복도',) else 3.2
    for p in grid(rm, g, sp, 'S', 0.6): S.append(dict(room=rm, p=p))
    dsp = 7.0 if rm != '복도' else 10.0
    for p in grid(rm, g, dsp, 'D', 0.5): Dt.append(dict(room=rm, p=p))
for d_ in Dt:
    if any(math.hypot(d_['p'][0] - s_['p'][0], d_['p'][1] - s_['p'][1]) < 0.35 for s_ in S):
        g_ = ROOMS[d_['room']]
        for dx_, dy_ in ((0.4, 0), (-0.4, 0), (0, 0.4), (0, -0.4)):
            q_ = Point(d_['p'][0] + dx_, d_['p'][1] + dy_)
            if g_.buffer(-0.2).contains(q_) and min(h.distance(q_) for h in HATCH) >= 0.55 and all(math.hypot(q_.x - s_['p'][0], q_.y - s_['p'][1]) >= 0.35 for s_ in S):
                d_['p'] = [round(q_.x, 2), round(q_.y, 2)]; break
D['소방'] = dict(S=S, D=Dt, 기준='S = 헤드 수평거리 2.3 m(격자 3.0 m), D = 연기감지기 2종(칸마다 1개 이상, 격자 7 m·복도 10 m), 천장 TV 해치에서 S 0.6 m·D 0.5 m 띄움')
D['칸'] = {k: [[round(x, 3), round(y, 3)] for x, y in (g.exterior.coords if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area).exterior.coords)] for k, g in ROOMS.items()}
chg([4.0, 62.6, 76.0, 78.0], '', '#6')   # 소방 전체(번호만 표에, 그림은 S·D 점)
CH[-1]['t'] = '소방 S·D·유도등·소화기·소화전 전 구역'; CH[-1]['whole'] = True

D['운영'] = [
    '음식(#1): 16층 주방 1 → 뚜껑 닫힌 보온 운반함 55×75 → 16층 손님 복도 → 비상용 EV B → 17층 복도 8.7 m → 전실 → 버틀러 팬트리. 쓴 그릇은 같은 운반함에 담아 16층 주방 1로(17층 퇴식대 없음). 재료·쓰레기 카트는 10:30 전·20:00 뒤만.',
    '천장 TV 3대(#15): 평소 소리 끔·자막(헤드폰), 쇼 시간엔 3대 같은 영상. 불나면(감지기) 자동으로 올라감.',
    '룸 문(#15): 스마트 유리 미닫이 — 정전·화재 때 투명으로 바뀌고 손으로 열림.',
    '장애인·가족 화장실(#5·#13): 원본 floor-17F.json엔 동쪽 1곳(17F-04)뿐 — 이 도면은 v2부터 서쪽 거울 1곳 더(2곳). 3D 만들 때 원본 json에 서쪽 1곳 넣음.']
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats
D['바뀐곳'] = CH
json.dump(D, open(DIR + '17F_v3c_나_안.json', 'w'), ensure_ascii=False, indent=0)
main = sum(v for k, v in seats.items() if k in (L, BAR, RA, RB))
print('물건', len(D['objs']), 'S', len(S), 'D', len(Dt), '자리', seats, '손님 자리(대기 빼고)', main, '바뀐 곳', len(CH))
