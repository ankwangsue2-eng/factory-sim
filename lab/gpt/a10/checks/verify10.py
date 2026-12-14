"""Portable inspection of the frozen R10 source, geometry, reference photos and offline runs."""
from pathlib import Path
from hashlib import sha256
import json
D=Path(__file__).resolve().parent
A=D.parent
def read(x):return json.loads((D/(x+'.json')).read_bytes())
def digest(f):return sha256((A/f).read_bytes()).hexdigest()
def verify():
 checks={}
 def test(k,v):
  if k in checks: raise ValueError(k)
  checks[k]=bool(v)
 sources=read('sources10')
 for f,h in sources['same'].items():test('R9 '+f,digest(f)==h)
 for f,row in sources['revised'].items():test('R10 '+f,digest(f)==row['a10'])
 test('baseline scope',len(sources['same'])>=180 and all(not f.startswith(('B5/','levels/')) for f in sources['revised']))
 old=read('R9/placements')
 new=read('../B1/placements')
 test('brand table',len(old)==len(new)==18 and all(x==y if x['id']!=13 else x['room']=='B1-12' and y['room']=='B1-17' and x['name']==y['name']=='오늘찬 델리' for x,y in zip(old,new)))
 for k,row in enumerate(new):test('billboard '+str(k),row['id']==k and row['name']==old[k]['name'])
 test('R9 assets',len(list((A/'B1/art').glob('*.jpg')))==36)
 survey=read('survey10')
 test('generated records',survey['passed'] and not survey['errors'])
 for k,g in survey['groups'].items():test('survey '+k,g['expectedSHA256']==g['actualSHA256']and g['matched']==g['expected']==g['actual']and g['changed']==0)
 for k,n in dict(walls=559,doors=79,rooms=41,labels=228,objs=149,wallAttach=111,hangs=11,restroomEntries=6).items():
  test('count '+k,survey['groups'][k]['actual']==n)
 test('garage',survey['employeeLot']['live']==91 and survey['crossingsFromGame']==10)
 for sec,sub in [('cafeAudit','checks'),('stairs','tests'),('deli-audit','tests')]:
  d=read(sec)
  test(sec+' validation',d['pass']and len(d[sub])>=12)
  for k,v in d[sub].items():test(sec+' '+k,v)
 for k,v in read('cafeMesh')['counts'].items():test('mesh '+k,v==read('cafeMesh')['required'][k])
 test('packed mesh',read('cafeMesh')['pass'])
 guard=read('preserve10')
 test('unchanged adjacent areas',guard['pass']and not guard['failures'] and guard['navigation']['unresolved']==0)
 for k,row in guard['records'].items():
  if 'unresolved'in row:test('local only '+k,row['unresolved']==0)
 pack=read('pack10')
 test('light',digest('B1/light.png')==read('light10')['sha256'] and read('light10')['sourceTriangles']==pack['untrimmed'])
 test('archive',digest('B1/food.gz')==pack['sha256'] and pack['untrimmed']==survey['game']['triangles']==guard['mesh']['after']['triangles'])
 for k in ['native','compat']:
  q=pack[k]
  test('geometry '+k,q['arrays']==78 and q['surfaces']==19 and q['labels']==228 and q['dataTextures']==2 and q['triangles']==pack['untrimmed']-pack['reduction']['saved'])
 a=read('renders-a9');b=read('renders-a10');pic=read('photo10');poses=read('poses')
 test('frames',pic['passed']and not pic['errors']and len(poses)==len(a['pairs'])==len(b['pairs'])==len(pic['checks'])==19)
 test('sources',a['pass']and b['pass']and pic['before']==a['sha256']==guard['baseline']and pic['after']==b['sha256']==digest('index.html'))
 tools=read('../tools/gpt_compare_poses')
 for pose,x,y,j in zip(poses,a['pairs'],b['pairs'],pic['checks']):
  k=pose[0]
  test('pose '+k,pose[2]==x['pose']==y['pose']and k==x['key']==y['key']==j['key']and x['mat']==y['mat']and j['matrix']==0)
  test('macro '+k,any(r['key']=='r10-'+k and r['pose'].get(y['level'])==y['pose']for r in tools))
  for im in [x,y]:
   test('frame '+im['name'],im['gl']==0 and im['width']==1500 and im['height']==1000 and im['sha256']==digest('comparisons/'+im['name']))
  test('photo '+k,(j['scene']['mae']<.04 if j['same']else j['scene']['mae']>.02))
  if y['level']=='B1':test('trimmed '+k,j['optimized']['mae']<.05 and j['optimized']['over12']<1600)
 for mode in ['mobile','desktop']:
  run=read(mode)
  test(mode+' build',run['hash']==digest('index.html') and run['offline'] and not run['errors'] and run['boot']['ok'] and not run['boot']['errors'])
  test(mode+' buttons',run['before']['keys']==['지하1','지하2','지하3','지하4','지하5'] and run['before']['disabled'])
  test(mode+' street',run['exit']['level']==None and run['exit']['undergroundDraws']==0 and run['exit']['pose']==run['before']['pose'] and not run['exit']['gl'])
  if mode=='mobile':
   test('mobile resolution',run['cpu']==4 and run['boot']['dpr']==2 and run['exit']['maxTexture']<=2048)
   test('mobile startup',run['boot']['first']<2000 and run['floors']['B1']['timing']['full']<11)
  else:
   rt=run['roundtrip']
   test('consecutive switches',[r['level']for r in rt['transitions']]==['B1','B2','B1'] and all(r['pose']==rt['pose']and r['pass']and not r['gl']for r in rt['transitions']))
  for floor,count in [('B1',0),('B2',139),('B3',347),('B4',264),('B5',265)]:
   f=run['floors'][floor]
   test(mode+' '+floor,f['level']==floor and f['pass']and not f['errors']and f['capacity']==count)
   for stage in ('home','close'):
    g=f[stage]
    test(mode+' '+floor+' '+stage,g['gl']==0 and g['draws']>0 and g['staticCalls']>0 and g['calls']>0)
    if mode=='mobile':test('sharp '+floor+' '+stage,g['scale']==1 and g['bake']==[780,1688,0]and g['fps']>=45 and g['seconds']>=3)
   if floor=='B1':
    q=f['food']
    test(mode+' budget',q['gameTriangles']==pack['native']['triangles'] and q['total']<=120000 and q['overflow']==0 and q['labels']==228)
    test(mode+' artwork',q['brand']['pass']and len(q['brand']['items'])==18 and all(all(r[k]==z[k] for k in ['name','room','id','logo','food'])for r,z in zip(new,q['brand']['items'])))
   elif mode=='desktop':
    test(floor+' doors',not f['handles']['errors']and f['handles']['ids']==f['doors'])
    test(floor+' lights',f['guide']['pass']and f['guide']['frames']==30)
    test(floor+' walls',f['walls']['pass']and len(f['walls']['angles'])==8)
 errors=[k for k,v in checks.items()if not v]
 out={'pass':not errors,'assertions':len(checks),'failed':errors,'sha256':digest('index.html'),'checks':checks}
 (D/'results.json').write_bytes(json.dumps(out,ensure_ascii=False,indent=2).encode())
 print(len(checks),'checks.',len(errors),'failed.',errors[:10])
 if errors: raise SystemExit(1)
if __name__=='__main__':verify()
