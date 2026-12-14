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
 check(ramps['passed'] and ramps['pairs']==6 and ramps['sharedPanels']==75 and ramps['panels']==100 and ramps['points']==511,'ramp links')
 check(not ramps['mismatches'] and all(not a['missing'] and a['planDeltaM']==0 for a in ramps['paths']),'ramp coordinates')
 check(ramps['checkerSHA256']==sha(R/'B5/src/ramp7.js'),'ramp check code')
 check(not street['errors'] and str(street['version'])=='147','r147 exterior')
 check(view['passed'] and len(view['shots'])==12 and not view['errors'] and view['maxDelta']<1e-6,'camera')
 for k in ['B2']:
  for kind in ('original','model'):
   shots=[i for i in view['shots'] if i['kind']==kind and i['k']==k]
   check([s['pose'] for s in shots]==[i[2] for i in read('poses')] and all(not s['gl'] and s['calls']>0 for s in shots),k+' '+kind+' camera poses')
 check((d/'book.json').exists() and read('book')['passed'],'comparison files')
 for m in [pc,mob]:
  label='mobile' if m['mobile'] else 'desktop'
  check(m['hash']==sha(R/'index.html'),label+' bundle hash')
  check(m['boot']['ok'] and not m['boot']['errors'] and not m['errors'] and m['offline'],label+' offline')
  check(set(m['before']['keys'])==set(['지하2','지하3','지하4','지하5']) and m['before']['disabled'],label+' B1 disabled')
  check(m['exit']['level']==None and m['exit']['pose']==m['before']['pose'] and m['exit']['undergroundDraws']==0 and not m['exit']['gl'],label+' exit')
 check(mob['boot']['dpr']==2 and mob['boot']['bake']['scale']==1 and not mob['boot']['buttons'] and mob['exit']['maxTexture']<=2048,'mobile sharp')
 check(mob['cpu']==4 and 0<mob['boot']['first']<2000,'first view <2s')
 check(read('efficiency')['passed'] and not read('efficiency')['lostFront'],'visible triangles')
 check(len(ramps['ground'])==2 and all(i['axisDeltaM']==0 for i in ramps['ground']),'street ramps')
 vis=read('visibility')
 check(vis['ok'] and len(vis['tests'])==6 and all(s['clear']==s['inFrame']==s['total']==9 for s in vis['tests']),'54 visible samples')
 macro=json.loads((R/'tools/gpt_compare_poses.json').read_bytes())
 check([(a['key'],a['pose']['B2']) for a in macro if 'B2' in a['pose']]==[(a[0],a[2]) for a in read('poses')],'macro format')
 check(len([a for a in macro if 'B3' in a['pose'] and 'B4' in a['pose']])==6,'R7 macro poses')
 exitrows=json.loads((R/'levels/exit_rows.json').read_bytes())
 for key in ['B2','B4','B3','B5']:
  q=read(key);f=q['floor'];a=q['architecture']['fields'];sg=q['signs'];doors=q['doors'];guide=pc['floors'][key]['guide']
  def test(ok,why):check(ok,key+' '+why)
  test(q['full'] and q['pass'] and not q['errors'] and q['level']==key,'debug')
  for t in ('architecture','floor','signs','doors','gait','fixtures','paths','guidance','ramps'):
   test(not q[t].get('errors'),t)
  c=spec['floors'][key]['counts'];values={n:v['actual'] for n,v in a.items()}
  values.update(doors['types']);values.update(sg['counts'])
  values.update({n:f[n] for n in ('stalls','arrows','arrowLines','zebras','noEntry','speedBumps')})
  values.update(dict(zip(['normal','compact','electric','accessible','expectant'],[f['classes'].get(k,0) for k in ['일반','경차','전기차','장애인','임산부']])))
  values['valet']=f['classes'].get('발렛',0)
  counts[key]=values
  for n,wanted in c.items():test(values[n]==wanted,n)
  for n,v in a.items():test(v['matched']==v['actual']==v['expected'] and not(v['missing'] or v['changed'] or v['extra']),n+' records')
  test(not(sg['extra'] or sg['missing'] or sg['overlaps'] or f['overlaps'] or sg['debugSkipped']) and sg['records']==c['labels'],'labels and marks')
  test(f['printBufferChecked'] and f['stripes']==f['colorsChecked']['stripe'] and f['colorsChecked']['stall']==c['stalls'],'floor geometry')
  test(guide['pass'] and guide['frames']==30 and guide['spaces']==30*c['stalls'] and guide['lights']==30*(c['stalls']-c['valet']) and guide['faces']==(30 if key=='B2' else 1470) and guide['outdoor']==120 and not guide['errors'],'parking indicators')
  h=pc['floors'][key]['handles'];door=doors['actuators']
  test(h['ids']==door['count']==c['doors']-c['open']+doors['doubleAuto']+20 and not h['errors'] and door['interlockHits']==0 and door['interlockSamples']>0 and not doors['swing']['simultaneousWallOrLeafHits'],'setOpen')
  test(q['paths']['envelope']['pass'],'actor routes')
  test(not q['ramps']['duplicatePanels'] and q['ramps']['pitFloor']<q['ramps']['bottom'],'ramp mesh')
  test(q['cameraWalls']['pass'] and q['cameraWalls']['count']==c['walls'] and sum(q['cameraWalls']['fullHeights'].values())==c['walls'],'camera walls')
  test(pc['floors'][key]['walls']['pass'] and len(pc['floors'][key]['walls']['angles'])==8,'GPU wall switches')
  test(q['art']['pass'] and q['art']['directory']==(0 if key=='B2' else 2),'standBoard')
  test(q['exitBoards']['pass'] and q['exitBoards']['count']==len(exitrows[key]),'exit directions')
  test(doors['swing']['guardTests']>0 and not doors['swing']['simultaneousWallOrLeafHits'],'fire doors')
  if key=='B2':
   test(f['valetLane']==dict(drop=3,pickup=2,queueArrows=8,turn=1,stops=5,boarding=2),'valet lane')
   for name,number in dict(valetDesk=4,valetTerminals=8,valetKeyTags=144,valetScreen=4,valetStatusRows=16,chillerBases=8,boilerBases=8,generatorBases=8).items():
    stat=q['architecture']['geometry'][name]
    test(stat['tested']==stat['matched']==number and not stat['missing'],name)
   art=q['art']
   test(len(art['faces'])==8 and all(fx['delta']<1e-6 for fx in art['faces']),'image surfaces')
   test(sorted(a['text'] for a in art['names'])==['CRUMVEL','CRUMVEL','ESKAVÉ','ESKAVÉ'],'approved names')
   for name,img in art['images'].items():
    test(img['verified'] and img['sha256']==sha(R/'levels/art'/img['file']),name+' JPEG')
    image=mob['floors'][key]['art'][name]
    test(image['sha256']==img['sha256'] and max(image['upload'])<=2048 and abs(image['contentM'][0]/image['contentM'][1]-img['source'][0]/img['source'][1])<1e-6,name+' upload')
  for m in (pc,mob):
   md=m['floors'][key]
   test(md['level']==key and md['depth']==spec['floors'][key]['y'] and md['capacity']==c['stalls'] and not md['errors'] and md['pass'],'viewer')
   for x in ['home','close']:
    v=md[x]
    test(not v['gl'] and v['draws']>0 and v['calls']>0,x+' WebGL')
    if m['mobile']:
     test(md['dpr']==2 and v['bake'][:2]==[780,1688] and v['scale']==1 and v['fps']>=45 and v['seconds']>=3 and md['timing']['preview']<2,x+' phone')
 for k in ['B2','B3']:
  a=mob['floors'][k]['home']
  check(0<a['cull']['saved']==a['cull']['source']-a['cull']['submitted'],k+' culling')
 check(sum(mob['floors']['B2']['home'][j]-mob['floors']['B3']['home'][j] for j in ['baseTriangles','movingTriangles'])<0,'B2 lighter than B3')
 baseline=read('baseline')
 before,after=baseline['R7'],baseline['R8']
 check(after['hash']==sha(R/'index.html') and before['pose']==after['pose'] and not before['gl'] and not after['gl'],'same B3 pose')
 check(before['d']['moving']['calls']==after['d']['moving']['calls'] and after['d']['base']['triangles'] < before['d']['base']['triangles'],'B3 triangle saving')
 latest=read('latest')['files']
 check(len([n for n in latest if n.endswith('.json')])==8,'latest eight sheets')
 for n,item in latest.items():
  check(sha(R/n)==item['sha256'] and (R/n).read_bytes().count('출구방향표지'.encode())==item['nOccurrences'],'last read '+n)
 check(read('exit')['pass'] and len(read('exit')['cards'])==2 and read('exit')['invalidRejected']==3,'left/right exit card')
 if not any(item['nOccurrences'] for n,item in latest.items() if n.endswith('.json')):
  check(not any(exitrows.values()),'no unauthorised exit placements')
 table=json.loads((R/'tools/gpt_compare_poses.json').read_bytes())
 check([i['pose']['B2'] for i in table if 'B2' in i['pose']]==[i[2] for i in read('poses')],'B2 macro')
 output=dict(passed=not errors,assertions=len(tests),errors=errors,counts=counts,index=sha(R/'index.html'))
 (d/'results.json').write_bytes(json.dumps(output,ensure_ascii=False,indent=2).encode())
 print(len(tests),'checks,',len(errors),'errors',errors[:6])
 if errors:raise SystemExit(1)
 return output
if __name__=='__main__':checks()
