#!/usr/bin/env node
/* 밖에서 유리로 보이는 실내 그림(packs/inside-<층>)이 지금 층 진열과 같은 때 것인가 — 자료 지문 견주기 (광수 12/25 14:52 안팎이 오차 없이 같아야 함. 12/27 진열을 바꾸고 안 구워 옛 매장이 보였음)
     node tools/inside_fresh_check.cjs            틀리면 끝값 1, 끝 줄 '옛 실내 그림 N층' (a26_gate.py 가 부름)
     --지문 8F <파일>  층을 뽑는 순간의 지문을 파일로 · --적기 <파일…>  구워 담은 뒤 표(inside_stamp.json)에 옮김
       둘 다 lab/gpt/a26/tools/inside26.py 가 스스로 부름. 손으로 적지 말 것(안 굽고 적으면 검사가 뜻이 없음)
   지문 = 그 층 물건·벽·문 자리(facility_dump.cjs, 1 cm)와 곡선 매장 자료(shops26.js). 4층은 마당 문 안쪽, 1층은 로비 쪽만. 코드로 옮기거나 뺀 것(way42 등)은 지문에 안 잡히므로
   층 파일(floor-<층>.js, 설명 줄 뺀 것)이 바뀌었으면 '주의' 한 줄을 냄(막지는 않음) → 모양이 바뀐 고침이면 다시 구울 것 */
const fs=require('fs'),os=require('os'),path=require('path'),{createHash}=require('crypto'),{execFileSync}=require('child_process')
const A=path.join(__dirname,'../lab/gpt/a26'),OUT=path.join(__dirname,'inside_stamp.json')
const SEE={'4F':[[54,8,68.5,28],[11.5,8,26,28]],'1F':[[18,-13,62,16]]} // inside26_dump.py 가 뽑는 상자와 같게
const floors=fs.readdirSync(A+'/packs').map(f=>/^inside-(\d+F)\.bin$/.exec(f)?.[1]).filter(Boolean).sort((a,b)=>parseInt(a)-parseInt(b))
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'fresh-')),'f.json')
execFileSync('node',[path.join(__dirname,'facility_dump.cjs'),A,tmp]);const D=JSON.parse(fs.readFileSync(tmp,'utf8'));fs.rmSync(path.dirname(tmp),{recursive:true})
const W={};new Function('window',fs.readFileSync(A+'/packs/shops26.js','utf8'))(W);const S=W.Shops26.data
function sign(k){
 const box=SEE[k],on=(x,y)=>!box||!Number.isFinite(x+y)||box.some(b=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]),r=v=>JSON.stringify(v,(_,q)=>typeof q==='number'?Math.round(q*100)/100+0:q),L=[]
 for(const i of D[k].items)if(on(i.x,i.y))L.push('물건'+r([i.kind,i.x,i.y,i.w,i.d,i.h,i.b,i.poly,i.z]))
 for(const w of D[k].walls)if(!box||on(...(Array.isArray(w)?w.flat(3):[w.x??w.x0,w.y??w.y0])))L.push('벽'+r(w))
 for(const d of D[k].doors)if(on(d.x,d.y))L.push('문'+r([d.x,d.y,d.w]))
 const s=S[k];if(s){for(const f of s.fx||[])if(on(f.x,f.y))L.push('매대'+r(f))
  for(const [i,p] of Object.entries(s.it||{}))if(on(p[0],p[1]))L.push('옮김'+r([i,p]))
  for(const [i,g] of Object.entries(s.gr||{})){const p=Object.values(g)[0];if(on(p[0],p[1]))L.push('상품'+r([i,g]))}
  if(!box)L.push('그밖'+r([s.nw,s.w,s.rm]))}
 const src=fs.readFileSync(A+'/packs/floor-'+k+'.js','utf8').replace(/^\s*\/\/.*$/gm,'').replace(/\/\*[^*]{0,2000}\*\//g,'').replace(/[ \t]+$/gm,'').replace(/\n+/g,'\n')
 return {code:createHash('sha1').update(src).digest('hex').slice(0,8),n:L.length,sig:createHash('sha1').update(L.sort().join('\n')).digest('hex').slice(0,12)}
}
let old={};try{old=JSON.parse(fs.readFileSync(OUT,'utf8'))}catch{}
const a=process.argv.slice(2)
if(a[0]==='--지문')fs.writeFileSync(a[2],JSON.stringify({[a[1]]:sign(a[1])}))
else if(a[0]==='--적기'){for(const f of a.slice(1))Object.assign(old,JSON.parse(fs.readFileSync(f,'utf8')));fs.writeFileSync(OUT,'{\n'+floors.filter(k=>old[k]).map(k=>` "${k}":${JSON.stringify(old[k])}`).join(',\n')+'\n}\n');console.log('지문 적음',a.length-1,'층')}
else{let bad=0;for(const k of floors){const n=sign(k),o=old[k];if(o?.sig===n.sig){if(o.code!==n.code)console.log(`주의 ${k}: 층 파일이 구운 뒤 고쳐짐 — 보이는 모양이 바뀌었으면 다시 굽기`);continue}bad++;console.log(`X ${k} 진열·벽이 실내 그림을 구운 뒤 바뀜(자리 ${o?.n??'?'} → ${n.n}) — python3 lab/gpt/a26/tools/inside26.py ${k} → python3 tools/inside_finish.py ${k}`)}
 console.log(`옛 실내 그림 ${bad}층 / ${floors.length}층`);process.exit(bad?1:0)}
