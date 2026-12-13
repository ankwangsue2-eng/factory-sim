from pathlib import Path as P
s=P(__file__).resolve().parent
(s/"spec.js").write_bytes(b"const SPEC="+(s/"B5_walls_doors.json").read_bytes())
(s.parent/'index.html').write_bytes((s/'head').read_bytes()+b''.join(b'<script>\n'+(s/f).read_bytes()+b'\n</script>' for f in ['three.js','round.js','B5_data.js','spec.js','engine.js','floor.js','viewer.js']))
