# 17층 v3e (나)안 = v3d에서 두 번째 비상문 안 뺌(광수 12/20 22:38 '추천대로 해' — 추천 = 안 냄) → 바 창가 의자·카운터, 전실 벤치·코트장은 v3c 자리로
import json, copy
DIR = '/home/claude/review/17F_완성/도면/'
D = json.load(open(DIR + '17F_v3d_나_안.json')); C = json.load(open(DIR + '17F_v3c_나_안.json'))
BAR, RV = '샴페인·티 바', '룸 전실'
D['안'] = '나 v3e'
D['설명'] = '17층 v3e (나)안 — v3c + 동쪽 전실 1.5 m(룸 A·B 안쪽 0.2 m씩, 자리 수 그대로). 두 번째 비상문 없음(광수 12/20 22:38). 좌표 = floor-17F.json 평면(m)'
def is_bar_win(o): return o['room'] == BAR and ((o['kind'] == 'stool' and abs(o['c'][1] - 63.4) < 1e-3) or o['kind'] == 'ledge')
def is_rv(o): return o['room'] == RV and o['kind'] in ('bench', 'locker')
objs = [o for o in D['objs'] if not o.get('pending') and not is_bar_win(o) and not is_rv(o)]
objs += [copy.deepcopy(o) for o in C['objs'] if is_bar_win(o) or is_rv(o)]
D['objs'] = objs
W = [w for w in D['walls'] if not w.get('pending') and not (w['kind'] == 'glass_int' and w['a'][0] in (9.05, 70.95) and w['a'][0] == w['b'][0] and 62.6 <= w['a'][1] <= 64.0 and 62.6 <= w['b'][1] <= 64.0)]
W += [copy.deepcopy(w) for w in C['walls'] if w['kind'] == 'glass_int' and w['a'] in ([9.05, 62.6], [70.95, 62.6]) and w['b'][1] == 64.0]
D['walls'] = W
D['aisles'] = [a for a in D['aisles'] if not a.get('pending')]
CH = [c for c in D['바뀐곳'] if '확인 중' not in c['t']]
for i, c in enumerate(CH): c['n'] = i + 1
CH.append(dict(n=len(CH) + 1, box=[7.4, 62.6, 72.45, 64.0], t='두 번째 비상문 안 냄(바 창가 의자 6·카운터, 전실 벤치·코트장 v3c 자리 그대로)', rv='광수 22:38'))
D['바뀐곳'] = CH
D.pop('광수확인중', None)
seats = {}
for o in D['objs']: seats[o['room']] = seats.get(o['room'], 0) + o.get('seat', 0)
D['자리'] = seats
json.dump(D, open(DIR + '17F_v3e_나_안.json', 'w'), ensure_ascii=False, indent=0)
print('자리', seats, sum(seats.values()), 'walls', len(W), 'pending 남음', sum(1 for x in D['objs'] + W + D['aisles'] if x.get('pending')))
