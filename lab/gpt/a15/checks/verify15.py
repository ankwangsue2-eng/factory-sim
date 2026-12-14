"""Verify the self-contained game, A15 parking assets and the eight comparison plates."""
import base64,json,hashlib,re,struct
from pathlib import Path
D=Path(__file__).resolve().parent
A=D.parent
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def get(name):return json.loads((D/name).read_text('utf8'))
def main():
 src=A/'B5/src/valet14.js'
 module=src.read_bytes()
 assert len(module)<10_000_000 and (A/'index.html').stat().st_size<100_000_000
 assert (A/'index.html').read_bytes().count(module.rstrip())==1
 h=sha(A/'index.html')
 s=module.decode('utf8')
 cars=json.loads(s.split('const fleet=',1)[1].split('\n',1)[0])
 assert [c['bay'] for c in cars]==['E-'+str(v) for v in [14,15,17,18,20,22,23,24]]
 assert len(set(c['source'] for c in cars))==8 and all('creativecommons.org/licenses/by/4.0/' in c['license'] for c in cars)
 assert all(len(c['geo'])==3 and 18000<=c['tris'][0]<=22000 and 6500<=c['tris'][1]<=7500 and 1700<=c['tris'][2]<=2300 for c in cars)
 test=get('integration15.json');assert test['pass'] and not test['errors'] and test['sha256']==h
 assert len(test['levels'])==17 and len(test['parking'])==4 and test['gate']
 b=test['parking'][0]
 assert b['capacity']==139 and len(b['nearBays'])==8 and b['peakDetail']<=2 and not b['errors'] and b['geometry']['parked']==85
 assert b['lods']==[0,1,2] and all(not f['gl'] for f in test['parking'])
 check=get('bay15.json')
 assert check['moduleSHA256']==sha(src)
 q=check['summary']
 assert (q['cars'],q['meshes'],q['tyrePatches'])==(8,24,96)
 assert q['tyreLowestFromSlabMm']==[8,8] and min(q['minGapMm'].values())>0
 assert all(not l['issues'] for l in get('overlap15.a15.json')) and len(get('overlap15.a15.json'))==22
 nose=[]
 for lod in cars[2]['geo']:
  pts=[]
  for part in lod:
   buff=base64.b64decode(part['data'])
   for x,y,z,a,u,v,m,uu,vv in struct.iter_unpack('<hhhbbbBHH',buff[:14*part['n']]):
    if z>18000:pts.append(round(y*.1-8,1))
  assert min(pts)>85
  nose.append(min(pts))
 assert cars[7]['paint']==0xffce00 and cars[7]['mats'][2][3]==8 and cars[7]['mats'][4][3]!=8
 assert all(25 not in base64.b64decode(p['data'])[9:p['n']*14:14] and 27 not in base64.b64decode(p['data'])[9:p['n']*14:14] for l in cars[4]['geo'] for p in l)
 proofs=get('photos15.json')
 assert proofs['current']['sha256']==h and proofs['studio15']['sha256']==sha(src)
 for c in cars:
  k=c['bay']
  for cap,label,ext in [('current','after','jpg'),('earlier','before','jpg'),('studio14','a14','png'),('studio15','a15','png')]:
   frame=proofs[cap]['frames'][k]
   assert not frame['gl'] and not proofs[cap]['errors']
   assert sha(A/'compare/photos'/(k+'_'+label+'.'+ext))==frame['sha256']
   for key in (['p'] if ext=='jpg' else ['az','el','dist']):assert frame[key]==proofs['shots'][k][key]
  assert (A/'compare'/(k+'.jpg')).stat().st_size>60000
  assert (A/'compare/photos'/(k+'_photo.png')).exists()
 assert len(re.findall(rb'/Type\s*/Page\b',(A/'R15_Comparison.pdf').read_bytes()))==8
 out={'indexSha256':h,'vehicles':q,'E17_chin_clearance_mm':nose,'samePose':8,'sameAngles':8,'levels':22,'errors':0,'mobileDeviceMeasured':False}
 (D/'verification15.json').write_text(json.dumps(out,indent=1)+'\n',encoding='utf8')
 print(json.dumps(out))
if __name__=='__main__':main()
