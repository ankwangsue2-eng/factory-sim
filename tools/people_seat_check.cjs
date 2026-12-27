#!/usr/bin/env node
/* 앉고 일어날 때 몸이 의자·식탁을 뚫나: node tools/people_seat_check.cjs <층…|all> [--minutes 3] [--old] [--json 파일] [--log]
   화면 없이 그리는 몸 관절(엉덩이·허벅지·정강이·몸통)을 풀어, 그 사람 의자의 앉는 판·등받이와 둘레 식탁 상판·물건에 파고든 깊이를 0.1초마다 잼.
   앉기 한 번·일어나기 한 번마다 가장 깊은 값과 2 cm 넘은 시간을 적음. 합격 = 2 cm 이하. 앉은 채 허벅지가 앉는 판을 누르는 깊이는 뚫는 것이 아니라 따로 적음. --old = 대본(seats9.js)을 끄고 예전 방식으로 잼 */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../lab/people/'),PK=path.join(__dirname,'../lab/gpt/a26/packs/'),args=process.argv.slice(2),has=k=>args.includes('--'+k),opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]}
const {sin,cos,abs,max,min,hypot,PI}=Math,old=has('old'),MIN=+opt('minutes',3);if(old)globalThis.NO9=1
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foods6','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(R+'src/'+n+'.js')).map(n=>fs.readFileSync(R+'src/'+n+'.js','utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createPose,ROW,createFoodhall,carry6}')(),ALL=['B1','B2',...Array.from({length:17},(_,i)=>i+1+'F')]
const floors=args.includes('all')?ALL:args.filter(a=>ALL.includes(a)),KIND=['붙박이 의자','빼는 의자','높은 의자','바퀴 의자'],out={},sum={}
const FOLK=(()=>{const w={};new Function('window',fs.readFileSync(PK+'people-body.js','utf8'))(w);const M=w.STAFF6_DATA.models;return Object.keys(M).filter(k=>M[k].sex&&!M[k].kid).map(k=>M[k].sex)})()
const PLAY={start:(w,n)=>({camera:6,wave:4,showClothes:9,tryShoes:13.2,taste:7,bow:3,giveBag:5,lowShelf:8,guide:6})[n]}
// 점에서 네모 상자까지(안이면 음수)
const box=(p,b)=>{const c=cos(b.a),s=sin(b.a),x=p[0]-b.x,z=p[2]-b.z,u=abs(c*x-s*z)-b.w/2,v=abs(s*x+c*z)-b.d/2,y=abs(p[1]-(b.y0+b.y1)/2)-(b.y1-b.y0)/2;const m=max(u,v,y);return m<0?m:hypot(max(0,u),max(0,v),max(0,y))}
for(const F of floors){
 const q=JSON.parse(fs.readFileSync(R+'floors/'+F+'.json'));if(!q.F.seats.length&&!q.F.rests?.length)continue
 const food=F==='B1'?E.createFoodhall({[F]:q.D},{...q.P,floors:{[F]:q.F}},{ground:q.ground,female:a=>FOLK[a.face6]==='F'}):null
 const s=E.simulation({[F]:q.D},{...q.P,floors:{[F]:q.F}},q.guests,121921,false,null,FOLK,{play:PLAY,food,carry:(a,bag)=>E.carry6(a,{floor:F,bag,ground:q.ground,female:FOLK[a.face6]==='F'})})
 const f=s.frames[F],C=q.D.chairs,solve=E.createPose(),M=new Float32Array(E.ROW),st=new Float32Array(20),EV=new Map(),done=[]
 const tables=q.D.items.map(o=>({kind:o[0],x:o[1],z:o[2],w:o[3],d:o[4],a:o[5],h:o[6]||.75})).filter(o=>o.w>.06&&o.d>.06)
 const nearT=C.map(c=>tables.filter(o=>hypot(o.x-c[0],o.z-c[1])<hypot(o.w,o.d)/2+1.2))
 const P=(j,u=0,v=0,w=0)=>{const k=j*12;return [M[k+3]+M[k]*u+M[k+1]*v+M[k+2]*w,M[k+7]+M[k+4]*u+M[k+5]*v+M[k+6]*w,M[k+11]+M[k+8]*u+M[k+9]*v+M[k+10]*w]}
 const chairPose=j=>{if(s.seats9)return s.seats9.chair(f,j);const c=food?.chairs.get(j);if(!c)return [0,0,0];const a=c.user;if(!a)return [0,-c.rest,0];const S=a.sit4||0,d=hypot(a.rx-c.x,a.ry-c.z),A6=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ln=(a,b,t)=>a+(b-a)*t;return [0,-(c.mode==='in'?ln(max(c.was,ln(c.was,c.pull,A6((1.05-d)/.4))),.02,A6(S/.8)):c.mode==='seat'?.02+(c.pull??.28)*(1-A6((S-.1)/.75)):c.rest),0]}
 s.advance(1,F,false)
 for(let i=0;i<MIN*60*30;i++){s.advance(1/30,F,true)
  for(const a of s.active){if(a.f!==f||a.party29||a.wc33||a.kid6||a.ride6||a.stool)continue
   const j=a.chair>=0?a.chair:a.goal?.[3]>=0?a.goal[3]:a.last9??-1;if(!(j>=0))continue;const c=C[j];if(hypot(a.rx-c[0],a.ry-c[1])>1.5){if(EV.has(a.id)){done.push(EV.get(a.id));EV.delete(a.id)}a.last9=-1;continue}
   a.last9=j;solve(a,s.clock,M,0,st);if(i%3)continue
   const steady=a.sit4>.98&&!a.goal&&!a.seat9;let e=EV.get(a.id);if(steady&&!(e?.still)){if(e)done.push(e);e=null}if(e&&e.still&&!steady){done.push(e);e=null}
   if(!e){e={still:steady,j,id:a.id,kind:c[6]||0,depth:0,sec:0,part:'',t0:s.clock,way:steady?'앉아 있음':a.exitChair>=0||a.seat9?.way==='out'?'일어나기':'앉기'};EV.set(a.id,e)}
   const p=chairPose(j),co=cos(c[2]),si=sin(c[2]),x=c[0]+co*p[0]+si*p[1],z=c[1]-si*p[0]+co*p[1],A=c[2]+p[2],G=a.lift6||0,sh=f.p.upper?.chairs?.[j]||.45,w=c[4]??.43,d=c[5]??.44,top=c[7]??.85
   const L=[a.sit4<.15?['의자 몸체',{x,z,a:A,w:w-.02,d:d-.02,y0:0,y1:sh-.005}]:['앉는 판',{x,z,a:A,w:w-.02,d:d-.02,y0:sh-.08,y1:sh-.005}]];if((c[6]||0)!==2&&top>sh+.12&&!(c[8]&&top<.6))L.push(['등받이',{x:x-sin(A)*(d/2-.0225),z:z-cos(A)*(d/2-.0225),a:A,w:w-.02,d:.045,y0:sh,y1:top}])
   for(const o of nearT[j])L.push(o.h>.55&&o.h<.8&&o.kind==='solid'?['식탁',{...o,y0:o.h-.045,y1:o.h}]:o.h<.8?['낮은 물건',{...o,y0:0,y1:o.h}]:['물건·벽',{...o,y0:0,y1:o.h}])
   const parts=[];for(const m of [0,1]){const hip=P(3+3*m),knee=P(4+3*m),foot=P(5+3*m,0,.08),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);for(const t of [.1,.3,.5,.7,.9])parts.push([lerp(hip,knee,t),.062]);for(const t of [.05,.25,.5,.75])parts.push([lerp(knee,foot,t),.042])}
   parts.push([P(0,0,.03),.095],[P(1,0,.15),.10],[P(1,0,.28),.10],[P(1,0,.40),.10])
   let D=0,W='';for(const [n,b] of L)for(const [p0,r] of parts){const y=[p0[0],p0[1]-G,p0[2]],k=r-box(y,b);if(n==='앉는 판'&&a.sit4>.8){e.press=max(e.press||0,k);continue}if(k>D){D=k;W=n}}
   if(D>e.depth){e.depth=D;e.part=W;e.at=+(s.clock-e.t0).toFixed(1);e.phase=a.seat9?a.seat9.list[a.seat9.n]:a.state;e.pos=[+(a.rx-260).toFixed(2),+(18-a.ry).toFixed(2)]}if(D>.02)e.sec+=.1}}
 done.push(...EV.values());const g={};for(const e of done){if(e.still&&e.depth===0)continue;const K=KIND[e.kind]+' '+e.way,o=g[K]||(g[K]={n:0,bad:0,max:0,sec:0,part:{}});o.n++;o.max=max(o.max,e.depth);o.press=max(o.press||0,e.press||0);if(e.depth>.02){o.bad++;o.sec+=e.sec;const k=e.part+(e.phase?'/'+e.phase:'');o.part[k]=(o.part[k]||0)+1}}
 console.log(`[${F}]${old?' 예전':''} `+Object.entries(g).sort().map(([k,o])=>`${k} ${o.n}번: 가장 깊이 ${(o.max*100).toFixed(1)} cm · 2 cm 넘음 ${o.bad}번(평균 ${(o.sec/max(1,o.bad)).toFixed(1)}초) ${JSON.stringify(o.part)}${o.press>.001?' · 앉은 허벅지가 방석을 누름 '+(o.press*100).toFixed(1)+' cm':''}`).join('\n      '))
 if(has('log'))for(const e of done.filter(e=>e.depth>.02).sort((a,b)=>b.depth-a.depth).slice(0,14))console.log('   ',JSON.stringify(e))
 if(s.seats9)console.log('      대본',JSON.stringify(s.seats9.stat),'끝낸 식사',s.stats.done);out[F]=g
 for(const k in g){const o=sum[k]||(sum[k]={n:0,bad:0,max:0,sec:0});o.n+=g[k].n;o.bad+=g[k].bad;o.max=max(o.max,g[k].max);o.sec+=g[k].sec}}
console.log('모두 '+(old?'(예전) ':'')+Object.entries(sum).sort().map(([k,o])=>`${k} ${o.n}번 최대 ${(o.max*100).toFixed(1)} cm, 2 cm 넘음 ${o.bad}`).join(' · '))
if(opt('json'))fs.writeFileSync(opt('json'),JSON.stringify({out,sum}))
process.exit(Object.values(sum).some(o=>o.max>.02)?1:0)
