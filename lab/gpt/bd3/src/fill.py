from avenues import *
p0,cars=pickle.load(open('/tmp/scene2','rb'));plan.update(p0);A=plan['b'];H={h['id']:h for h in A}
from shapely import affinity
def union(L):return s.union_all(list(L),grid_size=.0001)
def buffers(ix,region,r):
 return union([ix.geometries[j].buffer(r,quad_segs=3,join_style='round')for j in ix.query(region,predicate='dwithin',distance=r+.06)])
def lines(v):
 if v.geom_type=='LineString':
  if v.length>.28:yield v
 elif hasattr(v,'geoms'):
  for q in v.geoms:yield from lines(q)
plaza=block(tf,-7.535,1.75,15.07,3.5)
play=block([29.64,119.14,.053],0,0,10.318,1.72)
keep=[cars,plaza,play];s.prepare(cars)
for h in A:
 if h.get('shops'):
  f=frameOf(h,h['front']);keep.append(block(f,0,.4,f[3]+.1,1.42))
 else:keep.append(block(h['gate'],0,-.03,h['gate'][3]+.834,.854))
extra=s.STRtree(keep[1:])
walls=[]
def boundary():
 for h in A:
  k=h['id'];q=area(h);t=h['gate']
  strips=[]
  v=buffers(walk,q,.836).union(cars.buffer(.38).intersection(q.envelope.buffer(1)))if q.distance(cars)<.5 else buffers(walk,q,.836)
  v=v.union(buffers(extra,q,.065))
  for l,a,b in faces(q):
   if l<.38:continue
   for seg in lines(LineString([a,b]).difference(v)):
    if seg.length<.39:continue
    x,y=seg.coords[0],seg.coords[-1]
    if dist(x,b)<dist(y,b):x,y=y,x
    strips.append([xy(x),xy(y)])
    walls.append(block([*x,az(x,y)],seg.length/2,-.096,seg.length+.06,.321))
  h['walls']=strips
 print('fences',len(walls))
def leans():
 reserves=[];roll=[]
 for h in A:
  if h['family']!='H' or any(m[5]=='A1'for m in h['wings']):continue
  k=h['id'];q=area(h);g=h['gate'];building=polyHouse(h)
  avoid=buffers(walk,q,.615).union(buffers(extra,q,.092));q0=q.buffer(-.32).difference(avoid)
  s.prepare(q0)
  options=[]
  for i in range(4):
   f=frameOf(h,i)
   for width,depth in [(2.06,1.31),(1.62,.89),(1.14,.62),(.956,.392),(.86,.265)]:
    opts=[]
    for u in np.linspace(-(f[3]-width-.25)/2,(f[3]-width-.25)/2,14):
     p=block(f,u,depth*.5+.01,width+.16,depth+.014)
     if not q0.covers(p) or building.intersection(p).area>.0001:continue
     opts.append((width*depth+.025*p.distance(Point(g[:2])),i,float(u),width,depth,p))
    if opts:options+=opts;break
  if not options:print('no shed',k);continue
  _,i,u,w0,d0,p=max(options,key=lambda z:z[0]);h['lean']=[i,u,w0,d0];reserves.append(p);roll.append(w0*d0)
 print('sheds',len(roll));return reserves
def compact():
 for h in A:
  if 'shops'in h:continue
  q=area(h).difference(polyHouse(h).buffer(.115,quad_segs=3));s.prepare(q)
  g=h['gate'];pt=loc(g,0,-.06);vals=[]
  for a0 in [0,14,-14,28,-28,42,-42,54,-54,65,-65]:
   l=LineString([pt,loc([*pt,g[2]+a0*pi/180],0,-5.25)])
   for r in lines(l.intersection(q)):
    if r.distance(Point(pt))<.001:vals.append((r.length,a0))
  h['sight']=max(vals or [(0,0)])
 for fam in ['H','Y']:
  L=[h for h in A if h['family']==fam]
  n=sum(h['open']for h in L)
  L.sort(key=lambda h:(h['sight'][0]>=1.5,h['open']+h['focus']*.4,h['sight'][0]),reverse=True)
  for i,h in enumerate(L):h['open']=int(i<n)
  print('open',fam,n,L[n-1]['sight'])
