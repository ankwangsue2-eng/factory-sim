"""Portable B1 r1911 compiler. Run with Python 3 and Node.js from this folder."""
import base64,hashlib,json,subprocess,shutil
from pathlib import Path
w=Path(__file__).resolve().parent
def load(n):return json.loads((w/n).read_text('utf-8-sig'))
def compact(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
# Geometry hooks share the compiler's local coordinate frame. Keep them out of runtime.
source=(w/'build.cjs').read_text('utf8')
for slug in ('rooms1911','food1911'):
 inc=w/(slug+'.inc.js')
 body=inc.read_text('utf8')
 source=source.replace('// @include '+slug,body)
run=w/'build.run.cjs'
try:
 run.write_text(source,'utf8')
 subprocess.run(['node',str(run)],check=True)
finally:
 run.unlink(missing_ok=True)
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
 shutil.copyfile(f,w.parent.parent/'packs'/name)
 print(name,got,'reference match' if got==digest else 'recompiled with changes')

