# 17층 v3b (나)안 — v3 (나) 위에 설비 검사 결과(17F_v3_나_설비검사.md) 고친 것. 칸(방) 크기는 그대로, 가구·설비 자리만 바꿈.
# 좌표 = floor-17F.json 평면(m). 저장소 json은 안 고침.
import json, copy
DIR = '/home/claude/review/17F_완성/도면/'
D = json.load(open(DIR + '17F_v3_나_안.json'))
D['설명'] = '17층 v3b (나)안 — v3 (나) + 설비 검사 고침(바 깊이·트롤리 자리·버틀러 팬트리·라운지 서비스장). 칸 크기 그대로. 좌표 = floor-17F.json 평면(m)'
D['안'] = '나 v3b'
objs = []
def R(side, room, kind, label, mat, box, new='v3b', seat=0, face=None):
    return dict(side=side, room=room, kind=kind, label=label, mat=mat, new=new, seat=seat, face=face, win=False, shape='rect', box=[round(v, 4) for v in box])
BAR, BP, RP = '샴페인·티 바', '샴페인 바 팬트리', '프라이빗 룸 팬트리'
SH = 0.27   # 카운터·카운터 의자 남쪽으로 옮김
for o in D['objs']:
    o = copy.deepcopy(o)
    if o['side'] == 'W' and o['room'] == BAR:
        if o['kind'] == 'counter':
            o['box'] = [5.30, 66.58, 8.10, 67.38]; o['label'] = '바 카운터 2.8 m(깊이 0.8 = 손님 상판+아래 설비)'; o['new'] = 'v3b'
        elif o['kind'] == 'zone':
            o['box'] = [5.50, 67.38, 8.10, 68.33]; o['new'] = 'v3b'
        elif o['kind'] == 'equip':
            o['box'] = [5.75, 68.33, 8.10, 68.98]; o['label'] = '백바(깊이 0.65, 높이 1.02 — 아래 냉장·제빙)'; o['new'] = 'v3b'
        elif o['kind'] == 'stool' and o['label'] == '카운터 바 의자':
            o['c'] = [o['c'][0], round(o['c'][1] - SH, 4)]; o['new'] = 'v3b'
        elif o['kind'] == 'cart':
            continue      # 트롤리 → 팬트리 안으로
    if o['side'] == 'W' and o['room'] == BP:
        continue          # 바 팬트리 새로 놓음
    if o['side'] == 'E' and o['room'] == RP:
        continue          # 버틀러 팬트리 새로 놓음
    objs.append(o)
# 서쪽 바 팬트리
objs += [R('W', BP, 'equip', '팬트리 작업대 155', 'steel', [6.45, 69.05, 8.00, 69.65]),
         R('W', BP, 'equip', '직립 냉장 1문', 'steel', [8.20, 70.95, 9.00, 71.65]),
         R('W', BP, 'cart', '트롤리 자리', 'gold', [8.45, 69.95, 8.95, 70.85])]
# 동쪽 버틀러 팬트리
objs += [R('E', RP, 'counter', '버틀러 상판 1.87', 'steel', [71.95, 69.05, 73.82, 69.65]),
         R('E', RP, 'equip', '직립 냉장 1문(동)', 'steel', [71.00, 70.15, 71.70, 70.95]),
         R('E', RP, 'equip', '와인 셀러', 'steel', [71.00, 71.05, 71.60, 71.65])]
# 라운지: 안내 데스크 뒤 장식벽 뒤(북쪽)
L = 'VIP 라운지'
objs += [R('C', L, 'equip', '서비스장 120(물·잔·쟁반·냅킨)', 'walnut', [38.60, 69.20, 39.80, 69.75]),
         R('C', L, 'equip', 'AV 장비장 60(천장 TV)', 'walnut', [40.00, 69.20, 40.60, 69.75])]
D['objs'] = objs
# 벽: 팬트리 문 2개 미닫이(벽 속)
for w in D['walls']:
    if w['kind'] == 'door' and '팬트리 문' in w['label']:
        w['label'] = '팬트리 문 0.9 m(미닫이, 벽 속으로)'; w['slide'] = True
# 통로·문 앞
A = []
for a in D['aisles']:
    a = copy.deepcopy(a)
    if a['side'] == 'W' and a['name'] == '카운터 앞 통로': a['box'] = [5.6, 65.13, 8.4, 66.10]
    if a['side'] == 'W' and a['name'] == '바텐더 드나드는 틈': a['box'] = [8.1, 66.58, 9.0, 68.98]
    if a['name'] == '러그 묶음 남쪽 통로': a['box'] = [a['box'][0], 69.80, a['box'][2], a['box'][3]]
    A.append(a)
A += [dict(side='W', name='바 입구 → 바텐더 틈 길(v3 검사 빈 구간)', box=[8.1, 65.40, 9.0, 66.58], minw=0.9),
      dict(side='W', name='바 팬트리 문 앞(안쪽)', box=[8.1, 69.0, 9.0, 69.90], minw=0.9),
      dict(side='W', name='바 팬트리 작업대 앞', box=[6.60, 69.65, 8.10, 70.35], minw=0.0),
      dict(side='E', name='버틀러 팬트리 문 앞(안쪽)', box=[71.0, 69.0, 71.9, 70.10], minw=0.9),
      dict(side='E', name='버틀러 상판 앞 서는 자리', box=[71.95, 69.65, 73.10, 70.35], minw=0.0),
      dict(side='E', name='셀러 앞 길', box=[71.75, 70.15, 72.35, 71.05], minw=0.0)]
D['aisles'] = A
# 설비(카운터 안·아래에 드는 것) — 그림·설비검사용. 물건 겹침 검사(objs)에는 안 넣음
D['설비'] = dict(
    서쪽바_앞줄=dict(host=[5.30, 8.10], y=[66.58, 67.38], face='N', items=[
        ('분리수거 빼는 통 2', 0.40, None), ('잔 세척기', 0.60, 'drop'), ('얼음통(샴페인 버킷용)', 0.60, None),
        ('개수대 2조', 0.90, None), ('손 씻는 곳', 0.30, None)]),
    서쪽바_백바=dict(host=[5.75, 8.10], y=[68.33, 68.98], face='S', items=[
        ('제빙기 45kg', 0.45, 'flap'), ('와인·샴페인 냉장', 0.60, 'door'), ('2문 냉장(우유·과일·디저트)', 1.25, 'door2')],
        top=[('디저트 쇼케이스 60', 5.80, 6.40), ('티 온수기', 6.85, 7.06), ('그라인더', 7.10, 7.30), ('에스프레소 2그룹', 7.33, 8.04)]),
    버틀러_상판=dict(host=[71.95, 73.82], y=[69.05, 69.65], face='N', items=[
        ('손 씻는 곳', 0.40, None), ('담는 자리(아래 데우는 서랍 2단)', 0.76, 'drawer'), ('개수대 1조(아래 온수기)', 0.50, None), ('끝 빈칸', 0.21, None)]))
json.dump(D, open(DIR + '17F_v3b_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('물건', len(objs), '자리', sum(o['seat'] for o in objs if o['room'] not in ('복도', 'EV 홀')))
