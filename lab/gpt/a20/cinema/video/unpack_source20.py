"""Optional build source. Local playback already reads this exact copy from packs."""
from pathlib import Path
import base64,hashlib
p=Path(__file__).resolve().parent
for key in ['ad_winter_1']:
 data=base64.b64decode((p.parent.parent/'packs'/('clip-'+key+'.js')).read_text().split('"')[3],validate=True)
 assert len(data)==6216400
 out=p/(key+'.mp4')
 if not out.exists():out.write_bytes(data)
 assert out.read_bytes()==data
 print(out.name,hashlib.sha256(data).hexdigest())
