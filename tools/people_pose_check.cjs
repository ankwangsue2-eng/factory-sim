#!/usr/bin/env node
/* 자세 검사(화면 없이 관절을 풀어 잼): node tools/people_pose_check.cjs <층> [손님 수] [초]
   서 있는 사람 골반·발이 동서남북 ±3도 안 30% 이하 · 대화 몸 15~38도 · 먹을 때 팔꿈치가 어깨보다 3 cm 넘게 안 올라감 · 출발 0.5~0.8초 · 디딘 발이 바닥 0~1.5 cm */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../lab/people/')
const js=['body','attention','rig','shader','render','nav','motion','seats9','sim','people'].map(n=>fs.readFileSync(R+'src/'+n+'.js','utf8')).join('\n')
const L=new Function(js+'\nreturn {simulation,createPose,ROW,arc}')(),F=process.argv[2]||'B1',n=+(process.argv[3]||320),secs=+(process.argv[4]||60),q=JSON.parse(fs.readFileSync(R+'floors/'+F+'.json'))
const s=L.simulation({[F]:q.D},{...q.P,floors:{[F]:q.F}},n,121921),solve=L.createPose(),m=new Float32Array(L.ROW),st=new Float32Array(20),yaw=j=>Math.atan2(m[j*12+2],m[j*12+10]),deg=180/Math.PI
const W={n:0,p:0,f:0},C=[],E={n:0,hi:0,max:-99},start=[],T=new Map(),foot={n:0,low:0,high:0,min:9},hand={n:0,low:0,min:9},slip=[]
s.advance(20,F,false);const f=s.frames[F],ax=v=>{const d=Math.abs(v*deg)%90;return Math.min(d,90-d)<3};let solves=0,ms=0
for(let k=0;k<30*secs;k++){
 s.advance(1/30,F,true)
 for(const a of s.active){if(a.f!==f)continue
  const t=performance.now();solve(a,s.clock,m,0,st);ms+=performance.now()-t;solves++
  if(k%5===0){
   if(!a.goal&&a.walk<.02&&a.sit4<.02&&!a.stool){W.n++;W.p+=ax(yaw(0));W.f+=ax(a.foot[0].angle)}
   if(a.state==='chat'&&a.walk<.02)C.push(Math.abs(L.arc(yaw(0)-a.a))*deg)
   if(a.state==='eat'&&a.mouth6?.lift>.8&&a.sit4>.95){E.n++;for(const [sh,el] of [[22,10],[23,13]]){const d=(m[el*12+7]-m[sh*12+7])*100;E.max=Math.max(E.max,d);if(d>3)E.hi++}}
   const b=(a.station||a.s);if(!a.goal&&b?.counter&&b.top)for(const h of [11,14]){const x=m[h*12+3]+m[h*12+1]*.6,z=m[h*12+11]+m[h*12+9]*.6,y=m[h*12+7]+m[h*12+5]*.6,[bx,bz,bw,bd,ba]=b.counter,p=x-bx,q=z-bz;if(Math.abs(Math.cos(ba)*p-Math.sin(ba)*q)<bw/2&&Math.abs(Math.sin(ba)*p+Math.cos(ba)*q)<bd/2){hand.n++;hand.min=Math.min(hand.min,y-b.top);if(y<b.top+.03)hand.low++}}
   for(let i=0;i<2;i++)if(a.foot?.[i].on){const y=m[(5+3*i)*12+7];foot.n++;foot.min=Math.min(foot.min,y);if(y<-.004)foot.low++}}
  const l=T.get(a.id)||{};if(a.walk<=.1)l.t0=s.clock;if(l.w<=.9&&a.walk>.9&&l.t0!=null){start.push(s.clock-l.t0);l.t0=null}l.w=a.walk
  if(l.fx)for(let i=0;i<2;i++)if(a.foot?.[i].on&&l.fx[i].on&&a.walk>.9)slip.push(Math.hypot(a.foot[i].x-l.fx[i].x,a.foot[i].y-l.fx[i].y)*1000)
  l.fx=a.foot&&a.foot.map(o=>({...o}));T.set(a.id,l)}
}
const med=v=>v.sort((a,b)=>a-b)[v.length>>1]??NaN,r=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%'
const c=med(C),g=med(start),bad=[W.p/W.n>.3&&'골반',W.f/W.n>.3&&'발',C.length&&!(c>=12&&c<=38)&&'대화',E.hi&&'팔꿈치',!(g>=.5&&g<=.8)&&'출발',foot.low>foot.n*.01&&'발 묻힘',hand.low>hand.n*.01&&'손이 상판에 묻힘'].filter(Boolean)
console.log(`[${F}] 서 있는 사람이 동서남북을 똑바로: 골반 ${r(W.p,W.n)} 발 ${r(W.f,W.n)} (${W.n}번) · 대화 몸 비스듬 ${c?.toFixed(1)}도 (${C.length}번) · 먹을 때 팔꿈치 가장 높음 어깨 대비 ${E.max.toFixed(1)} cm, 3 cm 넘음 ${E.hi}/${E.n*2} · 출발 ${g?.toFixed(2)}초 (${start.length}번) · 디딘 발 바닥 아래 ${foot.low}/${foot.n} (가장 낮음 ${(foot.min*100).toFixed(1)} cm) · 디딘 발 미끄러짐 가운데 ${med(slip)?.toFixed(2)} mm/틀, 100번 중 99번째 ${slip[Math.floor(slip.length*.99)]?.toFixed(2)} · 계산대 위 손이 상판+3 cm 아래 ${hand.low}/${hand.n} (가장 낮음 ${(hand.min*100).toFixed(1)} cm) · 관절 계산 한 사람 ${(ms/solves*1000).toFixed(0)} µs`)
console.log(bad.length?'불합격: '+bad.join(', '):'합격');process.exit(bad.length?1:0)
