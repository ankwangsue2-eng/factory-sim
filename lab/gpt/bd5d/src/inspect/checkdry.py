from paths import *
W=np.array(json.load(open('/tmp/rows4')))
A=W[:,:,:2];t,i=np.nonzero((W[:,:,2]!=2)&(W[:,:,3]==1))
g,j=now[0].query(s.points(A[t,i]),predicate='dwithin',distance=.3001)
print('geom',len(g),[(int(i[z]),int(t[z]),now[1][m][:2])for z,m in zip(g[:5],j[:5])],set((int(i[z]),now[1][m][:2])for z,m in zip(g,j)))
r,b=np.triu_indices(W.shape[1],1);cross=(np.linalg.norm(A[:,r]-A[:,b],axis=2)<.35)&(W[:,r,2]==0)&(W[:,b,2]==0)
print('pairs',int(cross.sum()),[(int(r[z]),int(b[z]),round(float(np.sum(cross[:,z]))/10,1))for z in np.where(cross.any(0))[0]][:20])
for z,x in enumerate(W[-1]):
 if z in [12,13,14,16]:continue
 if np.linalg.norm(np.ptp(A[-601:,z],axis=0))<.5:print('stopped',z,x[:2])
