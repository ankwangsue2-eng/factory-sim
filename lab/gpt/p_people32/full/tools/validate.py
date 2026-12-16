"""Surface and skinning checks on final GLBs, independent of mesh generation."""
from pathlib import Path
import os,json,struct,csv,hashlib
import numpy as np
os.chdir(Path(__file__).resolve().parent)
meta=json.loads(Path('people.json').read_text())
assert len(meta)==32
total=0;tri=[];out=[]
for row in meta:
 fn=Path('models/%02d.glb'%row['id']);b=fn.read_bytes()
 assert row['sha256']==hashlib.sha256(b).hexdigest()
 magic,v,size,l,kind=struct.unpack_from('<4s4I',b)
 assert size==len(b) and magic==b'glTF' and v==2
 g=json.loads(b[20:20+l]);data=b[28+l:]
 def arr(idx,dtype,width):
  a=g['accessors'][idx]
  z=g['bufferViews'][a['bufferView']]
  return np.frombuffer(data,dtype,count=a['count']*(1 if idx==5 else width),offset=z['byteOffset']).reshape(-1,width)
 xyz=arr(0,'<f4',3);n=arr(1,'<f4',3);uv=arr(2,'<f4',2);j=arr(3,'u1',4);w=arr(4,'<f4',4);f=arr(5,'<u2',3);inv=arr(6,'<f4',16)
 assert np.isfinite(xyz).all() and np.isfinite(n).all() and np.isfinite(uv).all()
 assert np.max(abs(w.sum(1)-1))<1.e-5 and np.min(w)>=0 and max(j.flatten())<18
 assert len(inv)==18 and len(f)==row['triangles'] and f.max()<len(xyz)
 assert len(g['meshes'])==len(g['materials'])==len(g['skins'])==len(g['images'])==1
 p=np.unique(xyz,axis=0,return_inverse=True)[1].ravel()[f]
 e=np.vstack([p[:,[0,1]],p[:,[1,2]],p[:,[2,0]]]).astype(np.int64)
 codes=e[:,0]*len(xyz)+e[:,1];reverse=e[:,1]*len(xyz)+e[:,0]
 assert (np.sort(codes)==np.sort(reverse)).all() and len(np.unique(codes))==len(codes)
 assert len(np.unique(e))-len(e)//2+len(p)==2
 tri.append(len(f));total+=len(b);out.append(dict(id=row['id'],triangles=len(f),bytes=len(b),joints=18,hashOK=True,openEdges=0,topologyEuler=2))
Path('qa/validation.json').write_text(json.dumps(out,indent=1))
a=np.loadtxt('qa/silhouette.csv',delimiter=',',skiprows=1)
print('GLBs',len(meta),'triangles',min(tri),max(tri),sum(tri),'bytes',total,'IoU',a[:,1:].mean(0))
