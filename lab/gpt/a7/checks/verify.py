"""Check the saved numeric evidence and fail on any deviation. Python 3.10+."""
from pathlib import Path
import hashlib,json
d=Path(__file__).resolve().parent
R=d.parent
def read(k):return json.loads((d/(k+'.json')).read_bytes())
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def checks():
 spec=read('spec');ramps=read('ramps');pc=read('desktop');mob=read('mobile');view=read('projection');street=read('exterior')
 errors=[];counts={};tests=[]
 def check(ok,name):
  tests.append(name)
  if not ok:errors.append(name)
 check(spec['passed'] and not spec['errors'],'source audit')
 for f,v in spec['sources'].items():check(sha(R/f)==v['sha256'],'sha '+f)
 for name in ['dept_build','dept_park','dept_pguide','B5']:
  check(sha(R/'levels'/(name+'.js'))==sha(R/'B5/src/game'/(name+'.js')),'build snapshot '+name)
 check(sha(R/'levels/floorview.js')==sha(R/'src/source/floorview.js'),'game controls')
 check(ramps['passed'] and ramps['pairs']==4 and ramps['sharedPanels']==47 and ramps['panels']==66 and ramps['points']==362,'ramp links')
 check(not ramps['mismatches'] and all(not a['missing'] and a['planDeltaM']==0 for a in ramps['paths']),'ramp coordinates')
 check(ramps['checkerSHA256']==sha(R/'B5/src/ramp7.js'),'ramp check code')
 check(not street['errors'] and str(street['version'])=='147','r147 exterior')
 check(view['passed'] and len(view['shots'])==24 and not view['errors'] and view['maxDelta']<1e-6,'camera')
 for k in ('B4','B3'):
  for kind in ('original','model'):
   shots=[i for i in view['shots'] if i['kind']==kind and i['k']==k]
   check([s['pose'] for s in shots]==[i[2 if k=='B4' else 3] for i in read('poses')] and all(not s['gl'] and s['calls']>0 for s in shots),k+' '+kind+' camera poses')
 check((d/'book.json').exists() and read('book')['passed'],'comparison files')
 for m in [pc,mob]:
  label='mobile' if m['mobile'] else 'desktop'
  check(m['hash']==sha(R/'index.html'),label+' bundle hash')
  check(m['boot']['ok'] and not m['boot']['errors'] and not m['errors'] and m['offline'],label+' offline')
  check(set(m['before']['keys'])==set(['지하3','지하4','지하5']) and m['before']['disabled'],label+' B2 disabled')
  check(m['exit']['level']==None and m['exit']['pose']==m['before']['pose'] and m['exit']['undergroundDraws']==0 and not m['exit']['gl'],label+' exit')
 check(mob['boot']['dpr']==2 and mob['boot']['bake']['scale']==1 and not mob['boot']['buttons'] and mob['exit']['maxTexture']<=2048,'mobile sharp')
 check(mob['cpu']==4 and 0<mob['boot']['first']<2000,'first view <2s')
 for key in ['B4','B3','B5']:
  q=read(key);f=q['floor'];a=q['architecture']['fields'];sg=q['signs'];doors=q['doors'];guide=pc['floors'][key]['guide']
  def test(ok,why):check(ok,key+' '+why)
  test(q['full'] and q['pass'] and not q['errors'] and q['level']==key,'debug')
  for t in ('architecture','floor','signs','doors','gait','fixtures','paths','guidance','ramps'):
   test(not q[t].get('errors'),t)
  c=spec['floors'][key]['counts'];values={n:v['actual'] for n,v in a.items()}
  values.update(doors['types']);values.update(sg['counts'])
  values.update({n:f[n] for n in ('stalls','arrows','arrowLines','zebras','noEntry','speedBumps')})
  values.update(dict(zip(['normal','compact','electric','accessible','expectant'],[f['classes'][k] for k in ['일반','경차','전기차','장애인','임산부']])))
  counts[key]=values
  for n,wanted in c.items():test(values[n]==wanted,n)
  for n,v in a.items():test(v['matched']==v['actual']==v['expected'] and not(v['missing'] or v['changed'] or v['extra']),n+' records')
  test(not(sg['extra'] or sg['missing'] or sg['overlaps'] or f['overlaps'] or sg['debugSkipped']) and sg['records']==c['labels'],'labels and marks')
  test(f['printBufferChecked'] and f['stripes']==f['colorsChecked']['stripe'] and f['colorsChecked']['stall']==c['stalls'],'floor geometry')
  test(guide['pass'] and guide['frames']==30 and guide['lights']==30*c['stalls'] and guide['faces']==1470 and guide['outdoor']==90 and not guide['errors'],'parking indicators')
  h=pc['floors'][key]['handles'];door=doors['actuators']
  test(h['ids']==door['count']==c['doors']+20 and not h['errors'] and door['interlockHits']==0 and door['interlockSamples']>0 and not doors['swing']['simultaneousWallOrLeafHits'],'setOpen')
  test(q['paths']['envelope']['pass'],'actor routes')
  test(not q['ramps']['duplicatePanels'] and q['ramps']['pitFloor']<q['ramps']['bottom'],'ramp mesh')
  for m in (pc,mob):
   md=m['floors'][key]
   test(md['level']==key and md['depth']==spec['floors'][key]['y'] and md['capacity']==c['stalls'] and not md['errors'] and md['pass'],'viewer')
   for x in ['home','close']:
    v=md[x]
    test(not v['gl'] and v['draws']>0 and v['calls']>0,x+' WebGL')
    if m['mobile']:
     test(md['dpr']==2 and v['bake'][:2]==[780,1688] and v['scale']==1 and v['fps']>=45 and v['seconds']>=3 and md['timing']['preview']<2,x+' phone')
 output=dict(passed=not errors,assertions=len(tests),errors=errors,counts=counts,index=sha(R/'index.html'))
 (d/'results.json').write_bytes(json.dumps(output,ensure_ascii=False,indent=2).encode())
 print(len(tests),'checks,',len(errors),'errors',errors[:6])
 if errors:raise SystemExit(1)
 return output
if __name__=='__main__':checks()
