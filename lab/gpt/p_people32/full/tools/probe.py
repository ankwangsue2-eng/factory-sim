from pathlib import Path
from PIL import Image
import io,sys,numpy as np,os,json,struct,subprocess
os.chdir(Path(__file__).resolve().parent)
def scan(num,size,angles):
 s=f'{num:02d}';b=Path('models/'+s+'.glb').read_bytes();l=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+l]);data=b[28+l:]
 def view(i):
  a=g['bufferViews'][i];return data[a['byteOffset']:a['byteOffset']+a['byteLength']]
 def acc(i,ty='<f4'):return np.frombuffer(view(g['accessors'][i]['bufferView']),ty)
 p=acc(0).reshape(-1,3);p=p/p[:,1].max()
 n=acc(1);uv=acc(2);f=acc(5,'<u2').astype('<u4')
 tex=np.array(Image.open(io.BytesIO(view(g['images'][0]['bufferView']))))
 base='scratch/probe_'+s
 for x,d in [('P',p),('N',n),('UV',uv),('F',f),('T',tex)]:d.tofile(base+x+'.bin')
 subprocess.run(['node','probe.cjs',base,str(size)]+list(map(str,angles)),check=True)
 a=np.fromfile(base+'out.bin','u1').reshape(len(angles),size,-1,3)
 return Image.fromarray(np.concatenate(list(a),axis=1))
if __name__=='__main__':
 for i in map(int,sys.argv[1:]):
  v=scan(i,1120,[0,33,60,90,145,180]);v.save('scratch/p%d.png'%i)
  v.resize((int(v.width*.665),int(v.height*.665))).save('scratch/rev%d.jpg'%i,quality=93)

