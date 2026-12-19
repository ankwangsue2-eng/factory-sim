exec(open('collide.py').read().split('hit=[]')[0])
import collections
for a in list(tri):
 if a[1]=='pole':
  q=tri[a];x,y=A['poles'][int(a[0][1:])-1][0][:2]
  tri[a]=q[np.linalg.norm(q[:,:,:2]-[x,y],axis=-1).max(1)<.166]
for name,k,an,xyz,w,h in json.load(open(p.parent/'report/tests/edges.json'))['art']:
 if not name.startswith('B'):continue
 x,y,z=xyz;f=(x,y,an)
 t=np.array([[*pt(f,i*w/2,0),z+j*h/2] for i,j in ((-1,1),(1,1),(1,-1),(-1,-1))])
 tri[(k,'face',name)]=t[[[0,1,2],[2,3,0]]]
names=[a for a in tri if a[1] in target or a[1]in ['branch','trunk','awnings','pole','shaft','gas','platform','jarLine']]
bounds=np.array([box3(tri[t])for t in names])
out=[]
for u,mesh in tri.items():
 if u[0] in ['t'+str(i)for i in range(6)]:continue
 if u[1]not in ['pole','shaft','face','platform','trunk','jarLine','gas','waterTower','basin','coal','laundry','branch']:continue
 lo,hi=box3(mesh)
 which=np.where(((bounds[:,1,:]>=lo)&(bounds[:,0,:]<=hi)).all(1))[0]
 res=[]
 for ind in which:
  v=names[ind]
  if u==v or (v[0].startswith('t') and len(v[0])==2):continue
  if v[1]=='shopBoard'and u[1]=='face'and v[0]==u[0]:continue
  if u[1]in ['trunk','branch'] and v[1]in ['trunk','branch']:continue
  if touch(mesh,tri[v]):res.append(v)
 if res:out.append([u,res])
json.dump(out,open('hit3.json','w'))
for k in ['pole','shaft','face','trunk','platform','jarLine','branch']:
 f=[(u[0],v)for u,v in out if u[1]==k]
 print(k,len(f),collections.Counter(l for u,v in f for l in set(m[1]for m in v)),str(f[:3])[:212])

