"""R19.12. Run via python3 src/build.py. Only the six named 1F packs can be emitted."""
import re
from base64 import b64encode
packs=s.parent/'packs'
split=read('split18.py')
exec(split[split.index('def safe18'):split.index('# Exterior assets')])
def compact(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def component(m):
 name=m.group(1)
 code=read('../cinema/'+name+'.js')
 if name=='section12':code=code.split('const sectionFloors12=')[0]
 if name in ('batch','cafe12','finish12','foyer','kit','projection','section12','service'):
  code=safe18(code)
  if name in ('section12','cafe12'):
   for ctx in ('cards','paper','ink','bloom','sheet'):
    code=code.replace(ctx+".getContext('2d',{willReadFrequently:true})",ctx+".getContext('2d')")
 return code.strip()
catalogue=json.loads(read('../retail/catalogue.json'))
def assemble(name):
 tpl=read(name+'199.tpl').replace('@@art_groups@@',compact(catalogue['groups']))
 return re.sub(r'@@([a-zA-Z0-9_/]+\.js)@@',lambda m:read('../'+m.group(1)).strip(),tpl)
out={
 'commons':re.sub(r'@@([a-zA-Z0-9_]+)@@',component,read('commons198.tpl')),
 'theatres':assemble('theatres'),
 'plaza':assemble('plaza'),
 'retail-upper':read('../retail/upper.js'),
 'retail-fashion':safe18(read('../retail/fashion19.js')),
 'floor-1F':'window.sectionFloors12[0]='+compact(json.loads(read('layout198/floor-1F.json')))+(read('layout198/floor-1F.tail') if (s/'layout198/floor-1F.tail').exists() else '\n')
}
name='r19-1F-2'
if name in catalogue['index']:
 meta=catalogue['index'][name]
 file='../retail/plates/'+name+'.webp'
 check(file,meta['sha256'])
 assert len(meta['keys'])==9 and name in catalogue['groups']['1F']
 out[name]='R19Art.receive('+compact(name)+','+compact(meta)+',"data:image/webp;base64,'+enc(file)+'")\n'
for name,code in out.items():
 if '@@' in code:raise ValueError('unresolved template in '+name)
for name,code in out.items():
 write18(packs/(name+'.js'),code.encode())
print('R19.12 • 1F + cinema:',', '.join(out))

# R20. The plan snapshots are the only inputs for the new upstairs packs.
for f in range(2,18):
 data=json.loads(read('layout20/floor-%dF.json'%f))
 assert data['a20'] and len(data['cores'])>0
 script25=''
 if f==16 and data.get('deck25'):
  files={k:json.loads(read('deck25/'+k+'.json')) for k in ['layout','materials','furniture','actions','people']}
  plan=files['layout']
  shape={k:plan[k] for k in ['walls','joins','aisles','zones','summary']}
  shape['materials']=files['materials']
  shape['furniture']=[{k:o[k] for k in ('id','area','kind','label','index','center','size','heading','seat','pts','c','r','box','put') if k in o} for o in files['furniture']['items']]
  shape['barOpenMinute']=files['actions']['barOpenMinute']
  shape['barCocktailMinute']=files['actions']['barCocktailMinute']
  shape['barCloseMinute']=files['actions']['barCloseMinute']
  shape['nightExpressMinute']=files['actions']['nightExpressMinute']
  shape['seats']=[o for o in files['furniture']['seats'] if o['parent'].startswith(('C-','SW-','HW-','XW-'))]
  shape['rules']=[x[0]for x in files['actions']['rules']]
  shape['people']=[o['assetSlot'] for o in files['people']['staff']]
  assert len(shape['furniture'])==336 and len(files['actions']['rules'])==85
  script25=';('+read('../retail/deck25.js').strip()+')('+compact(shape)+');\n'
 write18(packs/('floor-%dF.js'%f),('window.sectionFloors12[%d]='%(f-1)+compact(data)+';\n'+script25).encode())
print('R20 • 2–17F')

index=s.parent/'index.html'
shell=index.read_text('utf-8')
stair=read('stair1910.js').strip()
a=shell.index("// AN'S R19.11 vertical circulation.")
b=shell.index('})()',shell.index('window.Stair1910={',a))+4
write18(index,(shell[:a]+stair+shell[b:]).encode('utf-8'))
