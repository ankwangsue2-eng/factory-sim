"""Recheck the final document, all paired frames, approved inputs and motion logs."""
import json,hashlib,base64
from pathlib import Path
D=Path(__file__).resolve().parent
ROOT=D.parent
def data(n):return json.loads((D/(n+'.json')).read_text('utf-8-sig'))
def sha(raw):return hashlib.sha256(raw).hexdigest()
checks={}
def verify(k,value):
 if k in checks:raise ValueError(k)
 checks[k]=bool(value)
html=(ROOT/'index.html').read_bytes()
sig=sha(html)
a,b=data('frames-a10'),data('frames-a11')
e=data('integration11')
play=data('play11')
verify('a10-main',a['sha256']=='1b55932ee2618c520999c94f69e1e7d74a83b7990d68a8e7d802a8325403bf61')
verify('a11-current',b['sha256']==e['sha256']==play['sha256']==sig)
verify('boot',not any(q['errors'] for q in (a,b,e,play)) and not any(q['boot']['errors'] for q in (a,b)))
verify('camera-size',a['width']==b['width']==1280 and a['height']==b['height']==800)
verify('frames',len(a['frames'])==62 and len(b['frames'])==65)
def counts(r):
 return [sum(r[t][field] for t in ['base','moving']) for field in ('triangles','calls')]
maximum=[]
for p in data('poses11'):
 k=p['key']
 for name,q in [('a10',a),('a11',b)]:
  if name=='a10' and p.get('individual'):continue
  ref=q['frames'][k]
  image=(ROOT/'comparisons'/name/(k+'.jpg')).read_bytes()
  verify(name+'/'+k+'/camera',ref['p']==p['p'])
  verify(name+'/'+k+'/image',ref['sha256']==sha(image) and image.startswith(b'\xff\xd8') and image.endswith(b'\xff\xd9'))
  verify(name+'/'+k+'/render',ref['gl']==0 and not ref['result'].get('quality'))
 if p['level']=='1F':
  tr,dr=counts(b['frames'][k]['result']);maximum.append([tr,dr])
  verify('budget/'+k,tr<=45000 and dr<=20)
 if p['level'] in ('2F','3F','4F'):
  tr,dr=counts(b['frames'][k]['result'])
  verify('outline/'+k,(dr<=8 and tr<=25000) if p['level']=='4F' else dr<=3)
 if p.get('time'):verify(k+' time',abs(b['frames'][k]['result']['clock']-p['time'])<.0001)
for x in ['B5_lobby','B5_full','B5_family','B5_pram']:
 verify('cost/'+x,counts(a['frames'][x]['result'])[0]>counts(b['frames'][x]['result'])[0])
media=data('media11')
for item,h in media.items():
 raw=(ROOT/'cinema'/item).read_bytes()
 verify('media/'+item,sha(raw)==h and base64.b64encode(raw) in html)
verify('supplied art',sum(i.startswith('art/') for i in media)==10)
verify('open roof',b'function buildRoofYard(scene,opts){}' in html)
verify('no old cinema label','11~12층 영화관'.encode() not in html)
court=b['boot']['courtyard']
verify('windows',court['windows']==62 and not court['wrong'] and court['opaque'] and not court['blocked'] and court['maxError']<.0001)
verify('portals',len(court['doorTests'])==5 and all(d['valid']==12 and d['base']==17 for d in court['doorTests']))
for n in ('gateB1','cafeAudit','cafeMesh','stairs','parking11'):
 d=data(n);verify(n,d['pass'])
 for key,value in d.get('tests',d.get('checks',{})).items():verify(n+'/'+key,value)
verify('stairs B1 lines',[q['stripes'] for q in data('cafeMesh')['sePaint']['sides']]==[11,9])
verify('B1 tables',data('cafeAudit')['rows']==[4]*7 and data('cafeAudit')['chairs']==224)
verify('stairs B2-B5',data('parking11')['totals']['stalls']==1015 and data('parking11')['totals']['stripes']==49)
for L,n,l in [('B2',5,1),('B4',13,3)]:
 t=data('parking11')['levels'][L]
 orig=(ROOT/'levels'/(L+'_signs_objects.json')).read_bytes()
 verify(L+' exit data',sha(orig)==t['signsSha256'] and json.loads(orig.decode('utf-8-sig'))['exitDir']==json.loads((ROOT/'levels'/'exit_rows.json').read_text('utf8'))[L])
 verify(L+' exit test',t['exits']['count']==n and t['exits']['left']==l and t['exits']['clearRays3m']==n*3)
