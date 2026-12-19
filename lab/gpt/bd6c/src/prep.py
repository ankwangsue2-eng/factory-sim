"""BD 2-A. East/north metres. Rebuild blocks and lots from street rights of way.
The only inherited building measurements are zoning votes and T01.
"""
from analysis import *
from pathlib import Path
from math import sin,cos,atan2,hypot,dist,pi
from shapely import affinity as af
from shapely.geometry.polygon import orient
from collections import Counter
import random,os,sys,statistics
here=Path(__file__).resolve().parent
os.chdir(here)
report=here.parent/'report'
survey=json.load(open('survey.json',encoding='utf8'))
region=box(0,0,264,235.2)
F=box(8,105,50,160)
theatre=P[-1]
orig=s.STRtree(P[:-1])
street=survey['streets']
roads=[LineString(q['중심선'])for q in street]
# Dead ends were digitised to the edges of eaves. Keep the surveyed centre.
def width(r):
 w=r['폭_m']
 if r['id'][0]=='S':return max(1.5,w-.61)
 return w
roadWidths=[width(r) for r in street]
def surface(l,w):return l.buffer(w/2,cap_style='flat',join_style='mitre',mitre_limit=1.75)
beds=[surface(r,w) for r,w in zip(roads,roadWidths)]
# Private entry from L02, S141. The widened central apron doubles as the play court.
link=[[15.11,118.14],[27.51,118.86],[34.27,119.14]]
access=surface(LineString(link),2.76)
road=s.union_all([*beds,access])
ped=[LineString([N[a],N[b]]) for a,b,w in G['선']]
pedtree=s.STRtree(ped)
majorRd=s.union_all(beds[:3]+[beds[6]])
parking=Polygon(survey['parking'])
carparks=s.union_all([af.rotate(box(x-2.35,y-.94,x+2.35,y+.94),a,use_radians=True)for x,y,a,k in survey['park']])
restricted=s.union_all([theatre,parking,carparks,box(142.86,45.03,146.14,54.72),box(128.97,65.36,131.08,70.06)])
blocks=region.difference(s.union_all([road,restricted]))
def pp(q,eps=.1):
 return [p for p in s.get_parts(q) if p.geom_type=='Polygon' and p.area>eps]
def xy(p):return [round(v,5)for v in p[:2]]
def ring(p):return [xy(z)for z in p.coords[:-1]]
def loops(q):
 q=orient(q,1)
 return [ring(q.exterior)]+[ring(h)for h in q.interiors]
def az(a,b):return atan2(b[1]-a[1],b[0]-a[0])
def rot(a,r):return af.rotate(r,a,origin=(0,0),use_radians=True)
def faces(p):
 for ring in [p.exterior,*p.interiors]:
  q=list(ring.coords)
  for v,w in zip(q,q[1:]):yield (dist(v,w),v,w)
def obb(p):
 u=p.minimum_rotated_rectangle;l,a,b=max(faces(u));t=az(a,b)
 return t-round(t/pi)*pi,l,u.area/l
def rect(x,y,t,w,d):
 return Polygon([(x+cos(t)*a-sin(t)*b,y+sin(t)*a+cos(t)*b)for a,b in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]])
def nearby(T,q,d=0):
 return [T.geometries[j]for j in T.query(q,predicate='dwithin',distance=d)]
def identity(q):
 v=sorted([(float(q.intersection(P[j]).area),int(j))for j in orig.query(q,predicate='intersects')],reverse=True)
 v=[(a,j)for a,j in v if a>.003]
 def vote(k):
  c=Counter()
  for a,j in v:c[survey['b'][j][k]]+=a
  return c.most_common(1)[0][0] if c else None
 n=statistics.median([survey['b'][j]['n'] for a,j in v])if v else 0
 highest=0;left=sum(a for a,j in v)*.5
 for level,a in sorted((survey['b'][j]['n'],a)for a,j in v):
  left-=a
  if left<=0:highest=level;break
 return dict(wmed=highest,ids=[B[j]['id']for _,j in v],use=vote('u'),k=vote('k'),med=n,match=round(sum(a for a,j in v)/q.area,5))
