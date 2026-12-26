#!/usr/bin/env node
/* 지하 1층 주고받기 검사(화면 없이): node tools/people_store_check.cjs [분] [손님 수] [시작값]
   물건 합(장부) 그대로인가 · 계산 시간 · 줄 길이 · 연 계산대 수 · 손이 물건에 못 닿은 횟수 · 가장 오래 묶인 사람 */
const fs=require('fs'),path=require('path'),SRC=path.join(__dirname,'../lab/people/src'),A26=path.join(__dirname,'../lab/gpt/a26/packs/')
const [MIN=10,N=320,SEED=121921]=process.argv.slice(2).map(Number)
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','family6','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../lab/people/floors/B1.json'))),w={};new Function('window',fs.readFileSync(A26+'people-touch-B1.js','utf8'))(w)
const store=E.createStore6(d.F,{ground:d.ground}),X=store.X;let tc;X.log=[]
const DD={B1:d.D},PP={...d.P,floors:{B1:d.F}},s=E.simulation(DD,PP,N,SEED,process.env.TRACE?2:true,null,'FFMFMFFMFMFM'.split(''),{touch:tc=E.createTouch(w.PEOPLE_TOUCH.B1,{onMove:(...v)=>{const [s,w]=v;if(w==='hand'&&s.fixture>=3534)(X.took||=[]).push([0,s.room,s.name]);X.moved(...v)}}),carry:(a,bag)=>E.carry6(a,{floor:'B1',bag}),ext:E.serve26(store,{ground:d.ground,...(process.env.SERVE?{on:true}:{})}),food:E.createFoodhall(DD,PP,{ground:d.ground,female:a=>'FFMFMFFMFMFM'[a.face6]==='F'})})
s.advance(0,'B1',true);const t0=Date.now(),open=[],lines=[];let big=0,cutPush=0
for(let i=0;i<MIN*1200;i++){s.advance(1/20,'B1',true);tc.advance(s.clock);for(const [id,q] of tc.acts){const a=s.roster[id-1];a.reach6=q.sample(s.clock,{})}
 if(i%200===0)for(const q of tc.needs(s.clock,45))tc.fill(q)
 if(i%20===0){open.push(store.lanes.filter(l=>!l.shut).length);for(const l of store.lanes)if(!l.shut){lines.push(l.fifo.length+l.approach);big=Math.max(big,l.fifo.length+l.approach)}}
 if(X.watch)X.watch(s)
 if(process.env.TRACE&&i%1200===0)console.log((i/1200)+'분',JSON.stringify(s.active.reduce((o,a)=>(/^x/.test(a.state)&&(o[a.state]=(o[a.state]||0)+1),o),{})),'연 계산대',open.at(-1),JSON.stringify(store.things.audit().by))}
const r=s.report(),avg=L=>(L.reduce((a,b)=>a+b,0)/Math.max(1,L.length)).toFixed(1),q=store.things.audit(),by={};for(const [k,room,n,t] of X.log)if(k==='판매')(by[room]||=[]).push([n,t])
console.log(`${((Date.now()-t0)/1000).toFixed(0)}초 걸림 · 벽 ${r.wall} 겹침 ${r.touch+r.swept} 순간이동 ${r.jump} 30초 갇힘 ${r.invalid} · 다시 정함 ${JSON.stringify(r.replans)}`)
console.log('장부',JSON.stringify(q),store.things.log.slice(0,5));console.log('판매(물건 있는 계산)',Object.entries(by).map(([k,v])=>`${k} ${v.length}건 물건 ${avg(v.map(x=>x[0]))}개 ${avg(v.map(x=>x[1]))}초(${Math.min(...v.map(x=>x[1])).toFixed(0)}~${Math.max(...v.map(x=>x[1])).toFixed(0)})`).join(' · '))
console.log('연 계산대 평균',avg(open),'최대',Math.max(...open),'· 줄 평균',avg(lines),'최대',big,'· 결제',JSON.stringify(Object.fromEntries(['order','pay','bag'].map(k=>[k,r.times[k]&&[r.times[k].n,+(r.times[k].total/r.times[k].n/.8).toFixed(1)]]))))
console.log('손 시킴',store.hands.stat.n,'못 닿음',store.hands.stat.miss,JSON.stringify(store.hands.stat.far),'· 가장 오래 묶임',r.held.toFixed(0),r.heldReason);console.log('안전장치로 풀어 준 사람',X.freed||0);if(X.cartStat)console.log('카트',JSON.stringify(X.cartStat()));if(X.report)console.log(X.report());if(X.serveStat)console.log('건네기',JSON.stringify(X.serveStat));{const n={};for(const [,room,k] of X.took||[])n[k]=(n[k]||0)+1;console.log('새 설비에서 집음',JSON.stringify(n))}
