"""Validate the delivered archive, including photo-to-camera consistency and provenance."""
from pathlib import Path as P
from zipfile import ZipFile
import json,hashlib,sys
out=P('/mnt/data')/sys.argv[1]
base='lab/gpt/people6/'
def sha(v):return hashlib.sha256(v).hexdigest()
with ZipFile(out)as z:
 assert not z.testzip()
 names=z.namelist()
 assert all(name.startswith(base) and '..'not in P(name).parts and '.work'not in P(name).parts for name in names)
 expected={f:hv for hv,f in [l.split('  ',1)for l in z.read(base+'SHA256SUMS').decode().splitlines()]}
 assert sorted(names)==sorted([base+n for n in expected]+[base+'SHA256SUMS'])
 assert all(sha(z.read(base+n))==hv for n,hv in expected.items())
 def q(filename):return json.loads(z.read(base+'qa/'+filename+'.json'))
 assert q('routes')['mismatches']==0 and q('routes')['reportsEqual']
 for k,v in q('integrity')['hash6'].items():assert expected[k]==v
 assert sum(n.endswith('.jpg') and '/review/'in n for n in names)==64
 assert sum(r['frames']for r in q('paired'))==3000
 assert q('playback')['images']==64 and q('release')['clipsValidated']==8
 assert q('stress')['programs'][0]['vectors']<=220
 for v in [5,6]:
  results=q('bench-cloud-'+str(v))
  assert len(results['rows'])==6 and not results['reason'] and not results['shortTest'] and not results['console']
  assert all(row['n']>0 and row['seconds']>=60.0 and all(scene['glError']==0 for scene in row['scenes']) for row in results['rows'])
  assert all(sc['ticks']>=235 and sc['actors']==459 for sc in results['rows'][5]['scenes'])
 assert all(expected[f'review/s{i:02d}_{m}_v5.jpg']!=expected[f'review/s{i:02d}_{m}_v6.jpg']for i in range(1,9)for m in range(1,5))
 print('Verified',len(names),'files,',out.stat().st_size,'bytes',sha(out.read_bytes()))
