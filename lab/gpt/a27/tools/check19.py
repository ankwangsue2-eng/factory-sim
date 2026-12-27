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
pinned={'index.html': 'b90f6540c6e19311ee469c28bea45fd3434bf4d00a2048e1a141044083609419', 'packs/parking.js': '4dc094e6b598166bfbd7f61ec538a45f5af832efedb0b367ebae9b21f848b552', 'packs/model-0.js': 'e39769976b560c8194585b2d1ac1afb188824b93a9d675a0086d6f195866fb46', 'packs/model-1.js': '6d05ffd680565bdae9eb03984a24db0f3c2e8bd684ad1faf706c738bcd2c1ce4', 'packs/model-2.js': '1f83b3bca2100a31811948ace81f1322ce71b841b5818bdbd4632e7a29498316', 'packs/model-3.js': '5f8a263c8b99ac46de36117342b8470d5f39dc8bcc45161098dcd141dc4b866c', 'packs/model-4.js': 'e6c1be7a57beaecfa249541daaa155c44076ef79a3aac0f4ee15dd7409bc86a8', 'packs/model-5.js': '55b375f664f52cbd098b95320eea7a6c1a248714a0b5e45599cdd3e6cf512eac', 'packs/model-6.js': 'b89fcb0bb17b2688fa4afff542c12d07a8bcb58fec5b0d81020a7f7cafc203b1', 'src/source/jyp.js': 'a9ec30bd21b8c224e433669bafc087cbf9b9986c8d6432ac795bd83a9566f222', 'src/source/jyp_data.js': '41b84b2c60ef401a2d9577f45a94fac51989462d3a919eb7aa2621c3dee9160c'}
for name,h in pinned.items():assert digest(a/name)==h,name
assert digest(a/"report/data/final-file.json")=='17019d809b7eb2db6baf2b9fe11545c59bf0c121a7035d18e4e5f83b91d5bd0b'
assert digest(a/"report/data/final-http.json")=='5a11d55340af7aedf40ba8bc648db78ce5c2253b22d3041e1c5da483002f5848'
assert digest(a/"report/19_2/integrity.json")=='94e57f0aa1ac1e32051d355bb40dca84fa653402691c3722ae9ef617c1301385'
for k in ('file','http'):
 d=load(root/('final-'+k+'.json'))
 assert d['passed'] and not d['errors'] and len(d['cars'])==8
 assert all(c['in'] and c['out'] and c['lock'] and c['reserve'] and c['release'] for c in d['cars'])
 for name,sha in d['sha'].items():
  if name=='packs/parking.js': assert sha=='84ac133c703d1ccbdaa69e77e42085df79f0ed93c1327e485fd2fe9052ebfd33'
  elif name!='index.html': assert digest(a/name)==sha
 if k=='http': assert d['net']['max']==1 and d['net']['models'][0]['ms']>=32000
# Archive is pinned above. Index was superseded by the approved 19.7.1 loader.
assert load(a/'report/19_2/integrity.json')['files']['index.html']=='02a37dfeee5ab389c2d7739f006bc6d680b1f5f8692548798fa57dc261aedb6c'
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

