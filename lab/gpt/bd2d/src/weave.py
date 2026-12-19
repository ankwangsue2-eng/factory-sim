from paths3 import *
plan0,keys,hard,barriers,ends,a,pts,good=pickle.load(open('/tmp/scene0','rb'));plan.update(plan0)
A=plan['b'];H={a['id']:a for a in A}
def tree(root):
 parent=np.full(a.size,-1,dtype='int32')
 grid(a.size,W,a.ctypes.data,int(root),parent.ctypes.data)
 return parent
def near(q):
 i=nearest(q)
 if 0<=i<a.size and good.ravel()[i]:return i
 y,x=divmod(i,W)
 v,u=np.nonzero(good[max(y-17,0):y+18,max(x-17,0):x+18]);u+=max(x-17,0);v+=max(y-17,0)
 if not len(v):return None
 j=np.argmin((v-y)**2+(u-x)**2)
 return int(v[j]*W+u[j])
def mesh():
 for h in A:
  if not h.get('shops'):
   z=block(h['gate'],0,-.34,h['gate'][3],.83)
   mask=np.zeros_like(a);paint(mask,z,1);a[(mask>0)&(a>0)]=168
 pts.update({'p'+str(i):near(q)for i,q in enumerate([(26.73,119.29),(29.76,119.435),(30.67,118.327),(33.54,120.95),(32.73,134.93),(14.4,125),(37.6,151),(18,119),(132,64),(144,45),(37,139)])})
 sn=[near(p)for i,p in enumerate(plan['w']['노드']) if i%4==0]
 sn=set(pts.values()).union(z for z in sn if z is not None)
 assert None not in sn and set(ends)<=set(pts),set(ends)-set(pts)
 main=pts['T01'];links=defaultdict(set);important=set(pts.values())
 def stitch(parent,starts,root):
  seen={root}
  for z in starts:
   while z not in seen:
    seen.add(z);j=int(parent[z]);assert j>=0
    links[z].add(j);links[j].add(z);z=j
 stitch(tree(main),sn,main)
 # Connect nearby branches by a second approach. No trips are scripted here.
 from scipy.spatial import cKDTree
 qs=list(sn);nearby=cKDTree([position(i) for i in qs])
 for pos in [(46,54),(47,153),(110,205),(199,192),(212,54),(160,119),(110,117)]:
  z=near(pos)
  if z is None:continue
  ns=[qs[i]for i in nearby.query_ball_point(pos,58)]
  stitch(tree(z),ns,z)
 roots={i for i,nb in links.items()if len(nb)!=2}|important
 polylines=[];walked=set()
 for k in sorted(roots):
  for step in sorted(links[k]):
   if (k,step)in walked:continue
   route=[k,step];x,y=route
   while y not in roots:
    z=next(j for j in links[y]if j!=x);route.append(z);x,y=y,z
   walked.add((y,x))
   if len(route)>1:polylines.append(LineString([position(i)for i in route]).simplify(.04))
 E=set();N=[];named={};index={}
 def node(q):
  t=tuple(xy(q))
  if t not in index:index[t]=len(N);N.append(list(t))
  return index[t]
 def line(points):
  k=node(points[0])
  for q in points[1:]:
   i=node(q)
   if k!=i:E.add(tuple(sorted([i,k])))
   k=i
  return k
 tree0=s.STRtree(hard+barriers)
 def clear(q,p):
  r=LineString([p,q])
  return not len(tree0.query(r,predicate='dwithin',distance=.462))
 for l in polylines:
  r=list(l.coords);out=[r[0]];i=0
  while i+1<len(r):
   j=i+1
   for t in range(min(len(r)-1,i+120),i+1,-1):
    if dist(r[i],r[t])>12:continue
    c=LineString([r[i],r[t]])
    m=s.points(r[i+1:t])
    if np.max(s.distance(m,c))>.248:continue
    if clear(r[i],r[t]):j=t;break
   out.append(r[j]);i=j
  line(out)
 for k,i in pts.items():
  v=[position(i)]+ends.get(k,[])
  named[k]=line(v)
  if k in H and not H[k].get('shops'):
   h=H[k];h['node']=named[k];h['gateNode']=node(h['gate']);h['laneNode']=node(v[0])
 # The foyer has a dedicated north-south pedestrian spine parallel to the queue.
 for p,q in [('T01','ticket'),('fore','T01')]:line([ends[p][0],ends[q][0]])
 for c in [0,1,2,3]:line([N[named['p'+str(c)]],N[named['p'+str((c+1)%4)]]]) if clear(N[named['p'+str(c)]],N[named['p'+str((c+1)%4)]]) else None
 print('graph',len(E),len(N))
 plan['w']={'노드':N,'선':[[i,j,round(dist(N[i],N[j]),5)]for i,j in sorted(E)],'goals':named}
 ls=[LineString([N[i],N[j]])for i,j in sorted(E)]
 conflicts=[(i,keys[j],list(ls[i].coords))for i,j in zip(*s.STRtree(hard).query(ls,predicate='dwithin',distance=.4501))]
 print('contacts',len(conflicts),conflicts[:10])
 print('illegal crossing',sum(l.intersects(z)for z in barriers for l in ls))
 print('total length',sum(l.length for l in ls));pickle.dump((plan,keys,hard,barriers,ends),open('/tmp/scene1','wb'))
if __name__=='__main__':mesh()
