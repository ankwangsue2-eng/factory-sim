#!/usr/bin/env node
/* 팔 높이 검사(화면 없이): node tools/people_arm_check.cjs <층> [초] [시작값]
   하는 일마다 손목·팔꿈치가 어깨보다 얼마나 올라가나. 선반에서 물건을 집는 때(a.reach6 물건 자리) 말고 손목이 어깨 위로 5 cm 넘으면 불합격 */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../lab/people/'),A=path.join(__dirname,'../lab/gpt/a26/packs/')
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','seats9','sim','people'].filter(n=>fs.existsSync(R+'src/'+n+'.js')).map(n=>fs.readFileSync(R+'src/'+n+'.js','utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createPose,ROW,createTouch,carry6,createStore6,createFoodhall,serve26}')(),[F='B1',SEC=300,SEED=121921]=process.argv.slice(2),d=JSON.parse(fs.readFileSync(R+'floors/'+F+'.json')),w={}
try{new Function('window',fs.readFileSync(A+'people-touch-'+F+'.js','utf8'))(w)}catch(e){}
const TD=w.PEOPLE_TOUCH?.[F],DD={[F]:d.D},PP={...d.P,floors:{[F]:d.F}},FO='FFMFMFFMFMFM',store=TD&&d.F.gear?E.createStore6(d.F,{ground:d.ground,floor:F}):null;let tc=null
const s=E.simulation(DD,PP,d.guests||320,+SEED,true,null,FO.split(''),TD?{touch:tc=E.createTouch(TD,{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,{floor:F,bag,ground:d.ground,female:FO[a.face6]==='F'}),ext:store?E.serve26(store,{ground:d.ground}):undefined,food:d.F.gear&&!d.F.retail?E.createFoodhall(DD,PP,{ground:d.ground,female:a=>FO[a.face6]==='F'}):null}:{})
const solve=E.createPose(),m=new Float32Array(E.ROW),st=new Float32Array(20),T={},bad=[];s.advance(0,F,true);const f=s.frames[F]
// 게임 화면처럼 1/30초마다 풂(드문드문 풀면 손목 속도 계산이 튀어 거짓으로 높게 나옴)
for(let i=0;i<SEC*30;i++){s.advance(1/30,F,true)
 if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,s.roster[id-1].reach6||{});if(i%200===0)for(const q of tc.needs(s.clock,45))tc.fill(q)}
 for(const a of s.active){if(a.f!==f||a.goal&&a.walk>.5)continue;solve(a,s.clock,m,0,st);const H=a.stature
  for(const [so,el] of [[22,9],[23,12]]){const sh=m[so*12+7],eb=m[(el+1)*12+7],k=(el+1)*12,wr=m[k+7]+m[k+5],up=wr-sh,key=a.role.slice(0,5)+' '+a.state+(a.act7?' 집기':a.hands7?' 손시킴':'')
   const t=T[key]||(T[key]={n:0,hi:0,max:-9,eb:-9,x:null});t.n++;if(up>.05&&!a.act7)t.hi++;if(up>t.max){t.max=up;t.x=[+s.clock.toFixed(1),a.id,+a.rx.toFixed(2),+a.ry.toFixed(2),a.target&&a.target.map(v=>+v.toFixed(2)),a.reach6&&{k:+(a.reach6.k||0).toFixed(2),p:a.reach6.phase}]}t.eb=Math.max(t.eb,eb-sh)}}}
let n=0;console.log('['+F+'] 하는 일 | 잰 수 | 손목이 어깨보다 5 cm 넘게 위 | 가장 높음 cm | 팔꿈치 가장 높음 cm | 그때')
for(const [k,t] of Object.entries(T).sort((a,b)=>b[1].max-a[1].max)){if(t.max<0)continue;n+=t.hi;console.log(' ',k,'|',t.n,'|',t.hi,'|',(t.max*100).toFixed(0),'|',(t.eb*100).toFixed(0),'|',JSON.stringify(t.x))}
console.log(n?'불합격 '+n:'합격');process.exit(n?1:0)
