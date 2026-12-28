#!/usr/bin/env node
// 옷·물건을 고르는 매대·진열장의 손님 쪽 앞 0.9 m 를 마네킹 받침·전시 받침이 막지 않는지 (12/25 ChatGPT 검토: 3층 DUNELLE 받침이 옷 매대에 붙어 고를 자리가 없음)
// 쓰는 법: node tools/goods_front_check.js [층 …]   끝 줄 "매대 앞 막힘 N곳", 0이 아니면 끝 코드 1
//  손님 쪽 = 긴 변(가장 긴 변의 0.6배 이상, 0.45 m 이상) 가운데 벽에 안 붙은 변. 받침 = kind stage, 그리고 입구를 비우려고 옮긴 매대(MOVED).
//  벽 진열장 '한 줄' 표까지 얹어서 화면이 쓰는 자리로 잼.
const fs=require('fs'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26/packs/')
const NEED=.9,TOL=.012
const MOVED={2:[339,341,372,194,195,196,464,430],3:[326,329,333,411,339,421,426,395,399],4:[316,406,422,423,428,432,439],5:[415,420,345,440,443,324],6:[136,206,170],7:[266],8:[116,87,90,91],9:[131],10:[95,96,98,99,118,60,61,63,64]}
// 일부러 붙인 것(까닭)
const OK={'10F#60/61':'같은 평대 두 개를 등 맞대 한 상으로 씀','10F#95/96':'같은 평대 두 개를 등 맞대 한 상으로 씀','10F#118/120':'같은 평대 두 개를 붙여 한 상으로 씀, 나머지 변은 비어 있음','6F#136/206':'유모차 세우는 칸 — 고르는 매대 아님'}
const GOODS=/^(isle|flat|shelf|rack|self|win|podium|table2|gondola)$/
const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
const shape=o=>{if(o.poly?.length>2)return Array.isArray(o.poly[0][0])?o.poly[0]:o.poly;if(o.box)return [[o.box[0],o.box[1]],[o.box[2],o.box[1]],[o.box[2],o.box[3]],[o.box[0],o.box[3]]];if(!Number.isFinite(o.x))return null;const c=Math.cos(o.a||0),s=Math.sin(o.a||0),w=(o.w||.4)/2,d=(o.d||.4)/2;return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[o.x+u*c-v*s,o.y+u*s+v*c])}
function clip(P,Q){let out=P;const A=Q.reduce((s,a,i)=>{const b=Q[(i+1)%Q.length];return s+a[0]*b[1]-b[0]*a[1]},0),g=Math.sign(A);for(let i=0;i<Q.length&&out.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],S=p=>g*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),n=[];out.forEach((p,j)=>{const q=out[(j+1)%out.length],s=S(p),t=S(q);if(s>=0)n.push(p);if(s*t<0){const k=s/(s-t);n.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}});out=n}return out}
function table(t){const i=t.indexOf('for(const [i,x,y,a,w,d,h,poly]of ');if(i<0)return [];const st=t.indexOf('[[',i+33);let n=0,j=st;for(;;j++){if(t[j]==='[')n++;else if(t[j]===']'&&!--n)break}return JSON.parse(t.slice(st,j+1))}
const W26={};new Function('window',fs.readFileSync(P+'shops26.js','utf8'))(W26)   // 곡선 매장 배치(12/26): 화면이 쓰는 자리로
const all=process.argv.includes('--all'),only=process.argv.slice(2).filter(a=>a!=='--all').map(a=>parseInt(a));let bad=0
for(let f=2;f<=10;f++){if(only.length&&!only.includes(f))continue
 const t=fs.readFileSync(P+`floor-${f}F.js`,'utf8'),w={sectionFloors12:[]};new Function('window',t.split('\n')[0])(w);const D=w.sectionFloors12[f-1],it=new Map(D['unit'+f].items)
 for(const [i,x,y,a,w,d,h,poly]of table(t)){const q=it.get(i);if(q)Object.assign(q,{x,y,a,w,d,h,poly})}
 {const L26=[...it];W26.Shops26.apply(f+'F',L26);it.clear()/* 새 배치에서 뺀 집기는 옛 자리로 남기지 않음(12/28) */;for(const [i,q]of L26)it.set(i,q)}
 const segs=D.edges.map(([x,z,a,L])=>{const c=Math.cos(a)*L/2,e=-Math.sin(a)*L/2,X=x-260,Y=18-z;return [[X-c,Y+e],[X+c,Y-e]]})
 const L=[...it].map(([k,q])=>({k:+k,q,p:shape(q)})).filter(o=>o.p&&(o.q.z0??0)<.05&&!(o.q['높이']>1.5))
 const goods=L.filter(o=>GOODS.test(o.q.kind)&&(o.q.h??1)>=.3),base=L.filter(o=>o.q.kind==='stage'||MOVED[f]?.includes(o.k)&&GOODS.test(o.q.kind));let n=0
 for(const o of goods){const c=o.p.reduce((a,p)=>[a[0]+p[0]/o.p.length,a[1]+p[1]/o.p.length],[0,0]),S=o.p.map((a,i)=>[a,o.p[(i+1)%o.p.length]]),mx=Math.max(...S.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])))
  for(const [a,b]of S){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.45||l<mx*.6)continue
   const t=[(b[0]-a[0])/l,(b[1]-a[1])/l];let m=[-t[1],t[0]];if((a[0]-c[0])*m[0]+(a[1]-c[1])*m[1]<0)m=[-m[0],-m[1]]
   const at=(u,v)=>[a[0]+t[0]*u+m[0]*v,a[1]+t[1]*u+m[1]*v],R=[at(.05,.01),at(l-.05,.01),at(l-.05,NEED),at(.05,NEED)]
   if(segs.some(s=>cross(at(l/2,-.03),at(l/2,NEED),...s)))continue
   for(const g of base){if(g===o||g.q.shop26&&g.q.shop26===o.q.shop26)continue;const C=clip(g.p,R);if(C.length<3)continue
    const u=C.map(q=>(q[0]-a[0])*t[0]+(q[1]-a[1])*t[1]),v=Math.min(...C.map(q=>(q[0]-a[0])*m[0]+(q[1]-a[1])*m[1]));if(Math.max(...u)-Math.min(...u)<.06||v>NEED-TOL)continue
    const e=C.reduce((s,q)=>[s[0]+q[0]/C.length,s[1]+q[1]/C.length],[0,0]);if(segs.some(s=>cross(at(l/2,.02),e,...s)))continue
    const key=`${f}F#${g.k}/${o.k}`;if(OK[key]||OK[`${f}F#${o.k}/${g.k}`]){if(all)console.log('  -',key,OK[key]);continue}
    n++;console.log(`  X ${f}층 ${o.q.shop||o.q.room} #${o.k} ${o.q.kind} ${o.q.label.slice(0,20)} 앞 ${v.toFixed(2)} m 에 #${g.k} ${g.q.label.slice(0,20)}${MOVED[f]?.includes(g.k)?' (옮긴 것)':''}`)}}}
 bad+=n;console.log(`${n?'X':'O'} ${f}층: 매대 ${goods.length}, 받침 ${base.length}, 막힘 ${n}`)}
console.log(`매대 앞 막힘 ${bad}곳`);process.exit(bad?1:0)
