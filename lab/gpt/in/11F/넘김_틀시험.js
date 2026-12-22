// 11·12층 넘김의 '부르는 틀'을 진짜 upper.js에 대 보는 시험(화면 없음). node lab/gpt/in/11F/넘김_틀시험.js → 틀리면 1로 끝남
const fs=require('fs');globalThis.window=globalThis
const R=__dirname+'/../../a26/';let bad=0
const any=()=>{const f=function(){return p};const p=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?()=>1:k===Symbol.iterator?undefined:k==='then'?undefined:k==='length'?0:k==='data'?new Uint8ClampedArray(4):p,set:()=>true,construct:()=>p,apply:()=>p});return p}
globalThis.document={createElement:()=>any()}
const up=fs.readFileSync(R+'retail/upper.js','utf8')
const tpl=f=>{const m=fs.readFileSync(`${__dirname}/../${f}F/ChatGPT_넘김.md`,'utf8').match(/```js\n([\s\S]*?)```/)[1];return m.replace(/draw\(C,x\)\{.*?\*\/ \}/,'draw(C,x){x.mine.push(x.f)}')}
const run=(f,clean)=>{const d=JSON.parse(fs.readFileSync(`${R}src/layout20/floor-${f}F.json`));if(clean){d.units20=[];d.shape21=[];d.gallery20.forEach(q=>q.가운데=[])}
 const b=[],c=[],mine=[];const C=new Proxy({hooks:[],text(){},label(){},glow:()=>1,mtl:()=>1,glass:()=>1,sphere(){},bar(){},dynamic:x=>x,add:x=>x,obstacle(){}},{get:(t,k)=>k in t?t[k]:(k==='plane'?()=>any():undefined)})
 window.Upper20(C,{data:d,f,h:0,T:any(),field(){},box:(...a)=>b.push(a),cyl:(...a)=>c.push(a),headroom:()=>3.2,mine});return {b,c,mine,Q:C.upper20Report}}
const at=(L,x,y,neg)=>L.filter(a=>Math.hypot(a[0]-x,a[1]-y)<.03&&(!neg||a[2]<0)).length
const S={11:[[70.2,51.3]],12:[[70.2,51.3,1],[69.4,53.6,1],[69.4,56.4,1],[68,58,1],[9.665,61.3],[29.665,68.2],[50.335,68.2]]}
eval(up);const base={};for(const f of[11,12,13])base[f]=run(f,false)
for(const order of['팩먼저','팩나중']){delete globalThis.Upper20;delete globalThis.Unit20
 if(order==='팩먼저'){eval(tpl(11));eval(up);eval(tpl(12))}else{eval(up);eval(tpl(12));eval(tpl(11))}
 for(const f of[11,12,13,11,13,12]){const r=run(f,f<13);if((S[f]||[]).some(p=>at([...r.b,...r.c],...p)||!at([...base[f].b,...base[f].c],...p))||r.mine.length!==(f<13?1:0)||r.Q.pictures!==base[f].Q.pictures||r.Q.ticket!==base[f].Q.ticket||r.Q.stairs!==base[f].Q.stairs||f===13&&r.b.length!==base[13].b.length)bad++;console.log(order,f,'box',r.b.length,'(전',base[f].b.length+')','그림',r.Q.pictures,'매표',r.Q.ticket,'계단',r.Q.stairs,'오류',r.Q.failures.length,'내것',r.mine.join(),'버릴것 전→후',(S[f]||[]).map(p=>at([...base[f].b,...base[f].c],...p)+'→'+at([...r.b,...r.c],...p)).join(' '))}
 eval(up);const r=run(11,true);if(r.mine.length!==1)bad++;console.log('다시 덮은 뒤 내 것',r.mine.length)}
console.log('틀린 것',bad);process.exit(bad?1:0)
