from pathlib import Path as P
s=P(__file__).resolve().parent
(s.parent/'index.html').write_bytes((s/'head').read_bytes()+b''.join(b'<script>\n'+(s/f).read_bytes()+b'\n</script>' for f in ['three.js','round.js','B5_data.js','west.js']))
