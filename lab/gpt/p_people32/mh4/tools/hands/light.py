"""Optional quadric contraction for the hand meshes. Re-evaluates both closed surfaces after reduction."""
from make import *
from cross import pairs
def shrink(p,f,goal):
 # Reduce image-right hand, then mirror.
 loops=0
 while len(f)>goal:
  loops+=1
  a,b,c=p[f].transpose(1,0,2)
  nrm,size=normal(p,f)
  nrm/=np.maximum(1.e-12,size[:,None])
  planes=np.c_[nrm,-(nrm*a).sum(1)]
  qmat=planes[:,:,None]*planes[:,None,:]*np.power(size,.75)[:,None,None]
  Q=np.zeros((len(p),4,4))
  for j in range(3):np.add.at(Q,f[:,j],qmat)
  A=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]])
  src,dst=A.T
  k=src<dst
  i,j=src[k],dst[k]
  T=Q[i]+Q[j]
  pi,pj=p[i],p[j];mid=(pi+pj)*.5
  # regularize grazing flat pairs toward original midpoint to retain uniformly spaced loops.
  reg=.023*np.ones(len(i))
  w=T[:,:3,:3]+reg[:,None,None]*np.eye(3)
  vec=-T[:,:3,3]+reg[:,None]*mid
  candidate=np.linalg.solve(w,vec[...,None])[...,0]
  lens=np.linalg.norm(pi-pj,axis=1)
  safe=np.linalg.norm(candidate-mid,axis=1)<=.72*lens
  candidate=np.where(safe[:,None],candidate,mid)
  cp=np.c_[candidate,np.ones(len(i))]
  error=(cp[:,None,:]*T*cp[:,:,None]).sum((1,2))+.006*lens*lens+.045*np.linalg.norm(candidate-mid,axis=1)**2
  ring=[set() for _ in p];near=[[] for _ in p]
  V=f.tolist()
  for k,(a,b,c) in enumerate(V):
   ring[a].update([b,c]);ring[b].update([a,c]);ring[c].update([a,b])
   near[a].append(k);near[b].append(k);near[c].append(k)
  # Reject non-manifold collapses, folded triangles and overlapping triangles.
  eligible=[]
  for h in np.argsort(error):
   a,b=int(i[h]),int(j[h])
   if len(ring[a]&ring[b])!=2:continue
   if max((len(ring[x])<=3 for x in ring[a]&ring[b])):continue
   unchanged=[k for k in near[a] if b not in V[k]]+[k for k in near[b] if a not in V[k]]
   eligible.append((a,b,h,unchanged))
  if not eligible:raise AssertionError('no candidate edges')
  cand,k0=np.repeat([e[2] for e in eligible],[len(e[3]) for e in eligible]),np.concatenate([e[3] for e in eligible]).astype(int)
  nt=p[f[k0]].copy()
  s=(f[k0]==i[cand,None])|(f[k0]==j[cand,None])
  nt[s]=candidate[cand]
  new=np.cross(nt[:,1]-nt[:,0],nt[:,2]-nt[:,0]);norms=np.linalg.norm(new,axis=1)
  valid=(new*nrm[k0]).sum(1)>.67*norms
  valid&=norms>.045*size[k0]
  bad=set(cand[~valid])
  blocked=set();keep=[];n=0;limit=min((len(f)-goal)//2,max(1,len(f)//13))
  for a,b,h,_ in eligible:
   if h in bad or a in blocked or b in blocked:continue
   keep.append(h);n+=1
   blocked.update(ring[a]);blocked.update(ring[b])
   if n>=limit:break
  if n==0:raise AssertionError('no valid collapse')
  p[i[keep]]=candidate[keep]
  mapping=np.arange(len(p))
  mapping[j[keep]]=i[keep]
  f=mapping[f];f=f[(f!=np.roll(f,1,axis=1)).all(1)]
  u,r=np.unique(f,return_inverse=True)
  f=r.reshape(-1,3);p=p[u]
  assert len(f)==2*len(p)-4
 return p,f
def diff(a,f,b,g):
 # Each face centroid and vertex projected to a nearby original/new surface.
 points=np.vstack([a,a[f].mean(1)])
 idx=cKDTree(b[g].mean(1)).query(points,k=24)[1]
 tri=b[g[idx]]
 x,y,z=tri.transpose(2,0,1,3)
 v0=y-x;v1=z-x;v2=points[:,None]-x
 dot=lambda v,w:(v*w).sum(-1)
 d00=dot(v0,v0);d01=dot(v0,v1);d11=dot(v1,v1)
 d20=dot(v2,v0);d21=dot(v2,v1)
 div=d00*d11-d01*d01
 v=(d11*d20-d01*d21)/div;w=(d00*d21-d01*d20)/div
 l=points[:,None]-x-v[...,None]*v0-w[...,None]*v1
 d=np.where((v>=0)&(w>=0)&(v+w<=1),dot(l,l),np.inf)
 for A,B in [(x,y),(y,z),(z,x)]:
  D=B-A;P=points[:,None]-A
  alpha=np.clip(dot(P,D)/dot(D,D),0,1)
  delta=P-alpha[...,None]*D
  np.minimum(d,dot(delta,delta),out=d)
 return np.sqrt(d.min(1))
def reduce_one(id,goal):
 cuff,ref=GEOM[id];x1,x2,y,z=cuff
 a=np.array([x2,y,z]);b=np.array([x1,y,z]);b=b+[-{'01':.6,'02':0,'05':.7}[id],{'01':.4,'02':.9,'05':.0}[id],0]
 d=np.load(id+'.npz')
 src=d['P'][d['G']==1]-a;faces=d['F'][d['G'][d['F'][:,0]]==1]
 p,f=shrink(src.copy(),faces.copy(),goal)
 assert not len(pairs(p,f,p,f,True))
 from collections import Counter
 e=Counter(tuple(sorted((x,y))) for tri in f for x,y in zip(tri,np.roll(tri,1)))
 assert all(v==2 for v in e.values())
 dist=np.r_[diff(src,faces,p,f),diff(p,f,src,faces)]
 print(id,len(f)*2,np.percentile(dist,[50,95,99,100]).round(3))
 u=uv(p,f,id)
 P=np.vstack([p+a,p*[-1,1,1]+b])
 F=np.vstack([f,f[:,::-1]+len(p)])
 G=np.repeat([1,2],len(p))
 UV=np.vstack([u,u])
 N=norm(P,F)
 path=Path('lite');path.mkdir(exist_ok=True)
 np.savez_compressed(path/(id+'.npz'),P=P,F=F.astype(np.int32),N=N,UV=UV,G=G)
 Image.open(id+'.png').save(path/(id+'.png'))
 return dist
if __name__=='__main__':
 import sys
 budget=int(sys.argv[1]) if len(sys.argv)>1 else 1150
 for id in GEOM:reduce_one(id,budget)

