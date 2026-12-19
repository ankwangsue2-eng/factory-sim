from treeclear import *
from scipy.spatial import cKDTree
oldfile=p/'trees1991.json'
if not oldfile.exists():oldfile.write_text(json.dumps(D['trees'],ensure_ascii=False))
old=json.loads(oldfile.read_text())
D['trees']=json.loads(oldfile.read_text())
t=D['trees']
move={i-1 for i,xy,why in detail(old)}
upper=[rect(h['r'],w+2*e,d+2*e,x,y) for h in H.values() for x,y,w,d,e,*q in h['wings']]+[th]
upper.extend(rect(h['gate'],h['gate'][3]+1,1.36,0,-.39)for h in H.values())
upper.extend(q for k,n,q in occ if k in ('stair','lean','post','shop','lobby','cart','body'))
up=s.STRtree(upper);low=s.STRtree([q for k,n,q in occ if k!='tree'])
parc=s.STRtree(list(par.values()))
pts=np.array([[x,y,r] for x,y,z,r,k,n in t])
kept=[i for i in range(len(t))if i not in move]
# Deterministic 22 cm search. Reject every forbidden surface before choosing a tree.
X,Y=np.meshgrid(np.arange(.8,263,.224),np.arange(.8,234.5,.224));cloud=np.c_[X.ravel(),Y.ravel()]
cloud=cloud[cKDTree(pts[sorted(move),:2]).query(cloud)[0]<19.6]
P=s.points(cloud)
for z,d in [(indexAll,.206),(low,.27),(up,.94)]:
 mask=np.ones(len(P),bool)
 mask[z.query(P,predicate='dwithin',distance=d)[0]]=False
 P=P[mask];cloud=cloud[mask]
 print('candidates',len(P),flush=True)
def clearance(z):return s.distance(P,z.geometries[z.nearest(P)])
radius=np.minimum.reduce([(clearance(indexAll)-.058)/.106,(clearance(low)-.12)/.126,(clearance(up)-.155)/.878,np.full(len(P),3.27)])
for i in kept:
 x,y,r=pts[i];radius[np.hypot(cloud[:,0]-x,cloud[:,1]-y)<max(2.12,r*1.04)]=0
for idx in sorted(move,key=lambda i:-t[i][3]):
 x,y,h,r,k,n=t[idx]
 dist0=np.hypot(cloud[:,0]-x,cloud[:,1]-y)
 value=np.minimum(r,radius)-.164*dist0-.39*np.maximum(0,1.6-radius)
 pick=np.argmax(np.where(radius>=1.06,value,-1e6))
 assert radius[pick]>=1.06
 tx,ty=cloud[pick]
 ix=parc.query(P[pick],predicate='within')
 lot=list(par)[ix[0]] if len(ix) else 'edge'
 sz=min(r,radius[pick])
 t[idx]=[round(tx,5),round(ty,5),round(min(h,3.96*sz+1.284),4),round(sz,4),k,lot]
 radius[np.hypot(cloud[:,0]-tx,cloud[:,1]-ty)<max(2.22,sz*1.28)]=0
print('moved',len(move),'bad',detail(t)[:2],flush=True)
assert len(t)==220 and not detail(t)
(p/'plan.json').write_text(json.dumps(D,separators=(',',':'),ensure_ascii=False))
