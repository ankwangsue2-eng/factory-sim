from analysis import *
from pathlib import Path
import py_straight_skeleton as ss, random, os, time
os.chdir(Path(__file__).resolve().parent)
from shapely.geometry.polygon import orient
from shapely.ops import nearest_points
from shapely import maximum_inscribed_circle as mic
from PIL import Image,ImageDraw,ImageFilter
import math
rng=random.Random(19911015)
def rr(z):return round(z,3)
def xy(p):return [rr(p[0]),rr(p[1])]
def coords(r):return list(map(xy,list(r.coords)[:-1]))
def outlines(p):return [coords(p.exterior)]+[coords(i) for i in p.interiors]
def mainpoly(p):return max(s.get_parts(p),key=lambda k:k.area)
def clean(p,e=.035):return orient(mainpoly(p).simplify(e).buffer(0) if mainpoly(p).simplify(e).is_valid else mainpoly(mainpoly(p).buffer(0)),1)
def roof(p):
 for tol in [.105,.18,.3,.42,.5]:
  try:
   q=clean(p,tol);o=outlines(q)
   sk=ss.compute_skeleton(o[0],o[1:]);faces=sk.get_faces()
   v=[[rr(n.position.x),rr(n.position.y),rr(n.time)] for n in sk.nodes]
   if abs(sum(Polygon([v[j][:2] for j in f]).area for f in faces)-q.area)>.03*q.area: continue
   if max(n[2] for n in v)>18:continue
   return [v,[f[:-1] for f in faces]]
  except Exception: pass
 return None
def safepos(p):
 x=mic(p,tolerance=.075)
 return xy(x.coords[0])+[rr(x.length)]
def cc(t):return list(map(rr,t.coords[0]))
def normalize(pt,buf):
 x,y=cc(pt)
 return [x,y]
A=[];F=[];H=[];beg=time.time()
ps=[clean(p) for p in P]
tree=s.STRtree(ps)
roads=[LineString(r['중심선']) for r in d['길']]
roadtree=s.STRtree(roads)
def inroad(pt):return min(roads[i].distance(pt)-d['길'][i]['폭_m']*.5 for i in roadtree.query(pt,predicate='dwithin',distance=10)) if len(roadtree.query(pt,predicate='dwithin',distance=10)) else 100
def free(x,y,f):
 pt=Point(x,y);return not len(tree.query(pt,predicate='dwithin',distance=f))
def fits(x,y,r):return free(x,y,r) and x>r and y>r and x<264-r and y<235-r
def front(p,h):
 loc=[]
 for ring in [p.exterior,*p.interiors]:
  verts=list(ring.coords)
  fs=[]
  for a,b in zip(verts,verts[1:]):
   w=math.dist(a,b)
   if w<1.27:continue
   ux,uy=(b[0]-a[0])/w,(b[1]-a[1])/w;x,y=(a[0]+b[0])/2,(a[1]+b[1])/2
   def out(t):return Point(x+t*uy,y-t*ux)
   depth=0
   for v in [.19,.51,.9,1.55,2.18,3.5]:
    if len(tree.query(out(v),predicate='dwithin',distance=min(.15,v*.8))): break
    depth=v
   if depth<.2:continue
   l=out(.9)
   r=roadtree.nearest(l)
   score=min(w,10)*.55+depth*2+max(0,d['길'][r]['폭_m']*.5+1-roads[r].distance(l))
   fs.append([round(score,2),xy(a),xy(b),depth])
  loc.extend(fs)
 loc.sort(reverse=True);return [f[1:] for f in loc]
for i,(b,p) in enumerate(zip(B,ps)):
 k=0 if b['지붕'].startswith('기와') else (1 if b['지붕'].startswith('슬래브') else 2)
 h=b['층수']*2.83+(.22 if k==1 else -.27)+rng.uniform(-.094,.094)
 f=front(p,h);o=outlines(p);ro=roof(p) if k!=1 else None
 if not ro and k!=1:F.append(b['id'])
 a={'i':b['id'],'k':k,'h':rr(h),'n':b['층수'],'o':o,'p':safepos(p),'f':f,'r':ro,'u':b['용도'],'y':[safepos(Polygon(z).buffer(0)) for z in b['마당'] if Polygon(z).area>1]}
 A.append(a)
# Detached roof pieces left by an open yard retain their parent's ID. Keep patches above 0.20 sq m.
# A constrained triangulation limits two rare, near-degenerate pitched roofs to their own footprint.
def alternateRoof(poly):
 inds={};v=[];f=[]
 def add(pt):
  k=tuple(round(t,4) for t in pt)
  if k not in inds:
   inds[k]=len(v);v.append([*xy(k),rr(Point(k).distance(poly.boundary))])
  return inds[k]
 for tri in s.get_parts(s.constrained_delaunay_triangles(poly)):
  a=list(orient(tri,1).exterior.coords);c=add(tri.centroid.coords[0])
  for u,w in zip(a,a[1:]):
   m=add([(t+b)*.5 for t,b in zip(u,w)])
   f.extend([[add(u),m,c],[m,add(w),c]])
 return [v,f]
