from base import *
import ctypes as ct
test=ct.CDLL('./tri.so').test
test.argtypes=[ct.c_int,ct.c_void_p,ct.c_int,ct.c_void_p]
def box3(tri):return tri.min((0,1)),tri.max((0,1))
def touch(a,b):
 lo,hi=box3(b)
 a=a[((a.max(1)>=lo)&(a.min(1)<=hi)).all(1)]
 if len(a)==0:return False
 lo,hi=box3(a)
 b=b[((b.max(1)>=lo)&(b.min(1)<=hi)).all(1)]
 if len(b)==0:return False
 a=np.ascontiguousarray(a,dtype=np.float64);b=np.ascontiguousarray(b,dtype=np.float64)
 return test(len(a),a.ctypes.data,len(b),b.ctypes.data)>0
P=np.memmap('mesh.dat','f',mode='r').reshape(-1,10)
idx=np.argsort(P[:,0],kind='stable');counts=np.bincount(P[:,0].astype(int));groups=A['groups']
tri={tuple(tags):P[i,1:].reshape(-1,3,3) for tags,i in zip(groups,np.split(idx,counts.cumsum()[:-1]))}
del P,idx
roof='ridge flatRoof annex protectRoof'.split()
home='facade wingHouse aperture'.split()
fence='border gateHouse gateDoor gateOther'.split()
target=set(roof+home+fence+'accessWorks storefront shopBoard awning leanKitchen cinema waterTower'.split())
for i,(x,y,h,r,k,lot) in enumerate(D['trees']):
 q=sin(x*97.33+y*1.99)*math.pi;v=np.array([[r*cos(q),r*sin(q),0],[-r*sin(q),r*cos(q),0],[0,0,h]])
 for part in ('trunk','branch','root','leaves','sprites'):
  tri[(lot,part,i+1)]=tri[('t'+str(k),part,0)]@v+[x,y,.159 if lot=='road' else .035]
# pots on top of jar platforms using actual crock mesh if available 
if ('pot','pot',0) in tri:
 from collections import defaultdict
 pots=defaultdict(list)
 for name,num,pos,r,h in A['pots']:
  q=sin(pos[0]*97.33+pos[1]*1.99)*math.pi;v=np.array([[r*cos(q),r*sin(q),0],[-r*sin(q),r*cos(q),0],[0,0,h]])
  if (name,'jarLine',num) in tri:pots[name,'jarLine',num].append(tri[('pot','pot',0)]@v+pos)
 for u,a in pots.items():tri[u]=np.concatenate([tri[u],*a])
names=[a for a in tri if a[1] in target]
bounds=np.array([box3(tri[t]) for t in names])
hit=[]
for part in 'trunk root branch leaves sprites pole shaft platform jarLine shopBoard awning gas basin coal laundry bicycle pushcart wares waterTower'.split():
 series=[]
 for u,mesh in tri.items():
  if u[1]!=part or u[0]in ['t'+str(i)for i in range(6)]:continue
  lo,hi=box3(mesh)
  which=np.where(((bounds[:,1,:]>=lo)&(bounds[:,0,:]<=hi)).all(1))[0]
  out=[]
  for index in which:
   v=names[index]
   if v==u or v[0]==u[0] and ((part=='shopBoard'and v[1] in ['storefront'])or (part=='awning' and v[1] in ['storefront']) or (part in ['wares','waterTower','bicycle','pushcart'] and v[1] in ['storefront'])):continue
   if touch(mesh,tri[v]):out.append(v)
  if out:hit.append([u,out]);series.append([u,out])
 print(part,len(series),collections.Counter(k for z in series for k in set(a[1]for a in z[1])),flush=True)
 json.dump(hit,open('hit.json','w'))

