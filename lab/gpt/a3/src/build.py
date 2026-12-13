from pathlib import Path as P
from base64 import b64encode
s=P(__file__).resolve().parent
font=b'<style>@font-face{font-family:Pretendard;src:url(data:font/woff2;base64,'+b64encode((s/'P.woff2').read_bytes())+b') format("woff2");font-weight:100 900;font-display:block}</style>'
(s/'spec.js').write_bytes(b'const SPEC='+(s/'B5_walls_doors.json').read_bytes())
def script(f):return b'<script>\n'+(s/f).read_bytes()+b'\n</script>'
(s.parent/'index.html').write_bytes((s/'head').read_bytes()+font+b''.join(script(f) for f in ['three.js','round.js','B5_data.js','spec.js','engine.js','details.js','floor.js','viewer.js']))
