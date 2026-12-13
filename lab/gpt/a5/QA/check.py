"""Reconcile the exported browser reports with the two tested, offline HTML files. Python 3.9+."""
from pathlib import Path
from hashlib import sha256
import re, base64, json
home=Path(__file__).resolve().parents[1]
def read(f):return (home/f).read_text(encoding='utf-8-sig')
def data(f):return json.loads(read(f+'.json'))
def digest(f):return sha256((home/f).read_bytes()).hexdigest()
checks=[]
def check(k,good):
 checks.append({'item':k,'pass':bool(good)})
 if not good: print('FAIL',k)
fingerprints={k:digest(k) for k in ['index.html','B5/index.html','B5/src/ans.png','src/source/jyp_data.js','src/traffic.js']}
a,b=fingerprints['index.html'],fingerprints['B5/index.html']
check('frozen geometry',fingerprints['src/source/jyp_data.js']=='41b84b2c60ef401a2d9577f45a94fac51989462d3a919eb7aa2621c3dee9160c')
check('shared PNG',fingerprints['B5/src/ans.png']=='9e0afc18cc18341facb70717b63c4780a23f1a9a6dd94654d9383939cb3392a6')
check('embedded B5 = B5/index.html',base64.b64decode(re.search('const basement64="([^"]+)"',read('index.html'))[1])==(home/'B5/index.html').read_bytes())
s=data('views/shots')
check('views and WebGL',len(s['shots'])==49 and not any(s[k] for k in ['warnings','errors','external']) and all(not v['glError'] and (home/'views'/(k+'.jpg')).exists() for k,v in s['shots'].items()))
check('draw budget',s['shots']['0']['total']<=60 and max(s['shots'][k]['total'] for k in ('e0','n0'))<=62)
r=data('views/audit')['report']
check('exterior audit',not r['errors'] and str(r['version'])=='147')
g=r['building']
check('survey',r['counts']==dict(outer=300,inner=187,cap=300,lining=63,prisms=43,rails=6,trees=692,people=148,lamps=10))
check('levels',g['levels']==[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5,76.7])
check('arch and passage',g['geometry']['rayTests']==124 and g['arch']['points']==63 and g['arch']['x']==[32.5,47.5] and [g['passage'][k]for k in ('x0','x1','h')]==[35,45,6])
check('logo & screen',len(g['logos'])==3 and g['geometry']['rescueMarkCorners']==12 and len(g['geometry']['materialChecks']['screen'])==1 and not r['paintedTexts'] and not g['media']['text'])
check('display',g['windows']==11 and g['windowSize']==[6,4.7] and g['glass']==[7,11,16,17] and g['glassDoors']==6 and g['steelDoors']==7 and g['minimumGap']>0)
check('planting and ramps',r['trees']['count']==692 and not r['trees']['missingSupport'] and len(r['site']['ramps'])==3)
check('crowd',r['crowd']['count']==148 and not r['crowd']['overlaps'] and not r['gait']['errors'])
road=r['road']
check('marks',road['pairs']==31626 and not road['overlaps'] and sum(road['counts'].values())==252 and len(road['lanes'])==8 and all(l['pitch']==19 for l in road['lanes']))
check('crossings',len(road['crossings'])==3 and all(c['axis']=='Z' and c['widths']==[.45]*5 and c['pitch']==[.9]*4 for c in road['crossings']))
t=data('QA/traffic')
check('100 cycles',t['sha256']==fingerprints['src/traffic.js'] and t['ok'] and len(t['runs'])*t['cyclesPerRun']==100 and all(not k['errors'] and min(k['minClearanceM'].values())>0 for k in t['runs']))
n=data('QA/negative')
check('fault injection',n['passed'] and n['sha256']==a and len(n['tests'])==12 and all(x['pass'] for x in n['tests']))
z=data('B5/QA/audit')
check('B5 full',z['full'] and z['pass'] and not z['errors'])
for k,v in dict(walls=481,doors=69,labels=1236,hangs=68,wallAttach=85,objs=49).items():
 field=z['architecture']['fields'][k]
 check('B5 '+k,field['expected']==field['actual']==field['matched']==v)
check('B5 marks',not z['floor']['overlaps'] and all(z['floor'][k]==v for k,v in dict(arrows=25,arrowLines=25,zebras=57,noEntry=14,speedBumps=15,stalls=265,paint=308).items()))
check('B5 stall types',z['floor']['classes']=={'일반':228,'전기차':14,'임산부':5,'경차':10,'장애인':8})
check('B5 texts',not z['signs']['extra'] and not z['signs']['missing'] and z['architecture']['logo']['texture']['differentPixels']==0)
for k in ('logo','startup','interaction','render'):
 f=data('B5/QA/'+k)
 check('B5 '+k,f['pass'] and not f['errors'] and (k!='logo' or f['indexSha256']==b))
f=data('B5/QA/mutations')
check('B5 mutations',f['tests']==7 and all(x['detected'] for x in f['results']) and not f['restoredErrors'])
for device,number in [('mobile',8),('desktop',4)]:
 t=data('QA/'+device)
 check(device+' cases',len(t['runs'])==number and t['cpuSlowdown']==(4 if device=='mobile' else 1))
 for x in t['runs']:
  y=x['boot']
  ok=(x['sha256']==(a if x['which']=='R5' else b) and not x['glError'] and not x['errors'] and not x['warnings'] and not x['checks'] and not y['gpuLost'] and y['firstDraw']['calls']==1 and y['firstDraw']['triangles']<16000 and 0<y['firstPaintMs']<y['fullMs'] and y['threeSecondTimerMs'] and x['probe']['pulse3000'] and x['fullAudit']==x['debug'])
  if device=='mobile':ok=ok and not y['msaa'] and x['probe']['gl']['max']<=2048 and not x['rt'][2] and all(abs(x['rt'][i]*2-x['canvas'][i])<=1 for i in range(2))
  check(device+' '+x['which']+' '+str(x['trial']),ok)
v=data('QA/standalone')
check('standalone',v['pass'] and v['hash']==a and not v['external'] and len(v['checks'])==32)
check('comparison and report pages',data('QA/pages')['pass'])
report={'pass':all(k['pass'] for k in checks),'total':len(checks),'checks':checks,'sha256':fingerprints}
(home/'QA/check.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
print(len(checks),'checks:', 'PASS' if report['pass'] else 'FAIL')
if not report['pass']:raise SystemExit(1)
