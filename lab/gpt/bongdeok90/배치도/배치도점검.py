# 배치도.json 점검: 건물 겹침 0, 건물이 길 위에 없음, 극장 크기, 길 끊김 없음(모든 길이 한 덩어리로 이어짐)
import json, os, sys
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union
D = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(os.path.join(D,'배치도.json')))
bad = 0
B = [(b['id'], Polygon(b['외곽'])) for b in J['건물']] + [(J['극장']['id'], Polygon(J['극장']['외곽']))]
for i,p in B:
    if not p.is_valid: print('X 다각형 잘못', i); bad += 1
ov = [(a,c,round(p.intersection(q).area,2)) for k,(a,p) in enumerate(B) for (c,q) in B[k+1:] if p.intersects(q) and p.intersection(q).area > 0.01]
print('건물 겹침:', len(ov), ov[:5]); bad += len(ov)
R = {r['id']: LineString(r['중심선']).buffer(r['폭_m']/2, cap_style=2) for r in J['길']}
road = unary_union(list(R.values()))
on = [(i, round(p.intersection(road).area,2)) for i,p in B if p.intersection(road).area > 0.05]
print('길 위 건물:', len(on), on[:5]); bad += len(on)
t = J['극장']; print('극장: 가로 %.1f m x 세로 %.1f m, 넓이 %.0f m2' % (t['가로_m'], t['세로_m'], Polygon(t['외곽']).area))
# 길 이어짐: 길끼리 닿는 그래프가 한 덩어리인지
ids = list(R); seen = {ids[0]}; st = [ids[0]]
while st:
    a = st.pop()
    for c in ids:
        if c not in seen and R[a].buffer(0.3).intersects(R[c]): seen.add(c); st.append(c)
cut = [i for i in ids if i not in seen]
print('길 끊김(따로 노는 길):', cut); bad += len(cut)
from collections import Counter
print('건물 수:', len(J['건물']) + 1, '(극장 포함)'); print('층수 분포:', dict(sorted(Counter(b['층수'] for b in J['건물']).items())))
print('지붕 분포:', dict(Counter(b['지붕'] for b in J['건물'])))
print('결과:', '통과' if bad == 0 else f'실패 {bad}'); sys.exit(1 if bad else 0)