for a,poly,src in zip(A,ps,P):
 if a['k']!=1 and not a['r']:a['r']=alternateRoof(poly)
 for x in s.get_parts(src):
  if x.area<.2 or x.area>=mainpoly(src).area-1e-7:continue
  tiny=clean(x,.014)
  a.setdefault('extras',[]).append({'o':outlines(tiny),'r':roof(tiny) or alternateRoof(tiny)})
print('roof err',len(F),F,'time',time.time()-beg,flush=True)
# Measured aerial canopy centers sometimes overlap extracted eaves. Place their trunks in adjoining open ground.
def nearby(x,y,r):
 for dr in np.arange(0,10,.22):
  for ang in np.arange(0,6.28,.32):
   a=x+math.cos(ang)*dr;b=y+math.sin(ang)*dr
   if fits(a,b,r) and inroad(Point(a,b))>-.35:return [rr(a),rr(b),rr(dr)]
 return [x,y,-1]
trees=[nearby(*t['위치'],.245) for t in d['나무']]
print('tree pos',trees)
# Choose a central spot in each yard for props, including gaps that face open alleyways.
for a in A:
 a['y']=[v for v in a['y'] if fits(*v[:2],v[2]*.55)]
park=[]; obstacles=s.union_all([roads[0].buffer(6.02),roads[1].buffer(3.18),roads[2].buffer(2.72),roads[3].buffer(1.97),roads[4].buffer(1.96),roads[5].buffer(1.96),roads[6].buffer(2.85)])
import shapely.affinity as aff
taken=ps+[obstacles]+[LineString([N[v],N[w]]).buffer(.33,quad_segs=2) for v,w,_ in G['선']]+[LineString(e['점']).buffer(1.36,quad_segs=2) for e in D['차로']+D['회전']]
seats=[c for c in d['차_1992'] if c['상태']=='세움']
for c in seats:
 x,y=c['위치']; istruck=c['종류']=='트럭'
 if y>165 and x<145:
  y=roads[1].interpolate(roads[1].project(Point(x,y))).y+3.23
  # Keep the north curb west of the swept path for the turn from lane 10 to 13.
  angle=-.048
 elif x>160:angle=.04
 else:angle=-1.67
 w,l=(.94,2.35) if istruck else (.921,2.27)
 tree2=s.STRtree(taken)
 def findpark():
  for dr in np.arange(0,38,.48):
   for da in range(max(1,int(dr*7))):
    rad=da*6.283/max(1,int(dr*7));xx=x+dr*math.cos(rad);yy=y+dr*math.sin(rad)
    if not(1<xx<263 and 1<yy<234) or not free(xx,yy,.8):continue
    for t in [angle,angle+1.57]:
     u=l*math.cos(t);v=l*math.sin(t);g=w*math.sin(t);j=w*math.cos(t)
     hull=Polygon([(xx+s*u-r*g,yy+s*v+r*j) for s,r in [(1,1),(1,-1),(-1,-1),(-1,1)]])
     if not len(tree2.query(hull,predicate='intersects')) and box(0,0,264,235.2).covers(hull):
      taken.append(hull)
      return [rr(xx),rr(yy),rr(t),int(istruck)]
 z=findpark()
 if z:park.append(z)
print('park',park,flush=True)
# Ambient contact texture at ground level, normalized map coordinates
res=2048
def poly2im(x):return [(int(xx*res/264),int((235.2-yy)*res/235.2)) for xx,yy in x.coords]
mask=Image.new('L',(res,res),255);pen=ImageDraw.Draw(mask)
for p in ps:
 pen.polygon(poly2im(p.exterior),0)
 for inter in p.interiors:pen.polygon(poly2im(inter),255)
ao=Image.blend(mask.filter(ImageFilter.GaussianBlur(2.3)),mask.filter(ImageFilter.GaussianBlur(10.8)),.55)
ao.save('ao.webp',quality=90)
plan=dict(b=A,w=G,g=D,streets=d['길'],theatre=T,front=d['theater_front'],stops=d['bus_stops'],cross=d['건널목'],trees=trees,park=park,parking=d['빈터_주차장'][0]['외곽'])
json.dump(plan,open('plan.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('area',sum(p.area for p in ps),'yards',sum(bool(b['마당']) for b in B),'total',time.time()-beg)