# The frontages meeting the review window are split on surveyed alleys and
# locally aligned axes. Their envelopes continue to the rear of the entire lot.
def demoSections():
 def group(key,x1,x2,ys,slope=0.):
  for i,(y1,y2) in enumerate(zip(ys,ys[1:])):
   yield key+str(i+1),Polygon([(x1,y1),(x2,y1+slope),(x2,y2+slope),(x1,y2)])
 yield from group('W',0,14.5,[105.21,115.2,127.9,137.81,147.8,159.8])
 def edge(y):return 12.73+(y-128.4)*.065
 def cut(u,v,l,h):return Polygon([(u(l),l),(v(l),l),(v(h),h),(u(h),h)])
 # Use the centre line as a common dividing edge. Alley width is already removed.
 L=lambda y:13.2+(y-134.4)*.061;R=lambda y:35.52+(y-134.4)*.078
 M=lambda y:23.29+(y-122)*.052+max(0,min(1,(y-145.38)/2))*1.94
 def XY(key,a,b,c):
  for j,(u,v)in enumerate([(L,M),(M,R)]):
   q=cut(u,v,a,b)
   yield key+str(j+1),q.intersection(c)
 for k,l,h in [('S',103.87,118.78),('C',118.78,130.16),('M',130.16,145.38),('N',145.38,160.24)]:
  if k=='N':M=lambda y:26.63+(y-145.38)*.041
  yield from XY(k,l,h,box(0,0,60,170))
 for i,(l,h)in enumerate([(102.42,112.03),(112.03,120.14),(120.14,130.23),(130.23,143.54),(143.54,159.86)]):
  if i==1:yield 'E2',cut(R,lambda y:46.77,112.03,130.23)
  elif i==2:yield 'E3',box(46.77,112.03,55.18,130.23)
  else:yield 'E'+str(i+1),cut(R,lambda y:50.86,l,h)
def demo():
 done=[];cells={}
 for key,t in sorted(demoSections(),key=lambda m:m[0][0]=='W'):
  if done:t=t.difference(s.union_all(done))
  parts=pp(t.intersection(blocks))
  if not parts:continue
  q=max(parts,key=lambda v:v.area);cells[key]=q
  done.append(t)
 return cells,blocks.difference(s.union_all(done))
def band(q,a,t):
 x=q.centroid.x;y=q.centroid.y
 L=cos(a);V=sin(a)
 return Polygon([(x+L*z-V*v,y+V*z+L*v)for z,v in [(-600,-600),(t,-600),(t,600),(-600,600)]])
def cutLots(block,goal=105):
 """Fit a principal bounding rectangle and try balanced frontage-preserving cuts."""
 result=[]
 # Local road boundaries keep polygon clipping cheap.
 rd=road.intersection(box(*block.buffer(.12).bounds)).buffer(.002)
 s.prepare(rd)
 def split(q,depth=0):
  A=q.area
  if A<goal*1.43 or depth>16:
   if A>=20:result.append(q)
   return
  angle,l,d=obb(q);n=max(2,round(A/goal))
  best=-1e15;chosen=None
  for k in [0,1]:
   if k and l/d>1.36:continue
   w=[l,d][k]
   for factor in (set([0.,-.044,.044,-.105,.105])if n<6 else [0.,-.053,.053]):
    a=angle+k*pi/2;off=w*(factor+(int(n/2)/n-.5))
    z=band(q,a,off)
    parts=pp(q.intersection(z))+pp(q.difference(z))
    if len(parts)<2:continue
    score=-.285*k-.34*(len(parts)-2)
    for v in parts:
     ar=v.area
     if ar<33:score-=4*ar/goal+.32;continue
     score+=min(1,ar/goal)*(ar/(v.length**2))*17
     if ar<168:
      e,f,g=obb(v)
      score-=1.32*max(0,f/g-1.36)+max(0,6.8-g)
     if not rd.intersects(v):score-=3.45
     if ar<goal*.63:score-=(goal*.63-ar)/goal*2
     score-=.62*abs(ar/goal-round(ar/goal))
    if score>best:chosen=parts;best=score
  if chosen is None:result.append(q);return
  for v in chosen:
   if v.area<20:continue
   split(v,depth+1)
 split(block);return result
def generate():
 cells,rest=demo();lst=[]
 for area in sorted(pp(rest,24),key=lambda q:-q.area):
  if area.area<25:continue
  for k in cutLots(area):
   lst.append(k)
 return cells,lst
def frontage(q):
 # Split frontages into genuinely continuous intervals before testing openings.
 q=orient(q,1)
 out=[]
 for length,a,b in faces(q.simplify(.0001)):
  if length<1.03:continue
  line=LineString([a,b])
  if not road.intersects(line):continue
  # The centres on both sides must be land and a street, not the edge of the model.
  t=az(a,b)
  for r in [.5,.25,.75,.125,.875]:
   if min(1-r,r)*length<.52:continue
   x=a[0]+r*(b[0]-a[0]);y=a[1]+r*(b[1]-a[1])
   if not road.contains(Point(x+.15*sin(t),y-.15*cos(t))):continue
   if not q.contains(Point(x-.22*sin(t),y+.22*cos(t))):continue
   out.append([x,y,t,min(r,1-r)*length*2])
 return out
s.prepare(road)
if __name__=='__main__':
 import pickle
 cells,lst=generate();pickle.dump((cells,lst),open('lots.cache','wb'))
 for k,q in cells.items():
  z=identity(q);print(k,round(q.area),np.round(q.bounds,1),np.round(obb(q)[1:],1),len(frontage(q)),z['k'],z['med'],z['match'])
 print('lots',len(lst),'no street',sum(not frontage(q)for q in lst),'area',round(sum(q.area for q in lst)),'vacant',sum(identity(q)['match']<.3 for q in lst),Counter(int(q.area//25)for q in lst))

