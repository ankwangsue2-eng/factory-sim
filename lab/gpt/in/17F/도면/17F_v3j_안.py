# 17층 v3j = v3i + 광수 12/22 21:16: 손님 승강기 4대(A·B 각 1·2)가 17층에 섬 → 문 4개를 도면에 넣음(16층과 같은 자리·폭). 가구·자리는 v3i 그대로(움직인 것 0)
import json, os
DIR = os.path.dirname(os.path.abspath(__file__)) + '/'
D = json.load(open(DIR + '_보관/17F_v3i_나_안.json'))
for side, x in (('W', 26.3), ('E', 53.7)):
    for i, y in enumerate((67.375, 70.925)):
        D['walls'].append(dict(side=side, kind='door', a=[x, y - 0.625], b=[x, y + 0.625], label=f"고객 EV {i + 1}({'서' if side == 'W' else '동'}) 문 1.25 m(양쪽으로 미끄러짐, 코어)", core=True, slide=True, lift=True, lift_id=f"{'A' if side == 'W' else 'B'}.고객 EV {i + 1}"))
D['aisles'] += [dict(side=s, name=f"고객 EV {i + 1}({'서' if s == 'W' else '동'}) 문 앞 1.5 m 비움", box=[26.35, y - 0.75, 27.85, y + 0.75] if s == 'W' else [52.15, y - 0.75, 53.65, y + 0.75], minw=1.5) for s in 'WE' for i, y in enumerate((67.375, 70.925))]
D['고객승강기'] = dict(서는층='17층에 섬(4대)', 문='16층과 같은 문·문틀·버튼·층 표시', 뺄것="'이 층 안 섬' 글씨 4", 근거='광수 12/22 21:16', 고침='lab/gpt/in/17F/ChatGPT_고침_안서는승강기.md')
D['설명'] = D['설명'].replace('17층 v3i (나)안 — ', '17층 v3j (나)안 — v3i + 고객 승강기 4대가 섬(문 4개) · ')
D['바뀐곳_앞판'] = D['바뀐곳']; D['바뀐곳'] = [dict(n=1, box=[26.0, 66.5, 27.9, 71.8], t='서쪽 홀: 고객 승강기 1·2 문', rv='광수 21:16'), dict(n=2, box=[52.1, 66.5, 54.0, 71.8], t='동쪽 홀: 고객 승강기 1·2 문', rv='광수 21:16')]
json.dump(D, open(DIR + '17F_v3j_나_안.json', 'w'), ensure_ascii=False, indent=0); print('문 4개 넣음')
