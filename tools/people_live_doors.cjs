#!/usr/bin/env node
/* 위층(2~7F)에서 게임이 따로 만드는 자동문 자리: node tools/people_live_doors.cjs <뽑은 json>  → lab/people/doors/게임문.json
   층 도면(plan.doors)에는 '늘 열린 입구'로만 적혀 있거나 아예 없지만 화면에는 닫힌 유리문이 서 있는 것들(마당·카페 유리문, 가족 화장실·수유실 미닫이, 매장 미닫이).
   뽑은 json = 화면에서 층마다 B5.C.doors · autoWC193 을 그대로 적은 것(tools/people_live_doors.py) */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),R=JSON.parse(fs.readFileSync(process.argv[2])),out={}
for(const f in R){const h=R[f].h,seen=new Set();out[f]=[...R[f].doors,...R[f].wc].filter(d=>Math.abs(d.h-h)<.3&&(d.portal||d.kind==='auto'||d.role==='shop')&&!/sgate|cinema/.test(d.id)&&!seen.has(d.id)&&seen.add(d.id)).map(d=>({id:d.id,x:d.x,y:d.y,w:+d.w.toFixed(3),a:d.a,glass:!!d.portal}))
 // 문짝이 따로 도는 직원 카드문(2·3층): hu 경첩 자리(문 길이 쪽), n 열려 나오는 쪽
 for(const c of R[f].cards||[]){if(c.leaf.length!==1)continue;const [px,pz,t]=c.leaf[0],u=[Math.cos(c.a),-Math.sin(c.a)],hu=(px-c.x)*u[0]+(pz+c.y)*u[1],d=[-Math.sign(hu)*u[0],-Math.sign(hu)*u[1]],s=Math.sign(t);out[f].push({id:c.id,x:+c.x.toFixed(3),y:+c.y.toFixed(3),w:+c.w.toFixed(3),a:+c.a.toFixed(4),card:1,hu:+hu.toFixed(3),n:[+(d[1]*s).toFixed(3),+(-d[0]*s).toFixed(3)]})}}
fs.writeFileSync(path.join(ROOT,'lab/people/doors/게임문.json'),JSON.stringify(out,null,0).replace(/\},\{/g,'},\n{')+'\n');for(const f in out)console.log(f,out[f].length,out[f].map(d=>d.id).join(' '))
