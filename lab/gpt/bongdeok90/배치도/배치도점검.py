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
# 골목: 막다른 골목 수(끝이 다른 길에 안 닿고 사진 끝도 아님), 끊긴 골목(위 덩어리 검사에 포함)
EDGE = Polygon([(0,0),(J['범위_m'][0],0),(J['범위_m'][0],J['범위_m'][1]),(0,J['범위_m'][1])])
al = [r for r in J['길'] if r.get('골목')]; dead = 0
for r in al:
    others = unary_union([R[k] for k in R if k != r['id']])
    for e in (r['중심선'][0], r['중심선'][-1]):
        from shapely.geometry import Point
        pe = Point(e)
        if pe.distance(others) > 1.0 and EDGE.exterior.distance(pe) > 2.0: dead += 1
print('골목 수:', len(al), '(손 %d, 사진 틈 %d)' % (sum(1 for r in al if not r['id'].startswith('S')), sum(1 for r in al if r['id'].startswith('S'))), '| 막다른 골목 끝:', dead)
cutal = [r['id'] for r in al if r['id'] in cut]; print('끊긴 골목:', len(cutal))
import networkx as nx
for k in ('walk_graph','drive_graph'):
    g = J[k]; G = nx.Graph(); G.add_nodes_from(range(len(g['노드']))); G.add_edges_from((a,b) for a,b,_ in g['선'])
    nc = nx.number_connected_components(G); print(f'{k}: 노드 {len(g["노드"])}, 선 {len(g["선"])}, 덩어리 {nc}'); bad += (nc != 1)
# 보행선이 건물을 지나는지, 횡단보도 밖에서 큰길 차도를 건너는지
from shapely.geometry import LineString
BU = unary_union([p for _,p in B]); wg = J['walk_graph']; Nd = wg['노드']
cw = unary_union([LineString(c).buffer(0.3) for c in wg.get('횡단보도_선', [])])
sec = J.get('큰길_단면', {})
carr = unary_union([LineString(r['중심선']).buffer(r['폭_m']/2 - max(sec.get(r['id'],{}).get('보도_m',[0])), cap_style=2) for r in J['길'] if r['id'] in sec])
thru = [(a,b) for a,b,_ in wg['선'] if LineString([Nd[a],Nd[b]]).intersection(BU).length > 0.05]
cross = [(a,b) for a,b,_ in wg['선'] if LineString([Nd[a],Nd[b]]).difference(cw).intersection(carr).length > 0.3]
print('보행선이 건물 통과:', len(thru), '| 횡단보도 밖 차도 건넘:', len(cross)); bad += len(thru) + len(cross)
print('횡단보도:', len(J['건널목']), '| 버스 정류장:', len(J.get('bus_stops', [])), '| 시장 건물:', len(J.get('market', [])), '| 극장 정면:', 'O' if J.get('theater_front') else 'X')
dg = J['drive_graph']; print('차로:', len(dg.get('차로', [])), '| 회전:', len(dg.get('회전', [])), '| 교행 길:', dg.get('교행_길'))
from collections import Counter as _C
print('용도:', dict(_C(b.get('용도') for b in J['건물'])), '| 1992 차:', dict(_C(c.get('상태') for c in J['차_1992'])))
print('마당 있는 건물:', sum(1 for b in J['건물'] if b['마당']), '(ㅁ자', sum(1 for b in J['건물'] if b.get('형태')=='ㅁ자'), ')')
from collections import Counter
print('건물 수:', len(J['건물']) + 1, '(극장 포함)'); print('층수 분포:', dict(sorted(Counter(b['층수'] for b in J['건물']).items())))
print('지붕 분포:', dict(Counter(b['지붕'] for b in J['건물'])))
print('결과:', '통과' if bad == 0 else f'실패 {bad}'); sys.exit(1 if bad else 0)
