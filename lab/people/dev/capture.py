from cam import *
import subprocess as sp, math
v=int(sys.argv[1]);quick='preview'in sys.argv
shots=json.loads(P('dev/shots.json').read_text())
indices=[int(i)-1 for i in sys.argv[2:]if i.isdigit()]or range(8)
base=P('.work')/('pre' if quick else 'film')/str(v)
base.mkdir(exist_ok=True,parents=True)
def html():
 s=P('index.html' if v==6 else 'qa/reference/5.html').read_text()
 assert s.count('runDemo(THREE,engine,false)')==1
 p=base/'take.html';p.write_text(s.replace('runDemo(THREE,engine,false)','window.qa=runDemo(THREE,engine,true)'))
 return p.resolve().as_uri()
setup="""s=>{
 const E=qa.engine;qa.change(s.floor);E.control.auto=false;E.control.cap=4;qa.setup(s.cam)
 const R=qa.r, d=R.domElement
 R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false)
 const skip=Math.max(0,s.start*30-22)
 for(let i=0;i<skip;i++)PEOPLE.advance(1/30)
 let j=skip-1
 window.take=(ix,series)=>{
   while(++j<=ix){
     PEOPLE.advance(1/30)
     if(j===ix)break
     if(series||j>ix-5)qa.draw()
   }
   const t=qa.draw(),details=s.ids.map(id=>{const u=E.sim.roster[id-1];return [u.state, +u.rx.toFixed(4),+u.ry.toFixed(4),E.control.latest.includes(u),u.tier]})
   return [t.time,t.triangles,t.calls,t.body,details,d.toDataURL("image/jpeg",.973).split(',')[1]]
 }
}"""
with sync_playwright()as pw:
 b=browser(pw);err=[];p=page(b,400,600,err);p.set_default_timeout(90000)
 u=html()
 for k in indices:
  s=shots[k];p.goto(u);p.wait_for_function('!!window.qa');p.evaluate(setup,s)
  start=s["start"]*30+3
  stills=[round((s['at']+z)*30)-start+3 for z in (-.5,0,.5,1)]
  frames=sorted(set([12,*stills,s['n']-23])) if quick else range(s['n'])
  logs=[]
  for i in frames:
   r=p.evaluate('([j,full])=>take(j,full)',[i+start,not quick])
   buf=base64.b64decode(r.pop());logs.append(r)
   (base/f'{k}_{i:04d}.jpg').write_bytes(buf)
   if i in stills and not quick:P(f'review/s{k+1:02d}_{stills.index(i)+1}_v{v}.jpg').write_bytes(buf)
  print('shot',k+1,logs[1 if quick else stills[1]],len(err),flush=True)
  if quick:
   sp.run(['ffmpeg','-loglevel','error','-pattern_type','glob','-i',str(base/f'{k}_*.jpg'),'-vf','scale=176:264,tile=6x1','-frames:v','1','-y',str(base/f'{k}.png')],check=True)
  else:
   P(f'qa/capture-{k+1}-{v}.json').write_text(json.dumps({'camera':s,'console':err,'frames':logs},ensure_ascii=False))
  assert not err
 b.close()
