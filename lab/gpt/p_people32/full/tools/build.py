"""Build full figures. Python, NumPy, SciPy, Pillow. No remote services."""
import os
for v in ['OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS']:os.environ[v]='1'
import sys,time,json,struct,hashlib
from shell import *
def write_glb(d,path):
 mesh,faces,bones,info=sweep(d);skin=texture(d);num=d['num']
 raw=bytearray();g={'asset':{'version':'2.0','generator':'AN’S OneStudy · two views, one body'},'scene':0,'scenes':[dict(nodes=[0,1])],'nodes':[],'bufferViews':[],'accessors':[]}
 def view(b,target=0):
  raw.extend(b'\0'*(-len(raw)%4))
  v=dict(buffer=0,byteOffset=len(raw),byteLength=len(b));raw.extend(b)
  if target:v['target']=target
  g['bufferViews'].append(v);return len(g['bufferViews'])-1
 def acc(q,fmt='<f4',target=34962,bounds=False):
  q=q.astype(fmt);v=view(q.tobytes(),target)
  a=dict(bufferView=v,componentType={'<f4':5126,'<u2':5123,'u1':5121}[fmt],count=len(q),type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[q.shape[-1]])
  if bounds:a.update(min=q.min(0).tolist(),max=q.max(0).tolist())
  g['accessors'].append(a);return len(g['accessors'])-1
 attrs={k:acc(v,'u1' if k=='JOINTS_0' else '<f4',bounds=k=='POSITION') for k,v in mesh.items()}
 inds=acc(faces.reshape(-1,1),'<u2',34963);assert len(mesh['POSITION'])<65536
 g['nodes'].append(dict(name='Person_%02d'%num,mesh=0,skin=0))
 inv=[]
 for j,b in enumerate(bones):
  p=b['position'];parent=b['parent'];g['nodes'].append(dict(name=b['name'],translation=(p-(bones[parent]['position'] if parent>=0 else 0)).tolist()))
  if parent>=0:g['nodes'][parent+1].setdefault('children',[]).append(j+1)
  m=np.eye(4);m[:3,3]=-p;inv.append(m.T.flatten())
 g['skins']=[dict(name='Rig2d',joints=list(range(1,len(bones)+1)),skeleton=1,inverseBindMatrices=acc(np.stack(inv),target=0))]
 g['meshes']=[dict(name='OneSurface_%02d'%num,primitives=[dict(attributes=attrs,indices=inds,material=0)])]
 g['materials']=[dict(name='OneAtlas_%02d'%num,pbrMetallicRoughness=dict(baseColorTexture={'index':0},metallicFactor=0,roughnessFactor=.985),doubleSided=False)]
 g['images']=[dict(bufferView=view(skin),mimeType='image/jpeg')]
 g['textures']=[dict(source=0,sampler=0)];g['samplers']=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)]
 raw.extend(b'\0'*(-len(raw)%4));g['buffers']=[dict(byteLength=len(raw))]
 a=json.dumps(g,separators=(',',':')).encode('utf8');a+=b' '*(-len(a)%4);blob=struct.pack('<4s4I',b'glTF',2,len(a)+len(raw)+28,len(a),0x4e4f534a)+a+struct.pack('<I4s',len(raw),b'BIN\0')+raw
 path.write_bytes(blob)
 return {**dict(id=num,sex='F' if d['female'] else 'M',height=d['height'],joints=len(bones),bytes=len(blob),sha256=hashlib.sha256(blob).hexdigest()),**info}
def build(num):
 t0=time.perf_counter();name='%02d'%num;d=fit(num)
 entry=write_glb(d,Path('models',name+'.glb'))
 Path('qa',name+'.json').write_text(json.dumps(entry),encoding='utf8')
 print(name,entry['triangles'],round(time.perf_counter()-t0,2),flush=True)
def gather():
 meta=[json.loads(p.read_text()) for p in sorted(Path('qa').glob('??.json'))]
 Path('people.json').write_text(json.dumps(meta,indent=1),encoding='utf8')
if __name__=='__main__':
 os.chdir(Path(__file__).resolve().parent)
 ids=list(map(int,sys.argv[1:])) if len(sys.argv)>1 else list(range(1,33))
 if len(ids)>=6:
  from concurrent.futures import ProcessPoolExecutor
  with ProcessPoolExecutor(max_workers=3) as pool:list(pool.map(build,ids))
 else:
  for i in ids:build(i)
 gather()