def green(lean):
 upper=[polyHouse(h,True)for h in A]+[theatre]+lean
 for h in A:
  if 'access2'in h:
   i,_,x,d,l,r=h['access2'];upper.append(block(frameOf(h,i),x+l/2,d/2,l+.14,d+.14))
  if h.get('shops'):
   f=frameOf(h,h['front']);upper.append(block(f,0,.698,f[3]+.16,1.513))
 upper+= [block(h['gate'],0,-.365,h['gate'][3]+.82,1.236)for h in A if not h.get('shops')]
 upper=s.STRtree(upper)
 low=s.STRtree(hard+walls+lean+keep[1:])
 used=[];pts=[];pol=[]
 # Sample concentric neighbourhoods, favour tall trees on open ground.
 def choose(p,typ,R,minimum=.86):
  x,y=p[:2]
  for start,end in [(0,4.35),(4.35,10.1),(10.1,21)]:
   d=np.arange(start,end,.35);g=np.arange(44)*2.399963
   X=(x+d[:,None]*np.cos(g)).flatten();Y=(y+d[:,None]*np.sin(g)).flatten()
   P=s.points(X,Y);mask=(X>.39)&(Y>.39)&(X<263.61)&(Y<234.81)
   def avoid(z,r):mask[z.query(P,predicate='dwithin',distance=r)[0]]=False
   avoid(walk,.697 if typ else .67);avoid(low,.266 if typ else .348)
   if pts:avoid(s.STRtree(pts),1.82 if typ else 1.29)
   mask[s.dwithin(cars,P,.31)]=False
   m=np.where(mask)[0]
   if not len(m):continue
   PP=P[m];ds=s.distance(PP,upper.geometries[upper.nearest(PP)])
   ds2=s.distance(PP,low.geometries[low.nearest(PP)])
   if typ:fit=np.minimum(np.minimum((ds-.19)/.862,(ds2-.058)/.169),R)
   else:fit=np.minimum(1.32,ds-.04)
   score=fit-.172*np.hypot(X[m]-x,Y[m]-y)
   if fit.max()<minimum:continue
   j=np.argmax(np.where(fit>=minimum,score,-1e6));o=m[j];pts.append(P[o])
   return [round(X[o],5),round(Y[o],5)],float(fit[j])
  raise ValueError((p,R))
 for pos,azim,z,ex in json.load(open('poleInput.json')):
  p,r=choose(pos,False,1,.78)
  pol.append([[*p,pos[2]],azim,z>10])
  used.append(Point(p).buffer(.288))
 plan['poles']=pol
 for t in sorted(plan['trees'],key=lambda z:z[5]=='road'):
  x,y,z,r,i,k=t;p,r0=choose(t,True,r,1.05)
  t[:2]=p;t[3]=round(r0,4);t[2]=round(min(z,4.28*r0+1.16),4)
  used.append(Point(p).buffer(r0*.175+.054))
 print('tree radii',np.round(np.percentile([t[3]for t in plan['trees']],[0,25,50,75,100]),2),flush=True)
 return used
def items(lean,used):
 index=s.STRtree([*hard,*walls,*lean,*keep[1:],*used])
 # storeys and decks are kept clear; organise herbs and crocks into long parallel rows.
 for h in A:
  if h.get('shops'):continue
  r=h['r'];k=h['id'];q=area(h)
  m=q.buffer(-.072).difference(buffers(index,q,.213)).difference(buffers(walk,q,.535))
  if not h.get('shops'):
   m=m.difference(block(h['gate'],0,-.322,h['gate'][3]+.91,1.35))
   if h.get('access2'):
    side,_,xx,depth,L,direction=h['access2']
    m=m.difference(block(frameOf(h,side),xx+L/2,depth/2,L+.32,depth+.32))
  if len(h['wings'])and h['wings'][0][5]=='tile':
   for i in range(len(h['wings'])):
    f=sideframe(h,i,0);m=m.difference(block(f,0,.566,f[3],1.249))
  if m.is_empty:continue
  m=local(m,r)
  a,b,c,d=m.bounds
  x,y=np.meshgrid(np.arange(a+.15,c,.185),np.arange(b+.14,d,.171))
  ok=s.contains_xy(m,x,y);grid=np.stack([x[ok],y[ok]],axis=1);n=h['number']
  things=[('jars',1.565,.736),('line',2.27,.185),('sink',1.004,.715),('gas',.405,.4),('coal',.831,.385),('pots',1.117,.383)]
  if n%3==1:things[0],things[2]=things[2],things[0]
  if n%2 or k in ['N2','C1']:things.insert(0,('bench',1.933,1.24))
  for name,w,d in things:
   if not len(grid):break
   options=[];s.prepare(m)
   for a0 in (0,1):
    a,b=(d/2,w/2)if a0 else(w/2,d/2);x,y=grid.T;rects=s.box(x-a,y-b,x+a,y+b)
    good=np.flatnonzero(s.covers(m,rects))
    if len(good):
     u,v=rel(r,*h['gate'][:2]);ds0=np.hypot(x[good]-u,y[good]-v)
     j=np.argmin(ds0) if name=='bench'else np.argmax(ds0)
     i=good[j];options.append((ds0[j],a0,rects[i],x[i],y[i]))
   if options:
    _,a0,t,x,y=min(options,key=lambda v:v[0]);h['yardItems'].append([name,round(x,5),round(y,5),a0])
    m=m.difference(t.buffer(.058,quad_segs=1));grid=grid[s.contains_xy(m,*grid.T)]
    if len(h['yardItems'])>=6:break
 print('items',Counter(y[0]for h in A for y in h['yardItems']))
if __name__=='__main__':
 compact();boundary();lean=leans();used=green(lean);items(lean,used)
 pickle.dump((plan,walls,lean,used),open('/tmp/scene3','wb'));dump()
