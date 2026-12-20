# 17층 v3d (나)안 = v3c + 동쪽 전실 1.3 → 1.5 m(광수 12/20 22:15) + 두 번째 비상문 안(광수 확인 중, 'pending':True)
import json, copy, math, re
from shapely.geometry import Polygon, box, Point, LineString
DIR = '/home/claude/review/17F_완성/도면/'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
PL = Polygon(F['plate'][0])
D = json.load(open(DIR + '17F_v3c_나_안.json'))
D['안'] = '나 v3d'
D['설명'] = '17층 v3d (나)안 — v3c + 동쪽 전실 1.5 m(룸 A·B 안쪽 0.2 m씩, 자리 수 그대로) + 서쪽 바·동쪽 전실 두 번째 비상문(광수 확인 중). 좌표 = floor-17F.json 평면(m)'
RA, RB, RV, BAR = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)', '룸 전실', '샴페인·티 바'
CH = []
def chg(b, t, rv): CH.append(dict(n=len(CH) + 1, box=[round(v, 3) for v in b], t=t, rv=rv))
def sh(b, dx): return [round(b[0] + dx, 4), b[1], round(b[2] + dx, 4), b[3]]
CA = (74.20, 64.275)   # 룸 A 탁자 0.1 m 동쪽, 탁자 Ø1.25 → 1.2, 의자 반지름 0.88 → 0.86
def rot_sq(cx, cy, s, ang):
    c, si = math.cos(ang), math.sin(ang)
    return [[round(cx + c * u - si * v, 4), round(cy + si * u + c * v, 4)] for u, v in ((-s/2, -s/2), (s/2, -s/2), (s/2, s/2), (-s/2, s/2))]
objs = []; ci = 0
for o in D['objs']:
    o = copy.deepcopy(o)
    if o['room'] == RA:
        if o['kind'] in ('rug', 'table'): o['c'] = list(CA)
        if o['kind'] == 'table': o['r'] = 0.6; o['label'] = '둥근 탁자 Ø1.2(월넛)'
        if o['kind'] == 'chair':
            a = math.radians(ci * 60); ci += 1
            o['pts'] = rot_sq(CA[0] + 0.86 * math.cos(a), CA[1] + 0.86 * math.sin(a), 0.50, a)
        if o['kind'] == 'equip': o['box'] = sh(o['box'], 0.2)
        if o['kind'] == 'exitsign': o['box'] = sh(o['box'], 0.2)
    if o['room'] == RB:
        if o['kind'] == 'sofa': o['box'] = [73.40, 66.10, 75.15, 66.80]; o['label'] = '3인 소파 1.75(거울 TV 봄)'
        if o['kind'] == 'rail': o['box'] = [72.45, 67.75, 72.90, 68.95]
        if o['kind'] == 'mirror': o['box'] = [72.95, 68.80, 74.15, 69.00]; o['label'] = '3면 거울 1.2(가운데 43형 거울 TV)'
        if o['kind'] == 'exitsign': o['box'] = sh(o['box'], 0.2)
    if o['room'] == RV:
        if o['kind'] == 'bench': continue          # 비상문 앞 비움 → 대기는 복도 벤치
        if o['kind'] == 'locker': o['box'] = [71.90, 68.40, 72.45, 69.00]; o['label'] = '코트장 55×60(전실 북쪽 끝)'; o['face'] = 'W'
    if o['room'] == BAR and o['kind'] == 'stool' and abs(o['c'][1] - 63.4) < 1e-3:
        if abs(o['c'][0] - 8.4) < 1e-3: continue  # 비상문 앞 비움
        k = round((o['c'][0] - 5.05) / 0.67); o['c'] = [round(5.05 + k * 0.6425, 4), 63.4]
    if o['room'] == BAR and o['kind'] == 'ledge':
        o['pts'] = [[7.85 if abs(x - 8.7) < 1e-6 else x, y] for x, y in o['pts']]; o['label'] = '창가 카운터(곡면 따라, 동쪽 끝 7.85 — 비상문 앞 비움)'
    objs.append(o)
# 비상문(광수 확인 중) — 16층 v5g와 같은 꼴: 앞면 유리 1.0 m 자동 미닫이, 비상 때 열림 고정 → 복도, 안쪽 앞 1.2 m 비움
NEWD = [dict(side='W', kind='door', a=[9.05, 62.85], b=[9.05, 63.85], label='바 비상문 1.0 m(앞면 유리 자동 미닫이, 비상 때 열림 고정 → 복도)', slide=True, exit=True, glass=True, pending=True),
        dict(side='E', kind='door', a=[70.95, 62.85], b=[70.95, 63.85], label='전실 비상문 1.0 m(앞면 유리 자동 미닫이, 비상 때 열림 고정 → 복도)', slide=True, exit=True, glass=True, pending=True)]
