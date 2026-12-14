"""Audit the frozen B1 plus all inherited floors and the actual paired frames."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess
D=Path(__file__).resolve().parent
ROOT=D.parent
def read(k):return json.loads((D/(k+'.json')).read_bytes())
def h(f):return sha256((ROOT/f).read_bytes()).hexdigest()
def verify():
 spec=read('spec9')
 src=read('audit9')
 pic=read('renders')
 brand=read('brandCheck')
 tile=read('brandPixels')
 qc={}
 errs=[]
 def check(name,v):
  if name in qc:raise ValueError(name)
  qc[name]=bool(v)
  if not v:errs.append(name)
 for fn,item in spec['sources'].items():check('source '+fn,h(fn)==item['sha256'])
 for fn,v in read('inherited').items():check('R8 '+fn,h(fn)==v)
 check('R8 game scope',len(read('inherited'))>65)
 check('B1 game input',spec['passed'] and src['passed'] and not spec['errors'] and not src['errors'])
 for k,rec in spec['floors'].items():
  for t,g in rec['checks'].items():check(k+' '+t,g['passed'] and g['actual']==g['expected'])
 for n,g in src['groups'].items():check('B1 game '+n,g['matched']==g['expected']==g['actual'] and g['changed']==0 and g['actualSHA256']==g['expectedSHA256'])
 check('active doors',src['game']['active']==78 and src['game']['skipped']==63 and src['game']['rooms']==41)
 check('employee garage',src['employeeLot']['live']==91 and src['crossingsFromGame']==10)
 check('36 images',tile['correct']==36 and tile['pass'] and tile['pages']==4 and brand['faces']==36 and brand['brands']==18)
 check('B1 shared counter',brand['gameCounters']==6 and not brand['intersections'] and brand['roomChecks']==216 and brand['pass'])
 check('B1 sight lines',brand['samples']==324 and not brand['blocked'] and brand['labels']==6804)
 check('B1 names',not brand['names']['duplicate'] and not brand['names']['conflicting'])
 check('B1 shadows',h('B1/light.png')==read('light9')['sha256'])
 proof=read('pack9')
 check('game compressed',h('B1/food.gz')==proof['sha256'])
 for field in ['native','compat']:
  x=proof[field]
  check('geometry '+field,x['arrays']==78 and x['triangles']==src['game']['triangles'] and x['surfaces']==19 and x['labels']==227 and x['dataTextures']==2)
 for mode in ['desktop','mobile']:
  data=read(mode)
  check(mode+' hash',data['hash']==h('index.html'))
  check(mode+' boot',data['offline'] and not data['errors'] and data['boot']['ok'] and not data['boot']['errors'] and data['boot']['first']<2000)
  check(mode+' buttons',data['before']['keys']==['지하1','지하2','지하3','지하4','지하5'] and data['before']['disabled'])
  check(mode+' return',data['exit']['level'] is None and data['exit']['undergroundDraws']==0 and data['exit']['pose']==data['before']['pose'] and not data['exit']['gl'])
  if mode=='desktop':
   rt=data['roundtrip']
   check('B1 B2 B1',rt['street']==data['before']['pose'] and [o['level']for o in rt['transitions']]==['B1','B2','B1'] and all(o['pose']==rt['pose']and o['pass'] and not o['gl']for o in rt['transitions']))
  else:check('phone setup',data['cpu']==4 and data['boot']['dpr']==2 and data['exit']['maxTexture']<=2048)
  for k in ['B1','B2','B3','B4','B5']:
   o=data['floors'][k]
   check(mode+' '+k+' floor',o['level']==k and o['depth']==spec['floors'][k]['y'] and o['pass'] and not o['errors'])
   for stage in ['home','close']:
    g=o[stage]
    check(mode+' '+k+' '+stage,g['fps']>=45 and g['gl']==0 and g['calls'] and g['draws'] and g['staticCalls']>0)
    if mode=='mobile':check('sharp '+k+' '+stage,g['seconds']>=3 and g['scale']==1 and g['bake']==[780,1688,0])
   if k=='B1':
    q=o['food']
    check(mode+' B1 layers',q['total']<=120000 and q['gameTriangles']==117141 and q['total']>=117141+brand['triangles'] and q['overflow']==0 and q['labels']==227 and len(q['materials'])==12 and all(n>1 for n in q['materials']))
    check(mode+' time',o['timing']['full']<10.69 and o['timing']['preview']<2)
    rows=json.loads((ROOT/'B1/placements.json').read_bytes())
    check(mode+' brand checks',q['brand']['pass'] and len(q['brand']['items'])==len(rows)==18)
    for a,b in zip(rows,q['brand']['items']):check(mode+' '+a['name'],all(a[f]==b[f] for f in ['name','room','id','logo','food']))
   else:
    check(mode+' capacity '+k,o['capacity']==spec['floors'][k]['counts']['stalls'])
    if mode=='desktop':
     check(k+' walls 8 views',o['walls']['pass'] and len(o['walls']['angles'])==8)
     check(k+' handles',not o['handles']['errors'] and o['handles']['ids']==o['doors'])
     check(k+' guide',o['guide']['pass'] and o['guide']['frames']==30)
 check('scene sources',pic['a9']==h('index.html') and pic['game']==h('checks/Original.html') and pic['pass'])
 macro=json.loads((ROOT/'tools/gpt_compare_poses.json').read_bytes())
 check('B1 poses',[i['pose']['B1']for i in macro if 'B1'in i['pose']]==[i[2]for i in read('poses')])
 check('sets',len(pic['pairs'])==len(read('poses'))==26)
 for g,row in zip(pic['pairs'],read('poses')):
  check('pose '+g['key'],g['pose']==row[2]and g['key']==row[0]and g['xy']<1e-6)
  for k in ['game','a9']:
   y=g[k]
   check('render '+y['name'],y['sha256']==h('comparisons/'+y['name']) and y['gl']==0 and [y['width'],y['height']]==[1500,1000])
 pixel=read('framePixels')
 check('Rendered brand sample',pixel.get('pass',False))
 info={'pass':not errs,'assertions':len(qc),'failed':errs,'sha256':h('index.html'),'checks':qc}
 (D/'results.json').write_bytes(json.dumps(info,ensure_ascii=False,indent=2).encode())
 print(len(qc),'checks.',len(errs),'failed.',errs[:10])
 if errs:raise SystemExit(1)
if __name__=='__main__':verify()
