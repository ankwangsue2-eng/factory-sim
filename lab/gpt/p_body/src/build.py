from pathlib import Path
import base64,json
w=Path(__file__).parent
a=w.parent
def read(f):return f.read_text('utf-8-sig')
def data(f):return 'data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode('ascii')
app=';\n'.join(read(w/(i+'.js')) for i in ('common','crowd','hands','pumps','tailoring','staff','faces','service','transport','shop','security','scene','viewer') if (w/(i+'.js')).exists())
temp=read(w/'layout.html') if (w/'layout.html').exists() else '<!doctype html><meta charset="utf-8"><canvas id="stage"></canvas>%%APP%%'
imgs={f.stem:data(f) for f in sorted((w/'art').glob('*.jpg'))}
icons={f.stem:data(f) for f in sorted((w/'portraits').glob('*.jpg'))}
program='<script>'+read(w/'three.r147.min.js')+'</script>\n<script>const DATA='+json.dumps(imgs)+';const PORTRAITS='+json.dumps(icons)+';\n'+app+'\n</script>'
(a/'index.html').write_bytes(temp.replace('%%APP%%',program).encode('utf-8'))
print((a/'index.html').stat().st_size)
