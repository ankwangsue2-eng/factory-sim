let chromium;try{({chromium}=require('playwright'))}catch(e){({chromium}=require('/opt/node22/lib/node_modules/playwright'))}
const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let f=path.join('/tmp/p4',decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(r)}).listen(8841);
(async()=>{const b=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8841/probe.html',{timeout:300000});
await p.waitForFunction(()=>window.__READY,null,{timeout:300000});
const res=await p.evaluate(async(FLOOR)=>{
 const E=window.__E;E.api.onFloor(FLOOR);
 for(let i=0;i<30*20;i++)E.api.advance(1/30);
 const sim=E.sim,solve=E.batch.solve,ROW=24*12;
 const buf=new Float32Array(ROW),sty=new Float32Array(20);
 const S={st:{},hp:{},sl:{},frames:0,agentFrames:0,slide:[],slideWalk:[],slideTrans:[],stretch:0,stretchMax:0,stretchAg:new Set(),pen:0,penMax:0,yawRate:[],yawBig:0,sitPop:0,sitPopMax:0,rootJump:0,rootJumpMax:0,
  footPop:0,footPopMax:0,walkMid:0,shuffle:0,backstep:0,speeds:[],poseChange:0,ex:[],yawEx:[]};
 const prev=new Map();
 const n3=(a,b,c)=>Math.hypot(a,b,c);
 const dt=1/30,T=30*60;
 const fl0=sim.frames[FLOOR];
 for(let fr=0;fr<T;fr++){
  E.api.advance(dt);const t=sim.clock;S.frames++;
  for(const a of sim.active){ if(a.f!==fl0)continue;
   solve(a,t,buf,0,sty);S.agentFrames++;
   const H=a.stature;
   const P=j=>[buf[j*12+3],buf[j*12+7],buf[j*12+11]];
   const len=j=>n3(buf[j*12+1],buf[j*12+5],buf[j*12+9]);
   for(const [j,L] of [[3,.432],[4,.413],[6,.432],[7,.413]]){const r=len(j)/(L*H);if(r>1.02){S.stretch++;S.stretchAg.add(a.id);const kk=a.state+'|w'+(a.walk>.999?1:a.walk<.001?0:'m')+'|f'+(a.foot?1:0);S.st[kk]=(S.st[kk]||0)+1}S.stretchMax=Math.max(S.stretchMax,r)}
   const fl=P(5),frr=P(8),hip=P(0);
   for(const f of [fl,frr]){if(f[1]< -0.005){S.pen++;S.penMax=Math.max(S.penMax,-f[1])}}
   const pv=prev.get(a.id);
   const cur={fl,frr,hip,ra:a.ra,walk:a.walk,pose:a.pose,rx:a.rx,ry:a.ry,state:a.state};
   if(pv){
     for(const k of ['fl','frr']){const A=pv[k],B=cur[k];if(A[1]<.01&&B[1]<.01){const d=Math.hypot(B[0]-A[0],B[2]-A[2]);const sp=d/dt;
        if(a.walk>.999&&pv.walk>.999)S.slideWalk.push(sp);else if(a.walk>.001||pv.walk>.001){S.slideTrans.push(sp);const kk=a.state+(a.walk>pv.walk?'+':'-');S.sl[kk]=(S.sl[kk]||0)+1}else S.slide.push(sp)}
        const d3=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);if(d3>0.08){S.footPop++;S.footPopMax=Math.max(S.footPopMax,d3)}}
     let dy=Math.atan2(Math.sin(a.ra-pv.ra),Math.cos(a.ra-pv.ra));const yr=Math.abs(dy)/dt*180/Math.PI;S.yawRate.push(yr);if(yr>360){S.yawBig++;if(S.yawEx.length<6)S.yawEx.push([a.id,a.state,a.walk.toFixed(2),yr.toFixed(0)])}
     const rj=Math.hypot(a.rx-pv.rx,a.ry-pv.ry);if(rj>0.1){S.rootJump++;S.rootJumpMax=Math.max(S.rootJumpMax,rj);if(S.ex.length<8)S.ex.push(['root',a.id,a.state,pv.state,rj.toFixed(3)])}
     const hy=Math.abs(cur.hip[1]-pv.hip[1]);if(hy>0.04){S.sitPop++;{const kk=pv.state+'>'+a.state+'|'+(hy>.1?'big':'sm');S.hp[kk]=(S.hp[kk]||0)+1}S.sitPopMax=Math.max(S.sitPopMax,hy);if(S.ex.length<16)S.ex.push(['hipY',a.id,a.state,pv.state,a.pose,pv.pose,hy.toFixed(3)])}
     if(a.pose!==pv.pose)S.poseChange++;
     const sp=rj/dt; if(a.walk>.999)S.speeds.push(sp);
     if(a.walk>.05&&a.walk<.95)S.walkMid++;
     if(rj>0&&rj<0.012&&a.walk>.5)S.shuffle++;
     const hd=Math.atan2(a.rx-pv.rx,a.ry-pv.ry);if(rj>.01){const off=Math.abs(Math.atan2(Math.sin(hd-a.ra),Math.cos(hd-a.ra)));if(off>Math.PI/2)S.backstep++}
   }
   prev.set(a.id,cur);
  }
 }
 const q=(arr,p)=>{if(!arr.length)return null;const s=[...arr].sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*s.length))].toFixed(3)};
 const cnt=(arr,th)=>arr.filter(x=>x>th).length;
 return {st:S.st,hp:S.hp,sl:S.sl,floor:FLOOR,frames:S.frames,agentFrames:S.agentFrames,
  slideWalk:{n:S.slideWalk.length,p50:q(S.slideWalk,.5),p95:q(S.slideWalk,.95),max:q(S.slideWalk,1),over5cm_s:cnt(S.slideWalk,.05)},
  slideTrans:{n:S.slideTrans.length,p50:q(S.slideTrans,.5),p95:q(S.slideTrans,.95),max:q(S.slideTrans,1),over5cm_s:cnt(S.slideTrans,.05)},
  slideIdle:{n:S.slide.length,p95:q(S.slide,.95),max:q(S.slide,1),over5cm_s:cnt(S.slide,.05)},
  stretch:S.stretch,stretchAgents:S.stretchAg.size,stretchMax:+S.stretchMax.toFixed(3),pen:S.pen,penMax:+S.penMax.toFixed(4),
  footPop:S.footPop,footPopMax:+S.footPopMax.toFixed(3),
  yaw:{p50:q(S.yawRate,.5),p95:q(S.yawRate,.95),p99:q(S.yawRate,.99),max:q(S.yawRate,1),over360:S.yawBig,over180:cnt(S.yawRate,180)},yawEx:S.yawEx,
  rootJump:S.rootJump,rootJumpMax:+S.rootJumpMax.toFixed(3),hipYpop:S.sitPop,hipYpopMax:+S.sitPopMax.toFixed(3),
  poseChange:S.poseChange,walkMidFrames:S.walkMid,shuffle:S.shuffle,backstep:S.backstep,
  speed:{p5:q(S.speeds,.05),p50:q(S.speeds,.5),p95:q(S.speeds,.95)},ex:S.ex};
},process.argv[2]||'B1');
console.log(JSON.stringify(res,null,1));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
