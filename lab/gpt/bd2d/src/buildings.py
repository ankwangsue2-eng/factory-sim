"""Siting, dimensions, roof planes, retries, finish schedules and links back to the survey."""
from layout import *
from shapely.ops import nearest_points
import csv,io
from functools import lru_cache
SEED=19911015
BAYS={'H1':'ㄱ자','H2':'ㄷ자','H3':'튼ㅁ자','H4':'일자','Y1':'양옥','Y2':'슬래브','S1':'점포','A1':'부속채','W1':'담과 대문'}
EXTENSIONS={'SY':None,'B3':None,'MK':None,'FR':None}
demoStyle={'C1':('H4',0,21.2,121.1),'C2':('H4',0,25.34,121.35),'S1':('H1',2,19,117),'S2':('H4',1,31.1,115),
 'M1':('H4',0,20.83,134.8),'M2':('H1',0,26.2,130.78),'N1':('H4',-1,15.21,150.7),'N2':('Y1',0,29.12,146.03),
 'E1':('H1',-1,34,106),'E2':('H3',-1,35.2,120.8),'E3':('S1',2,51.1,127.5),'E4':('H4',0,42.2,135.3),'E5':('H2',2,46.9,155.3),
 'W3':('H4',1,12,132),'W4':('Y1',1,12.5,140),'W5':('Y2',1,13,153)}
# Coordinates within the compound: +u runs along the eave and +v points out to the street.
def loc(r,u,v):
 x,y,a=r[:3]
 return x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v
def rel(r,x,y):
 X,Y,a=r[:3]
 return (x-X)*cos(a)+(y-Y)*sin(a),(x-X)*sin(a)-(y-Y)*cos(a)
def polyWing(r,W,cover=False):
 u,v,w,d,e=W[:5];z=2*e if cover else 0
 if cover and W[5]=="flat":z=.22
 return rect(*loc(r,u,v),r[2],w+z,d+z)
def polyHouse(h,roof=False):
 r=h['r'];w=h['wings'][0]
 z=[polyWing(r,v,roof)for v in h['wings']]
 if roof and w[5]=='flat':
  x,y,W,D,e=w[:5]
  z.append(rect(*loc(r,x,y+D/2+e/2),r[2],W*.89,e))
 return s.union_all(z)
def fac(g):
 x,y,a,L=g
 return Point(x,y)
