from accessplan import *
from shapely.geometry import MultiPoint
import ctypes
grid=ctypes.CDLL('/tmp/grid.so').trace
grid.argtypes=[ctypes.c_int,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p]
S=8;W=264*S+1;J=1882
def paint(a,v,c):
 if v.is_empty:return
 if v.geom_type in ['MultiPolygon','GeometryCollection']:
  for poly in s.get_parts(v):paint(a,poly,c)
  return
 x,y,r,t=v.bounds;xs=np.arange(max(0,int(x*S)),min(W,int(r*S+2)));ys=np.arange(max(0,int(y*S)),min(J,int(t*S+2)))
 if not len(xs)or not len(ys):return
 s.prepare(v);m=s.intersects_xy(v,xs[None,:]/S,ys[:,None]/S)
 a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1][m]=c
def at(f,x,y):return xy(loc(f,x,y))
def nearest(q):return round(q[1]*S)*W+round(q[0]*S)
def position(z):return [int(z%W)/S,int(z//W)/S]
def spine():
 global A,H,homes,shops
 plan.update(json.load(open('gates.json')));A=plan['b'];H={a['id']:a for a in A}
 homes=[h for h in A if not h.get('shops')];shops=[h for h in A if h.get('shops')]
 faces0={};ends={};posts=[];hard=[];app=[];keys=[];shops0=[]
 def push(k,p):hard.append(p);keys.append(k)
 for h in A:
  k=h['id'];g=h['gate'];h['yardItems']=[];h.pop('lean',None);h.pop('node',None)
  p=polyHouse(h)
  if not h.get('shops'):
   f=sideframe(h,h['entryWing'],h['entry']);u=h['doorX']
   # front porch with a deep reveal where the setback is small
   dx,dy=rel(g,*h['threshold'])
   if dy>-.40:
    h['recess']=.535;p=p.difference(block(f,u,-.23,1.255,.62))
    h['threshold']=at(f,u,.156)
   ends[k]=[at(g,0,.83),g[:2]]+([at(g,0,-.87)]if k in 'P044 P156 P253 P356 P404 P407'.split()else[])+[h['threshold']]
   if k=="N2":ends[k]=[at(g,0,.83),g[:2],at(g,0,-.922),at(f,2.872,2.11),h["threshold"]]
   for sign in [-1,1]:
    posts.append(block(g,sign*(g[3]/2+.121),-.092,.268,.25))
   ac=h.get('access2')
   if ac and ac[1]not in ['balcony','gallery']:
    i,_,x,d,L,r=ac;app.append((k,block(frameOf(h,i),x+L/2,d/2,L+.1,d+.08)))
  else:
   n=len(h['shops']);f=frameOf(h,h['front']);B=(f[3]-.14)/n;w=B-.079
   spans=[]
   for i,q in enumerate(h['shops']):
    mid=B*(i-(n-1)*.5);X=w*.5-.759
    options=[]
    for x in np.arange(X,-X-.01,-.16):
     l=LineString([loc(f,mid+x,.02),loc(f,mid+x,.85)])
     if n==1 and len(h['wings'])>1 and l.intersects(polyWing(h['r'],h['wings'][1]).buffer(.57)):continue
     options.append(x)
    if not options:
     print('need shop reorient',k);options=[0]
    u=mid+float(options[0]);q['entrance']=u-mid;v=1.12 if h['family']=='M'else .76
    p=p.difference(block(f,u,-v/2,1.26,v+.02))
    ends[q['uid']]=[at(f,u,.79),at(f,u,.02),at(f,u,.615-v)]
    # Public passage on the street side, goods stay in the left bay.
    shops0.append((k,q['uid'],at(f,u,0),f[2]))
    spans.append(u)
  push(k,p)
 # lobby walls, ticket counter, posts
 rear=Polygon([T['외곽'][0],ne,loc([*se,tf[2]],1.43,0),loc([*T['외곽'][3],tf[2]],1.43,0)])
 plan['rear']=loops(rear)[0];push('T01',rear.difference(block(tf,-7.535,-.98,15.07,2.06)).union(block(tf,-3.049,-1.275,1.82,1.625)))
 for x in [-14.9,-10.53,-8.13,-4,-.27]:push('column',block(tf,x,-.134,.32,.344))
 for i in [-7.79,-4.27,-1.969]:push('brass',block(tf,i,-.89,.274,1.29))
 ends.update(T01=[at(tf,-6.06,1.56),at(tf,-6.06,0),at(tf,-6.06,-1.26)],ticket=[at(tf,-3.049,1.56),at(tf,-3.049,.173)],queue=[at(tf,-3.049,2.86),at(tf,-3.049,1.56)])
 for k,x,y in [('north',9.3,5.8),('east',-4.37,7.8),('east2',-15.7,8.3),('fore',-10,1.57)]:ends[k]=[at(tf,x,y)]
 for i,(x,y,a,t)in enumerate(plan['park']):push('car%d'%i,rect(x,y,a,4.65 if t else 4.44,1.74 if t else 1.71))
 for i,t in enumerate(plan['stops']):
  push(t['id'],Point(t['위치']).buffer(.13))
  r=roads[0];m=r.project(Point(t['위치']));f=[*r.interpolate(m).coords[0],az(r.interpolate(m).coords[0],r.interpolate(m+.05).coords[0])]
  p=loc(f,(-1 if i else 1)*1.01,(-1 if i else 1)*6.69);print('stop',t['위치'],p)
  ends[t['id']]=[xy(p)]
 barriers=[];cross=[]
 for i,c,e in [(0,[153.32,204],6),(1,[121.22,175.2],4.25),(0,[143.61,135],6)]:
  m=roads[i].project(Point(c));f=[*roads[i].interpolate(m).coords[0],az(roads[i].interpolate(m).coords[0],roads[i].interpolate(m+.05).coords[0])]
  for l in [-1,1]:push('signal',Point(loc(f,l*2.25,l*(e+.3))).buffer(.14))
  cross.append(block(f,0,0,2.32,2*e+3))
 for i,e in [(0,6),(1,4.25)]:barriers.append(roads[i].buffer(e+.27).difference(s.union_all(cross)))
 ekeys=list(ends);es=[LineString(x)for x in ends.values()if len(x)>1]
 ET=s.STRtree(es)
 # stair alternatives keep the full rail when it conflicts with a new entry
 for k,v in app:
  h=H[k];ac=h['access2']
  if len(ET.query(v,predicate='dwithin',distance=.58)) or v.intersection(polyHouse(h)).area>.6:
   h['access2']=[ac[0],'balcony',ac[2],.842,min(3.55,ac[4]),ac[5]]
  else:push('stairs'+k,v)
 for j,q in enumerate(posts):push('post'+homes[j//2]['id'],q)
 a=np.full((J,W),13,dtype='uint8')
 for h in A:paint(a,area(h),56)
 paint(a,streetland,6)
 for r in [*roads[2:],LineString(plan['link']),*[LineString(a)for a in plan['spurs']]]:paint(a,r.buffer(.253),2)
 for i,d in [(0,6.77),(1,5.11)]:
  for sign in (-1,1):paint(a,roads[i].offset_curve(sign*d).buffer(.175),1)
 for c in cross:paint(a,c,3)
 paint(a,block(tf,-7.54,1.75,15.1,3.5),3)
 for k in ['S1','C1','S2','N2']:
  pass
 for p0,d in [(l,.682)for l in hard]:paint(a,p0.buffer(d,quad_segs=4),69)
 for p0,k in zip(hard,keys):paint(a,p0.buffer(.558 if k in H else .51,quad_segs=6),0)
 for x in barriers:paint(a,x,0)
 a[:4]=0;a[-5:]=0;a[:,:4]=0;a[:,-4:]=0
 connected,sz=nd.label(a>0);top=np.bincount(connected.ravel())[1:].argmax()+1
 print('zones',sz,top,sorted(np.bincount(connected.ravel()))[-7:])
 good=(connected==top)
 obstacles=s.STRtree(hard)
 pts={}
 def close(t):
  i=obstacles.query(t,predicate='dwithin',distance=.453)
  return [keys[j] for j in i]
 hits=[]
 for k,ppp in ends.items():
  if len(ppp)>1:
   bad=close(LineString(ppp))
   if bad:hits.append((k,bad))
  start=ppp[0]
  y,x=divmod(nearest(start),W);reach=28
  v,u=np.nonzero(good[max(y-reach,0):y+reach+1,max(x-reach,0):x+reach+1]);u+=max(x-reach,0);v+=max(y-reach,0)
  ids0=np.argsort((u/S-start[0])**2+(v/S-start[1])**2)
  for j in ids0[:36]:
   q=v[j]*W+u[j];l=LineString([position(q),start])
   if not close(l) and not any(b.intersects(l)for b in barriers):pts[k]=int(q);break
  else:print('unlinked',k,start,close(Point(start)),connected[y%J,x%W])
 print('entry hits',len(hits),hits[:35])
 pickle.dump((plan,keys,hard,barriers,ends,a,pts,good),open('/tmp/scene0','wb'))
if __name__=='__main__':spine()
