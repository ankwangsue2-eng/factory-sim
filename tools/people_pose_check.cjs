#!/usr/bin/env node
/* 자세 검사(화면 없이): node tools/people_pose_check.cjs <층> [초=60] [한 장 초=.033 | 처음~끝 불규칙] [시작값] [--from=<다른 저장소 뿌리>]
   게임이 쓰는 관절 풀이(rig.js)를 모두에게 돌려 셈:
   ① 의자에 안 앉은 사람의 골반이 낮음(키의 0.78 아래, 정한 동작·쪼그려 집기 빼고) ② 움직이는데 앉은 값이 큼 ③ 앉은 사람의 무릎·발목이 앞 식탁 윗면보다 높음 ④ 발이 골반에서 다리 길이보다 멂 */
const fs=require('fs'),path=require('path'),arg=process.argv.slice(2).filter(a=>!a.startsWith('--')),ROOT=(process.argv.find(a=>a.startsWith('--from='))||'').slice(7)||path.join(__dirname,'..'),R=ROOT+'/lab/people/',A=ROOT+'/lab/gpt/a26/packs/'
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foodhall','table6','props6','nav','motion','seats9','party','family6','sim','people'].filter(n=>fs.existsSync(R+'src/'+n+'.js')).map(n=>fs.readFileSync(R+'src/'+n+'.js','utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const [F='7F',SEC=60,DT='.0333',SEED=121921]=arg
const E=new Function(js+'\nreturn {simulation,createPose,ROW,createTouch,carry6,createStore6,createFoodhall,serve26}')(),d=JSON.parse(fs.readFileSync(R+'floors/'+F+'.json')),w={}
try{new Function('window',fs.readFileSync(A+'people-touch-'+F+'.js','utf8'))(w)}catch(e){}
const TD=w.PEOPLE_TOUCH?.[F],PP={...d.P,floors:{[F]:d.F}},FO=[...'FFMFMFFMFMFM'],store=TD&&d.F.gear?E.createStore6(d.F,{ground:d.ground,floor:F}):null;let tc=null
const s=E.simulation({[F]:d.D},PP,d.guests||320,+SEED,false,null,FO,TD?{touch:tc=E.createTouch(TD,{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,{floor:F,bag,ground:d.ground,female:FO[a.face6]==='F'}),ext:store?E.serve26(store,{ground:d.ground}):undefined}:{})
const solve=E.createPose(),m=new Float32Array(E.ROW),st=new Float32Array(20),bad={},who=new Map(),{hypot,sin,cos,min,max}=Math;s.advance(0,F,true);const f=s.frames[F],base=0
let wide=0;const mids=[];let n=0,walk=0,sat=0,far=0,low=9;const [d0,d1]=String(DT).split('~').map(Number);let rs=7;const step=()=>d1?d0+(d1-d0)*((rs=Math.imul(rs,1664525)+1013904223>>>0)/4294967296):d0
// 앉은 사람 앞 식탁: 의자 앞 0.35~0.75 m 에 걸친 높이 0.6~1.15 m 물건
const tops=new Map(),table=j=>{if(tops.has(j))return tops.get(j);const c=d.D.chairs[j];let h=null,o9=null;for(const u of [.45,.6,.75]){const x=c[0]+sin(c[2])*u,z=c[1]+cos(c[2])*u;for(const o of d.D.items){const a=o[5]||0,p=x-o[1],q=z-o[2],k=cos(a),t=sin(a);if(o[6]>.6&&o[6]<1.15&&Math.abs(k*p-t*q)<o[3]/2&&Math.abs(t*p+k*q)<o[4]/2&&!(h>o[6])){h=o[6];o9=o}}}const r=h&&{h,o:o9};tops.set(j,r);return r}
const say=(k,a,extra)=>{const b=bad[k]||(bad[k]={n:0,who:new Map()});b.n++;if(!b.who.has(a.id)){b.who.set(a.id,1);if(b.who.size<=+(process.env.SHOW||4))console.log('  ',k,s.clock.toFixed(2),a.id,a.role,a.state,a.rx.toFixed(2),a.ry.toFixed(2),'의자',a.chair,'앉은 값',(a.sit4||0).toFixed(2),extra)}}
// 게임과 같이(packs/identity36.js step): 한 장이 0.25초를 넘으면 0.25초씩 나누고 마지막 조각만 그림
const game=t=>{do{const u=min(t,.25);s.advance(u,F,t<=.25);t-=u}while(t>1e-7)}
for(let i=0;s.clock<+SEC;i++){game(step())
 if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,s.roster[id-1].reach6||{});if(i%200===0)for(const q of tc.needs(s.clock,45))tc.fill(q)}
 for(const a of s.active){if(a.f!==f||a.wheel36||a.ride6)continue;solve(a,s.clock,m,0,st);const H=a.stature,up=a.lift6||0,hip=(m[7]-base-up)/H,moving=hypot(a.x-a.px,a.y-a.py)>.02;n++;if(moving)walk++;if(!(a.sit4>.02)&&a.foot){far=max(far,...a.foot.map(v=>hypot(v.x-a.rx,v.y-a.ry)/H));if(!a.seat9&&!(a.reach6?.k>.02))low=min(low,hip)}
  const kn=[0,1].map(k=>m[(4+k*3)*12+7]-base-up),an=[0,1].map(k=>m[(5+k*3)*12+7]-base-up),drop=a.reach6?.k>.02?a.reach6.drop||0:0
  {const o=a.chk9,off=o?hypot(a.rx-o.x,a.ry-o.y):0,w=Math.abs(Math.atan2(sin(Math.atan2(a.rx-(o?.x||0),a.ry-(o?.y||0))-a.ra),cos(Math.atan2(a.rx-(o?.x||0),a.ry-(o?.y||0))-a.ra))),side=o&&off>.2&&off<2&&w>Math.PI/3&&!(a.sit4>.05)&&!a.seat9&&!a.cart7&&!a.pram6?o.side+1:0;a.chk9={x:a.rx,y:a.ry,side};if(side>=2)say('옆걸음(두 장 이어서)',a,(w*180/Math.PI|0)+'도 '+off.toFixed(2)+' m '+['jam29','evade29','yielding','via','blocked','frozen'].filter(k=>a[k]).map(k=>k+':'+(typeof a[k]==='number'?a[k].toFixed(1):1)).join(' ')+(a.party29?' 일행 '+(a.party29.state||a.party29.mode||''):''))}
  if(!(a.sit4>.02)&&!a.seat9&&hip+drop<.78)say('안 앉았는데 골반 낮음',a,'골반 '+hip.toFixed(2)+' 발 '+(a.foot||[]).map(v=>hypot(v.x-a.rx,v.y-a.ry).toFixed(2)+(v.on?'디딤':'')).join('/')+' 걸음 '+(a.walk||0).toFixed(2))
  if(moving&&a.sit4>.25&&!a.seat9)say('움직이는데 앉은 값 큼',a,'')
  if(a.foot&&max(...a.foot.map(v=>hypot(v.x-a.rx,v.y-a.ry)))>.62*H)say('발이 멂',a,a.foot.map(v=>hypot(v.x-a.rx,v.y-a.ry).toFixed(2)).join('/'))
  if(a.foot&&!(a.sit4>.02)&&!a.seat9){const c=hypot((a.foot[0].x+a.foot[1].x)/2-a.rx,(a.foot[0].y+a.foot[1].y)/2-a.ry)/H,w=hypot(a.foot[0].x-a.foot[1].x,a.foot[0].y-a.foot[1].y)/H;mids.push(c);wide=max(wide,w);if(c>.3)say('두 발이 다 몸 밖',a,c.toFixed(2));if(w>.95)say('다리를 너무 벌림',a,w.toFixed(2))}
  if(a.sit4>.9&&a.chair>=0){sat++;const t=table(a.chair);if(t){const top=t.h-.03;for(let k=0;k<2;k++){if(an[k]>top-.12||kn[k]>top+.03){say('다리가 식탁 위',a,'윗면 '+t.h+' 무릎 '+kn.map(v=>v.toFixed(2)).join('/')+' 발목 '+an.map(v=>v.toFixed(2)).join('/'));break}}}}}}
mids.sort((a,b)=>a-b);const Q=p=>(mids[Math.floor((mids.length-1)*p)]||0).toFixed(3)
const N=Object.values(bad).reduce((t,b)=>t+b.n,0)
console.log(`[${F}] ${SEC}초 한 장 ${DT}초 · 잰 수 ${n} · 걷는 중 ${walk} · 앉음 ${sat} · 발-엉덩이 가장 멂 ${far.toFixed(2)}H · 선 골반 가장 낮음 ${low.toFixed(2)}H · 두 발 가운데-몸 99% ${Q(.99)} 99.9% ${Q(.999)} 최대 ${Q(1)}H · 두 발 사이 최대 ${wide.toFixed(2)}H · `+(N?Object.entries(bad).map(([k,b])=>k+' '+b.n+'번('+b.who.size+'명)').join(' · ')+' → 불합격':'모두 0 → 합격'));process.exit(N?1:0)
