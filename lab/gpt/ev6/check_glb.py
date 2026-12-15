"""Local EV6 proof. Python 3 and NumPy, no network or third-party mesh loader needed."""
from pathlib import Path
import json,struct
import numpy as np
root=Path(__file__).resolve().parent
if (root/'models').is_dir():root=root/'models'
def audit(lod):
 p=root/f'EV6_{lod}.glb';b=p.read_bytes()
 magic,version,n,js,jt=struct.unpack_from('<4s4I',b)
 assert (magic,version,n,jt)==(b'glTF',2,len(b),0x4e4f534a)
 g=json.loads(b[20:20+js]);size,typ=struct.unpack_from('<I4s',b,20+js);off=28+js
 assert typ==b'BIN\0' and size+off==len(b)
 def read(a):
  ac=g['accessors'][a];v=g['bufferViews'][ac['bufferView']];w={'VEC3':3,'VEC4':4,'SCALAR':1}[ac['type']]
  assert v['byteOffset']%4==0 and v['byteOffset']+v['byteLength']<=size
  return np.frombuffer(b,offset=off+v['byteOffset'],count=w*ac['count'],dtype={5126:'<f4',5121:'u1',5123:'<u2'}[ac['componentType']]).reshape(-1,w)
 triangles=0;calls=0;points=[];out={}
 for node in g['nodes']:
  group=[];count=0
  for prim in g['meshes'][node['mesh']]['primitives']:
   v,n,c=map(read,[prim['attributes'][k] for k in ['POSITION','NORMAL','COLOR_0']]);f=read(prim['indices']).reshape(-1,3)
   assert f.min()>=0 and f.max()<len(v)==len(n)==len(c) and np.isfinite(v).all() and np.isfinite(n).all()
   assert np.abs(np.linalg.norm(n,axis=1)-1).max()<.001
   assert np.min(np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1))>0
   bounds=g['accessors'][prim['attributes']['POSITION']];assert np.allclose(v.min(0),bounds['min']) and np.allclose(v.max(0),bounds['max'])
   triangles+=len(f);count+=len(f);calls+=1
   group.append(v+node['translation'])
  q=np.vstack(group);name=node['name'];points.append(q)
  if name.startswith('Wheel'): assert abs(q[:,1].min())<.0003
  out[name]=dict(triangles=count,pivot=node['translation'])
 pts=np.vstack(points)
 assert all('Wheel_'+q in out for q in ['FL','FR','RL','RR'])
 if lod=='near':assert all('Door_'+q in out for q in ['FL','FR','RL','RR']) and 10000<=triangles<=20000
 else:assert 500<=triangles<=1500
 noMirrors=pts[(pts[:,1]<1.009)|(pts[:,1]>1.196)|(pts[:,2]<.535)|(pts[:,2]>.952)]
 L,W,H=np.ptp(pts[:,2]),np.ptp(noMirrors[:,0]),np.ptp(pts[:,1]);assert abs(L-4.68)<.02 and abs(W-1.88)<.02 and abs(H-1.55)<.04
 return dict(bytes=len(b),triangles=triangles,calls=calls,dimensions_m=np.round([L,W,H],5).tolist(),width_with_mirrors_m=round(float(np.ptp(pts[:,0])),5),parts=out)
if __name__=='__main__':print(json.dumps({k:audit(k) for k in ('near','far')},indent=2))
