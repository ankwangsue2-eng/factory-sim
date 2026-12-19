"""Apply surveyed corridors to original5.json. Building rectangles are immutable."""
from routes6 import *
from shapely.affinity import translate
import copy
D=copy.deepcopy(raw);w=D['w'];ns=w['노드'];ee=w['선'];homes0={h['id']:h for h in D['b']}
rg=json.load(open('aligned6.json'))
idx=[]
for k,n,q in occ:
 if k=='wall':continue
 if n=='P252' and k=='stair':q=translate(q,0,-2.4)
 idx.append(q)
I=s.STRtree(idx)
def clear(line,r=.453):return not I.query(line,predicate='dwithin',distance=r).size
def simpl(points,tol=.215):
 i=0;result=[points[0]]
 while i<len(points)-1:
  for j in range(len(points)-1,i,-1):
   ch=LineString([points[i],points[j]])
   if j==i+1 or (clear(ch,.463) and s.hausdorff_distance(ch,LineString(points[i:j+1]))<tol):break
  result.append(points[j]);i=j
 return np.round(result,5).tolist()
runs={};delta=[]
def point(p):
 ns.append([round(x,5)for x in p]);return len(ns)-1
def add(a,b):
 if a!=b:ee.append([a,b,round(dist(ns[a],ns[b]),5)])
def drop(a,b):
 for i,j in enumerate(ee):
  if set(j[:2])=={a,b}:break
 else:raise Exception((a,b))
 delta.append([a,b]);ee.pop(i)
def connect(key,a,b,q):
 poly=simpl([ns[a]]+q[1:-1]+[ns[b]])
 route=[a]
 for u in poly[1:-1]:
  if dist(ns[route[-1]],u)>.018:route.append(point(u))
 route.append(b)
 for i,j in zip(route,route[1:]):add(i,j)
 runs[key]=route
for key,a,b,guide0 in specs:
 if key=='N':b=3167
 # Join both ends of the same alignment at a real junction below N1.
 if key in ['W1','W2']:continue
 connect(key,a,b,rg[key])
def pos(key):return [ns[n] for n in runs[key]]
a=rg['W1'];i=min(range(len(a)),key=lambda j:dist(a[j],[20.7,146.3]))
j=point(a[i]); connect('W1',2124,j,a[:i+1]);connect('W2',j,1976,a[i:])
connect('west',j,1881,[ns[j],[17,146.39],ns[1881]])
# Discontinue previous through routes, retaining only genuine access to occupied doorways.
for a,b in [(2996,3008),(85,86),(103,153),(2217,2246),(3051,3052)]:drop(a,b)
connect("southGate",41,72,[ns[41],ns[72]])
i=min(runs['N'],key=lambda k:dist(ns[k],ns[3050]));connect('NWgate',i,3050,[ns[i],ns[3050]])
# guide in south-east also serves the lower cul-de-sac
addinfo={};lines=[]
for k in runs:
 ll=LineString(pos(k));lines.append(ll)
 print(k,len(pos(k)),round(ll.length,2),clear(ll,.45))
r=s.union_all(lines)
# The width includes coping stones, pilasters and offsets. Keep the remaining low enclosures.
corr=r.buffer(.727,quad_segs=5)
for k,h in homes0.items():
 old=h['walls'];out=[]
 for a,b in old:
  l=LineString([a,b])
  if l.disjoint(corr):out.append([a,b]);continue
  for q in s.get_parts(l.difference(corr)):
   if q.length>.29:out.append(np.round(q.coords,5).tolist())
 if out!=old:
  h['walls']=out;addinfo[k]=round(sum(dist(a,b) for a,b in old)-sum(dist(a,b) for a,b in out),3)
print('walls',addinfo)
homes0['P252']['access2'][2]-=2.4
# Stairs stay on original side of the same house. Give adjacent opposite flight room for the passage.
dropIds='S012 S022 S059 S067 S077 S084 S094 S111 S127 S134 S163 S176'.split()
modified={'W':'L01','W1':'S159','K':'S124','J':'S027','E':'S158','M':'A01','N':'A02','S':'A03','F':'A04'}
D['revision6']={'remove':dropIds,'cuts':delta,'walks':runs,'ids':modified,'wallChanges':addinfo,'access2':'P252'}
def clipped(g):
 if len(g)<2:return []
 return [np.round(v.coords,5).tolist() for v in s.get_parts(LineString(g).difference(dead)) if v.length>.06]
dead=s.union_all([LineString([ns[a],ns[b]]).buffer(.87,cap_style=2)for a,b in delta])
D['paves']=[g for l in D['paves'] for g in clipped(l)]
D['revision6']['spurs']=[g for l in D['spurs']for g in clipped(l)]
print('connectivity',describe(net(ee)),len(ns))
json.dump(D,open(p/'plan.json','w'),ensure_ascii=False,separators=(',',':'))
