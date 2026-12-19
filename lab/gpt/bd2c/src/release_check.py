"""Cross-check the approved building shells, original 43 rules, runtime renders, and survey IDs."""
from pathlib import Path
import csv, json, math, base64, re
from collections import Counter
from PIL import Image
P=Path(__file__).resolve().parent
R=P.parent/'report';T=R/'tests'
def get(f):return json.loads(f.read_text(encoding='utf8'))
def table(f):return list(csv.reader(f.open(encoding='utf-8-sig')))
A=get(P/'approved.json');B=get(P/'plan.json')
checks=table(R/'checks.csv')[1:];previous=table(R/'compare/A_checks.csv')[1:]
assert len(previous)==43 and [r[0] for r in previous]==[r[0]for r in checks[:43]]
assert all(int(r[1])==int(r[2])and int(r[3])==0 for r in checks)
a={h['id']:h for h in A['b']};b={h['id']:h for h in B['b']}
assert set(a)==set(b)and len(b)==412 and A['theatre']==B['theatre']
for i,h in a.items():
 k=b[i];assert all(h[n]==k[n]for n in ('parcel','r','levels','gate','t'))
 assert [w[:6]for w in h['wings']]==[w[:6]for w in k['wings']]
assert all(A[n]==B[n]for n in ['g','w','streets','cross','stops','park','market'])
market=table(R/'market53.csv')[1:]
assert len(market)==len(set(r[1]for r in market))==len(set((r[2],r[3])for r in market))==53
assert set(B['market'])==set(r[1]for r in market)
for n,raw,h,j,*_ in market:assert b[h]['shops'][int(j)-1]['uid']==raw
edges=get(T/'edges.json');rails=get(T/'rail.json')
assert len(rails['negativeControl'])==1 and not rails['missing'] and not rails['cageFailures']
assert len(edges['jarZones'])==212
assert len(set(r[0] for r in edges['parts']if r[1]==2 and r[2]>0))==412 and edges['cinema']>0
html=(P.parent/'index.html').read_text(encoding='utf8')
import numpy as np
from hashlib import sha256
assert all(k not in html for k in ['previewBuffer','quickPaint','quickFS','drawPreview('])
assert (P/'plan.json').read_text(encoding='utf8') in html
assert len(html.encode())<=15000000
art=json.loads(html.split('const suppliedArt=/*plates*/')[1].split('/*endplates*/')[0])
gallery=get(T/'gallery.json')
ids={k['id'] for k in get(P/'source_art.json')}
assert ids==set(art)==set(gallery) and len(ids)==30
used=set()
for key,slot,deg,pos,w,h in edges['art']:
 assert slot==('T01' if key[0]=='A'else slot) and key in ids
 if key[0]=='B':
  assert slot not in used and b[slot]['family']in ('J','S') and abs(w/h-4)<.001
  assert b[slot]['shops'][0]['sign']+1==int(key[1:])
  if key=='B04':assert b[slot]['levels']>=2
  if key=='B19':assert b[slot]['levels']>=3
  used.add(slot)
assert len(used)==67 and len(edges['art'])==73
for k in ids:
 img=next((P.parent/'art').glob(k+'.*'))
 assert base64.b64decode(art[k].split(',')[1])==img.read_bytes()
 q=gallery[k];assert q['art']['count']==30 and q['art']['mips'] and not q['gl']
 assert any(a[0]==k and a[1]==q['id'] for a in edges['art'])
 assert Image.open(R/'boards'/(k+'.jpg')).width>400
assert not rails['unprotected'] and len(checks)==52
cam=get(T/'cameras.json')
for i in range(1,15):
 n='C'+str(i)
 assert not cam[n]['glError']and cam[n]['clock']==0 and cam[n]['stats']['coldCalls']<=60
 assert Image.open(R/(n+'.png')).size==(1920,1080)
r=get(T/'runtime.json')
assert r['slots']==['B03','B04','B06','B09','B13'] and r['fileOnly']and r['substitution']and not r['errors']
u=get(T/'input.json');assert not u['errors']and not u['requests']and not u['save'][1]
f=get(T/'fallback.json');assert not f['errors']and not f['requests']and len(f['images'])==14 and min(min(a)for a in f['images'])>0
m=get(T/'movement.json')
for k in ['walkPointsInHouse','walkerCenterInsideParkedCar','movingCarHitsHouse','movingCarHitsParkedCar','movingCarHitsMovingCar','fixedCentersInsideBody']:assert m[k]==0
checksums={}
d={tag:get(T/(tag+'_test.json'))for tag in ('B','C','Extra','Mesa')}
for old,new in zip(d['B']['pairs'],d['C']['pairs']):
 assert old['touch']['view']==new['touch']['view']
 assert bool(old['release']['pixels'])==(new['mode']!='hold')
for tag,log in d.items():
 assert not log['errors']
 if tag!='Extra':assert len(log['bench'])==3
 for row in log['bench']:
  assert row['n']==180 and not row['gl'] and row['rendered']>=180
  assert row['contacts']==['still','rotate','pinch'].index(row['mode'])
  if tag!='B':assert row['maxCalls']<=60 and row['shadows']==0
 for item in log['pairs']:
  stem=tag+str(item['scene'])+'_'+item['mode']+'_'
  assert item['touch']['pointers']>0 and item['still']['pointers']==0
  def rgba(end):return np.array(Image.open(R/'pairs'/(stem+end+'.png')).convert('RGBA'))
  a=rgba('touch');z=rgba('still')
  assert a.shape==(1055,487,4)and np.any(a!=z,axis=2).sum()==item['release']['pixels']
  if tag!='B':
   assert item['touch']['stats']['raster']==item['still']['stats']['raster']==[487,1055]
   assert item['release']['pixels']==item['forced']['pixels']==0
   checksums[stem]=sha256(a.tobytes()).hexdigest()
assert len(checksums)==9
report={'quality':'pass','androidHardware':'unmeasured','fps45to60':'software emulation below target','scenePairs':len(checksums),'rgbaHashes':checksums,'buildingChecks':len(checks),'missingGuardRails':rails['unprotected'],'boards':len(art),'placements':len(edges['art']),'indexBytes':len(html.encode()),'indexSha256':sha256(html.encode()).hexdigest(),'maxCalls14CamerasIncludingShadow':max(z['stats']['coldCalls']for z in cam.values())}
(T/'release.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('OK',report['indexBytes'],len(checksums))
