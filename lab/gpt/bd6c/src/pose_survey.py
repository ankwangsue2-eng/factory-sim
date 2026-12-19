from pathlib import Path
from PIL import Image
import json,hashlib
report=Path('../report');cast=json.load(open(report/'tests/cast.json'))
imgs=[]
for k,z in enumerate(cast['groups']):
 views=[]
 for v in ['', 'Side','Quarter','Rear']:
  name='Group'+str(k)+v+'.webp'
  f=report/name
  with Image.open(f)as im:
   assert im.width>=1200 and im.height>=675
   a=im.convert('L');lo,hi=a.getextrema()
   assert hi-lo>39
   views.append(hashlib.sha256(f.read_bytes()).hexdigest())
 imgs.append({'people':z,'group':k,'unique':len(set(views)),'captures':views})
(report/'tests'/'pose.json').write_text(json.dumps(imgs,indent=1))
