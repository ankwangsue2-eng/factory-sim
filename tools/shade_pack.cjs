// 사이트 자바스크립트를 고치는 동안 굽지 말 것(반쯤 고친 판을 읽어 밤·비 셰이더가 빠진 적 있음 12/31): 묶은 뒤 개수가 줄었으면 앞 것과 견줄 것
// 모은 셰이더 글(out/shade_*.json, tools/shade_bake.py)을 packs/shade47.json 하나로 묶기: node tools/shade_pack.cjs out/shade_*.json
// 같은 글·같은 줄은 한 번만. 차례 = 바깥 것(만든 차례) → 여러 층이 쓰는 것부터. 한때 같은 글을 둘이 쓰면 둘 만듦
const fs=require('fs'),z=require('zlib'),path=require('path'),out=path.join(__dirname,'../lab/gpt/a26/packs/shade47.json')
const m=new Map();let n=0
for(const f of process.argv.slice(2)){
 const by=new Map()
 if(/_twin/.test(f)){// 층을 옮겨 다니며 한 벌이 모자랐던 것(open_time.py FULL=1 의 '벌 모자'): 지금 있는 벌 수에 하나 더
  for(const q of JSON.parse(fs.readFileSync(f))){const k=q.v+'\0'+q.f+'\0'+q.b;let c=1;while(m.has(k+'\0'+c))c++;const e=m.get(k+'\0'+(c-1));if(e)m.set(k+'\0'+c,{v:q.v,f:q.f,b:q.b,a:e.a,at:new Set(q.at),n:n++})}
  continue
 }
 for(const q of JSON.parse(fs.readFileSync(f))){if(!q.used.length)q.used=[q.made]/* 미리 걸기만 하고 안 그린 것도: 여는 동안 다 되기를 함께 기다리므로 */
  const k=q.v+'\0'+q.f+'\0'+q.b,at=q.used.map(u=>u==='시작'?'바깥':u),out0=/바깥|시작/.test(q.made),base=out0?0:by.get(k+'\0바깥')||0,mk=k+'\0'+(out0?'바깥':q.made),c=(by.get(mk)||0)+base;by.set(mk,c-base+1)
  const kk=k+'\0'+c,e=m.get(kk)||{v:q.v,f:q.f,b:q.b,at:new Set,n:n++};for(const u of at)e.at.add(u);if(q.a?.length)e.a=q.a;m.set(kk,e)}
}
// 사람 묶음(점 자료가 정수 꼴)은 거리와 층이 같은 글을 함께 쓰는 때가 있어 한 벌 더(맨 나중에 만듦). 모자라면 층에 들어온 뒤 사람이 늦게 나옴(12/31)
for(const [k,e] of [...m])if(k.endsWith('\x001')||!e.a?.some(a=>/^(aP|aJ|iR|fvw|jointKind)$/.test(a[0]))||m.has(k.replace(/\x000$/,'\x001')))continue;else if(k.endsWith('\x000'))m.set(k.replace(/\x000$/,'\x001'),{...e,at:new Set(['둘째']),n:n++})
const a=[...m.values()].sort((x,y)=>y.at.has('바깥')-x.at.has('바깥')||(x.at.has('바깥')?x.n-y.n:y.at.size-x.at.size||x.n-y.n))
const L=[],li=new Map(),S=[],si=new Map(),K=[],ki=new Map(),get=(A,M,x,v)=>{let i=M.get(x);if(i===undefined){M.set(x,i=A.length);A.push(v===undefined?x:v())}return i}
const line=s=>get(L,li,s),src=s=>get(S,si,s,()=>s.split('\n').map(line)),P=a.map(q=>[src(q.v),src(q.f),q.b,[...q.at].map(k=>get(K,ki,k)),q.v.length+q.f.length,...(q.a?[q.a]:[])])
const t=JSON.stringify({K,L,S,P});fs.writeFileSync(out,t);console.log('셰이더',P.length,'글',S.length,'줄',L.length,'크기',t.length,'gz',z.gzipSync(t).length)
