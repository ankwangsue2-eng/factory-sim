"""Furnish each approved lot without splitting it. All coordinates use east, north and height, metres."""
from export import *
from shapely.affinity import affine_transform
from shapely.geometry import MultiPoint
from copy import deepcopy
from hashlib import sha256
src=json.loads(Path('approved.json').read_text(encoding='utf8'))
plan=deepcopy(src)
A=plan['b'];H={h['id']:h for h in A}
area=lambda h:Polygon(h['parcel'][0],h['parcel'][1:])
def local(q,r):
 x,y,t=r[:3];a=cos(t);b=sin(t)
 return affine_transform(q,[a,b,b,-a,-x*a-y*b,-x*b+y*a])
def frameOf(h,side):
 x,y,w,d=h['wings'][0][:4];a=h['r'][2]+side*pi/2
 u,v=loc(h['r'],x,y)
 W,D=(d,w)if side%2 else (w,d)
 return [*loc([u,v,a],0,D/2),a,W,D]
def front(h):
 c=[]
 for i in range(4):
  r=frameOf(h,i);gx,gy=rel(r,*h['gate'][:2])
  c.append((abs(gx)*.21+abs(gy)+max(0,-gy)*6+abs(sin(h['gate'][2]-r[2]))*1.05,i))
 return min(c)[1]
def initial():
 for i,h in enumerate(A):
  h['number']=i+1;h['focus']=bool(h['hero']);h['look']=front(h)
  orig=h['t'][0];z=h['levels']
  fam='M'if h['use']=='시장' else 'S' if h['t']=='S1' or h['use']=='가게' and z==1 else 'J'if '가게'in h['use']else 'H'if orig=='H' else 'Y'
  h['family']=fam
  h['french']=bool(fam=='Y'and h['use']=='집'and z==2 and h['k']==0 and not h['focus'])
  if orig!='H':
   short=min(h['wings'][0][2:4])
   ch=min(3.1,math.floor(1.598*short/z*1000)/1000)
   h['fl']=ch;h['wings'][0][6]=round(z*ch,4)
  h['entry']=h['look']
  if fam in ['S','M','J']:
   side=h['look']
   if h['main']:
    def score(j):
     r=frameOf(h,j);g=Point(loc(r,0,.06))
     return min(roads[0].distance(g)-7.5,roads[1].distance(g)-6)+.15*dist(r[:2],h['gate'][:2])
    if min(score(j) for j in range(4))<1.8:side=min(range(4),key=score)
   face=frameOf(h,side)
   h['front']=side
   h['shops']=[dict(sign=(i*17+3)%24,kind=i%9,uid=h['id'])]
   # Keep 59 existing assignments. Match 2F and 2–3F panels to real storeys.
   edits={'E3':21,'P140':12,'P270':17,'P431':6,'P107':5,'P108':4,'P272':4,'P421':4,'P201':24}
   if h['id'] in edits:h['shops'][0]['sign']=edits[h['id']]-1
  h['ironCol']=[0x386655,0x566366,0x748e94,0x3b596b,0x3c564f][(i+h['iron'])%5]
def allocate_market():
 # First slot at each voted market site is compulsory. A second or third bay needs enough frontage.
 shops=[h for h in A if h['family']=='M']
 slots=[]
 for h in shops:
  h['shops']=[];i=h['front'];r=frameOf(h,i)
  if r[3]<5.05:
   cand=[(dist(frameOf(h,j)[:2],h['gate'][:2]),j)for j in range(4)if frameOf(h,j)[3]>5.5]
   if cand and min(cand)[0]<4.7:h['front']=min(cand)[1];r=frameOf(h,h['front'])
  for k in range(min(3,max(1,int((r[3]-.16)/2.38)))):slots.append((h,k,area(h),r))
 m=plan['market'];geo={b['id']:p for b,p in zip(B,P)};cost=[]
 for id in m:
  p=geo[id];cost.append([p.centroid.distance(q)+p.centroid.distance(Point(f[:2]))*.24-9*p.intersection(q).area/p.area+(.48*k if k else -10000) for h,k,q,f in slots])
 I,J=linear_sum_assignment(cost)
 assert len(I)==len(m)==53
 table=[['점포','원도','배정 필지','칸','전면 폭 m','x','y','간판','인접 원본과 겹침 ㎡']]
 for i,j in zip(I,J):
  h,k,q,f=slots[j];id=m[i]
  h['shops'].append(dict(uid=id,kind=int(i)%9,sign=8 if id=="B193" else int(i*13+5)%24,serial=int(i)+1))
 for h in shops:
  ss=h['shops'];assert ss
  f=frameOf(h,h['front']);ss.sort(key=lambda k:rel(f,*geo[k['uid']].centroid.coords[0])[0])
  w=(f[3]-.14)/len(ss)
  for j,slot in enumerate(ss):
   u=(j-(len(ss)-1)/2)*w
   table.append(['M%02d'%slot['serial'],slot['uid'],h['id'],j+1,round(w,3),*xy(loc(f,u,0)),slot['sign'],round(geo[slot['uid']].intersection(area(h)).area,3)])
 write('market53',table[:1]+sorted(table[1:]))
 return table
