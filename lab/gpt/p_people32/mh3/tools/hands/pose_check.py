"""Inspect actual three.js idle, step and bow transforms from the test viewer, using only local GLBs."""
from cross import *
import struct,json
from scipy.spatial.transform import Rotation
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def load_glb(id):
 data=(Path('../out')/(id+'.glb')).read_bytes()
 size=struct.unpack_from('<I',data,12)[0]
 meta=json.loads(data[20:20+size].decode('utf-8'))
 def acc(i):
  a=meta['accessors'][i];v=meta['bufferViews'][a['bufferView']]
  off=28+size+v.get('byteOffset',0)+a.get('byteOffset',0)
  n=a['count'];num={'VEC3':3,'SCALAR':1,'VEC2':2,'VEC4':4,'MAT4':16}[a['type']]
  return np.frombuffer(data,{5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']],count=n*num,offset=off).reshape(n,num)
 prim=meta['meshes'][0]['primitives'][0];atts=prim['attributes'];f=acc(prim['indices']).reshape(-1,3)
 p=acc(atts['POSITION']).astype(float);j=acc(atts['JOINTS_0']).astype(int);w=acc(atts['WEIGHTS_0'])
 skin=meta['skins'][0];ib=acc(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
 nodes=meta['nodes'];bones=skin['joints'];parents={k:i for i in bones for k in nodes[i].get('children',[])}
 roots=np.array([b for b in bones if b not in parents]);assert len(roots)==1
 def skinning(mode,t,extra={}):
  angles={nodes[ix]['name']:np.zeros(3) for ix in bones}
  sw=np.cos(t*2*np.pi);sn=np.sin(t*2*np.pi)
  if mode=='idle':
   angles['Chest'][0]=-.012*sn;angles['Neck'][0]=.01*sn
   angles['Head'][1]=.07*sn;angles['Spine'][2]=.016*sw
  if mode=='walk':angles['Pelvis'][1]=.033*sw;angles['Chest'][1]=-.075*sw
  if mode=='bow':
   a=t;t=t*t*(3-2*t)
   angles['Pelvis'][0]=.204*t;angles['Spine'][0]=.038*t;angles['Neck'][0]=.02*t
  for n,k in [('L',1),('R',-1)]:
   if mode=='walk':
    v=sw*k;lift=max(0,-sn*k)
    angles['Thigh_'+n][0]=-.24*v-.15*lift
    angles['Shin_'+n][0]=.35*lift+.037
    angles['Foot_'+n][0]=.235*v-.14*lift
    angles['UpperArm_'+n][0]=.194*v; angles['UpperArm_'+n][2]=.012*k
    angles['Forearm_'+n][0]=-.076-.03*v
   if mode=='bow':
    angles['Thigh_'+n][0]=-.204*t
    angles['UpperArm_'+n][0]=-.088*t
    angles['Forearm_'+n][0]=-.28*t
    angles['Forearm_'+n][2]=-.18*t*t*k; angles['UpperArm_'+n][2]=.018*t*k
   if extra.get('out',False):
    angles['UpperArm_'+n][2]+=extra['out']*k
  cache={}
  def pose(i):
   if i not in cache:
    b=nodes[i];mat=np.eye(4);mat[:3,3]=b['translation']
    mat[:3,:3]=Rotation.from_euler('XYZ',angles[b['name']]).as_matrix()
    cache[i]=(pose(parents[i])@mat) if i in parents else mat
   return cache[i]
  mats=np.array([pose(i) for i in bones])@ib
  row=np.einsum('ijkl,ij->ikl',mats[j],w)
  return (np.einsum('ijk,ik->ij',row[:,:3,:3],p)+row[:,:3,3])*1000
 i,jj=f[:,0],f[:,1]
 u=np.r_[i,jj,f[:,2]];v=np.r_[jj,f[:,2],i]
 N,clusters=connected_components(coo_matrix((np.ones(len(u)),(u,v)),shape=(len(p),len(p))).tocsr(),directed=False)
 ishand=np.zeros(len(p),bool);hi=p[:,1].max()
 for c in np.unique(clusters):
  k=clusters==c
  if k.sum()<50:continue
  start=p[k,1].min()/hi;end=p[k,1].max()/hi
  if (start>.35 and start<.45 and end<.54 and end>.46):
   ishand[k]=True
 hf=f[ishand[f[:,0]]]
 lower=f[(p[f,1].max(1)<.66*hi)&(p[f,1].min(1)>.215*hi)&(~ishand[f[:,0]])]
 return p,hf,lower,skinning
def check(id):
 p,hf,lower,skin=load_glb(id)
 assert len(hf)>500
 print(id,'hand triangles',len(hf),'nearby',len(lower),flush=True)
 hi=p[:,1].max(); y0=1.-p[hf,1].min()/hi
 # Ignore wrist overlap within 18 pixels of cuff.
 floor={'01':617/1162,'02':647/1204,'05':617/1161}[id]
 hf=hf[(1-p[hf,1].mean(1)/hi)>floor]
 for mode,times in [('rest',[0]),('idle',np.arange(0,1,.25)),('walk',np.arange(0,1,1/36)),('bow',np.arange(.025,1.001,.025))]:
  out=[]
  for t in times:
   x=skin(mode,t);hits=pairs(x,hf,x,lower)
   if len(hits):
    ids=hf[hits[:,0]];crit=(1.-p[ids,1].mean(1)/hi)
    out.append((round(float(t),2),len(hits),round(float(crit.min()),3),round(float(crit.max()),3)))
  print(mode,out,flush=True)
if __name__=='__main__':
 for id in ['01','02','05']:
  if (Path('../out')/(id+'.glb')).is_file():check(id)


