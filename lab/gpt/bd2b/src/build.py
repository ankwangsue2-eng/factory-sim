import os,json,base64
from pathlib import Path
p=Path(__file__).resolve().parent
def data(q,s='webp'):return 'data:image/'+s+';base64,'+base64.b64encode(q.read_bytes()).decode()
t=(p/'page.html').read_text(encoding='utf-8').replace('@@THREE@@','/* '+(p/'LICENSE-Three.txt').read_text(encoding='utf-8')+' */\n'+(p/'three.min.js').read_text(encoding='utf-8')).replace('@@PLAN@@',(p/'plan.json').read_text(encoding='utf-8')).replace('@@AO@@',data(p/'ao.webp')).replace('@@STILLS@@',json.dumps([data(z) for z in sorted(p.glob('C??.webp')) if int(z.stem[1:])<=14]))
t=t.replace('@@FONTS@@',json.dumps({f.stem:'data:font/woff;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted(p.glob('*.woff'))}))
files=['model','poster-art','signs','painted','light','street','utilities','town','protection','commerce','neighborhood','stream','garden','life','theatre','props','rig','profiles','people','wheels','motion','app']
t=t.replace('@@BUDGET@@',(p/'budget.json').read_text()).replace('@@ALL@@','\n'.join((p/(k+'.js')).read_text(encoding='utf-8') for k in files if (p/(k+'.js')).exists()))
(p.parent/'index.html').write_text(t,encoding='utf-8',newline='\n')
print('index',len(t.encode()))