verify('B1 survey',data('survey10')['passed'])
verify('hall construction',data('auditHalls')['ok'])
verify('hand and feet',data('grip-check')['ok'])
n=e['nav']
verify('nav data',n==data('actual-check') and n['steps']==18000 and n['grid']['cell']==.25)
verify('nav progression',n['tickets']>=n['entered']>=n['sittings']>=n['departed']>=16)
for k in ['blocked','routeFailures','wallHits','doorHits','bodyHits']:verify('nav '+k,n[k]==0)
verify('minima',n['minClearance']>0 and n['minSpacing']>0)
verify('play and deep link',play['pass'] and play['later']['t']>play['both']['t'] and not play['deepLink']['gl'])
for mode in ['pc','phone']:
 d=e[mode];c=d['cinema'];s=c['stats']
 verify(mode+' boot',not d['boot']['errors'] and c['ready']['pass'] and c['gl']==0)
 verify(mode+' W2-5-11',[i['number'] for i in d['boot']['displays']]==[2,5,11])
 verify(mode+' switch',d['switch']==[True,True,False,True,False])
 verify(mode+' seats',c['seats']==[[1,123,2],[2,57,2],[3,55,2],[4,96,2]])
 verify(mode+' floors',d['changes'][-1]['outside'] and all(row['gl']==0 and not row.get('errors') for row in d['changes']))
 verify(mode+' empty deck',next(x for x in d['changes'] if x.get('k')=='4F')['top']==17)
 verify(mode+' people',c['actors']==10)
 verify(mode+' H3W',c['raised']>2.3 and abs(c['base']-.75)<.001)
 verify(mode+' doors',{'D2','D3','D40','D41','D42','D8a','D8b','D9a','D9b','D11a','D11b','D14','D15','D16','H4E','H3W'}<=set(q[0] for q in c['door']))
 verify(mode+' wc',[[w[k] for k in ('female','male','urinal','accessible')]for w in c['wc']]==[[10,3,5,2],[7,2,3,1],[8,2,4,1],[5,1,3,1]])
 verify(mode+' lifts',len(c['lifts'])==2 and all([p[0] for p in li['stops']]==[-5,0,10.75,17]for li in c['lifts']))
 verify(mode+' escalators',[(v['heading'],v['rise'],v['angle'],v['y'])for v in c['esc']]==[('up',5,30,9.55),('down',5,30,8.25)])
 for k,v in {'kiosks':8,'ticketWindows':2,'planters':5,'comingSoonFrames':8,'restrooms':4,'auditoria':4,'snackBars':1,'menus':2,'premiumStars':300}.items():verify(mode+'/'+k,s[k]==v)
 for j,(key,tr,dr,*extra) in enumerate(d['cases']):
  maximum.append([tr,dr])
  verify(f'{mode}/{j}/{key}',not extra[-1] and tr<=45000 and dr<=20)
 for link in d['play']:
  maximum.append([link['triangles'],link['calls']])
  verify(mode+'/movie/'+link['k'],link['triangles']<=45000 and link['calls']<=20 and sum(r[2]==False for r in link['video'])=={'both':2,'upper':1,'away':0}[link['k']])
  verify(mode+'/fallback/'+link['k'],[r[1] for r in link['video']]==['video','video','blank','blank'])
g=next(q for q in e['pc']['changes'] if q.get('k')=='B1')
verify('B1 moving stair',len(g['motion'])>=2 and g['motion'][-1]>g['motion'][0])
verify('B1 gate',[g['gate'][k] for k in ('gateTimetables','gateLogo','gateSofas','gateStaffDoors','gateShutters')]==[2,1,4,2,2])
verify('phone DPR 2',[e['phone']['boot'][k] for k in ['width','height']]==[780,1688])
failed=[k for k,v in checks.items() if not v]
out=dict(sha256=sig,passed=not failed,total=len(checks),failed=failed,framesBefore=len(a['frames']),framesAfter=len(b['frames']),samples=len(maximum),max1F=[max(v) for v in zip(*maximum)],checks=checks)
(D/'r11.json').write_text(json.dumps(out,ensure_ascii=False,indent=1),'utf8')
print({k:v for k,v in out.items()if k!='checks'})
raise SystemExit(bool(failed))
