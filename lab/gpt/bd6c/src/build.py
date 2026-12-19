import os,json,base64
from pathlib import Path
p=Path(__file__).resolve().parent
def data(q,s='webp'):return 'data:image/'+s+';base64,'+base64.b64encode(q.read_bytes()).decode()
t=(p/'page.html').read_text(encoding='utf-8').replace('@@THREE@@','/* '+(p/'LICENSE-Three.txt').read_text(encoding='utf-8')+' */\n'+(p/'three.min.js').read_text(encoding='utf-8')).replace('@@PLAN@@',(p/'plan.json').read_text(encoding='utf-8')).replace('@@AO@@',data(p/'ao.webp')).replace('@@STILLS@@',json.dumps([data(z) for z in sorted(p.glob('C??.webp')) if int(z.stem[1:])<=14]))
t=t.replace('@@FONTS@@',json.dumps({f.stem:'data:font/woff;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted(p.glob('*.woff'))}))
files=['model','poster-art','signs','painted','light','resolve','street','utilities','town','protection','commerce','neighborhood','stream','garden','life','theatre','props','profiles','heads6','tailor6','people','wheels','transit','rider','motion','space','streetsmart','games','afternoon','engine6','adapter6','tour','app','portrait6']
t=t.replace('@@BUDGET@@',(p/'budget.json').read_text()).replace('@@ALL@@','\n'.join((p/(k+'.js')).read_text(encoding='utf-8') for k in files if (p/(k+'.js')).exists()))
art={f.stem:data(f,'jpeg' if f.suffix.lower()=='.jpg' else 'webp') for f in sorted((p.parent/'art').glob('*')) if f.suffix.lower() in ['.jpg','.webp']}
for key in ('B03','B04','B06','B09','B13'):art.setdefault(key,'')
art=dict(sorted(art.items()))
assert set(art)=={f'B{i:02d}' for i in range(1,25)}|{f'A{i:02d}'for i in range(1,7)}
t=t.replace('@@ART@@',json.dumps(art,separators=(',',':')))
posters={f.stem:data(f) for f in sorted((p.parent/'art'/'props').glob('*.webp'))}
assert len(posters)==10
t=t.replace('/*@@EXTRAS@@*/{}',json.dumps(posters,separators=(',',':')))
t=t.replace('@@AGE@@',data(p/'oldtown.webp')).replace('@@CAST@@',data(p/'cast.webp'))
assert len(t.encode())<=15000000
(p.parent/'index.html').write_text(t,encoding='utf-8',newline='\n')
print('index',len(t.encode()))
