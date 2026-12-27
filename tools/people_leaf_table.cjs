#!/usr/bin/env node
/* 4~17층에서 움직일 문짝 표: node tools/people_leaf_table.cjs <people_leaf_probe 결과 폴더> <people_live_doors 결과 json>  → lab/people/doors/문짝.json
   층마다 "x,y"(도면 m) → n 짝 수 · h 경첩 쪽(-1/1, 문 길이 u 쪽 기준, 외짝만) · go 미는 쪽(외짝 미닫이) · s 미닫이. 화면에 문짝이 닫힌 채 서 있는 문만 들어감(이미 벽 속에 열려 있는 문·트인 입구는 빠짐) */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),[DIR,LIVE]=process.argv.slice(2),R=JSON.parse(fs.readFileSync(LIVE)),out={},{abs,sign,min,max,sin,cos,hypot}=Math
const leaf=new Function(fs.readFileSync(path.join(ROOT,'lab/people/src/leaf6.js'),'utf8')+'\nreturn leafPart6')()
for(let N=4;N<=17;N++){const f=N+'F',plan=(()=>{const m=new Map();for(const v of fs.readFileSync(path.join(ROOT,'lab/gpt/a26/packs/floor-'+f+'.js'),'utf8').matchAll(/\{"(?:kind|a)":[^{}]*?"swing":[^{}]*?\}/g)){try{const d=JSON.parse(v[0]);if(d.x!=null)m.set(d.x.toFixed(2)+','+d.y.toFixed(2),d)}catch(e){}}return m})()/* 도면에 적힌 미닫이·주머니 쪽·경첩 자리 */,P=JSON.parse(fs.readFileSync(path.join(DIR,f+'_문짝.json'))).parts,D=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors',f+'.json'))),L=R[f]||{},o=out[f]={},skip=[]
 for(const q of D){const parts=P[q.i];if(!parts)continue;const x=q.x-260,y=18-q.z,key=x.toFixed(2)+','+y.toFixed(2),U=(X,Y)=>(X-x)*q.u[0]-(Y-y)*q.u[1],near=(X,Y)=>hypot(X-x,Y-y)<.3,wc=(L.doors||[]).find(d=>near(d.x,d.y));if(N>=8&&wc&&q.kind==='slide'){o[key]={n:1,s:1};continue}if(wc||/WC-|cafe-|roof-|nursery|wc26/.test(q.name))continue
  if(q.kind==='ev'||q.kind==='fire'||q.kind==='held'||q.w<.8)continue
  const all=Object.entries(parts).filter(([k])=>!/유도등|tex/.test(k)).flatMap(([k,v])=>v.map(p=>p.slice(1))).filter(b=>leaf(q.w,b)),slab=all.filter(b=>b[5]-b[2]>1&&b[3]-b[0]>.3*q.w/2),v17=(L.v17||[]).find(d=>near(d[1],d[2])),d16=(L.d16||[]).filter(d=>near(...d[1])),l14=(L.l14||[]).filter(d=>near(d[1],d[2]))
  if(!slab.length&&!v17&&!d16.length&&!l14.length){if(/slide|card|swing|double|staff|auto|inner/.test(q.name))skip.push(q.i+' '+q.name.slice(0,20));continue}
  const e={},knob=all.filter(b=>b[2]>.7&&b[5]<1.5&&b[3]-b[0]<.2),mid=b=>(b[0]+b[3])/2
  if(v17){const sw=/^(38|53|54)$/.test(v17[0]);e.n=sw?2:1;if(!sw)e.s=1}
  else if(d16.length){e.n=d16.length;if(!d16[0][4]&&d16.length===1||/IN$/.test(d16[0][0])&&d16[0][0]==='R-IN')e.s=1;if(e.n===1&&!e.s){const d=d16[0],a=d[5];e.h=sign(U(x+cos(a)*d[3],y+sin(a)*d[3]))}}
  else if(l14.length){e.n=l14.length;if(l14[0][6])e.s=1;else if(e.n===1){const d=l14[0];e.h=sign(U(x+cos(d[3])*d[4],y+sin(d[3])*d[4]))}}
  else{const one=slab.length===1&&q.w>=1.5;e.n=q.w>=1.5||slab.some(b=>b[3]<.01)&&slab.some(b=>b[0]>-.01)&&!/동쪽으로/.test(plan.get(key)?.label||'')?2:1;if(one&&!/미닫이/.test(q.name))e.half=1
   const d=plan.get(key);if(d?.slide||/slide|미닫이/.test(q.name))e.s=1
   if(e.n===1){const k=knob.length?sign(knob.reduce((s,b)=>s+mid(b),0)):0,to={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]}[d?.pocket]||(/동쪽으로/.test(d?.label||q.name)?[1,0]:/남쪽/.test(q.name)?[0,-1]:/북쪽/.test(q.name)?[0,1]:null)
    if(e.s)e.go=to?sign(U(x+to[0],y+to[1])):-k||1;else e.h=d?.['경첩자리']?sign(U(...d['경첩자리'])):-(k||1)}}
  o[key]=e}
 console.log(f,Object.keys(o).length+'문','미닫이',Object.values(o).filter(e=>e.s).length,'외짝',Object.values(o).filter(e=>!e.s&&e.n===1).length,'두짝',Object.values(o).filter(e=>!e.s&&e.n===2).length,skip.length?'| 문짝이 안 보임: '+skip.join(', '):'')}
fs.writeFileSync(path.join(ROOT,'lab/people/doors/문짝.json'),JSON.stringify(out,null,0).replace(/\},"/g,'},\n"')+'\n')
