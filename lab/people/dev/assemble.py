from pathlib import Path as P
import base64,csv,hashlib,json
scenes=json.loads(P('dev/shots.json').read_text())
with P('qa/정답표.csv').open(encoding='utf-8-sig') as h: keys=list(csv.DictReader(h))
def to64(p):return base64.b64encode(P(p).read_bytes()).decode()
items=[]
for k,s in enumerate(scenes):
 code=f'{k+1:02d}';a,b=(int(keys[k][x][0]) for x in 'AB')
 shot=json.loads(P(f'qa/capture-{k+1}-{a}.json').read_text())
 pair=[]
 for j,dt in enumerate([-.5,0,.5,1]):
    ix=round((s['at']+dt)*30)-s['start']*30
    t=round(shot['frames'][ix][0],4)
    l,r=[to64(f'review/s{code}_{j+1}_v{v}.jpg')for v in [a,b]]
    pair.append(dict(t=t,a=l,b=r))
 items.append(dict(name=s['name'],n=s['n'],start=shot['frames'][0][0],floor=s['floor'],focus=s['focus'],clip=to64(f'.work/encoded/{code}.webm'),frames=pair))
identity=hashlib.sha256(P('qa/paired.json').read_bytes()).hexdigest()[:6].upper()
for template,target in [('player','blind'),('key','정답표')]:
 s=P('dev/'+template+'.src').read_text()
 if template=='player':s=s.replace('@@MEDIA@@',json.dumps(items,ensure_ascii=False,separators=(',',':')))
 else:s=s.replace('@@KEY@@',json.dumps([k['6차'] for k in keys])).replace('@@SCENES@@',json.dumps([d['name'] for d in items],ensure_ascii=False))
 P(target+'.html').write_text(s.replace('@@ID@@',identity))
 print(target,P(target+'.html').stat().st_size)