W = []
for w in D['walls']:
    w = copy.deepcopy(w)
    if w['side'] == 'E' and w['kind'] in ('wall', 'door') and w['a'][0] == 72.25 and w['b'][0] == 72.25: w['a'][0] = w['b'][0] = 72.45
    if w['kind'] == 'fold' and w['a'][0] == 72.25: w['a'][0] = 72.45
    if w['kind'] == 'glass_int' and w['a'] in ([9.05, 62.6], [70.95, 62.6]) and w['b'][1] == 64.0:
        x = w['a'][0]
        W += [dict(w, a=[x, 62.6], b=[x, 62.85]), dict(w, a=[x, 63.85], b=[x, 64.0])]; continue
    W.append(w)
W += NEWD
D['walls'] = W
for d_ in NEWD:
    x = d_['a'][0]; rm = BAR if d_['side'] == 'W' else RV
    objs.append(dict(side=d_['side'], room=rm, kind='exitsign', shape='rect', box=[x - 0.06, 63.05, x + 0.06, 63.65], label='피난구 유도등(비상문 위)', seat=0, face=None, win=False, new='v3d', mat=None, door=d_['label'], pending=True))
D['objs'] = objs
A = []
for a in D['aisles']:
    a = copy.deepcopy(a); n = a['name']
    if n == '전실 통로(폭 1.3)': a['name'] = '전실 통로(폭 1.5)'; a['box'] = [70.95, 64.0, 72.45, 68.4]
    if n in ('방 A 문 앞', '방 B 문 앞'): a['box'] = sh(a['box'], 0.2)
    if n == '룸 B 문 → 거울 길': a['box'] = [72.90, 67.10, 73.84, 68.10]
    if n == '룸 B 거울 앞 서는 자리': a['box'] = [72.95, 67.75, 74.15, 68.78]
    if n.startswith('룸 A 휠체어'): a['box'] = [73.02, 63.95, 73.6, 64.6]
    A.append(a)
A += [dict(side='E', name='전실 북쪽 끝 → 팬트리 문 길', box=[71.0, 68.4, 71.9, 69.0], minw=0.0),
      dict(side='W', name='바 비상문 앞(안쪽 1.2 m)', box=[7.85, 62.85, 9.05, 63.85], minw=0.9, pending=True),
      dict(side='E', name='전실 비상문 앞(안쪽 1.2 m)', box=[70.95, 62.85, 72.15, 63.85], minw=0.9, pending=True),
      dict(side='W', name='바 비상문 앞(복도 쪽)', box=[9.10, 62.85, 10.30, 63.85], minw=0.9, pending=True),
      dict(side='E', name='전실 비상문 앞(복도 쪽)', box=[69.70, 62.85, 70.90, 63.85], minw=0.9, pending=True)]
D['aisles'] = A
# 소방 S·D·칸 다시(v3c 코드 그대로, 방 벽만 72.45)
src = open(DIR + '17F_v3c_안.py').read()
blk = src[src.index("z = {i: Polygon(zz[2][0])"):src.index("chg([4.0, 62.6, 76.0, 78.0]")].replace('72.25', '72.45')
TV = D['천장TV']; L, BP, RP = 'VIP 라운지', '샴페인 바 팬트리', '프라이빗 룸 팬트리'
exec(blk)
chg([70.95, 62.6, 72.45, 69.0], '동쪽 전실 1.3 → 1.5 m(방 벽 0.2 m 동쪽, 룸 A 탁자 Ø1.25 → 1.2·0.1 m 동쪽, 룸 B 소파 1.75·거울 1.2, 자리 수 그대로)', '광수 22:15')
chg([7.4, 62.6, 9.1, 63.9], '[광수 확인 중] 바 비상문 1.0 m + 앞 1.2 m 비움(창가 바 의자 1 뺌, 남은 5개 0.64 m 간격, 창가 카운터 7.85에서 끝)', '안')
chg([70.9, 62.6, 72.45, 64.0], '[광수 확인 중] 전실 비상문 1.0 m + 앞 1.2 m 비움(대기 벤치 2 뺌 → 복도 벤치, 코트장 북쪽 끝)', '안')
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats; D['바뀐곳'] = CH
D['광수확인중'] = '두 번째 비상문(서쪽 바·동쪽 전실) — 자료의 pending:true. 고르지 않으면 이 문·비움 칸을 빼고 v3c 자리로(바 의자 13, 전실 벤치·코트장 남쪽).'
json.dump(D, open(DIR + '17F_v3d_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('자리', seats, 'S', len(D['소방']['S']), 'D', len(D['소방']['D']))
