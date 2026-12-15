"""Offline integrity and release gate. Run in the unpacked tree with Python 3.10+."""
from pathlib import Path
import json,hashlib
a=Path(__file__).resolve().parents[1]
root=a/'report/data'
load=lambda p:json.loads(p.read_text('utf-8-sig'))
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
if (a/'SHA256SUMS.txt').is_file():
 rows=(a/'SHA256SUMS.txt').read_text('utf-8-sig').splitlines()
 for l in rows:
  if not l.strip():continue
  key,path=l.split('  ',1)
  assert digest(a/path)==key,path
 print('sha256',len(rows))
c=load(a/'retail/catalogue.json')
ids=set()
for k,q in c['index'].items():
 assert digest(a/('retail/plates/'+k+'.webp'))==q['sha256'],k
 assert (a/('packs/'+k+'.js')).is_file(),k
 for i in q['keys']:
  assert i not in ids
  ids.add(i)
used=load(root/'artwork19.json')
assert set(used)==ids and len(ids)==85 and all(f['match'] and f['used'] for f in used.values())
for k in ('file','http'):
 d=load(root/('final-'+k+'.json'))
 assert d['passed'] and not d['errors'] and len(d['cars'])==8
 assert all(c['in'] and c['out'] and c['lock'] and c['reserve'] and c['release'] for c in d['cars'])
 for name,sha in d['sha'].items():
  if name!='index.html': assert digest(a/name)==sha
 if k=='http': assert d['net']['max']==1 and d['net']['models'][0]['ms']>=32000
# The title snapshot predates the R19.2 post-processing patch.
# Compare the shipped loader against the archived R19.2 release record.
assert digest(a/'index.html')==load(a/'report/19_2/integrity.json')['files']['index.html']
q=load(root/'out/summary19.json')
assert not q['errors'] and q['door']['missing']==q['door']['flags']==0
assert q['overlap']['suspects']==q['parkOverlap']['suspects']==0
d=load(root/'continuous.json')
assert d['pass'] and len(d['stages'])==25 and d['stages'][-1]['art']==85
rows=load(a/'report/index.json')
assert len(rows)==83
for row in rows:
 for p in row[3:]:assert (a/'report'/p).is_file(),p
print('R19 OK. Checked local files and archived test results; not a live GPU test.')

