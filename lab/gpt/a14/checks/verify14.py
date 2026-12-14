"""Offline integrity check. No remote dependency. Rebuild index.html first if it was changed."""
import hashlib,json,sys,re,urllib.parse,html
from pathlib import Path
D=Path(__file__).resolve().parents[1]
H=lambda b:hashlib.sha256(b).hexdigest()
sha=lambda p:H((D/p).read_bytes())
def read(p):return (D/p).read_text('utf8')
def load(n):return json.loads(read('checks/'+n+'.json'))
x=sha('index.html')
p=load('poses14')
assert len(p)==len({q['key'] for q in p})==88
keys={q['key'] for q in p}
assert sum(1 for k in keys if re.fullmatch(r'([0-9]{1,2}F?|B1|영화관)_\d+',k))==47
ref={f.stem for f in (D/'comparisons/references').glob('*.jpg')}
assert len(ref)==46 and len(keys & ref)==43
for v in ('a13','a14'):
 record=load('proof-'+v)
 assert record['sha256']==(x if v=='a14' else '50be44a820ac53baa76d585eb290046f7e99c47b484fd9d6b567b2a796169210')
 assert not record['errors'] and not record['boot']['errors']
 assert keys==set(record['frames'])
 if 'firstPass' in record:
  pre=record['firstPass']
  page=(D/'index.html').read_bytes()
  now=(D/pre['source']).read_bytes().replace(b'\r\n',b'\n').strip()
  assert page.count(now)==1
  assert H(page.replace(now,(D/pre['old']).read_bytes()))==pre['sha256']
 for q in p:
  k=q['key'];f=record['frames'][k]
  if 'renderBuild' in f:assert q['level']!='B5' and f['renderBuild']==pre['sha256']
  assert f['p']==q['p'] and not f['gl'] and not f['result'].get('quality'),(k,v)
  assert f['sha256']==sha('comparisons/'+v+'/'+k+'.jpg'),k
  assert f['result']['base']['triangles']>0
a=load('integration14');assert a['pass'] and a['sha256']==x and not a['errors']
assert len(a['levels'])==17 and len(a['parking'])==4 and not a['gate']['errors']
assert not a['start']['errors'] and a['start']['dpr']==2 and a['start']['scale']==1
assert a['parking'][0]['frames'][0]['visible']==8
assert a['parking'][0]['frames'][0]['detail']==0 and a['parking'][0]['frames'][1]['detail']>0
checks=load('cpu14')
assert x==checks['index'] and len(checks['tests'])==13
for name,h in checks['tests'].items():assert h==sha('checks/'+name)
survey=load('overlap14.a14')
assert len(survey)==22 and all(not q['issues'] and not any(q['counts'].values()) for q in survey)
assert sum(q['objects'] for q in survey)==3112
assert all(not load(k)['issues'] for k in ('retail14.a14','upper14','west14'))
assert load('retail14.a13')['planHash']==load('retail14.a14')['planHash']
assert not load('showcase14.a14')['errors'] and len(load('showcase14.a14')['rows'])==11
assert load('lifts14')['pass'] and len(load('lifts14')['tests'])>=37
assert len(load('vehicles14')['cars'])==8 and load('vehicles14')['near']<=80000 and load('vehicles14')['far']<=8200
assert load('nav13')['pass'] and load('nav13')['seconds']==600
assert all(t['redPanels']==0 for t in load('garden14')['roof']['lawn'])
assert all(not q['issues'] for q in load('upper13'))
book=read('01_Compare.html')
assert len(re.findall('<section id=',book))==25
assert len(list((D/'comparisons/boards').glob('R14_*.jpg')))==25
for u in re.findall(r'(?:href|src)="([^"]+)"',book):
 if not u.startswith('#'):assert (D/urllib.parse.unquote(u.split('?')[0])).is_file(),u
assert all('loc-'+k+'"' in book for k in keys)
print('Verified 22 levels, 88 paired views, 43 reference photos, 25 plates, 13 CPU suites, renderer, hashes.',x)
