"""Unpack original GLB content without running JavaScript. No third-party dependencies."""
import base64,json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent.parent
out=root/'models'
data=json.loads((root/'people.json').read_text(encoding='utf8'))
for d in data:
    name='%02d.glb'%d['id']
    raw=(out/(name+'.js')).read_text(encoding='ascii')
    glb=base64.b64decode(raw.split("='",1)[1].split("'")[0],validate=True)
    if hashlib.sha256(glb).hexdigest()!=d['sha256']:
        raise ValueError('Checksum error '+name)
    if (out/name).exists() and (out/name).read_bytes()!=glb:
        raise FileExistsError('Local model differs: '+name)
    (out/name).write_bytes(glb)
print(len(data),'verified GLBs in',out)
