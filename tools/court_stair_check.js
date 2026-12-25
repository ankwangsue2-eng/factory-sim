#!/usr/bin/env node
// 중정 안 서쪽 카페 계단실이 휜 중정 벽선(JYP_DATA.inner) 안에 다 들어 있는지(광수 12/25 "안이랑 바깥이랑 오차 없이").
// 전에는 계단이 벽을 뚫고 복도로 1.8 m, 그 뒤엔 계단 뒤 바닥 조각이 0.7 m 나와 있었음. 브라우저 없이 돎: node tools/court_stair_check.js
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/');global.window=global
const idx=fs.readFileSync(A+'index.html','utf8');let i=idx.indexOf('window.JYP_DATA=')+16,d=0,j=i,q=false
for(;;j++){const c=idx[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
window.JYP_DATA=JSON.parse(idx.slice(i,j+1))
const s=fs.readFileSync(A+'packs/commons.js','utf8');(0,eval)(s.slice(s.indexOf('const PLAN = '),s.indexOf('function buildRoofYard')).replace('const PLAN','var PLAN').replace('const COURT26','var COURT26'))
const C=window.COURT26;let bad=0
const m=idx.match(/west:\{id:'W',level:'4F',box:\[([-\d.,]+)\]/);if(!m){console.log('X 계단실 치수를 못 읽음');process.exit(1)}
const [l,b,r,t]=m[1].split(',').map(Number),box=[[l-260,18-t],[r-260,18-b]] // 도면 x, y
// ① 계단실 네모(안쪽 +0.105)의 북쪽 두 귀가 벽선 안
for(const x of [box[0][0],box[1][0]]){const y=box[1][1],lim=C.cross(0,x,true);const over=y-lim
 if(over>.07){bad++;console.log(`X 계단실 북쪽 귀 (${x.toFixed(2)}, ${y.toFixed(2)})가 벽선 ${lim.toFixed(2)}보다 ${over.toFixed(2)} m 밖`)}}
// ② westCore 안에서 x 22.5~25.5 에 놓는 네모(box/wall)가 벽선 밖으로 나가는지
const a=s.indexOf('function westCore('),w=s.slice(a,s.indexOf('\n  }',a))
for(const k of w.matchAll(/\bbox\((2[2-5][\d.]*),([\d.]+),[^,]+,([\d.]+),([\d.]+),/g)){const [x,y,W,D]=k.slice(1).map(Number)
 for(const u of [x-W/2,x+W/2]){const lim=C.cross(0,Math.min(Math.max(u,20.2),59.8),true);if(y+D/2-lim>.07){bad++;console.log(`X westCore box(${x},${y}) 북쪽 끝 ${(y+D/2).toFixed(2)} > 벽선 ${lim.toFixed(2)} (x ${u})`)}}}
for(const k of w.matchAll(/\[\[(2[2-5][\d.]*),([\d.]+)\],\[(2[2-5][\d.]*),([\d.]+)\]\]\)wall\(x,55\.30,x,n/g)){for(const [x,n] of [[+k[1],+k[2]],[+k[3],+k[4]]]){const lim=C.cross(0,x,true);if(n-lim>.07){bad++;console.log(`X westCore 옆벽 x ${x} 끝 ${n} > 벽선 ${lim.toFixed(2)}`)}}}
console.log(bad?`X 중정 계단실 벽선 밖 ${bad}건`:'O 중정 계단실: 벽선 밖으로 나간 것 0건');process.exitCode=bad?1:0
