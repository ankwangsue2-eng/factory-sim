"""Source-only build for R19.8. Runs within src/build.py, no network."""
import re
from pathlib import Path
from hashlib import sha256
import json
s=Path(__file__).resolve().parent
if __name__=='__main__' and __file__.endswith('build198.py'):
 raise SystemExit('Run python src/build.py')
def compact(a):return json.dumps(a,ensure_ascii=False,separators=(',',':'))
packs=s.parent/'packs'
split=read('split18.py')
exec(split[split.index('def safe18'):split.index('# Exterior assets')])
pinned={'index.html': '7b4c950912155afc68266b211c1004bababd579efbbaffbaca5feb652a6f464d', 'packs/parking.js': '88dd8588cc3d86625860f79fb27a6c426bde685e68e9fe518289fa874ff0c9b6', 'packs/model-0.js': 'e39769976b560c8194585b2d1ac1afb188824b93a9d675a0086d6f195866fb46', 'packs/model-1.js': '6d05ffd680565bdae9eb03984a24db0f3c2e8bd684ad1faf706c738bcd2c1ce4', 'packs/model-2.js': '1f83b3bca2100a31811948ace81f1322ce71b841b5818bdbd4632e7a29498316', 'packs/model-3.js': '5f8a263c8b99ac46de36117342b8470d5f39dc8bcc45161098dcd141dc4b866c', 'packs/model-4.js': 'e6c1be7a57beaecfa249541daaa155c44076ef79a3aac0f4ee15dd7409bc86a8', 'packs/model-5.js': '55b375f664f52cbd098b95320eea7a6c1a248714a0b5e45599cdd3e6cf512eac', 'packs/model-6.js': 'b89fcb0bb17b2688fa4afff542c12d07a8bcb58fec5b0d81020a7f7cafc203b1', 'src/source/jyp.js': 'a9ec30bd21b8c224e433669bafc087cbf9b9986c8d6432ac795bd83a9566f222', 'src/source/jyp_data.js': '41b84b2c60ef401a2d9577f45a94fac51989462d3a919eb7aa2621c3dee9160c'}
for fn,h in pinned.items():check('../'+fn,h)
import vacancy,yard,building,roof1910
emit('building',vacancy.generate(),yard.generate(),roof1910.patch(building.generate()))
# JS wrapping and the existing soft-load stubs are in the template.
def component(m):
 name=m.group(1)
 code=read('../cinema/'+name+'.js')
 if name=='section12':code=code.split('const sectionFloors12=')[0]
 if name in ['batch', 'cafe12', 'finish12', 'foyer', 'kit', 'projection', 'section12', 'service']:
  code=safe18(code)
  if name in ('section12','cafe12'):
   for ctx in ('cards','paper','ink','bloom','sheet'):
    code=code.replace(ctx+".getContext('2d',{willReadFrequently:true})",ctx+".getContext('2d')")
 return code.strip()
src198=re.sub(r'@@([a-zA-Z0-9_]+)@@',component,read('commons198.tpl'))
assert '@@' not in src198
write18(packs/'commons.js',src198.encode())
write18(packs/'retail-fashion.js',safe18(read('../retail/fashion19.js')).encode())
write18(packs/'retail-upper.js',read('../retail/upper.js').encode())
for fn in sorted((s/'layout198').glob('floor-*.json')):
 n=int(fn.stem[6:-1]); rec=json.loads(read(fn)); tail=fn.with_suffix('.tail')
 data='window.sectionFloors12['+str(n-1)+']='+compact(rec)+(read(tail) if tail.exists() else '\n')
 write18(packs/(fn.stem+'.js'),data.encode())
for p199 in ['plaza','theatres']:
 tpl199=read(p199+'199.tpl')
 def substitute199(m):return read('../'+m.group(1)).strip()
 assembled199=re.sub(r'@@([a-zA-Z0-9_/]+\.js)@@',substitute199,tpl199)
 write18(packs/(p199+'.js'),assembled199.encode('utf8'))
print('R19.10 rebuilt',len(pinned),'pinned inputs OK')