def write(name,rows):
 with open(report/(name+'.csv'),'w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(rows)
def garden(h):
 r=h['r'];q=area(h);P0=polyHouse(h);site=q.buffer(-.245,quad_segs=2)
 D0=fac(h['gate']);inset=loc(h['gate'],0,-.07)
 mid=Point(loc(h['gate'],0,-1.19));gateKeep=LineString([inset,loc(h['gate'],0,-2.17)]).buffer(.55 if h['open']else .32,quad_segs=2)
 if h['open']and h.get('sight'):
  l,a=h['sight'];p=[*inset,h['gate'][2]+a*pi/180]
  gateKeep=gateKeep.union(LineString([inset,loc(p,0,-min(2.27,l*.94))]).buffer(.259,quad_segs=2))
 reserved=gateKeep.union(Point(inset).buffer(h['gate'][3]*.46,quad_segs=3))
 for x,y,*_ in treemap[h['id']]:reserved=reserved.union(Point(x,y).buffer(.31,quad_segs=2))
 # Keep a clear path through the entrance. Recessed sliding gates suit shallow frontage.
 h['slide']=bool(h['open']and(P0.distance(D0)<1.27 or abs(h.get('sight',[0,0])[1])>25))
 h['yardItems']=[]
 used=site.difference(reserved)
 if h['family']=='Y'and h['levels']>1 and h['use']=='집':
  options=[]
  for j in range(4):
   f=frameOf(h,j);W=f[3];sub=local(used,f);s.prepare(sub)
   for typ,L,d0 in [('straight',5.16,1.01),('return',3.29,1.99),('balcony',2.94,.84),('gallery',4.92,.89)]:
    if W<L+.12:continue
    for x in np.linspace(-W/2+.086,W/2-L-.086,5):
     space=box(x,.017,x+L,d0)
     if not sub.covers(space):continue
     a=1 if rel(f,*h['gate'][:2])[0]<0 else -1
     grade={'straight':9,'return':8.8,'gallery':5,'balcony':4}[typ]+(1 if j==h['look'] else 0)
     if h['number']%3==0 and typ=='return':grade+=.83
     options.append((grade,j,typ,float(x),d0,L,a))
  if h['id']in ('N2','W4'):
   # Keep the original stair location and its upper doorway.
   W=frameOf(h,0)[3];x=-(W-.12)/(3 if h['id']=='N2'else 4)-.45
   options=[(15,0,'straight',x,1.01,5.16,-1)]
  if options:
   _,j,typ,x,d0,L,dir=max(options)
   h['access2']=[j,typ,x,d0,L,dir]
   if h['entry']==j and typ in ('return','straight'):
    # A ground-level threshold under a flight is never the main entrance.
    W=frameOf(h,j)[3]
    if max(x+W/2,W/2-x-L)>1.48:
     h['doorX']=float(x-.771 if x+W/2>W/2-x-L else x+L+.771)
    else:
     h['entry']=min((k for k in range(4) if k!=j),key=lambda k:dist(h['gate'][:2],frameOf(h,k)[:2]))
   f=frameOf(h,j);used=used.difference(rect(*loc(f,x+L*.5,d0*.5),f[2],L+.12,d0+.11))
 # Choose a compact kitchen/wood shed flush with a free outside wall under the eave.
 needs=h['family']=='H' and not any(w[5]=='A1'for w in h['wings'])
 if needs:
  opts=[]
  for side in range(4):
   f=frameOf(h,side);w=f[3];q1=local(used,f);s.prepare(q1)
   for width,depth in [(2.21,1.64),(1.83,1.24),(1.46,.94),(1.22,.69),(1.14,.455),(.86,.32)]:
    if w<width+.2:continue
    for x in np.linspace(-w/2+width/2+.09,w/2-width/2-.09,7):
     if q1.covers(box(x-width/2,.001,x+width/2,depth)):
      score=width*depth+(.51 if side in [1,3]else 0)+abs(x)*.02-(1.61 if side==0 else 0)
      opts.append((score,side,float(x),width,depth))
    if opts and opts[-1][1]==side:break
  if opts:
   _,j,x,w,d=max(opts);h['lean']=[j,x,w,d]
   f=frameOf(h,j);used=used.difference(rect(*loc(f,x,d*.5),f[2],w+.13,d+.09))
  elif len(h['wings'])>1:h['kitchenWing']=True
  else:raise ValueError(('no attached bay',h['id']))
 # A short occupied strip is reserved beside open gates for a small visible plant.
 if h['family']in ('S','M','J'):
  f=frameOf(h,h['front']);u,v=rel(f,*h['gate'][:2])
  frontQ=local(q,f);dist0=[]
  for xx in np.linspace(-f[3]*.45,f[3]*.45,6):
   dist0.append(min([t for t in np.arange(.1,3.7,.1)if not frontQ.covers(Point(xx,t))]+[3.6]))
  h['stallDepth']=max(.22,min(1.24,float(np.quantile(dist0,.18))-.12))
  return
 if h['focus'] and h['id']not in ['W3','W4','W5','S2','N1','E4']:return
 space=local(used.difference(P0.buffer(.103,quad_segs=1)),r)
 rng=random.Random(374+h['number'])
 if space.is_empty:return
 # Several yard objects have different bounding boxes. Keep each entirely in usable space.
 a,b,c,d=space.bounds
 grid=np.mgrid[a+.12:c:.206,b+.1:d:.201].reshape(2,-1).T
 g=grid[s.contains_xy(space,grid[:,0],grid[:,1])]
 if not len(g):return
 gc=rel(r,*h['gate'][:2]);n=h['number']
 series=[('jars',1.51,.57),('sink',.96,.68),('gas',.39,.37),('line',2.22,.28),('coal',.82,.44),('bench',1.91,1.12),('pots',1.23,.32)]
 if n%4==1:series[0],series[5]=series[5],series[0]
 if n%3==0:series[0],series[3]=series[3],series[0]
 if h['t'][0]=='Y':series=series[1:]+[series[0]]
 for kind,w,d in series:
  if kind=='bench'and n%4!=1:continue
  if kind=='coal'and n%3==0:continue
  if kind=='gas'and n%4==2:continue
  if kind=='line'and n%4==0:continue
  cand=[]
  for axis in [0,1]:
   W,D=(w,d)if not axis else(d,w)
   polys=s.box(g[:,0]-W*.5,g[:,1]-D*.5,g[:,0]+W*.5,g[:,1]+D*.5)
   s.prepare(space)
   ids=np.where(s.covers(space,polys))[0]
   if len(ids):
    dd=np.linalg.norm((g[ids]-gc),axis=1)
    i=ids[dd.argmin()if kind in ('bench','pots','jars')else dd.argmax()]
    cand.append((float(np.linalg.norm(g[i]-gc)),axis,int(i),polys[i]))
  if not cand:continue
  _,ax,idx,v=min(cand,key=lambda v:v[:2])
  u,t=map(float,g[idx]);h['yardItems'].append([kind,u,t,ax]);space=space.difference(v.buffer(.075,quad_segs=1))
  g=g[s.contains_xy(space,g[:,0],g[:,1])]
  if not len(g) or len(h['yardItems'])>=5:break
def aperturePaths():
 # Within the assigned lot, find the longest ground-level sightline from the alley through the gate.
 # A compact, shallow lot may have an oblique view only. Preserve the count of open homes per family.
 for h in A:
  if h.get('shops'):continue
  q=area(h).difference(polyHouse(h).buffer(.11,quad_segs=2))
  r=h['gate'];s.prepare(q)
  start=loc(r,0,-.062)
  options=[]
  for angle in [0,-14,14,-28,28,-42,42,-54,54]:
   a=angle*pi/180;p=[*start,r[2]+a]
   line=LineString([start,loc(p,0,-5.25)]);inside=q.intersection(line)
   for o in s.get_parts(inside):
    if o.length>.01 and o.distance(Point(start))<.001:
     options.append((o.length/(1+.01*abs(angle)),o.length,angle))
  score,length0,a=max(options or [(0,0,0)])
  h['sight']=[round(length0,3),a]
 for kind in ['Y','H']:
  hh=[h for h in A if h['family']==kind and not h['focus']]
  n=sum(h['open']for h in hh)
  hh.sort(key=lambda h:h['sight'][0]+.537*h['open'],reverse=True)
  for i,h in enumerate(hh):h['open']=int(i<n)
 print('open gate axes',Counter(h['family']for h in A if h['open']and not h.get('shops')),min((h['sight'][0],h['id'])for h in A if h['open']and not h.get('shops')))
def treeClearance():
 # Remove trunk/awning collisions without moving a building. Prefer the two ends of a canopy.
 for t in plan['trees']:
  x,y,z,r,i,name=t;h=H.get(name)
  if not h or not h.get('shops'):continue
  f=frameOf(h,h['front']);u,v=rel(f,x,y);W=f[3]
  if v>2.14 or v<-.34 or abs(u)>W/2+.34:continue
  q=area(h).buffer(-.23,quad_segs=2).difference(polyHouse(h).buffer(.29,quad_segs=2)).difference(fac(h['gate']).buffer(1.146))
  s.prepare(q)
  pts=[]
  for xx in np.arange(-W*.5-5,W*.5+5,.149):
   for yy in np.arange(-f[4]-1.4,6,.177):
    if abs(xx)<W*.5+.34 and -.32<yy<1.96:continue
    g=loc(f,xx,yy)
    if q.contains(Point(g)):pts.append((dist(g,(x,y))+abs(yy)*.7,*g))
  if pts:t[:2]=[round(a,5)for a in min(pts)[1:]]
  else:h['treeCut']=[round(u,3),round(v,3)]
 print('awning cutouts',[(h['id'],h['treeCut']) for h in A if 'treeCut'in h])


def treeSize():
 for t in plan['trees']:
  x,y,z,r,i,name=t;h=H.get(name)
  if h:
   W=h['wings'][0];base=W[6]+((min(W[2:4])*.5+W[4])*math.tan(h['pitch']*pi/180)+.39 if h['t'][0]=='H'else (1.93 if h['french']else 1.09))
   target=min(14.8,base*1.44)
  else:target=8.8
  t[2]=round(target,3);t[3]=round(min(3.48,max(r*1.03,target*(.265 if i in (0,5)else .354))),3)
  treemap[name].append(t)
def write_plan():
 Path('plan.json').write_text(json.dumps(cleanNum(plan),ensure_ascii=False,separators=(',',':')),encoding='utf8')
 table=[['필지','계열','원래 틀','층','층고','지붕','출입구 x','y','점포 수','부속','고층 보행부','마당 물건','원본']]
 for h in A:
  table.append([h['id'],h['family'],h['t'],h['levels'],round(h['fl'],3),'불란서식'if h['french']else h.get('hip','슬래브'),*h['gate'][:2],len(h.get('shops',[])),'A1'if any(w[5]=='A1'for w in h['wings'])else '벽붙이 광'if h.get('lean')else '',h.get('access2',[None,''])[1],' '.join(q[0]for q in h['yardItems']),' '.join(h['ids'])])
 write('buildings',table)
 print(Counter(h['family']for h in A),sum(h['french'] for h in A),Counter(h.get('access2',[0,'-'])[1]for h in A),Counter(q[0]for h in A for q in h['yardItems']))
 print('Shed',sum('lean'in h for h in A),'inactive',sum('shops'in h for h in A))
treemap=__import__('collections').defaultdict(list)
if __name__=='__main__':
 initial();ma=allocate_market();aperturePaths();treeClearance();treeSize()
 for h in A:garden(h)
 write_plan()
