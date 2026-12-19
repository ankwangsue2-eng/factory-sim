"""One-hour replay, sampled at 10 Hz. Road-centreline coverage is evaluated at 2 Hz."""
from paths import *
import sys
from scipy.spatial import cKDTree
prefix=sys.argv[1] if len(sys.argv)>1 else '/tmp/extended'
rec=json.load(open(prefix+'-s'))
w=np.array(json.load(open(prefix+'-p')))
kinds,arr=json.load(open(prefix+'-m'));v=np.asarray(arr);del arr
rec.update(seconds=(len(v)-1)/10,pairs=0,pedCar=0,staticPerson=0,staticCar=0,carPair=0)
def col(k,cond,start):
 count=np.sum(cond)
 if count>0 and rec[k]==0:print(k,start,np.argwhere(cond)[:5])
 rec[k]+=int(count)
for l in range(0,len(w),1600):
 W=w[l:l+1600];V=v[l:l+1600];P=W[:,:,:2];L=V[:,:,:2]
 t,i=np.nonzero((W[:,:,2]!=2)&(W[:,:,3]==1))
 g,j=now[0].query(s.points(P[t,i]),predicate='dwithin',distance=.3001)
 if len(g)and not rec['staticPerson']:print('static hit',l+t[g[:5]],i[g[:5]],[now[1][z][:2]for z in j[:5]])
 rec['staticPerson']+=len(g)
 i,j=np.triu_indices(38,1)
 col('pairs',(((P[:,i]-P[:,j])**2).sum(2)<.35**2)&(W[:,i,2]==0)&(W[:,j,2]==0),l)
 b=np.array([[5.255,1.225]if k==3 else [2.31,.855]if k==2 else [2.21,.84]for k in kinds])
 r=np.stack([np.cos(V[:,:,2]),np.sin(V[:,:,2])],axis=2);u=r[:,:,::-1]*[1,-1]
 pol=s.polygons(np.stack([L+r*i*b[None,:,0:1]+u*j*b[None,:,1:2]for i,j in ((1,1),(1,-1),(-1,-1),(-1,1))],axis=2))
 i,j=now[0].query(pol.ravel(),predicate='intersects');rec['staticCar']+=len(i)
 i,j=np.triu_indices(len(kinds),1)
 col('carPair',s.intersects(pol[:,i],pol[:,j]),l)
 t,i,j=np.nonzero((np.sum((P[:,:,None]-L[:,None])**2,axis=3)<38)&(W[:,:,2:3]==0))
 bad=s.dwithin(pol[t,j],s.points(P[t,i]),.284)
 if np.any(bad)and not rec['pedCar']:print('car ped',l+t[bad][:5],i[bad][:5],j[bad][:5])
 rec['pedCar']+=int(bad.sum())
a=w[::5];q=cKDTree(a[:,:,:2][a[:,:,2]==0]);near={}
for rd in D['streets']:
 if not rd['골목']:continue
 ln=LineString(rd['중심선']);pts=[list(ln.interpolate(d).coords)[0] for d in np.arange(0,ln.length,1)]
 if not pts:continue
 hit=int((q.query(pts)[0]<=max(1.6,rd['폭_m']*.5+.6)).sum());near[rd['id']]=[hit,len(pts)]
rec.update(roads=len(near),half=sum(a>b*.5 for a,b in near.values()),empty=[k for k,(a,b)in near.items()if not a],coverage=near)
print({k:v for k,v in rec.items() if k not in ['actLog','coverage']})
(p.parent/'report/tests/hour.json').write_text(json.dumps(rec,ensure_ascii=False,indent=1))
