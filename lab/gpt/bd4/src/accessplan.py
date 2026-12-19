"""Rebuild navigable lots in metres from the approved BD2C. Geometry is baked once."""
from district import *
from shapely.geometry import MultiLineString
from shapely.ops import nearest_points
from scipy import ndimage as nd
from collections import defaultdict
import pickle
plan=json.load(open('baseline.json'))
A=plan['b'];H={a['id']:a for a in A}
homes=[h for h in A if 'shops'not in h];shops=[h for h in A if 'shops'in h]
ne,se=T['외곽'][1:3];tf=[*ne,az(se,ne)]
def block(f,x,y,w,d):return rect(*loc(f,x,y),f[2],w,d)
def theatreLot():
 # Keep the two stall IDs, re-parcel the shop wings behind the apron.
 a,b,c=H['P205'],H['P210'],H['P208']
 u=area(a).union(area(b)).buffer(0)
 def cut(k,x,y,w,d):
  f=[*loc(tf,x,y),tf[2],w,d];k['r']=f;k['wings'][0][:5]=[0,0,w,d,.30]
  k['front']=0;k['stallDepth']=.35
 cut(a,-19.76,3.905,6.72,5.98);cut(b,-8.541,6.0,4.51,4.51)
 b['front']=3
 # Move a 45cm boundary strip at the back to respect the 90cm gap.
 ext=block(tf,-8.54,6.067,4.91,5.0)
 for k in ['P207','P208']:
  h=H[k];q=area(h).difference(ext)
  h['parcel']=loops(max(pp(q),key=lambda t:t.area));h['match']=identity(area(h))['match']
 w=c['wings'][0];w[1]+=.29;w[3]-=.58
 u=u.union(ext)
 for h,v in [(a,u.intersection(block(tf,-22,4,12.6,12))),(b,u.difference(block(tf,-22,4,12.6,12)).difference(block(tf,-7.5,1.75,15.14,3.5)))]:
  q=max(pp(v),key=lambda z:z.area);h['parcel']=loops(q);h['match']=identity(q)['match']
  if h==a:
   g=h['gate'];g[:2]=list(loc(g,-4.666,0))
  print('market',h['id'],h['match'],polyHouse(h,True).difference(q).area,q.boundary.distance(Point(h['gate'][:2])))
theatreLot()
def sideframe(h,i,j):
 u,v,w,d=h['wings'][i][:4];f=[*loc(h['r'],u,v),h['r'][2]+j*pi/2]
 return [*loc(f,0,(w if j%2 else d)/2),f[2],d if j%2 else w]
def distBody(h):return Point(h['gate'][:2]).distance(polyHouse(h))
def shorten(h):
 g=h['gate'];w=h['wings'][0];z=h['levels'];j=h['look'];slot=2+(1-j%2)
 if w[5]!='flat':return
 avail=w[slot]-max(7.005 if z>=4 else 5.005 if z>1 else 4.505,w[6]/1.6+.002,w[5-slot]/3+.001)
 delta=min(avail,1.43-distBody(h))
 if delta>.002:
  w[slot]-=delta;w[slot-2]+=delta/2*(-1 if j in [0,1]else 1)
 if z==3 and min(w[2:4])<5.9 and distBody(h)<.95:
  h['levels']=2;w[6]=h['fl']*2
  shorten(h)
def choose(h):
 g=h['gate'];p=polyHouse(h);g[3]=max(1.535,g[3]);k=h['id']
 # Fold two leaves into shallow pockets at jambs. Short courts use recessed thresholds.
 start=loc(g,0,.02)
 opts=[]
 for i in range(len(h['wings'])):
  for j in range(4):
   f=sideframe(h,i,j);x,y=rel(f,*start)
   if y<.36:continue
   b=f[3]/2-.732
   for u in [min(b,max(-b,x)),*np.linspace(-b,b,11)]:
    d=loc(f,u,0)
    end=loc(f,u,min(.736,max(.566,y-.22)))
    l=LineString([start,end]);dx,dy=rel(g,*end)
    if max(0,abs(dx)-.08)>.78*max(.23,-dy)and -dy<.77:continue
    if l.distance(p)<.553 or not area(h).buffer(.081).covers(l):continue
    if LineString([end,d]).intersection(p).length>.002:continue
    cost=l.length+.55*abs(dx)+i*1.5+(.1 if j else 0)
    if h.get('access2')and h['access2'][0]==j:
     a=h['access2'];cost+=5 if a[2]-.78<u<a[2]+a[4]+.78 else 0
    opts.append((cost,i,j,float(u),end,d))
 return min(opts) if opts else None
def entrances():
 for h in homes:
  shorten(h)
  k=h['id'];g=h['gate']
  if k=='P364':
   a,b=area(h).exterior.coords[2:4];h['gate']=g=[*loc([*a,az(a,b)],1.66,0),az(a,b),1.56]
  ans=choose(h)
  if (not ans or distBody(h)<1.01) and k!='P364':
   q=area(h);orig=g[:];score=7 if not ans else (ans[0]+max(0,1.2-distBody(h))*4)
   for l,a,b in faces(q):
    if l<1.99:continue
    ang=az(a,b)
    for v in np.linspace(1,l-1,1+int((l-2)/.258)):
     t=[a[0]+cos(ang)*v,a[1]+sin(ang)*v,ang,min(1.6,orig[3])]
     if dist(t[:2],orig[:2])>11 or not streetland.covers(LineString([loc(t,0,.002),loc(t,0,1.499)])):continue
     h['gate']=t
     if distBody(h)<.84:continue
     n=choose(h)
     if not n:continue
     sc=n[0]+max(0,1.3-distBody(h))*4+dist(t[:2],orig[:2])*.16
     if sc<score:ans=n;score=sc;g=t
   h['gate']=g
  if not ans:print('missing',k,distBody(h),h['t'],g,h['wings']);continue
  _,i,j,u,end,d=ans
  if k=='N2':
   h['access2']=[0,'straight',-3.31667,1.01,5.16,-1];i=0;j=0;u=2.872;end=loc(sideframe(h,0,0),u,.74)
  h['entry']=j;h['entryWing']=i;h['doorX']=u;h['threshold']=xy(end)
  h['vestibule']=round(distBody(h),3)
  h.pop('node',None)
  if h.get('access2') and h['access2'][0]==j:
   a=h['access2']
   if a[2]-.81<u<a[2]+a[4]+.81 and a[1]not in ['balcony','gallery']:
    h['access2']=[a[0],'balcony',a[2],.813,min(a[4],3.55),a[5]]
 print('gate changed',sum(h['gate'][:2]!=b['gate'][:2]for h,b in zip(A,json.load(open('baseline.json'))['b'])),Counter(round(distBody(h),1)for h in homes if distBody(h)<1))
streetland=s.union_all([road]+[LineString(l).buffer(.764,quad_segs=2,join_style='bevel')for l in plan['spurs']]);s.prepare(streetland)
def dump():
 Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':
 entrances();dump()
