from pathlib import Path
import json, math,itertools
from collections import Counter
import numpy as np
from paths import *
a=Path('/tmp')
run=json.loads((a/'log4').read_text());vs=json.loads((a/'cars4').read_text())
w=np.array(json.loads((a/'rows4').read_text()))
pos=w[:,:,:2]
t,i=np.nonzero((w[:,:,2]!=2)&(w[:,:,3]==1))
g,j=now[0].query(s.points(pos[t,i]),predicate='dwithin',distance=.3001)
r,b=np.triu_indices(w.shape[1],1)
cross=(np.linalg.norm(pos[:,r]-pos[:,b],axis=2)<.35)&(w[:,r,2]==0)&(w[:,b,2]==0)
stats=dict(seconds=(len(w)-1)*.1,actorSamples=len(t),hitCount=len(g),close=int(cross.sum()),bystanders=[12,13,14,16,34,35,36,37],stops=[],timings=run,vehicles=vs,journeys=[v[0] for v in vs[-1][1:]],longestWait=[])
for z in range(w.shape[1]):
 if z in stats['bystanders']:continue
 if np.linalg.norm(np.ptp(pos[-601:,z],axis=0))<.5:stats['stops'].append(z)
for z in range(1,len(vs[-1])):
 stats['longestWait'].append(max(len(list(g))-1 for k,g in itertools.groupby(vs,lambda f:f[z][:2]))*10)
stats['cycles']=[b[1]['countdowns']-a[1]['countdowns']for a,b in zip(run[::6],run[6::6])]
kinds,motion=json.load(open('/tmp/motion4'))
V=np.asarray(motion);W=np.insert(w,2,0,axis=2);turns=kinds
X,Y,D0,S=[V[:,:,i]for i in range(4)]
b=np.array([[5.255,1.225]if k==3 else [2.31,.855]if k==2 else [2.21,.84] for k in turns])
L=V[:,:,:2];r=np.stack([np.cos(D0),np.sin(D0)],axis=2);u=r[:,:,::-1]*[1,-1]
pol=s.polygons(np.stack([L+r*i*b[None,:,0:1]+u*j*b[None,:,1:2]for i,j in ((1,1),(1,-1),(-1,-1),(-1,1))],axis=2))
i,j=now[0].query(pol.ravel(),predicate='intersects')
staticHits={(int(a%len(turns)),now[1][k][:2]) for a,k in zip(i,j)}
a0,b0=np.triu_indices(len(turns),1);hit=s.intersects(pol[:,a0],pol[:,b0]);where=np.argwhere(hit)
carHits={(int(a0[i]),int(b0[i]))for j,i in where}
print('car-static',len(i),staticHits,'vehicles',len(where),carHits)
W0=W[:,:,:2]
close=(((W0[:,:,None]-L[:,None])**2).sum(3)<38)&(W[:,:,3:4]==0)
t,i,j=np.nonzero(close)
bad=s.dwithin(pol[t,j],s.points(W0[t,i]),.284)
cp={(int(k)+1,int(m)+1)for k,m in zip(i[bad],j[bad])}
print('walk car',sum(bad),cp)

stats.update(carSamples=pol.size,carStructure=len(staticHits),carPair=len(carHits),pedCar=len(cp))
print({k:v for k,v in stats.items() if k not in ['timings','vehicles']})
(p.parent/'report/tests/stress.json').write_text(json.dumps(stats,ensure_ascii=False))
