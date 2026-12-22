# 15층 v5 = v4 + 광수 12/22 21:17 확정: 직원 층이라 손님 승강기 4대가 지나침 → 입구 없이 매끈한 벽 + 양쪽 의자. 나머지는 v4 그대로(objs 0~207 번호 그대로, 새 가구는 맨 뒤)
import json, os
DIR = os.path.dirname(os.path.abspath(__file__)) + '/'
D = json.load(open(DIR + '_보관/15F_v4_안.json')); O = D['objs']; N0 = len(O)
def add(room, label, kind, x0, y0, x1, y1, col, mir, seat=0, **kw):
    if mir: x0, x1 = 80 - x1, 80 - x0
    O.append(dict(room=room, label=label, kind=kind, shape='rect', box=[round(v, 3) for v in (x0, y0, x1, y1)], h=dict(bench=0.45, plant=1.2, sign=1.6)[kind], col=col, seat=seat, new=20, **kw))
for mir, room in ((False, '서쪽 EV 홀'), (True, '동쪽 EV 홀')):
    for y0 in (66.475, 70.025): add(room, '벤치 3인(애쉬 + 방석) — 막은 승강기 벽 앞', 'bench', 26.36, y0, 26.86, y0 + 1.8, '#DCD3C3', mir, 3, face='W' if mir else 'E', cushion='#6E7A86')
    add(room, '화분 — 막은 승강기 벽 앞 벤치 사이', 'plant', 26.38, 68.93, 26.82, 69.37, '#7E9270', mir)
    add(room, '표지 "직원 엘리베이터 / 복도 양쪽 끝"(14층과 같은 그림 C01, 0.80×0.40, 가운데 높이 1.60)', 'sign', 26.31, 68.75, 26.34, 69.55, '#5B7894', mir, wall=True)
for a in D['aisles']:
    if a['name'].startswith('EV 문 앞 대기'):
        w = '서' in a['name']; a['name'] = f"쉼 홀({'서' if w else '동'}) 가운데 길(벤치 ↔ 벤치)"; a['box'] = [26.87, 65.65, 28.74, 76.4] if w else [51.26, 65.65, 53.13, 76.4]; a['minw'] = 1.8
D['자리']['서쪽 EV 홀'] = D['자리']['동쪽 EV 홀'] = 15
D['안서는EV'] = dict(문='없음 — 매끈한 벽(문틀·버튼·층 표시기·글씨도 없음)', 벽='옆 홀 벽과 같은 재질로 한 면, 이음 선 0', 승강기='승강로와 지나가는 승강기는 그대로', 목록='lab/gpt/in/14F/안서는승강기_목록.md',
                    자리=[dict(이름=f'고객 EV {i + 1}({s})', x=x, y=y) for x, s in ((26.3, '서'), (53.7, '동')) for i, y in enumerate((67.375, 70.925))])
D['설명'] = D['설명'].replace('15층 v4 정식 도면 — ', '15층 v5 정식 도면 — v4 + 손님 승강기 입구 없는 벽 + 양쪽 의자(광수 12/22 21:17) · ')
D['바뀐곳_v4'] = D['바뀐곳']; D['바뀐곳'] = [dict(n=1, box=[26.3, 66.4, 29.3, 71.9], t='서쪽 홀: 손님 승강기 2대 입구 없음(벽) + 벤치 2·화분·표지'), dict(n=2, box=[50.7, 66.4, 53.7, 71.9], t='동쪽 홀: 거울처럼 똑같이')]
json.dump(D, open(DIR + '15F_v5_안.json', 'w'), ensure_ascii=False, indent=0); print('v5 objs', N0, '->', len(O))
