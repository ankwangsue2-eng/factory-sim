"""Physical footprint of the stem/flare versus rendered ribbons, plazas, 90cm walking corridors and gates."""
from paths import *
zones=defaultdict(list)
def add(k,q):
 if not q.is_empty:zones[k].append(s.make_valid(q))
for k,m,c,P in A['paths']:
 q=Polygon([pt[:2] for pt in P])
 if k=='ground' and c in (0x848586,0x5f6266,0xa49f95):add('차도',q)
 if k=='alley'and c in (0xcfc8b8,0xbeb8a8,0xbeb5a2):add('골목 포장',q)
 if k=='ground'and m==8:add('보도',q)
for k,l in enumerate(D['streets']):
 road=LineString(l['중심선'])
 if k==0:main=road
 if k<=1:
  w0=6 if k==0 else 4.25;w1=l['폭_m']/2
  add('차도',road.buffer(w0,cap_style=2))
  add('보도',road.buffer(w1+.02,cap_style=2).difference(road.buffer(w0,cap_style=2)))
 elif not l['골목']:add('차도',road.buffer(l['폭_m']/2,cap_style=2))
for b in D['stops']:
 t=main.project(Point(b['위치']));a=main.interpolate(t);b1=main.interpolate(t+.1)
 add('정류장',rect([a.x,a.y,math.atan2(b1.y-a.y,b1.x-a.x)],16,19.2))
for cross in D['cross']:add('횡단보도',box(*sum(cross['사각형'],[])).buffer(.24))
for h in H.values():
 g=h['gate']
 if not h.get('shops'):add('대문 앞',rect(g,g[3]+.73,2.8,0,.3))
for rec in A['shops']:
 x,y=rec[-1][:2];add('점포 앞',rect([x,y,rec[4]],1.68,3.12,0,.41))
add('극장 앞',rect(T,15.8,4.4,-7.535,1.55))
for v in es:add('보행 유효폭',v.buffer(.45,quad_segs=6))
# Controlled play and queues use a wider ground surface than the public graph.
for a in [[26.27,118,33.6,120.11],[32.19,120.21,35,125.3],[18.9,117.65,26.6,119.76]]:add('놀이',box(*a))
V={k:s.STRtree(z)for k,z in zones.items()}
indexAll=s.STRtree([v for z in zones.values() for v in z])
def hits(tree):
 x,y,h,r,k,n=tree
 return [t for t,b in V.items()if len(b.query(Point(x,y),predicate='dwithin',distance=max(r*.105,.15)+.017))]
def detail(L):
 return [[i+1,v[:2],hits(v)] for i,v in enumerate(L)if hits(v)]
if __name__=='__main__':
 print(len(es),len(D['trees']),Counter(k for t in D['trees']for k in hits(t)),len(detail(D['trees'])),detail(D['trees'])[:7])
