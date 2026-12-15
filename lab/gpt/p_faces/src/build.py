from pathlib import Path
import base64,json
d=Path(__file__).resolve().parent
read=lambda f:f.read_text('utf-8-sig')
modules=['common','crowd','traits','ink','hair','frames','ears','head','bust','batch','studio','viewer']
assets={p.stem:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((d/'preview').glob('*.webp'))}
html=read(d/'layout.html') if (d/'layout.html').exists() else '<!DOCTYPE html><meta charset=utf-8><canvas id="portrait"></canvas>%%APP%%'
app=';\n'.join(read(d/(n+'.js')) for n in modules if (d/(n+'.js')).exists())
(d.parent/'index.html').write_bytes(html.replace('%%APP%%','<script>'+read(d/'three.r147.min.js')+'</script><script>const THUMBS='+json.dumps(assets)+';\n'+app+'\n</script>').encode())
print('faces',len(assets),(d.parent/'index.html').stat().st_size)
