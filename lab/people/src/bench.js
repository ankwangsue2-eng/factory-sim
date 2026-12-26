// Fixed pose workload for a phone with no USB debugging. All times in ms.
// The same two snapshots and the same time sequence are reused between conditions.
function installBench(q,$,qa){
 const {engine:E,r}=q, C=E.control,B=E.batch, gl=r.getContext()
 const title=['기준 화면','화소비 1.10','무늬 끔','자세 고정','사람 숨김','영업 중']
 const names=['계산대','식사 자리']
 const ext=r.capabilities.isWebGL2?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null
 let timer=!!ext
 if(timer)timer=gl.getQuery(ext.TIME_ELAPSED_EXT,ext.QUERY_COUNTER_BITS_EXT)>0
 const samples=gl.getParameter(gl.SAMPLES),clock=()=>performance.now()
 let gpuPending=[],current=null,ignored=0,gpuRun=null
 const meter={
  begin(){if(!timer||!gpuRun||gpuPending.length>=16)return
    current=gl.createQuery()
    if(current)gl.beginQuery(ext.TIME_ELAPSED_EXT,current)
  },
  end(){if(!current)return
   gl.endQuery(ext.TIME_ELAPSED_EXT)
   gpuPending.push([current,gpuRun]);current=null
  }
 }
 function poll(drop=false){
   if(!timer)return
   const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT)
   if(disjoint)ignored+=gpuPending.length
   while(gpuPending.length){
     let [handle,arr]=gpuPending[0]
     if(!disjoint&&!drop&&!gl.getQueryParameter(handle,gl.QUERY_RESULT_AVAILABLE))break
     gpuPending.shift()
     if(!disjoint&&!drop){
       let time=gl.getQueryParameter(handle,gl.QUERY_RESULT)*1e-6
       if(time>0&&time<2000)arr.push(time)
     }
     gl.deleteQuery(handle)
   }
 }
 let cancelled=false,wasHidden=false
 const brief=qa&&opt.has('quick'),duration=brief?1200:30000,warmup=brief?400:2500
 const dims=()=>[innerWidth,innerHeight].join('×')
 const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const mean=v=>v.reduce((x,y)=>x+y,0)/v.length
 const round=x=>Number.isFinite(x)?+x.toFixed(2):null
 function stats(v){
   let a=[...v].sort((x,y)=>x-y),n=a.length
   if(n===0)return {n:0,mean:null,p95:null}
   return {n,mean:round(mean(a)),p95:round(a[Math.ceil(n*.95)-1])}
 }
 function summarize(tracks){
   const durations=tracks.flatMap(m=>m.ms),sorted=[...durations].sort((x,y)=>y-x)
   const bad=sorted.slice(0,Math.ceil(.01*sorted.length)),st=stats(durations)
   const allCpu=stats(tracks.flatMap(m=>m.cpu)),prep=stats(tracks.flatMap(m=>m.prep)),gpu=stats(tracks.flatMap(m=>m.gpu))
   let ok=gpu.n>=.8*st.n&&gpu.p95!=null
   return {...st,over33msPct:round(100*durations.filter(x=>x>33).length/st.n),over50msPct:round(100*durations.filter(x=>x>50).length/st.n),seconds:round(durations.reduce((a,b)=>a+b,0)/1e3),fps:round(1000/mean(durations)),low:round(1000/mean(bad)),cpu:allCpu,prepare:prep,gpu,
    peopleP95Sum:ok?round(gpu.p95+prep.p95):null}
 }
 const text=(k,s)=>{$(k).textContent=s}
 function status(phase,line,spec,progress){
   text('stepName',phase);text('elapsed',line);text('detailStep',spec);$('doneRatio').value=progress
 }
 function report(rows,reason=''){
   $('tester').hidden=false;$('stepInfo').hidden=true;$('intro').hidden=true;$('outcome').hidden=false
   text('resultTitle',reason||'측정 완료')
   const data={edition:'AN’S · People 06',size:dims(),samples,queryAvailable:timer,invalidGPUQueries:ignored,
    engine:r.capabilities.isWebGL2?'WebGL 2':'WebGL 1',userAgent:navigator.userAgent,reason,shortTest:brief,
    rows:rows.map((ts,index)=>({name:title[index],...summarize(ts),scenes:ts.map(t=>({...t.notes,...summarize([t])}))}))}
   const h=data.rows
   let html='<table><thead><tr><th>조건</th><th>평균 ms</th><th>P95 ms</th><th>평균 FPS</th><th>하위 1%</th></tr></thead><tbody>'
   for(let v of h)html+='<tr><td>'+v.name+'</td>'+[v.mean,v.p95,v.fps,v.low].map(n=>'<td>'+(n==null?'—':n.toFixed(1))+'</td>').join('')+'</tr>'
   $('scoreTable').innerHTML=html+'</tbody></table>'
   text('deviceNote',dims()+' CSS px · '+data.engine+' · '+(samples?'MSAA '+samples+'×':'AA 꺼짐'))
   let advice='GPU 단독 시간이 확인되지 않아 사람 몫 8ms 판정은 보류합니다.'
   if(h.length===6){
     let worst=h[0].scenes.map(t=>t.peopleP95Sum)
     if(worst.every(v=>v!=null)){
       let v=Math.max(...worst)
       advice='기준 화면에서 자세 준비와 GPU의 P95를 더한 최댓값은 '+v.toFixed(2)+'ms입니다. '+(v<=8?'8ms 이내입니다.':'8ms를 넘습니다.')
     }
     advice+=' 영업 중 평균 '+h[5].fps+' FPS · 33ms 초과 '+h[5].over33msPct+'% · 50ms 초과 '+h[5].over50msPct+'%입니다.'
     advice+=' 사람을 숨기면 전체 평균이 '+(h[0].mean-h[4].mean).toFixed(2)+'ms만큼 달라집니다. 이 차이에는 화면 동기화가 포함됩니다.'
   }
   text('guidance',reason?'완료한 조건만 저장했습니다. 화면 방향과 크기를 고정한 다음 다시 시작하세요.':advice)
   $('rawReport').value='AN’S · 사람 6차 / '+new Date().toISOString()+'\n'+$('deviceNote').textContent+'\n'+
   h.map(v=>v.name+'   '+v.mean+' ms · P95 '+v.p95+' ms · '+v.fps+' FPS · 하위 1% '+v.low+' FPS').join('\n')+'\n'+advice+'\n\n'+JSON.stringify(data,null,2)
   q.results=data
 }
 function shot(s){
   const count=E.api.stats()
   return {view:names[s],width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,dpr:r.getPixelRatio(),people:count.body,near:count.near,mid:count.mid,far:count.far,
    tri:count.triangles,calls:count.calls,screenTri:count.totalTriangles,screenCalls:count.totalCalls,glError:gl.getError()}
 }
 async function run(){
   let rows=[],size=dims()
   try{
     $('tester').hidden=true;$('stepInfo').hidden=false
     status('같은 장면 준비 중','0 / 6','화면 방향을 유지해 주세요.',0)
     C.auto=false;C.cap=4;C.dpr=1.25
     q.change('B1');r.setPixelRatio(1.25);r.setSize(innerWidth,innerHeight,false)
     for(let m=0;m<22;m++)E.api.advance(1/60)
     const clips=['queue','seat'].map(view=>{
       q.preset(view);E.resetLOD();q.draw()
       return C.latest.map(a=>({...a,actor4:null}))
     })
     C.measure=meter
     for(let i=0;i<6;i++){
       let sub=[]
       const ratio=i===1?1.1:1.25
       C.dpr=ratio
       r.setPixelRatio(ratio);r.setSize(innerWidth,innerHeight,false)
       B.mode=i===2?'plain':'normal'
       C.hide=i===4
       for(let s=0;s<2;s++){
         q.preset(s?'seat':'queue')
         const live=i===5
         if(live)E.resetLOD()
         C.locked=live?null:clips[s].map(a=>({...a,goal:null,foot:a.foot?.map(b=>({...b})),four:a.four?{...a.four}:null,
            motion4:a.motion4?{...a.motion4,attention:null}:null}))
         B.freeze=false
         C.time=live?null:E.sim.clock
         q.draw()
         B.freeze=i===3
         const track={ms:[],prep:[],cpu:[],gpu:[],notes:shot(s)}
         const start=E.sim.clock
         let decisions=0,onTick=[],offTick=[]
         let warm=0,elapsed=0,prior=0,tick=-1,active=false
         while(elapsed<duration){
           let t=await raf()
           if(cancelled||dims()!==size||gl.isContextLost())throw Error(cancelled?'측정 중단':gl.isContextLost()?'그래픽 연결 끊김':'화면 크기 변경')
           if(document.hidden||wasHidden){prior=0;wasHidden=false;continue}
           let dt=prior?t-prior:0;prior=t
           if(dt>0&&active){track.ms.push(dt);elapsed+=dt}
           if(!active){warm+=dt;if(warm>=warmup){active=true;elapsed=0}}
           poll();gpuRun=active&&i!==4?track.gpu:null
           let at=active?elapsed:0
           // Retain the same subjects, camera and tier. Loop only the local gait/gesture phase.
           C.time=live?null:E.sim.clock+at*.001
           if(!live&&!B.freeze&&!C.hide&&active&&dt>0){
             // Advance the real planted foot solver on a moving ground plane.
             // Clones prevent the benchmark from moving the store simulation.
             const n=Math.max(1,Math.ceil(Math.min(dt,250)/33.34)),h=Math.min(250,dt)*.001/n
             for(const a of C.locked)if(a.walk>.22){
               const d=a.speed*a.walk*h,dx=Math.sin(a.ra)*d,dz=Math.cos(a.ra)*d
               for(let j=0;j<n;j++){
                 for(const f of a.foot||[]){f.x-=dx;f.y-=dz}
                 if(a.four?.s>=0){a.four.sx-=dx;a.four.sz-=dz;a.four.tx-=dx;a.four.tz-=dz}
                 strideFoot(a,d,h,dx,dz)
                 if(a.motion4)a.motion4.armPhase=a.phase
               }
             }
           }
           const t0=clock(),before=E.sim.clock
           if(live&&dt>0)E.api.advance(Math.min(.25,dt*.001))
           const stepCost=clock()-t0
           if(live&&active&&dt>0){
             const moved=Math.floor(E.sim.clock*8)-Math.floor(before*8)
             decisions+=moved
             ;(moved?onTick:offTick).push(stepCost)
           }
           const u=q.draw(),cpu=clock()-t0
           if(active&&elapsed<duration){track.cpu.push(cpu);track.prep.push(u.prep)}
           let stamp=Math.floor((warm+elapsed)/250)
           if(stamp!==tick){
             tick=stamp
             status((i+1)+' / 6　'+title[i],names[s]+' · '+(active?Math.max(0,Math.ceil((duration-elapsed)/1000))+'초 남음':'준비 중'),
               (live?'영업 중 ':'고정 ')+u.near+' / '+u.mid+' / '+u.far+'명　·　'+u.triangles.toLocaleString('en')+'△　·　DPR '+ratio.toFixed(2),
               (i*2+s+Math.min(1,(Math.min(warm,warmup)+elapsed)/(duration+warmup)))/12)
           }
         }
         if(live)Object.assign(track.notes,{actors:E.sim.active.length,simTimeStart:start,simTimeEnd:E.sim.clock,ticks:decisions,simStep:stats(onTick),simBetween:stats(offTick),finished:E.sim.stats.done,sales:E.sim.stats.sales})
         gpuRun=null;sub.push(track)
       }
       rows.push(sub)
     }
     for(let j=0;j<8&&gpuPending.length;j++){await raf();poll()}
     poll(true);report(rows)
   }catch(e){report(rows,e.message)}
   finally{C.measure=null}
 }
 document.body.classList.add('testing');$('tester').hidden=false
 document.addEventListener('visibilitychange',()=>{wasHidden=true})
 $('startRun').onclick=()=>{$('startRun').disabled=true;run()}
 $('stopRun').onclick=()=>{cancelled=true}
 $('goDemo').onclick=()=>{let u=new URL(location.href);u.searchParams.delete('measure');u.searchParams.set('explore','1');location.href=u.href}
 $('resetRun').onclick=()=>location.reload()
 $('copyText').onclick=()=>{
    const a=$('rawReport');a.focus();a.select();a.setSelectionRange(0,a.value.length)
    let ok=false;try{ok=document.execCommand('copy')}catch(e){}
    text('copyText',ok?'복사했습니다':'선택한 글을 길게 눌러 복사하세요')
 }
 q.runBench=run
}
