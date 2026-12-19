from prep import *
import heapq,pickle
from collections import defaultdict
def accesses(L):
 """Multi-source walk from street corners over the split lines. Share routes."""
 adj=defaultdict(dict);src={};prev={};weight={};turns=[]
 lines=[p.boundary for p in L]
 graph=s.union_all(lines,grid_size=.001)
 for e in s.get_parts(graph):
  if e.geom_type!='LineString':continue
  zz=[tuple(q) for q in e.coords]
  for a,b in zip(zz,zz[1:]):
   z=dist(a,b)
   if z>.0001:adj[a][b]=adj[b][a]=z
 def solve():
  h=[(0,v)for v in src];heapq.heapify(h)
  weight.clear();weight.update({p:0 for p in src});prev.clear()
  while h:
   l,u=heapq.heappop(h)
   if l>weight[u]:continue
   for v,d0 in adj[u].items():
    c=l+d0
    if c<weight.get(v,1e9):
     weight[v]=c;prev[v]=u;heapq.heappush(h,(c,v))
 for p in adj:
  if Point(p).distance(road)<.015:src[p]=1
 pts=list(adj);pt=s.STRtree([Point(x)for x in pts])
 for q in sorted((q for q in L if not frontage(q)),key=lambda p:-p.distance(road)):
  solve();best=1e8;t=None
  for j in pt.query(q.boundary,predicate='dwithin',distance=.006):
   p=pts[j]
   for u,d0 in adj[p].items():
    if d0<1.32:continue
    if q.boundary.distance(Point((u[0]+p[0])/2,(u[1]+p[1])/2))>.009:continue
    ll=weight.get(p,1e7)+min(4,d0)*.06+(2.45 if d0<3 else 0)
    if ll<best:t=p,u;best=ll
  if not t or best>1e6:continue
  p,u=t
  l=dist(p,u);t1=min(.91,4.42/l)
  vv=[(p[0]+(u[0]-p[0])*t1,p[1]+(u[1]-p[1])*t1),p]
  src[p]=1
  while p in prev:
   p=prev[p];src[p]=1;vv.append(p)
  if len(vv)>1:turns.append(LineString(vv))
 return s.union_all([l.buffer(.764,quad_segs=2,join_style='bevel')for l in turns]).intersection(region).difference(restricted),turns
def largest(mask):
 h=[0]*mask.shape[1];best=0;box1=None
 for i,row in enumerate(mask.tolist()):
  stack=[]
  for j,b in enumerate(row+[False]):
   if j<len(h):h[j]=(h[j]+1) if b else 0
   v=h[j] if b else 0
   start=j
   while stack and v<stack[-1][1]:
    start,y=stack.pop();score=(j-start)*y+.33*min(j-start,y)**2
    if score>best:best=score;box1=(start,i-y+1,j,i+1)
   if v and (not stack or v>stack[-1][1]):stack.append((start,v))
 return box1
def core(p,theta,step=.157):
 q=rot(-theta,p)
 x,y,r,v=q.bounds
 if max(r-x,v-y)>60:return None
 X,Y=np.meshgrid(np.arange(x,r,step),np.arange(y,v,step))
 A=s.contains_xy(q,X,Y)
 box0=largest(A[1:,1:]&A[1:,:-1]&A[:-1,1:]&A[:-1,:-1])
 if not box0:return
 l,h,r,t=box0
 c=box(x+l*step,y+h*step,x+r*step,y+t*step)
 if not q.covers(c):
  for k in [.032,.06,.09,.126,.19,.31]:
   v=c.buffer(-k,join_style='mitre')
   if not v.is_empty and q.covers(v):c=v;break
  else:return
 a,b,u,v=c.bounds
 return [(a+u)/2,(b+v)/2,theta,u-a,v-b]
def axes(q,ft,ident):
 orient1=obb(q)[0];lengths=sorted(faces(q),reverse=True)
 alpha=atan2(sum(t**2*sin(4*az(p,b))for t,p,b in lengths),sum(t**2*cos(4*az(p,b))for t,p,b in lengths))/4
 keys=[orient1,alpha,az(*lengths[0][1:]),0]
 if ft:keys.append(max(ft,key=lambda f:f[3])[2])
 if len(ident)<4:keys+=([a[2]for a in ft[:11]]+[-.06,.069,-.096,.035])
 Z=[]
 for a in keys:
  r=a-round(a/(pi/2))*pi*.5
  if not Z or min(abs(sin((r-i)*2))for i in Z)>.043:Z.append(r)
 return Z
def optimise(q,ft,key):
 fits=[]
 for t in axes(q,ft,key):
  data=core(q,t,.072 if len(key)<4 else .148)
  if not data:continue
  x,y,a,w,d=data;u=x*cos(a)-y*sin(a);v=y*cos(a)+x*sin(a)
  score=w*d+.23*min(w,d)**2
  fits.append((score,[u,v,a,w,d]))
 return max(fits)[1] if fits else []
def split_all():
 C,L=pickle.load(open('lots.cache','rb'))
 extra,lines=accesses(L)
 import prep
 prep.road=s.union_all([road,extra]);s.prepare(prep.road)
 print('Added access',round(extra.difference(road).area),len(lines),flush=True)
 data={};dropped={}
 for key,q in list(C.items())+[(f'P{i+1:03}',q)for i,q in enumerate(L)]:
  if key.startswith('P'):
   seg=pp(q.difference(extra),3)
   if not seg:continue
   q=max(seg,key=lambda p:p.area)
  q=max(pp(q.buffer(0)),key=lambda r:r.area)
  attr=identity(q)
  ft=frontage(q)
  if not ft and q.area>=20:
   # Split-line remnant may meet a shared way on a small continuous frontage.
   ft=frontage(q.simplify(.03,preserve_topology=True))
  if not ft or attr['match']<.3 or q.area<20:
   dropped[key]=(q,'진입폭' if not ft else '빈터' if attr['match']<.3 else '부속');continue
  r=optimise(q,ft,key)
  if not r:dropped[key]=q,'폭';continue
  data[key]=q,r,ft,attr
 pickle.dump((data,dropped,extra,lines),open('form.cache','wb'))
 print('remainder',Counter(v[1] for v in dropped.values()),'lots',len(data),'core',round(sum(w*h for _,(_,_,_,w,h),_,_ in data.values())))
 for k,(q,r,ft,attr) in data.items():
  if len(k)<4:print(k,round(q.area),np.round(r,2))
 print('short',Counter(int(min(r[3:]))for q,r,_,_ in data.values()))
if __name__=='__main__':split_all()
