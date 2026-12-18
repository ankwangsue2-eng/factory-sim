"""Read-only plan validation. Run with Python in src after installing requirements.txt."""
from analysis import *
from pathlib import Path
import collections
root=Path(__file__).resolve().parent
m=json.loads((root/'plan.json').read_text(encoding='utf-8'))
assert [i['id'] for i in B]==[i['i'] for i in m['b']]
assert m['w']==G and m['g']==D and m['streets']==d['길']
def poly(i):
 o=i['o']
 return Polygon(o[0],o[1:])
def car(v):
 x,y,a,t=v;w,l=(.911,2.31) if t else (.864,2.21)
 return Polygon([(x+i*l*math.cos(a)-j*w*math.sin(a),y+i*l*math.sin(a)+j*w*math.cos(a)) for i,j in [(1,1),(1,-1),(-1,-1),(-1,1)]])
shapes=[s.union_all([poly(a)]+[poly(q) for q in a.get('extras',[])]) for a in m['b']]+[Polygon(m['theatre']['외곽'])]
idx=s.STRtree(shapes)
footpaths=[LineString([N[a],N[b]]) for a,b,w in G['선']]
park=[car(v) for v in m['park']]
lane=[LineString(k['점']) for k in D['차로']+D['회전']]
dif=sum(a.symmetric_difference(b).area for a,b in zip(P,shapes))
print(json.dumps(dict(buildings=len(shapes),invalid=sum(not v.is_valid for v in shapes),area_m2=round(sum(v.area for v in shapes),4),
 overlap_m2=round(sum(v.area for v in shapes)-s.union_all(shapes).area,6),symmetric_difference_m2=round(dif,5),roofTypes=collections.Counter(i['지붕'] for i in B),uses=collections.Counter(i['용도'] for i in B),
 yardBuildings=sum(bool(i['y'])for i in m['b']),roads=len(m['streets']),alleys=sum(bool(j.get('골목'))for j in m['streets']),crossings=len(m['cross']),busStops=len(m['stops']),walkNodes=len(N),walkEdges=len(G['선']),walkIntersectsHouse=len(idx.query(footpaths,predicate='intersects')[0]),lanes=len(D['차로']),turns=len(D['회전']),
 parkedVehicles=len(park),parkedHitsHouse=len(idx.query(park,predicate='intersects')[0]),parkedHitsPath=len(s.STRtree(footpaths).query(park,predicate='intersects')[0]),parkedMinLaneCenter_m=round(min(v.distance(k) for v in park for k in lane),3),parkedOverlap_m2=round(sum(v.area for v in park)-s.union_all(park).area,6),
 theatreFootprint=round(shapes[-1].area,5)),indent=2,ensure_ascii=False))
