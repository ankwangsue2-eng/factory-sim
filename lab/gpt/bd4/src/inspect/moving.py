from paths import *
report=p.parent/'report'
state=json.load(open(report/'tests/movement.json'));a=json.load(gzip.open(report/'tests/trajectory.json.gz'))
W=np.array([i for i,j in a]);V=np.array([j for i,j in a]);n=len(a);turns=[z[0]for z in state['cars']]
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
ijk=((W[:,:,4]==1)&(W[:,:,3]==0))|(W[:,:,3]==1);t,i=np.nonzero(ijk);g,j=now[0].query(s.points(W0[t,i]),predicate='dwithin',distance=.3001)
print('moving',len(g),set((int(i[z]),now[1][m][:2])for z,m in zip(g,j)))
r0,b1=np.triu_indices(W.shape[1],1);cross=(np.linalg.norm(W0[:,r0]-W0[:,b1],axis=2)<.35)&(W[:,r0,3]==0)&(W[:,b1,3]==0)
print('ped pairs <.35m',int(cross.sum()),[(int(r0[i]),int(b1[i]))for i in np.where(cross.any(0))[0]][:20])
counts=dict(seconds=(n-1)/10,pairs=int(cross.sum()),carBody=len(staticHits),vehicles=len(carHits),people=len(cp),walking=len(g),peopleSamples=len(t),vehicleSamples=pol.size)
json.dump(counts,open(report/'tests/transit.json','w'))
