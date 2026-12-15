from pathlib import Path
import base64
w=Path(__file__).parent
a=w.parent
a.mkdir(exist_ok=True,parents=True)
def txt(f):return f.read_text('utf-8-sig')
def data(f):return base64.b64encode(f.read_bytes()).decode('ascii')
three=txt(a/'index.html').split('<script>',1)[1].split('</script>',1)[0]
scripts='\n'.join(txt(w/(i+'.js')) for i in ('common','crowd','hands','shoes','head','suit','body','world','display','viewer') if (w/(i+'.js')).exists())
temp=txt(w/'layout.html') if (w/'layout.html').exists() else '<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block;}</style><canvas id="stage"></canvas>%%APP%%'
program='<script>'+three+'</script>\n<script>'+scripts+'\nrefImage.onload=init;refImage.src="data:image/jpeg;base64,'+data(w/'ref.jpg')+'"\n</script>'
(a/'index.html').write_text(temp.replace('%%APP%%',program),encoding='utf8')
print((a/'index.html').stat().st_size)