def cand(q,core,ft,tag,key,n,trial,rng):
 x,y,a,w,d=core;demo=key in demoStyle
 if key=='E3':
  # square corner of the tapering lot on the east spur.
  x,y,a,w,d=49.884,121.995,0,6.05,9.967
 def rank(f):
  px,py,t,u=f
  if demo:return .18*min(2,u)-dist(f[:2],demoStyle[key][2:])
  return min(2.64,u)*.73-.82*abs(sin(2*(t-a)))-.118*dist(f[:2],[x,y])+rng.random()*.47
 ft=sorted(ft,key=rank,reverse=True)
 if not ft:return None
 gate=ft[(0 if demo else min(trial//2,len(ft)-1))];px,py,t,avail=gate
 if demo:k=demoStyle[key][1]
 else:
  ii=round((t-a)/(pi/2));k=ii
  if tag in ('H1','H4','S1'):
   if tag=='H4' and (w<d)!=(k%2==1):k+=rng.choice([-1,1])
   if tag=='S1' and (w>d)!=(k%2==1):k+=rng.choice([-1,1])
   if tag=='H1' and (w<d)!=(k%2==1) and min(w,d)<9.53:k+=rng.choice([-1,1])
  if trial==3 and tag=='H1':k+=1
 if k%2:w,d=d,w
 a+=k*pi/2
 r=[x,y,a,w,d]
 gx,gy=rel(r,px,py)
 if gx>0:sgn=-1
 else:sgn=1
 tile=tag.startswith('H')
 pitch=rng.randint(26,30);ch=2.7+rng.randint(2,28)*.01
 e=(.752 if trial or min(w,d)<7.92 else rng.uniform(.758,.857))if tile else rng.uniform(.31,.429)
 W=w-(2*e+.036 if tile else .926);D=d-(2*e+.036 if tile else .926)
 if key=='E3':W=min(W,5.2)
 if W<4.505 or D<4.505:return
 wings=[];court=[0,0,0,0]
 def wing(x,y,w,d,e,kind,H):
  wings.append([x,y,w,d,e,kind,H])
 if tile:
  deep=min(D,4.5+rng.random()*.29)
  if key in ('C1','C2','M1','W3'):deep=4.503
  if tag in ('H1','H2','H3'):
   # Attach the wing to the rear range. Its roof run begins 300 mm behind the eave.
   deep=min(deep,D-3.347)
   if tag in ('H2','H3'):deep=min(4.36,D-4.521)
   if deep<3.334:return
   side=min(W*.462,rng.uniform(3.622,4.085))
   if tag in ('H2','H3'):side=min(side,(W-3.56)/2)
   if key=='M2':side=3.49
   if side<3.3 or (tag=='H1' and W-side<2.764):return
   ww=min(W,13.27,deep*2.997)
   wing(0,-(D-deep)/2,ww,deep,e,'tile',ch)
   dd=min(D-deep,side*2.96,8.52)
   ss=[sgn]if tag=='H1' else [-1,1]
   for sign in ss:wing(sign*(ww-side)*.5,-D*.5+deep+dd*.5,side,dd,e,'tile',ch-.094)
   court=[-sgn*.5*side if len(ss)==1 else 0,deep*.5,ww-len(ss)*side,D-deep]
   if tag=='H3' and (court[2]<3.5 or court[3]<4.5):return
  else:
   ww=min(W,deep*2.968,12.78);wing(0,-(D-deep)*.5,ww,deep,e,'tile',ch)
   amt=D-deep
   side=0
   if amt>=2.492 and ww>6.16 and (rng.random()<.8 or demo):
    side=2.38;dd=min(3.62,amt-.078)
    wing(sgn*(ww-side)/2,deep-D/2+dd*.5,side,dd,.147,'A1',2.337)
   # Where the court is shallow, put the kitchen against the gable, leaving the gate clear.
   if not side and ww>=9.65 and (not demo or key in ('N1','E4','S2')):
    side2=2.411
    wings[0][0]=-sgn*side2*.5;wings[0][2]-=side2
    wing(sgn*(ww-side2)*.5,wings[0][1]+.395,side2,3.287,.147,'A1',2.337)
   court=[-sgn*.5*side,deep*.5,ww-side,max(amt,.66)]
 else:
  if n>=2 and min(W,D)<5:return
  if n>=3 and min(W,D)<n*2.72/1.6:return
  if n>=4 and (min(W,D)<7 or q.distance(majorRd)>.02):return
  ch=min(ch,min(W,D)*1.591/n)
  if ch<2.7:return
  L=min(W,D*2.94);B0=min(D,W*2.94)
  if not demo and D>8.4:B0=min(D-.809,11.7)
  if tag=='S1':
   L=min(L,6.0);B0=min(B0,11.89,L*2.96)
  if demo and tag.startswith('Y'):
   L=min(W,9.37 if n>1 else 8.742);B0=min(D,9.77 if n>1 else 8.36)
   if tag=='Y1' and key=='N2':L=7.22;B0=8.679
   if key=='W4':L=6.16;B0=7.45
  px0=0;py0=-(D-B0)*.5
  # A fixed theatre adjoins several small shops. Slide the rear or side face away.
  if q.distance(theatre)<.92:
   P0=rect(*loc(r,px0,py0),a,L,B0)
   for _ in range(3):
    if P0.distance(theatre)>=.905:break
    pwall,pt=nearest_points(P0,theatre)
    x0,y0=rel(r,pwall.x,pwall.y);x1,y1=rel(r,pt.x,pt.y)
    qx,qy=x1-x0,y1-y0;delta=.916-dist((x0,y0),(x1,y1))
    if abs(qx)>abs(qy):
     L-=delta;px0-=math.copysign(.5*delta,qx)
    else:B0-=delta;py0-=math.copysign(.5*delta,qy)
    P0=rect(*loc(r,px0,py0),a,L,B0)
   if min(L,B0)<(4.5 if n==1 else max(n*ch/1.6,5)):return
  wing(px0,py0,L,B0,e,'flat',n*ch)
  court=[px0,py0+B0/2+(D-B0)*.5,L,D-B0]
 gw=round(min(avail-.17,rng.uniform(1.59,2.144)),3)
 if gw<1.5:gw=.9
 if key in ('C1','C2','M1','M2','E2','N2','W5','E5'):gw=min(2.125,avail-.12)if avail>1.7 else .9
 return dict(id=key,r=r,t=tag,wings=wings,levels=n,fl=ch,gate=[px,py,t,gw],pitch=pitch,rise=rng.uniform(.255,.339),court=court,trial=trial,hero=demo)
def fail(h,q):
 if not h:return '폭·안채'
 r=h['r'];W=h['wings'];key=h['id'];tile=h['t'].startswith('H')
 p=polyHouse(h);e=polyHouse(h,True)
 if not q.buffer(.0003).covers(e):return '처마 경계'
 if 0<p.distance(theatre)<.90:return '극장과 간격'
 if p.intersects(road):return '길'
 if len(pedtree.query(p,predicate='intersects')):return '보행 중심선'
 if any(max(w[2:4])/min(w[2:4])>3.00001 for w in W):return '날개 비례'
 actual=q.difference(p);area=actual.area
 if tile and (area<16 or area<q.area*.25):return '마당'
 if tile:
  # The working yard is the open foreground, excluding back setbacks, flower beds and utility strips.
  central=Point(loc(r,*h['court'][:2]))
  if not actual.contains(central):central=actual.representative_point()
  target=min(area,max(16,q.area*(.286+.079*(int(h['id'][-1])%4)/3)))
  lo,hi=.1,38
  for _ in range(12):
   m=(lo+hi)*.5;z=box(central.x-m,central.y-.81*m,central.x+m,central.y+.81*m)
   if actual.intersection(z).area<target:lo=m
   else:hi=m
  work=actual.intersection(box(central.x-hi,central.y-.81*hi,central.x+hi,central.y+.81*hi))
  area=work.area
  h['yardPoly']=[loops(t) for t in pp(work,0)]
 h['yard']=area
 return ''
def cleanNum(v):
 if isinstance(v,float):return round(v,5)
 if isinstance(v,dict):return {k:cleanNum(a)for k,a in v.items()}
 if isinstance(v,list):return list(map(cleanNum,v))
 return v
def create(C,D):
 houses={};retry=[]
 for num,(key,(q,r,ft,attr))in enumerate(C.items()):
  rng=random.Random(str(SEED)+key)
  main=q.distance(majorRd)<.04
  med=attr['med'];n=min(4,math.floor(med+.5));dim=min(r[3:])-.93
  if n==1 and attr['wmed']>=2 and key not in demoStyle:n=2
  if med==2.5 and attr['wmed']<3:n=2
  if not main and n>3:n=3 if dim>=5.22 else 2
  if n>2 and dim<1.708*n:n=math.floor(dim/1.71)
  if n>1 and dim<5:n=1
  cat=attr['use']
  if key in demoStyle:
   tag=demoStyle[key][0];n=2 if tag=='Y1' else 1
  elif n>1:tag='Y1'
  elif cat not in ('집','공장·창고') and (main or cat=='시장' or min(r[3:])<8.5):tag='S1'
  elif attr['k']==0:
   tag='H1' if min(r[3:])>=8.4 and max(r[3:])>=9.33 else 'H4'
  else:tag='Y2'
  for trial in range(6):
   if trial>=2 and tag=='H1' and key not in demoStyle:tag='H4'
   if trial>=4 and key not in demoStyle:
    tag='Y2' if tag!='S1' else 'S1';n=1
   fit=EXTENSIONS.get(tag) or cand
   h=fit(q,r,ft,tag,key,n,trial,rng)
   why=fail(h,q)
   if not why:break
   retry.append([key,trial,why])
  if why:D[key]=(q,why);continue
  h.update(attr);h.update(parcel=loops(q),site=q.area,main=main)
  houses[key]=h
 return houses,retry
if __name__=='__main__':
 C,D,extra,lines=pickle.load(open('form.cache','rb'))
 hh,retry=create(C,D)
 for k in demoStyle:
  h=hh.get(k)
  print(k,np.round(h['wings'][0][:5],2),np.round(h['gate'],2),np.round(h['court'],2)) if h else print(k,'reject',D[k][1])
 print('count',len(hh),Counter(i['t']for i in hh.values()),Counter(i['levels']for i in hh.values()),Counter(v[1]for v in D.values()),len(retry))
 for roof in [0,1]:print('cover',roof,round(100*(theatre.area+sum(polyHouse(h,roof).area for h in hh.values()))/region.area,2))
 pickle.dump((hh,D,retry,extra,lines),open('build.cache','wb'))
