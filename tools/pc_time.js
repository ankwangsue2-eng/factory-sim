// 진짜 PC 에서 층 여는 시간을 단계로 가르기(12/30). 콘솔(또는 javascript_tool)에 통째로 붙이고:  await T3.run(['1F','B1','4F','2F'],4000)   → 층마다 한 줄씩 글로 돌려줌. 바깥 것만: T3.out()
// 창이 숨겨져 있으면(document.hidden) 미리 받기·미리 만들기가 쉬므로 그 줄에 '숨음' 이라고 적음 → 그 값은 '아무 준비 없이 누른 때' 로 볼 것. T3.show() 를 먼저 부르면 보이는 창처럼 속여 준비가 돎
window.T3=(()=>{
 const marks=[],w=R6Health.watch;R6Health.watch=function(s,...a){marks.push([performance.now(),s]);return w.call(this,s,...a)}
 const long=[];new PerformanceObserver(l=>{for(const e of l.getEntries())long.push([e.startTime,e.duration])}).observe({type:'longtask'})
 const S=()=>({...Shade47.stats,misses:Shade47.stats.misses.length})
 function table(t0,t1){
  const ev=[...marks.filter(m=>!/자료 \d+\//.test(m[1])),...boot.stats.stages.map(([n,a])=>[a,'*'+n])].filter(m=>m[0]>=t0-5&&m[0]<=t1).sort((a,b)=>a[0]-b[0]),out=[]
  ev.push([t1,'끝']);for(let i=0;i+1<ev.length;i++){const d=Math.round(ev[i+1][0]-ev[i][0]);if(d>40)out.push(ev[i][1]+' '+d)}
  return out.join(' · ')
 }
 const sum=(t0,t1)=>Math.round(long.filter(l=>l[0]>=t0&&l[0]<t1).reduce((s,l)=>s+l[1],0))
 return {
  show(){Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))},
  out:()=>'바깥 '+Math.round(boot.stats.fullMs)+' | '+table(0,boot.stats.fullMs)+' | '+JSON.stringify(S())+' | 올림 '+JSON.stringify([GPU46.stats.last,GPU46.stats.sent,GPU46.stats.first]),
  // 바깥을 띄우는 단계마다: 걸린 ms · 화면 일꾼이 붙든 ms · 그때 받던 파일 가운데 오래 걸린 셋(보관함에서 나왔으면 '함')
  why(){
   const ev=boot.stats.stages.filter(q=>q[1]<=boot.stats.fullMs+5).map(([n,a])=>[a,n]).sort((a,b)=>a[0]-b[0]),R=performance.getEntriesByType('resource'),out=[]
   for(let i=1;i<ev.length;i++){const [a,b]=[ev[i-1][0],ev[i][0]];if(b-a<250)continue
    const f=R.filter(e=>e.responseEnd>a&&e.startTime<b&&e.responseEnd-Math.max(a,e.startTime)>120).sort((x,y)=>y.duration-x.duration)
    out.push(`${ev[i-1][1]}→${ev[i][1]} ${Math.round(b-a)} | 붙든 ${sum(a,b)} | 받던 것 ${f.length}: ${f.slice(0,3).map(e=>e.name.split('/').pop().split('?')[0]+' '+Math.round(e.duration)+(e.transferSize?'':' 함')).join(', ')}`)}
   return out.join('\n')+'\n딴 줄기 '+JSON.stringify(Crew48.stats)+' 셰이더 '+JSON.stringify(Link46.stats)
  },
  async run(keys,rest=4000){
   const rows=[]
   for(const k of keys){
    await new Promise(r=>setTimeout(r,rest))
    const a=S(),t=performance.now(),hid=document.hidden;await enterFloor(k);const e=performance.now(),b=S()
    rows.push(`${k} ${Math.round(e-t)}${hid?'(숨음)':''} | ${table(t,e)} | 붙든 ${sum(t,e)} | 셰이더 전 만든 ${a.made} 남은 ${a.left} → 맞음 ${b.hit-a.hit} 새로 ${b.miss-a.miss} 만든 ${b.made-a.made} | 올림 ${JSON.stringify([GPU46.stats.last,GPU46.stats.sent])} 기다림 ${JSON.stringify(GPU46.stats.link)} 첫 ${JSON.stringify(GPU46.stats.first)} | 새것 ${Shade47.stats.misses.slice(-Math.min(12,b.miss-a.miss)||1e9).map(m=>m.slice(0,4)+(/SHADER_NAME (.*)/.exec(m)?.[1]||m)).join(',')}`)
   }
   return rows.join('\n')
  }}
})()
