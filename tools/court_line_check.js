#!/usr/bin/env node
// 2~7층 중정 벽(안에서 보는 면)이 밖에서 보는 벽선 JYP_DATA.inner 와 얼마나 다른지 25 cm마다 잼(광수 12/25 "오차 없이")
// 쓰기: node tools/court_line_check.js faces_5F.json …   (면 자료는 tools/wall_faces.js 로 뽑아 합친 것)
// 주머니(밖의 벽도 끊겼거나 영화관 방·승강기 통이 나온 곳)와 문은 따로 셈. 나머지가 1 cm 를 넘으면 X
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/');global.window=global
const idx=fs.readFileSync(A+'index.html','utf8');let i=idx.indexOf('window.JYP_DATA=')+16,d=0,j=i,q=false
for(;;j++){const c=idx[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
window.JYP_DATA=JSON.parse(idx.slice(i,j+1))
const s=fs.readFileSync(A+'packs/commons.js','utf8');(0,eval)(s.slice(s.indexOf('const PLAN = '),s.indexOf('function buildRoofYard')).replace('const PLAN','var PLAN').replace('const COURT26','var COURT26'))
const C=window.COURT26,P=JYP_DATA.inner.map(q=>[q[0],q[1]]).reverse(),L=C.path(P);let bad=0
for(const file of process.argv.slice(2)){
 const f=parseInt(path.basename(file).replace('faces_','')),D=JSON.parse(fs.readFileSync(file,'utf8')),S=[],line=C.path(C.line(f))
 for(const o of D.out){const n=D.names[o[6]][0];if(o[4]<1||!/R11 solid/.test(n)||o[10]-o[9]<.75)continue;S.push([o[0]-260,18-o[1],o[2]-260,18-o[3],o[4]])}
 const R=[];let gap=0,gapPocket=0
 for(let k=0;k<L.len;k+=.25){const [x,y,n]=L.at(k,0),off=line.find(x,y)[1],hit=[]
  for(const [a,b,c,e] of S){const X=c-a,Y=e-b,l=Math.hypot(X,Y);if(l<.01||Math.abs((X*n[0]+Y*n[1])/l)>.5)continue
   const den=n[0]*Y-n[1]*X;if(Math.abs(den)<1e-9)continue;const t=((a-x)*Y-(b-y)*X)/den,u=((a-x)*n[1]-(b-y)*n[0])/den;if(u>-.001&&u<1.001&&t>-.05&&t<4)hit.push(t)}
  const pocket=Math.abs(off)>.012
  if(f>=4&&(y>61&&Math.abs(x-40)<1.85||Math.abs(y-54)<1.55&&Math.abs(x-40)>19)){gap++;continue} // 문 자리(문틀에 닿는 값은 벽이 아님)
  if(!hit.length){pocket?gapPocket++:gap++;continue}
  R.push([pocket?Math.min(...hit.filter(t=>t>-.02),4):hit.reduce((a,b)=>Math.abs(b)<Math.abs(a)?b:a),x,y,pocket])}
 const main=R.filter(r=>!r[3]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])),pk=R.filter(r=>r[3]).sort((a,b)=>b[0]-a[0]),mm=v=>(v*100).toFixed(1)
 const over=main.filter(r=>Math.abs(r[0])>.01);if(over.length)bad++
 console.log(`${over.length?'X':'O'} ${f}층 잰 곳 ${Math.round(L.len/.25)} · 벽 ${main.length} 최대 ${mm(Math.abs(main[0][0]))} cm (1 cm 넘음 ${over.length}) · 문 ${gap} · 주머니 ${pk.length+gapPocket}곳 최대 ${pk.length?mm(pk[0][0])+' cm ('+pk[0][1].toFixed(1)+', '+pk[0][2].toFixed(1)+')':'0'}`,over.slice(0,3).map(r=>`${mm(r[0])}cm@${r[1].toFixed(1)},${r[2].toFixed(1)}`).join(' '))}
process.exitCode=bad?1:0
