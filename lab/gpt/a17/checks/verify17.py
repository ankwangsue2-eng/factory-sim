"""Run inside the extracted a17 directory with python -B checks/verify17.py.
Checks the shipped bytes, exported measurements and actual per-vertex channel data.
Does not run WebGL or claim mobile hardware measurements.
"""
from pathlib import Path
import base64,hashlib,json,math,struct,re
d=Path(__file__).resolve().parent
a=d.parent
def load(p):return json.loads(p.read_text('utf-8-sig'))
def get(n):return load(d/(n+'.json'))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
build=digest(a/'index.html')
models=load(a/'B5/src/models17.json')
units={c['bay']:c for c in models}
stalls={c['num']:c for c in load(a/'levels/B2_floor_marks.json')['stalls']}
assert len(stalls)==139 and len(units)==7
for bay,c in units.items():
 s=c['spec'];assert 'creativecommons.org/licenses/by/4.0' in str(c['license']).lower() or 'cc-by-4.0' in str(c['license']).lower()
 assert 3<=len(c['colors'])<=5 and len(set(v[1] for v in c['colors']))==len(c['colors'])
 for level,chunks in enumerate(c['geo']):
  count=0;h=[99]*4;roles=set();lamps=set();materials=set()
  for chunk in chunks:
   b=base64.b64decode(chunk['data'],validate=True);n=chunk['n']
   assert len(b)>16*n and (len(b)-16*n)%6==0
   vertices=list(struct.iter_unpack('<hhhbbbxHHBB',b[:16*n]))
   for i,v in enumerate(vertices):
    x,y,z=v[0:3];r,l=v[-2:]
    assert r<=9 and l<=7
    if 3<=r<=6:h[r-3]=min(h[r-3],y)
    roles.add(r);lamps.add(l);materials.add(b[i*16+9])
   for ix in struct.iter_unpack('<HHH',b[16*n:]):
    assert max(ix)<n
    assert len({vertices[j][-2:] for j in ix})==1
    count+=1
  assert count==c['tris'][level] and count<=[48000,9400,2350][level]
  assert all(abs(v-80)<=2 for v in h), (bay,h)
  assert {3,4,5,6}<=roles and (bay=='E-23' or {1,2,7}<=roles)
  assert set(i for i,n in enumerate(s['lights']) if n)<=lamps,(bay,level,lamps)
  assert all(i<len(c['mats']) for i in materials)
  assert any(c['mats'][i][3] in (1,8) for i in materials)
 print(bay,'3 LOD',c['tris'],'anchored lights and wheel contact OK')
api=get('actA')['boot']['actual']
assert len(api)==8 and len(set(c['name'] for c in api))==6
for c in api:
 code=c['bay'];st=stalls[code];x,y,z=c['position'];key={'E-20':'E-17','E-23':'E-14'}.get(code,code)
 assert abs(x-st['c'][0])+abs(z-st['c'][1])<.001
 assert math.dist([math.sin(c['yaw']),math.cos(c['yaw'])],st['face'])<.001
 s=units[key]['spec']
 assert st['depth']>s['length'] and st['width']>s['width']
 assert all(c['capabilities'][k] for k in ['doors','boarding','steeringWheel','headlights','tail','brake'])
frames={}
for tag in ['actA','actB','actC','classic','phone']:
 m=get(tag)
 assert m['sha256']==build and not m['errors'] and not m['boot']['errors'] and not m['end']['errors'] and not m['end']['gl'],tag
 if tag=='phone':
  assert m['boot']['resolution']==[780,1688]
  assert all(len(x['details'])<=2 and not x['lost'] and x['gl']==0 for x in m['bench'])
  assert len(m['bench'][1]['details'])==2
 elif tag=='classic':
  t=m['boot']['actual'][6]['capabilities']
  assert t['reverse'] and t['indicators'] and not t['boarding'] and not t['doors']
 else:
  assert len(m['units'])==8
  assert all(u[k] for u in m['units'] for k in ['lock','motion','swatches','reserve','front','wait','in','out','release'])
  frames.update(m['frames'])
assert len(frames)==40
for key,f in frames.items():
 assert not f['gl'] and len(f['detail'])<=2 and key[:4] in f['detail'],key
 assert (a/'compare/steps'/(key+'.jpg')).stat().st_size>30000
for kind,folder in [('studio',''),('game','b2-')]:
 prev=get(kind+'-a15');cur=get(kind+'-a17')
 if kind=='game':assert cur['sha256']==build
 for k,v in cur['frames'].items():
  u=prev['frames'][k]
  for name in (['p'] if kind=='game' else ['az','el','dist']):assert u[name]==v[name]
  for meta,frame,sub in [(prev,u,'old'),(cur,v,'new')]:
   assert not meta['errors'] and not frame['gl']
   assert digest(a/'compare'/(folder+sub)/frame['file'])==frame['sha256']
assert get('adjacent')['pass'] and get('adjacent')['contacts']==0
assert len(re.findall(rb'/Type[ ]*/Page(?!s)',(a/'R17_Comparison.pdf').read_bytes()))==9
print('OK. 8 active cars, 6 unique active models, 1 optional classic. 40 game frames. 9 comparison pages.')
print('index.html',build)

