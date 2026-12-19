from pathlib import Path
import fieldtest as f
from fieldtest import *
if __name__=='__main__':
 with sync_playwright()as pw:
  b=f.b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist'])
  f.errors=[];p=f.p=f.newPage('motion')
  out=p.evaluate('''()=>{
   const {tape6:q,streetAdapter:d,snapshot6:read,ledger6:l}=BD
   q.record(12)
   const probes=[]
   for(let n=0;n<240;n++){BD.tick(1);if(n%20===0)probes.push(JSON.stringify(read(BD.clock)))}
   q.recording=false
   const last=JSON.stringify(read(BD.clock)),model=JSON.stringify(l)
   let max=0,bad=0,seen=0,count=0
   for(let j=0;j<q.frames.length;j+=4){
    let frame=q.show(j)
    if((j%20)===0&&j>0)count++
    for (let i=0;i<frame.h.length;i++){
     let a=d.views[i],p=frame.h[i]
     max=Math.max(max,Math.hypot(...a.pos.map((v,n)=>v-p[0][n])),Math.abs(a.dir-p[2]))
     if(a.riding!==p[1]||a.steps!==p[4])bad++
     seen++
    }
    for(let i=0;i<frame.v.length;i++){
      let a=d.cars[i],p=frame.v[i],pos=a.mesh.position
      max=Math.max(max,Math.hypot(pos.x-p[0][0],pos.y-p[0][1],pos.z-p[0][2]),Math.abs(a.mesh.rotation.z-p[1]))
      if(a.stop&&a.stop.wait!==p[5])bad++
      seen++
    }
    if(last!==JSON.stringify(read(BD.clock))||model!==JSON.stringify(l))bad++
   }
   const originals=probes.filter((v,j)=>v===JSON.stringify(q.frames[1+j*20])).length
   const gl=BD.gl.getError()
   const play=q.play();if(play){q.frame(12.2)}
   return {frames:q.frames.length,originals,seen,max,bad,gl,play,finished:!q.playing,seconds:BD.clock,events:l.events}
  }''')
  b.close()
  assert not f.errors
  record('ledger6',out)
  print({k:v for k,v in out.items() if k!='events'},len(out['events']))
