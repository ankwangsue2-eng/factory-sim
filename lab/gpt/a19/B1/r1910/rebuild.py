"""Portable B1 r1910 compiler. Run with Python 3 and Node.js from this folder."""
import base64,hashlib,json,subprocess,shutil
from pathlib import Path
w=Path(__file__).resolve().parent
def load(n):return json.loads((w/n).read_text('utf-8-sig'))
def compact(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
subprocess.run(['node',str(w/'build.cjs')],check=True)
out=w/'packs';out.mkdir(exist_ok=True)
meta=load('meta.json')
meta['pack']=base64.b64encode((w/'food.gz').read_bytes()).decode()
meta.update(load('plates.json'))
assert not set(load('stats.json')['art'])-set(meta['anchors'])-{'MAP'}
meta['sketch']=[[x,z,x+u*L,z+v*L] for x,z,u,v,L,k in load('layout.json')['walls']]
s=(w/'market.template.js').read_text('utf-8-sig')
assert s.count('__DATA1910__')==1
(out/'market.js').write_text(s.replace('__DATA1910__',compact(meta)),'utf8')
shutil.copyfile(w/'retail-market.js',out/'retail-market.js')
for name,digest in load('reference.json').items():
 f=out/name
 subprocess.run(['node','--check',str(f)],check=True)
 got=hashlib.sha256(f.read_bytes()).hexdigest()
 print(name,got,'reference match' if got==digest else 'recompiled with changes')

